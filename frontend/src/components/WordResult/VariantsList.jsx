import { useTheme } from '../../hooks/useTheme';
import AudioPlayer from './AudioPlayer';

const VariantsList = ({ variants }) => {
  const { currentTheme } = useTheme();
  if (!variants || variants.length === 0) return null;

  const getFlag = (type) => {
    switch (type?.toUpperCase()) {
      case 'UK': return '🇬🇧';
      case 'US': return '🇺🇸';
      default: return '🌐';
    }
  };

  const getBgColor = (type, index) => {
    return index % 2 === 0 ? currentTheme.variantBg1 : currentTheme.variantBg2;
  };

  const getAccentColor = (type) => {
    switch (type?.toUpperCase()) {
      case 'UK': return currentTheme.accent1;  // Orange/Blue
      case 'US': return currentTheme.accent2;  // Green
      default: return currentTheme.accent3;     // Yellow/Purple
    }
  };

  return (
    <div className="border-t-4 pt-6 mt-6" style={{ borderColor: currentTheme.border }}>
      <h3 className="text-xl font-extrabold mb-5 flex items-center gap-2 uppercase tracking-wider"
        style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.text }}>
        <span>🔄</span> Pronunciation Variants
      </h3>
      
      <div className="space-y-4">
        {variants.map((variant, index) => (
          <div key={index} 
            className="border-4 hover-lift brutal-transition"
            style={{ 
              backgroundColor: currentTheme.cardBg, 
              borderColor: currentTheme.border, 
              boxShadow: `4px 4px 0px 0px ${currentTheme.shadow}` 
            }}>
            
            {/* Variant Header */}
            <div className="px-5 py-3 border-b-4 flex items-center justify-between flex-wrap gap-3"
              style={{ 
                backgroundColor: getBgColor(variant.type, index), 
                borderColor: currentTheme.border 
              }}>
              
              {/* Left: Flag + Type */}
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 flex items-center justify-center border-2 flex-shrink-0"
                  style={{ 
                    backgroundColor: currentTheme.surface, 
                    borderColor: currentTheme.border,
                    boxShadow: `2px 2px 0px 0px ${currentTheme.shadow}`,
                    fontSize: '1.3rem',
                  }}>
                  {getFlag(variant.type)}
                </span>
                <div>
                  <span className="text-lg font-extrabold block leading-tight"
                    style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.text }}>
                    {variant.type} English
                  </span>
                  <span className="text-xs font-semibold"
                    style={{ color: currentTheme.textSecondary }}>
                    {variant.type === 'UK' ? 'British' : variant.type === 'US' ? 'American' : 'International'} pronunciation
                  </span>
                </div>
              </div>
              
              {/* Right: IPA Badge */}
              {variant.ipa_text && (
                <span className="text-sm font-bold border-2 px-4 py-2 flex-shrink-0"
                  style={{ 
                    fontFamily: "'Lexend Exa', sans-serif", 
                    backgroundColor: getAccentColor(variant.type),
                    borderColor: currentTheme.border, 
                    color: currentTheme.badgeText || '#1A1A1A',
                    boxShadow: `2px 2px 0px 0px ${currentTheme.shadow}`,
                  }}>
                  {variant.ipa_text}
                </span>
              )}
            </div>

            {/* Variant Body with Audio Player */}
            <div className="p-4">
              {variant.audio_url ? (
                <AudioPlayer 
                  audioUrl={variant.audio_url} 
                  label={`${variant.type} Pronunciation`} 
                />
              ) : (
                <div className="flex items-center gap-3 py-2"
                  style={{ color: currentTheme.textSecondary }}>
                  <span className="text-lg">🔇</span>
                  <p className="text-sm font-semibold"
                    style={{ fontFamily: "'Lexend Exa', sans-serif" }}>
                    No audio available for {variant.type} pronunciation
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VariantsList;