import { useTheme } from '../hooks/useTheme';

const LoadingSpinner = ({ message = 'LOADING...' }) => {
  const { currentTheme } = useTheme();

  return (
    <div className="text-center py-16">
      <div className="inline-block border-4 p-10 animate-popIn"
        style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.border, boxShadow: `8px 8px 0px 0px ${currentTheme.shadow}` }}>
        <div className="mb-6 flex justify-center">
          <span className="text-5xl" style={{ animation: 'wiggle 1s ease-in-out infinite' }}>📖</span>
        </div>
        <div className="inline-block w-14 h-14 border-4 rounded-full animate-spin mb-6"
          style={{ borderColor: currentTheme.border, borderTopColor: currentTheme.accent1, borderRightColor: currentTheme.accent2, borderBottomColor: currentTheme.accent3 }}></div>
        <p className="text-xl font-extrabold tracking-wider"
          style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.text }}>{message}</p>
        <div className="flex justify-center gap-1 mt-3">
          {[0, 1, 2].map((i) => (
            <span key={i} className="w-3 h-3 border-2 rounded-full inline-block"
              style={{ backgroundColor: currentTheme.accent1, borderColor: currentTheme.border, animation: `fadeIn 0.6s ease-in-out ${i * 0.2}s infinite alternate` }}></span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;