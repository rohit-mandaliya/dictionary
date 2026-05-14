import { useTheme } from '../../hooks/useTheme';

const WordMeta = ({ source, createdAt }) => {
  const { currentTheme } = useTheme();
  const formattedDate = createdAt 
    ? new Date(createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'Unknown';

  return (
    <div className="border-t-4 mt-6 pt-5 flex flex-col sm:flex-row justify-between gap-3"
      style={{ borderColor: currentTheme.border }}>
      <span className="text-sm font-bold flex items-center gap-2"
        style={{ fontFamily: "'Lexend Exa', sans-serif", color: currentTheme.textSecondary }}>
        <span>📚</span> Source:{' '}
        <span className="border-2 px-3 py-0.5 uppercase text-xs"
          style={{ fontFamily: "'Paytone One', sans-serif", backgroundColor: currentTheme.accent3, borderColor: currentTheme.border, color: currentTheme.badgeText || '#2D3436' }}>
          {source || 'Unknown'}
        </span>
      </span>
      <span className="text-sm font-bold flex items-center gap-2"
        style={{ fontFamily: "'Lexend Exa', sans-serif", color: currentTheme.textSecondary }}>
        <span>📅</span> Added:{' '}
        <span className="border-2 px-3 py-0.5 text-xs"
          style={{ backgroundColor: currentTheme.surface, borderColor: currentTheme.border, color: currentTheme.text }}>
          {formattedDate}
        </span>
      </span>
    </div>
  );
};

export default WordMeta;