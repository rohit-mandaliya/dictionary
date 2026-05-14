import { useTheme } from '../hooks/useTheme';

const Header = () => {
  const { currentTheme } = useTheme();

  const floatingIcons = [
    { icon: '📖', x: '5%', y: '20%', size: 'text-2xl', rotate: '-12deg', delay: '0s' },
    { icon: '📚', x: '12%', y: '65%', size: 'text-3xl', rotate: '8deg', delay: '0.5s' },
    { icon: '✏️', x: '85%', y: '15%', size: 'text-2xl', rotate: '15deg', delay: '1s' },
    { icon: '🔖', x: '92%', y: '70%', size: 'text-xl', rotate: '-20deg', delay: '0.3s' },
    { icon: '📝', x: '22%', y: '85%', size: 'text-2xl', rotate: '-5deg', delay: '0.8s' },
    { icon: '📕', x: '78%', y: '50%', size: 'text-3xl', rotate: '10deg', delay: '1.2s' },
    { icon: '🔤', x: '35%', y: '10%', size: 'text-xl', rotate: '-15deg', delay: '0.6s' },
    { icon: '🎯', x: '65%', y: '80%', size: 'text-2xl', rotate: '22deg', delay: '0.4s' },
  ];

  return (
    <header className="relative overflow-hidden border-b-4"
      style={{ backgroundColor: currentTheme.headerBg, borderColor: currentTheme.border }}>
      
      <div className="absolute inset-0 pointer-events-none">
        {floatingIcons.map((item, index) => (
          <div key={index} className={`absolute ${item.size}`}
            style={{
              left: item.x, top: item.y, transform: `rotate(${item.rotate})`,
              animation: `floatIcon 3s ease-in-out ${item.delay} infinite`,
              opacity: 0.25, filter: 'drop-shadow(2px 2px 0px rgba(0,0,0,0.2))',
            }}>
            {item.icon}
          </div>
        ))}
      </div>

      <div className="relative z-10 container mx-auto px-4 max-w-3xl py-10">
        <div className="flex items-center justify-center gap-4 md:gap-6">
          <div className="hidden sm:flex flex-col items-center gap-0" style={{ animation: 'floatIcon 2s ease-in-out 0s infinite' }}>
            <div className="w-10 h-10 border-3 flex items-center justify-center"
              style={{ backgroundColor: currentTheme.accent1, borderColor: currentTheme.border, boxShadow: `3px 3px 0px ${currentTheme.shadow}`, transform: 'rotate(-5deg)' }}>
              <span className="text-xl">📖</span>
            </div>
            <div className="w-12 h-10 border-3 flex items-center justify-center -mt-1"
              style={{ backgroundColor: currentTheme.accent2, borderColor: currentTheme.border, boxShadow: `3px 3px 0px ${currentTheme.shadow}`, transform: 'rotate(3deg)' }}>
              <span className="text-xl">📚</span>
            </div>
          </div>

          <div className="text-center">
            <div className="inline-block mb-2">
              <span className="px-4 py-1 text-xs font-extrabold uppercase tracking-widest border-3"
                style={{ fontFamily: "'Paytone One', sans-serif", backgroundColor: currentTheme.accent3, borderColor: currentTheme.border, color: currentTheme.badgeText, boxShadow: `3px 3px 0px ${currentTheme.shadow}` }}>
                📖 Your Personal Dictionary
              </span>
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold leading-none tracking-tight"
              style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.text, textShadow: `3px 3px 0px ${currentTheme.shadow}20` }}>
              <span style={{ color: currentTheme.accent1 }}>DICT</span>
              <span style={{ color: currentTheme.accent2 }}>ION</span>
              <span style={{ color: currentTheme.accent3 }}>ARY</span>
            </h1>
            <div className="flex items-center justify-center gap-3 mt-3">
              <div className="w-6 h-0.5" style={{ backgroundColor: currentTheme.textSecondary }}></div>
              <p className="text-base md:text-lg font-semibold"
                style={{ fontFamily: "'Lexend Exa', sans-serif", color: currentTheme.textSecondary }}>
                Search. Listen. Learn.
              </p>
              <div className="w-6 h-0.5" style={{ backgroundColor: currentTheme.textSecondary }}></div>
            </div>
          </div>

          <div className="hidden sm:flex flex-col items-center gap-1" style={{ animation: 'floatIcon 2.5s ease-in-out 0.5s infinite' }}>
            <div className="w-8 h-8 border-3 flex items-center justify-center"
              style={{ backgroundColor: currentTheme.accent3, borderColor: currentTheme.border, boxShadow: `3px 3px 0px ${currentTheme.shadow}`, transform: 'rotate(12deg)' }}>
              <span className="text-lg">✏️</span>
            </div>
            <div className="w-10 h-8 border-3 flex items-center justify-center"
              style={{ backgroundColor: currentTheme.surface, borderColor: currentTheme.border, boxShadow: `3px 3px 0px ${currentTheme.shadow}`, transform: 'rotate(-8deg)' }}>
              <span className="text-lg">🔤</span>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex h-2" style={{ borderTop: `2px solid ${currentTheme.border}` }}>
        <div className="flex-[2]" style={{ backgroundColor: currentTheme.accent1 }}></div>
        <div className="flex-1" style={{ backgroundColor: currentTheme.accent3 }}></div>
        <div className="flex-[2]" style={{ backgroundColor: currentTheme.accent2 }}></div>
        <div className="flex-1" style={{ backgroundColor: currentTheme.surface, borderLeft: `2px solid ${currentTheme.border}` }}></div>
      </div>

      <style>{`@keyframes floatIcon { 0%,100%{transform:translateY(0px)} 50%{transform:translateY(-8px)} }`}</style>
    </header>
  );
};

export default Header;