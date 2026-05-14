import { useTheme } from '../../hooks/useTheme';

const MeaningDisplay = ({ meaning }) => {
  const { currentTheme } = useTheme();
  if (!meaning) return null;

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">📝</span>
        <span className="text-xs font-extrabold uppercase tracking-wider"
          style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.textSecondary }}>
          Meaning
        </span>
      </div>
      <div className="border-4 p-5"
        style={{ backgroundColor: currentTheme.surface, borderColor: currentTheme.border, boxShadow: `4px 4px 0px 0px ${currentTheme.shadow}` }}>
        <p className="text-base md:text-lg font-semibold leading-relaxed"
          style={{ fontFamily: "'Lexend Exa', sans-serif", color: currentTheme.text }}>
          {meaning}
        </p>
      </div>
    </div>
  );
};

export default MeaningDisplay;