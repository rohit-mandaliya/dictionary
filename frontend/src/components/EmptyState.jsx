import { useTheme } from '../hooks/useTheme';

const EmptyState = () => {
  const { currentTheme } = useTheme();
  const suggestions = ['biscuit', 'hello', 'water', 'pronunciation', 'dictionary', 'serendipity'];
  const colors = [currentTheme.accent1, currentTheme.accent2, currentTheme.accent3];

  return (
    <div className="text-center py-12">
      <div className="inline-block border-4 p-10 md:p-12 animate-popIn"
        style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.border, boxShadow: `10px 10px 0px 0px ${currentTheme.shadow}` }}>
        
        <div className="flex justify-center gap-4 mb-6">
          <span className="text-4xl" style={{ animation: 'floatIcon 3s ease-in-out 0s infinite' }}>📖</span>
          <span className="text-5xl" style={{ animation: 'floatIcon 3s ease-in-out 0.5s infinite' }}>📚</span>
          <span className="text-4xl" style={{ animation: 'floatIcon 3s ease-in-out 1s infinite' }}>✏️</span>
        </div>
        
        <h3 className="text-2xl md:text-3xl font-extrabold mb-3"
          style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.text }}>READY TO EXPLORE?</h3>
        
        <p className="text-base font-semibold mb-8"
          style={{ fontFamily: "'Lexend Exa', sans-serif", color: currentTheme.textSecondary }}>
          Search for any English word to discover its meaning & pronunciation
        </p>
        
        <div className="flex flex-wrap justify-center gap-3">
          {suggestions.map((word, index) => (
            <span key={index} className="px-5 py-2 text-sm font-bold border-3 hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all cursor-default"
              style={{ fontFamily: "'Lexend Exa', sans-serif", backgroundColor: colors[index % 3], borderColor: currentTheme.border, color: currentTheme.buttonText || '#2D3436', boxShadow: `3px 3px 0px 0px ${currentTheme.shadow}` }}>
              {word}
            </span>
          ))}
        </div>

        <p className="mt-8 text-lg" style={{ color: currentTheme.textSecondary, animation: 'floatIcon 2s ease-in-out 0s infinite' }}>
          ⬆️ Type above to start!
        </p>
      </div>
    </div>
  );
};

export default EmptyState;