import { useTheme } from '../../hooks/useTheme';

const PronunciationDisplay = ({ ipaText }) => {
  const { currentTheme } = useTheme();
  if (!ipaText) return null;
  const formattedIPA = ipaText.startsWith('/') ? ipaText : `/${ipaText}/`;

  return (
    <div className="border-4 p-5 mb-6"
      style={{ backgroundColor: currentTheme.accent3, borderColor: currentTheme.border, boxShadow: `5px 5px 0px 0px ${currentTheme.shadow}` }}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">🔉</span>
        <span className="text-xs font-extrabold uppercase tracking-wider"
          style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.badgeText || currentTheme.text }}>
          Pronunciation
        </span>
      </div>
      <p className="text-2xl md:text-3xl font-extrabold"
        style={{ fontFamily: "'Lexend Exa', sans-serif", color: currentTheme.badgeText || currentTheme.text }}>
        {formattedIPA}
      </p>
    </div>
  );
};

export default PronunciationDisplay;