from abc import ABC, abstractmethod
from typing import Dict, List, Optional
import requests
from bs4 import BeautifulSoup

class BaseScraper(ABC):
    def __init__(self):
        self.session = requests.Session()

        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
                         '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate',
            'Connection': 'keep-alive',
        }
        self.session.headers.update(self.headers)

    @abstractmethod
    def search_word(self, word: str) -> Optional[Dict]:
        pass

    def make_request(self, url: str) -> Optional[BeautifulSoup]:
        try:
            response = self.session.get(url, timeout=10, allow_redirects=True)
            response.raise_for_status()
            return BeautifulSoup(response.text, 'lxml')

        except requests.exceptions.Timeout:
            print(f"⏱️ Timeout error fetching {url}")
            return None
        except requests.exceptions.HTTPError as e:
            print(f"🌐 HTTP error fetching {url}: {e}")
            return None
        except requests.exceptions.ConnectionError:
            print(f"🔌 Connection error fetching {url}")
            return None
        except Exception as e:
            print(f"❌ Unexpected error fetching {url}: {e}")
            return None
        
    def clean_text(self, text: str) -> str:
            if not text:
                return ""
            return ' '.join(text.split())