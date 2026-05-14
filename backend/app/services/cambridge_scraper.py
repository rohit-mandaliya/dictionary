from typing import Dict, List, Optional
from app.services.scraper import BaseScraper

class CambridgeScraper(BaseScraper):
    # Base URLs
    BASE_URL = "https://dictionary.cambridge.org"
    PRONUNCIATION_URL = BASE_URL + "/pronunciation/english/{}"
    DICTIONARY_URL = BASE_URL + "/dictionary/english/{}"
    
    def search_word(self, word: str) -> Optional[Dict]:
        # Clean the word
        word = word.lower().strip()
        
        # Get pronunciation data
        pronunciation_url = self.PRONUNCIATION_URL.format(word)
        print(f"🔍 Searching pronunciation: {pronunciation_url}")
        
        pron_soup = self.make_request(pronunciation_url)
        if not pron_soup:
            print(f"❌ Failed to fetch pronunciation page for '{word}'")
            return None
        
        # Check if word exists
        if self._check_page_error(pron_soup, word):
            print(f"❌ Word '{word}' not found on Cambridge Dictionary")
            return None
        
        # Extract pronunciation data
        uk_ipa, uk_audio = self._extract_uk_pronunciation(pron_soup)
        us_ipa, us_audio = self._extract_us_pronunciation(pron_soup)
        
        # Get meaning from dictionary page (optional - won't fail if not found)
        meaning = self._get_meaning(word)
        
        # Build variants list
        pronunciation_variants = []
        if uk_ipa or uk_audio:
            pronunciation_variants.append({
                "type": "UK",
                "ipa_text": uk_ipa,
                "audio_url": self.BASE_URL + uk_audio
            })
        if us_ipa or us_audio:
            pronunciation_variants.append({
                "type": "US",
                "ipa_text": us_ipa,
                "audio_url": self.BASE_URL + us_audio
            })
        
        # Build main word data
        word_data = {
            "word": word,
            "meaning": meaning,
            "ipa_text": uk_ipa or us_ipa or "IPA not found",  # Prefer UK, fallback to US
            "audio_url": uk_audio or us_audio or "Audio not found",  # Prefer UK, fallback to US
            "source": "cambridge-dictionary",
            "pronunciation_variants": pronunciation_variants
        }
        
        print(f"✅ Successfully scraped data for '{word}'")
        return word_data
    
    def _check_page_error(self, soup, word: str) -> bool:
        # Check page title for "not found" indicators
        title = soup.find('title')
        if title:
            title_text = title.text.lower()
            if any(phrase in title_text for phrase in ['not found', '404', 'no result']):
                return True
        
        # Check for Cambridge's "did you mean" or "no results" message
        error_selectors = [
            ".did-you-mean",      # Cambridge's suggestion element
            ".no-results",        # Generic no results
            ".hwb",               # Cambridge's "word not found" header
            ".h2.bb",             # Another possible header
        ]
        
        for selector in error_selectors:
            element = soup.select_one(selector)
            if element and ('no result' in element.text.lower() or 
                          'not found' in element.text.lower() or
                          'did you mean' in element.text.lower()):
                return True
        
        # Check if pronunciation elements exist - if not, word likely doesn't exist
        if not soup.select_one('.pron.dpron') and not soup.select_one('.uk.dpron'):
            # No pronunciation elements found at all
            # Could be an error page
            h1 = soup.find('h1')
            if h1 and word.lower() not in h1.text.lower():
                return True
        
        return False
    
    def _extract_uk_pronunciation(self, soup) -> tuple:
        ipa_text = None
        audio_url = None
        
        # UK pronunciation sections have class 'uk' or 'uk dpron'
        # Select the UK pronunciation block
        uk_section = soup.select_one('.pron-info-uk, .uk.dpron')
        
        if uk_section:
            # Extract IPA text - usually in a span with class 'ipa' or 'pron'
            ipa_element = uk_section.select_one('.ipa, .pron.dpron')
            if ipa_element:
                ipa_text = self.clean_text(ipa_element.text)
            else:
                # Alternative: find any span with IPA-like content
                spans = uk_section.find_all('span')
                for span in spans:
                    text = self.clean_text(span.text)
                    if text and ('/' in text or 'ˈ' in text or 'ˌ' in text):
                        ipa_text = text
                        break
            
            # Extract audio URL - look for audio/source elements
            audio_element = uk_section.select_one('audio source[src], audio[src]')
            if audio_element:
                audio_url = audio_element.get('src')
            else:
                # Sometimes audio URL is in a data attribute or JavaScript
                audio_tag = uk_section.find('audio')
                if audio_tag and audio_tag.get('src'):
                    audio_url = audio_tag['src']
        else:
            # Cambridge sometimes uses different structure
            # Try finding UK pronunciation anywhere on page
            uk_elements = soup.find_all(['span', 'div'], class_=lambda c: c and 'uk' in c.lower())
            for element in uk_elements:
                if element.select_one('.ipa'):
                    ipa_element = element.select_one('.ipa')
                    ipa_text = self.clean_text(ipa_element.text)
                    audio = element.find('audio')
                    if audio and audio.get('src'):
                        audio_url = audio['src']
                    break
        
        return (ipa_text, audio_url)
    
    def _extract_us_pronunciation(self, soup) -> tuple:
        ipa_text = None
        audio_url = None
        
        # US pronunciation sections have class 'us' or 'us dpron'
        us_section = soup.select_one('[data-pron-region="US"]')
        
        if us_section:
            # Extract IPA text
            ipa_element = us_section.select_one('[data-pron-region="US"] .ipa')
            if ipa_element:
                ipa_text = self.clean_text(ipa_element.text)
            else:
                spans = us_section.find_all('span')
                for span in spans:
                    text = self.clean_text(span.text)
                    if text and ('/' in text or 'ˈ' in text or 'ˌ' in text):
                        ipa_text = text
                        break
            
            # Extract audio URL
            audio_element = us_section.select_one('[data-pron-region="US"] .soundfile source')
            print(f"🔊 US audio element found: {audio_element}")
            if audio_element:
                audio_url = audio_element.get('src')
            else:
                audio_tag = us_section.find('audio')
                if audio_tag and audio_tag.get('src'):
                    audio_url = audio_tag['src']
        else:
            # Alternative: find US pronunciation elements
            us_elements = soup.find_all(['span', 'div'], class_=lambda c: c and 'us' in c.lower() and 'pron' in c.lower())
            for element in us_elements:
                if element.select_one('.ipa'):
                    ipa_element = element.select_one('.ipa')
                    ipa_text = self.clean_text(ipa_element.text)
                    audio = element.find('audio')
                    if audio and audio.get('src'):
                        audio_url = audio['src']
                    break
        
        return (ipa_text, audio_url)
    
    def _get_meaning(self, word: str) -> str:
        dictionary_url = self.DICTIONARY_URL.format(word)
        print(f"📖 Fetching meaning from: {dictionary_url}")
        
        soup = self.make_request(dictionary_url)
        if not soup:
            return "Meaning not available (dictionary page failed to load)"
        
        # Try multiple selectors for definitions
        meaning_selectors = [
            '.def.ddef_d.db',      # Cambridge definition block
            '.ddef_d',             # Simpler selector
            '.def-block .def',     # Alternative structure
            '.sense-body .def',    # Another variation
            '.def-body .def',      # Yet another
        ]
        
        for selector in meaning_selectors:
            meaning_element = soup.select_one(selector)
            if meaning_element:
                meaning = self.clean_text(meaning_element.text)
                if meaning and len(meaning) > 10:  # Valid meaning should be reasonably long
                    return meaning
        
        # Fallback: find first definition-like element
        definition_div = soup.find('div', class_=lambda c: c and 'def' in c.lower())
        if definition_div:
            text = self.clean_text(definition_div.text)
            if text and len(text) > 10:
                return text
        
        return "Meaning not found on dictionary page"