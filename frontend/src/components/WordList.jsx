import { useState, useEffect } from 'react';
import { wordAPI } from '../services/api';
import WordCard from './WordCard';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';
import { useTheme } from '../hooks/useTheme';

const WordList = ({ onWordClick, refresh }) => {
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const { currentTheme } = useTheme();
  const WORDS_PER_PAGE = 10;

  const fetchWords = async (pageNum = 0) => {
    setLoading(true); setError(null);
    try {
      const skip = pageNum * WORDS_PER_PAGE;
      const response = await wordAPI.getAllWords(skip, WORDS_PER_PAGE);
      if (response.data?.success) {
        if (pageNum === 0) setWords(response.data.data || []);
        else setWords(prev => [...prev, ...(response.data.data || [])]);
        setTotal(response.data.total || 0);
        setHasMore((pageNum + 1) * WORDS_PER_PAGE < (response.data.total || 0));
      }
    } catch (err) { setError('Failed to load words'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchWords(0); setPage(0); }, [refresh]);

  const handleDelete = async (wordId) => {
    try {
      await wordAPI.deleteWord(wordId);
      setWords(prev => prev.filter(w => w.id !== wordId));
      setTotal(prev => prev - 1);
    } catch (err) { alert('Failed to delete word'); }
  };

  if (loading && words.length === 0) return <LoadingSpinner message="Loading words..." />;

  return (
    <div>
      <div className="border-4 p-5 mb-8 flex items-center justify-between flex-wrap gap-3"
        style={{ backgroundColor: currentTheme.accent2, borderColor: currentTheme.border, boxShadow: `6px 6px 0px 0px ${currentTheme.shadow}` }}>
        <h2 className="text-2xl font-extrabold uppercase"
          style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.buttonText || '#2D3436' }}>📚 Word Collection</h2>
        <span className="text-base font-extrabold border-3 px-4 py-1"
          style={{ fontFamily: "'Paytone One', sans-serif", backgroundColor: currentTheme.surface, borderColor: currentTheme.border, color: currentTheme.text }}>
          {total} {total === 1 ? 'WORD' : 'WORDS'}
        </span>
      </div>
      {error && <ErrorMessage message={error} onRetry={() => fetchWords(0)} />}
      {words.length === 0 && !loading ? (
        <div className="text-center py-16">
          <div className="inline-block border-4 p-10"
            style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.border, boxShadow: `6px 6px 0px 0px ${currentTheme.shadow}` }}>
            <p className="text-6xl mb-4">📭</p>
            <p className="text-xl font-extrabold uppercase" style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.text }}>No words saved yet</p>
            <p className="text-base font-semibold mt-2" style={{ fontFamily: "'Lexend Exa', sans-serif", color: currentTheme.textSecondary }}>Search for a word to add it!</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {words.map((word) => <WordCard key={word.id} word={word} onDelete={handleDelete} onClick={onWordClick} />)}
        </div>
      )}
      {hasMore && words.length > 0 && (
        <div className="text-center mt-8">
          <button onClick={() => { const np = page + 1; setPage(np); fetchWords(np); }} disabled={loading}
            className="brutal-transition brutal-active px-10 py-4 text-lg font-extrabold uppercase tracking-wider border-4 disabled:opacity-50"
            style={{ fontFamily: "'Paytone One', sans-serif", backgroundColor: currentTheme.accent3, borderColor: currentTheme.border, color: currentTheme.buttonText || '#2D3436', boxShadow: `5px 5px 0px 0px ${currentTheme.shadow}` }}>
            {loading ? 'LOADING...' : `LOAD MORE (${total - words.length} LEFT)`}
          </button>
        </div>
      )}
    </div>
  );
};

export default WordList;