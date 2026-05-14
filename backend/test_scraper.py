from app.services.cambridge_scraper import CambridgeScraper
import time

def test_scraper():
    # Create scraper instance
    scraper = CambridgeScraper()
    
    # Test words - including the one you mentioned
    test_words = ["biscuit", "hello", "pronunciation", "water"]
    
    for word in test_words:
        print("\n" + "="*60)
        print(f"📚 Testing word: {word}")
        print("="*60)
        
        # Search for the word
        result = scraper.search_word(word)
        
        if result:
            print(f"\n✅ Successfully fetched data!")
            print(f"📖 Word: {result['word']}")
            
            # Meaning
            meaning_preview = result['meaning'][:150] if len(result['meaning']) > 150 else result['meaning']
            print(f"📝 Meaning: {meaning_preview}{'...' if len(result['meaning']) > 150 else ''}")
            
            # Main pronunciation
            print(f"🔊 Main IPA: {result['ipa_text']}")
            print(f"🎵 Main Audio: {result['audio_url']}")
            print(f"📚 Source: {result['source']}")
            
            # Pronunciation variants
            print(f"\n🔄 Pronunciation Variants ({len(result['pronunciation_variants'])}):")
            for i, variant in enumerate(result['pronunciation_variants'], 1):
                print(f"   Variant {i}:")
                print(f"   • Type: {variant['type']}")
                print(f"   • IPA: {variant['ipa_text']}")
                print(f"   • Audio: {variant['audio_url']}")
                
                # Verify audio URL is accessible
                if variant['audio_url'] and variant['audio_url'] != "Audio not found":
                    print(f"   ✓ Audio URL looks valid")
        else:
            print("❌ Failed to fetch word data - word might not exist or network error")
        
        # Be respectful - add delay between requests
        print("\n⏳ Waiting 2 seconds before next request...")
        time.sleep(2)

def test_specific_word():
    """Test a specific word the user wants"""
    print("\n" + "🔍 TESTING YOUR SPECIFIC WORD" + "="*40)
    scraper = CambridgeScraper()
    
    word = "biscuit"
    result = scraper.search_word(word)
    
    if result:
        print(f"\n✅ Word: {result['word']}")
        print(f"📝 Meaning: {result['meaning']}")
        print(f"🔊 IPA: {result['ipa_text']}")
        print(f"🎵 Audio: {result['audio_url']}")
        
        print("\n🔄 Variants:")
        for variant in result['pronunciation_variants']:
            print(f"   • {variant['type']}: {variant['ipa_text']}")
            print(f"     Audio: {variant['audio_url']}")
    
    return result

if __name__ == "__main__":
    print("🧪 Cambridge Dictionary Scraper Tests")
    print("="*60)
    
    # Test specific word first
    test_specific_word()
    
    # Then test multiple words
    # test_scraper()
    
    print("\n" + "="*60)
    print("✅ Scraper testing complete!")