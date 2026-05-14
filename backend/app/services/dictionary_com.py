from typing import Dict, List, Optional
from app.services.scraper import BaseScraper

class DictionaryComScraper(BaseScraper):
    BASE_URL = "https://www.dictionary.com/browse/{}"
    
    def search_word(self, word: str) -> Optional[Dict]:
        url = self.BASE_URL.format(word.lower().strip())
        print(f"🔍 Searching for '{word}' at {url}")
        
        soup = self.make_request(url)
        if not soup:
            print(f"❌ Failed to fetch page for '{word}'")
            return None
        
        if self._check_word_not_found(soup):
            print(f"❌ Word '{word}' not found on Dictionary.com")
            return None
        
        word_data = {
            "word": word.lower().strip(),
            "meaning": self._extract_meaning(soup),
            "ipa_text": self._extract_ipa(soup),
            "audio_url": self._extract_audio_url(soup),
            "source": "dictionary.com",
            "pronunciation_variants": self._extract_pronunciation_variants(soup)
        }
        
        print(f"✅ Successfully scraped data for '{word}'")
        return word_data
    
    def _check_word_not_found(self, soup) -> bool:
        no_results_selectors = [
            ".no-results",
            ".no-exact-matches",
            "[data-type='no-results']",
        ]
        
        for selector in no_results_selectors:
            if soup.select_one(selector):
                return True
        
        title = soup.find('title')
        if title and 'not found' in title.text.lower():
            return True
            
        return False
    
    def _extract_meaning(self, soup) -> str:
        selectors = [
            "[data-type='definition-text']",  # Newer layout
            ".one-box-content .e1q3nk1v3",    # Another layout variation
            ".e1q3nk1v3",                     # Third variation
            "div[value='1']",                 # First definition
        ]
        
        for selector in selectors:
            element = soup.select_one(selector)
            if element:
                meaning = self.clean_text(element.text)
                if meaning and len(meaning) > 10:  # Ensure it's a real meaning
                    return meaning
        
        definition_div = soup.find('div', class_=lambda x: x and 'definition' in x.lower())
        if definition_div:
            return self.clean_text(definition_div.text)
        
        return "Meaning not found"
    
    def _extract_ipa(self, soup) -> str:
        selectors = [
            ".pron-spell-content .pron-spell",  # Dictionary.com specific
            "[data-type='pronunciation']",
            ".pronunciation .ipa",
            "span.pron-spell",
            ".pronounce .ipa",
        ]
        
        for selector in selectors:
            element = soup.select_one(selector)
            if element:
                ipa_text = self.clean_text(element.text)
                # Basic validation - IPA should contain slashes or brackets
                if ipa_text and ('/' in ipa_text or '[' in ipa_text or 'ˈ' in ipa_text or 'ˌ' in ipa_text):
                    return ipa_text
        
        import re
        ipa_pattern = re.compile(r'/[^/]+/|\[.+\]')  # Matches /.../ or [...]
        all_text = soup.find_all(text=True)
        for text in all_text:
            if text.parent.name not in ['script', 'style']:
                match = ipa_pattern.search(str(text))
                if match:
                    return match.group()
        
        return "IPA not found"
    
    def _extract_audio_url(self, soup) -> str:
        audio_element = soup.find('audio')
        if audio_element:
            source = audio_element.find('source')
            if source and source.get('src'):
                return source['src']
        
        import json
        scripts = soup.find_all('script', type='application/ld+json')
        for script in scripts:
            try:
                data = json.loads(script.string)
                if isinstance(data, list):
                    for item in data:
                        if 'audio' in str(item):
                            pass
            except:
                continue
        
        import re
        audio_pattern = re.compile(r'(https?://[^\s]+\.(?:mp3|ogg|wav))')
        matches = audio_pattern.findall(str(soup))
        if matches:
            return matches[0]
        
        return "Audio not found"
    
    def _extract_pronunciation_variants(self, soup) -> List[Dict]:
        variants = []
        
        variant_sections = soup.find_all(['div', 'span'], class_=lambda x: x and 'variant' in x.lower())
        
        for section in variant_sections:
            variant = {
                "type": "unknown",
                "ipa_text": None,
                "audio_url": None
            }
            
            # Try to determine variant type
            text_lower = section.text.lower()
            if 'british' in text_lower or 'uk' in text_lower:
                variant['type'] = 'UK'
            elif 'american' in text_lower or 'us' in text_lower:
                variant['type'] = 'US'
            
            # Extract IPA if present
            ipa_element = section.find('span', class_=lambda x: x and 'ipa' in x.lower())
            if ipa_element:
                variant['ipa_text'] = self.clean_text(ipa_element.text)
            
            # Extract audio if present
            audio = section.find('audio')
            if audio:
                source = audio.find('source')
                if source and source.get('src'):
                    variant['audio_url'] = source['src']
            
            if variant['ipa_text'] or variant['audio_url']:
                variants.append(variant)
        
        return variants