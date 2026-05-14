import io
from typing import List, Tuple
import pandas as pd
from sqlalchemy.orm import Session

from app.models.word import Word
from app.models.pronunciation_variant import PronunciationVariant
from app.services.cambridge_scraper import CambridgeScraper

class ImportService:
  
    def __init__(self, db: Session):
        self.db = db
        self.scraper = CambridgeScraper()
    
    def parse_file(self, file_bytes: bytes, filename: str) -> Tuple[List[dict], str]:
        try:
            # Detect file type
            if filename.endswith('.csv'):
                df = pd.read_csv(io.BytesIO(file_bytes))
            elif filename.endswith(('.xlsx', '.xls')):
                df = pd.read_excel(io.BytesIO(file_bytes))
            else:
                return [], f"Unsupported file format: {filename}"
            
            # Normalize column names (lowercase, strip)
            df.columns = [col.lower().strip() for col in df.columns]
            
            # Check required columns
            if 'word' not in df.columns:
                return [], "File must have a 'word' column"
            
            # Extract words with optional meaning and pronunciation
            words = []
            for _, row in df.iterrows():
                word = str(row['word']).strip().lower()
                if not word or word == 'nan':
                    continue
                
                word_data = {
                    'word': word,
                    'meaning': None,
                    'pronunciation': None
                }
                
                # Check for meaning column
                if 'meaning' in df.columns:
                    val = row['meaning']
                    if pd.notna(val) and str(val).strip() != '':
                        word_data['meaning'] = str(val).strip()
                
                # Check for pronunciation column
                if 'pronunciation' in df.columns:
                    val = row['pronunciation']
                    if pd.notna(val) and str(val).strip() != '':
                        word_data['pronunciation'] = str(val).strip()
                
                words.append(word_data)
            
            return words, ""
            
        except Exception as e:
            return [], f"Error parsing file: {str(e)}"
    
    def import_words(self, words_data: List[dict]) -> List[dict]:
        results = []
        total = len(words_data)
        
        for i, word_data in enumerate(words_data):
            word = word_data['word']
            print(f"\n📥 Importing ({i+1}/{total}): {word}")
            
            result = {
                'word': word,
                'status': 'error',
                'meaning_source': 'none',
                'pronunciation_source': 'none',
                'message': ''
            }
            
            try:
                # 1. Check if word already exists
                existing = self.db.query(Word).filter(
                    Word.word == word
                ).first()
                
                if existing:
                    result['status'] = 'skipped'
                    result['message'] = f'"{word}" already exists in database'
                    result['meaning_source'] = 'existing'
                    result['pronunciation_source'] = 'existing'
                    print(f"   ⏭️ Skipped: Already exists")
                    results.append(result)
                    continue
                
                # 2. Prepare word data
                meaning = word_data.get('meaning')
                pronunciation = word_data.get('pronunciation')
                
                # 3. Always scrape for new words to get audio and variants
                # (which are not provided in the Excel sheet)
                print(f"   🕷️ Scraping complete data for '{word}'...")
                scraped = self.scraper.search_word(word)
                
                # 4. Build final word object (sheet data takes priority over scraped data)
                final_meaning = meaning or (scraped['meaning'] if scraped else None)
                final_ipa = pronunciation or (scraped['ipa_text'] if scraped else None)
                
                # Determine sources for reporting
                result['meaning_source'] = 'sheet' if meaning else ('scraped' if (scraped and scraped.get('meaning')) else 'none')
                result['pronunciation_source'] = 'sheet' if pronunciation else ('scraped' if (scraped and scraped.get('ipa_text')) else 'none')
                
                # 5. Save to database
                new_word = Word(
                    word=word,
                    meaning=final_meaning,
                    ipa_text=final_ipa,
                    audio_url=scraped.get('audio_url') if scraped else None,
                    source=scraped.get('source', 'import') if scraped else 'import'
                )
                self.db.add(new_word)
                self.db.flush()
                
                # 6. Add pronunciation variants if scraped
                if scraped and scraped.get('pronunciation_variants'):
                    for variant_data in scraped['pronunciation_variants']:
                        variant = PronunciationVariant(
                            word_id=new_word.id,
                            type=variant_data['type'],
                            ipa_text=variant_data.get('ipa_text'),
                            audio_url=variant_data.get('audio_url')
                        )
                        self.db.add(variant)
                
                self.db.commit()
                self.db.refresh(new_word)
                
                result['status'] = 'created'
                result['message'] = f'Successfully added "{word}"'
                print(f"   ✅ Created: meaning={result['meaning_source']}, pronunciation={result['pronunciation_source']}")
                
            except Exception as e:
                self.db.rollback()
                result['status'] = 'error'
                result['message'] = f'Error importing "{word}": {str(e)}'
                print(f"   ❌ Error: {str(e)}")
            
            results.append(result)
        
        return results