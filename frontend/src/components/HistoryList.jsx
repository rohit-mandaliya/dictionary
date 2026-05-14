import { useState, useEffect } from 'react';
import { wordAPI } from '../services/api';
import { useTheme } from '../hooks/useTheme';

const HistoryList = ({ onWordClick, refresh }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentTheme } = useTheme();

  useEffect(() => { fetchHistory(); }, [refresh]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const response = await wordAPI.getSearchHistory(20);
      if (response.data?.success) setHistory(response.data.data || []);
    } catch (err) { console.error('Error fetching history:', err); }
    finally { setLoading(false); }
  };

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="inline-block border-4 p-8"
          style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.border, boxShadow: `4px 4px 0px 0px ${currentTheme.shadow}` }}>
          <div className="w-10 h-10 border-4 rounded-full animate-spin mx-auto mb-4"
            style={{ borderColor: currentTheme.border, borderTopColor: currentTheme.accent1 }}></div>
          <p className="text-lg font-extrabold" style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.text }}>LOADING...</p>
        </div>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="inline-block border-4 p-10"
          style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.border, boxShadow: `6px 6px 0px 0px ${currentTheme.shadow}` }}>
          <p className="text-6xl mb-4">🕐</p>
          <p className="text-xl font-extrabold uppercase" style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.text }}>No History Yet</p>
          <p className="text-base font-semibold mt-2" style={{ fontFamily: "'Lexend Exa', sans-serif", color: currentTheme.textSecondary }}>Your searches will appear here!</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="border-4 p-5 mb-6"
        style={{ backgroundColor: currentTheme.accent3, borderColor: currentTheme.border, boxShadow: `6px 6px 0px 0px ${currentTheme.shadow}` }}>
        <h2 className="text-2xl font-extrabold uppercase"
          style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.badgeText || '#2D3436' }}>🕐 Recent Searches</h2>
      </div>
      <div className="space-y-3">
        {history.map((item) => (
          <button key={item.id} onClick={() => onWordClick(item.word)} className="w-full text-left group">
            <div className="border-4 p-4 hover-lift brutal-transition flex items-center justify-between"
              style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.border, boxShadow: `3px 3px 0px 0px ${currentTheme.shadow}` }}>
              <span className="text-lg font-extrabold uppercase transition-colors"
                style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.text }}>
                {item.word}
              </span>
              <span className="text-sm font-bold border-2 px-3 py-1"
                style={{ fontFamily: "'Lexend Exa', sans-serif", backgroundColor: currentTheme.codeBg, borderColor: currentTheme.border, color: currentTheme.textSecondary }}>
                {new Date(item.searched_at).toLocaleTimeString()}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default HistoryList;