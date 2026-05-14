from typing import Optional, List, Tuple
from sqlalchemy.orm import Session
from app.models.word import Word
from app.models.search_history import SearchHistory
from app.models.pronunciation_variant import PronunciationVariant
from app.services.cambridge_scraper import CambridgeScraper

class WordService:
    
    def __init__(self, db: Session):
        self.db = db
        self.scraper = CambridgeScraper()
    
    def search_word(self, word: str, ip_address: Optional[str] = None) -> Tuple[Optional[Word], bool]:
        # 1. Check if word already exists in database
        existing_word = self.db.query(Word).filter(Word.word == word.lower().strip()).first()
        
        if existing_word:
            # Word found in database - just record the search
            self._record_search(existing_word.id, ip_address)
            print(f"📦 Word '{word}' found in database")
            return existing_word, False
        
        # 2. Word not in database - scrape it
        print(f"🕷️ Word '{word}' not in database, scraping...")
        scraped_data = self.scraper.search_word(word)
        
        if not scraped_data:
            print(f"❌ Could not find '{word}' on Cambridge Dictionary")
            return None, False
        
        # 3. Save scraped data to database
        new_word = self._save_word_to_database(scraped_data)
        
        # 4. Record the search
        self._record_search(new_word.id, ip_address)
        
        return new_word, True
    
    def get_word_by_id(self, word_id: int) -> Optional[Word]:
        return self.db.query(Word).filter(Word.id == word_id).first()
    
    def get_all_words(self, skip: int = 0, limit: int = 20) -> List[Word]:
        return (
            self.db.query(Word)
            .order_by(Word.created_at.desc())  # Newest first
            .offset(skip)
            .limit(limit)
            .all()
        )
    
    def delete_word(self, word_id: int) -> bool:
        word = self.get_word_by_id(word_id)
        if not word:
            return False
        
        # Delete related records first (due to cascade, this happens automatically)
        # But we're explicit for clarity
        self.db.query(PronunciationVariant).filter(
            PronunciationVariant.word_id == word_id
        ).delete()
        
        self.db.query(SearchHistory).filter(
            SearchHistory.word_id == word_id
        ).delete()
        
        self.db.delete(word)
        self.db.commit()
        
        return True
    
    def get_search_history(self, limit: int = 50) -> List[SearchHistory]:
        return (
            self.db.query(SearchHistory)
            .order_by(SearchHistory.searched_at.desc())
            .limit(limit)
            .all()
        )
    
    def get_word_count(self) -> int:
        return self.db.query(Word).count()
    
    def get_suggestions(self, query: str, limit: int = 5) -> List[dict]:
        """Fetch word suggestions from database and external Datamuse API."""
        if not query or len(query.strip()) < 1:
            return []
            
        search_query = query.strip().lower()
        
        # 1. Get local suggestions from database
        local_words = (
            self.db.query(Word)
            .filter(Word.word.ilike(f"{search_query}%"))
            .order_by(Word.word.asc())
            .limit(limit)
            .all()
        )
        
        # Convert to simple dict list
        suggestions = [{"id": f"local-{w.id}", "word": w.word, "source": "local"} for w in local_words]
        
        # 2. If we need more suggestions, fetch from Datamuse API
        if len(suggestions) < limit:
            import requests
            try:
                # sp = spelled like (with wildcard *)
                response = requests.get(
                    f"https://api.datamuse.com/words?sp={search_query}*&max={limit * 2}",
                    timeout=2
                )
                if response.status_code == 200:
                    external_data = response.json()
                    
                    # Add unique external words
                    existing_words = {s["word"].lower() for s in suggestions}
                    for item in external_data:
                        word_text = item["word"].lower()
                        if word_text not in existing_words:
                            suggestions.append({
                                "id": f"ext-{word_text}", 
                                "word": word_text, 
                                "source": "external"
                            })
                            existing_words.add(word_text)
                        
                        if len(suggestions) >= limit:
                            break
            except Exception as e:
                print(f"⚠️ Datamuse API error: {e}")
                
        return suggestions[:limit]
    
    # ============ PRIVATE METHODS ============
    
    def _save_word_to_database(self, scraped_data: dict) -> Word:
        # Create main word record
        new_word = Word(
            word=scraped_data['word'],
            meaning=scraped_data['meaning'],
            ipa_text=scraped_data['ipa_text'],
            audio_url=scraped_data['audio_url'],
            source=scraped_data['source']
        )
        self.db.add(new_word)
        self.db.flush()  # Get the ID without committing
        
        # Create pronunciation variants
        for variant_data in scraped_data.get('pronunciation_variants', []):
            variant = PronunciationVariant(
                word_id=new_word.id,
                type=variant_data['type'],
                ipa_text=variant_data.get('ipa_text'),
                audio_url=variant_data.get('audio_url')
            )
            self.db.add(variant)
        
        # Commit everything
        self.db.commit()
        self.db.refresh(new_word)
        
        print(f"💾 Saved '{scraped_data['word']}' to database with ID {new_word.id}")
        return new_word
    
    def _record_search(self, word_id: int, ip_address: Optional[str] = None):
        search_record = SearchHistory(
            word_id=word_id,
            ip_address=ip_address
        )
        self.db.add(search_record)
        self.db.commit()