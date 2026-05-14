import { useState, useEffect, useRef } from 'react';
import { useTheme } from '../hooks/useTheme';
import { useDebounce } from '../hooks/useDebounce';
import { wordAPI } from '../services/api';

const SearchBar = ({ onSearch, loading }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const { currentTheme } = useTheme();
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const suggestionsRef = useRef(null);
  const skipNextFetch = useRef(false);

  // Fetch suggestions when debounced search term changes
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (skipNextFetch.current) {
        skipNextFetch.current = false;
        return;
      }

      if (debouncedSearchTerm.trim().length > 0) {
        try {
          const response = await wordAPI.getSuggestions(debouncedSearchTerm.trim());
          if (response.data.success) {
            setSuggestions(response.data.data);
            // Only show suggestions if we have results
            if (response.data.data.length > 0) {
              setShowSuggestions(true);
            } else {
              setShowSuggestions(false);
            }
          }
        } catch (error) {
          console.error('Error fetching suggestions:', error);
          setSuggestions([]);
          setShowSuggestions(false);
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    };

    fetchSuggestions();
  }, [debouncedSearchTerm]);

  // Handle clicks outside of suggestions
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const triggerSearch = (word) => {
    if (!word.trim()) return;
    skipNextFetch.current = true;
    setShowSuggestions(false);
    setSuggestions([]);
    onSearch(word.trim());
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    triggerSearch(searchTerm);
  };

  const handleKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === 'Enter') {
      if (selectedIndex >= 0) {
        e.preventDefault();
        const selectedWord = suggestions[selectedIndex].word;
        setSearchTerm(selectedWord);
        triggerSearch(selectedWord);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (word) => {
    setSearchTerm(word);
    triggerSearch(word);
  };

  return (
    <form onSubmit={handleSubmit} className="mb-10 relative">
      <div className="flex flex-col sm:flex-row gap-0">
        <div className="flex-1 relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl pointer-events-none opacity-30">🔍</span>
          <input 
            type="text" 
            value={searchTerm} 
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setSelectedIndex(-1);
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => searchTerm.trim() && setSuggestions.length > 0 && setShowSuggestions(true)}
            placeholder="Type any word... (e.g., biscuit, serendipity)"
            className="w-full pl-12 pr-6 py-5 text-lg font-semibold border-4 focus:outline-none disabled:cursor-not-allowed"
            style={{
              fontFamily: "'Lexend Exa', sans-serif", 
              backgroundColor: currentTheme.inputBg,
              borderColor: currentTheme.border, 
              color: currentTheme.text,
              boxShadow: `4px 4px 0px 0px ${currentTheme.shadow}`,
            }}
            disabled={loading} 
            autoFocus 
          />

          {/* Suggestions Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div 
              ref={suggestionsRef}
              className="absolute left-0 right-0 z-50 mt-2 border-4 overflow-hidden"
              style={{
                backgroundColor: currentTheme.cardBg,
                borderColor: currentTheme.border,
                boxShadow: `6px 6px 0px 0px ${currentTheme.shadow}`,
              }}
            >
              {suggestions.map((item, index) => (
                <div
                  key={item.id}
                  onClick={() => handleSuggestionClick(item.word)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className="px-6 py-3 cursor-pointer border-b-2 last:border-b-0 brutal-transition"
                  style={{
                    fontFamily: "'Lexend Exa', sans-serif",
                    backgroundColor: selectedIndex === index ? currentTheme.accent1 : 'transparent',
                    color: selectedIndex === index ? '#000' : currentTheme.text,
                    borderColor: currentTheme.border,
                  }}
                >
                  <span className="font-bold">{item.word}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <button type="submit" disabled={loading || !searchTerm.trim()}
          className="brutal-transition brutal-active px-10 py-5 text-lg font-extrabold uppercase tracking-wider border-4 sm:border-l-0 disabled:cursor-not-allowed"
          style={{
            fontFamily: "'Paytone One', sans-serif", 
            backgroundColor: loading ? currentTheme.buttonHover : currentTheme.accent3,
            borderColor: currentTheme.border, 
            color: currentTheme.buttonText || '#2D3436',
            boxShadow: `4px 4px 0px 0px ${currentTheme.shadow}`,
          }}>
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="inline-block w-5 h-5 border-3 border-current border-t-transparent rounded-full animate-spin"></span>
              ...
            </span>
          ) : (
            <span className="flex items-center gap-2">SEARCH <span className="text-xl">→</span></span>
          )}
        </button>
      </div>

      <p className="mt-2 text-xs font-semibold text-center"
        style={{ fontFamily: "'Lexend Exa', sans-serif", color: currentTheme.textSecondary }}>
        Press <kbd style={{ padding: '2px 6px', backgroundColor: currentTheme.kbdBg, border: `2px solid ${currentTheme.kbdBorder}`, borderRadius: '4px', color: currentTheme.kbdText }}>/</kbd> to focus search
      </p>
    </form>
  );
};

export default SearchBar;