import { useTheme } from '../../hooks/useTheme';

const WordHeader = ({ word }) => {
  const { currentTheme } = useTheme();

  return (
    <div className="flex items-center gap-3 mb-8">
      <span className="text-3xl">📖</span>
      <h2 className="text-4xl md:text-5xl font-extrabold uppercase tracking-tight"
        style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.text }}>
        {word}
      </h2>
      <span className="flex-1 h-1 border-2 hidden sm:block"
        style={{ backgroundColor: currentTheme.accent3, borderColor: currentTheme.border }}></span>
    </div>
  );
};

export default WordHeader;