import { useTheme } from '../hooks/useTheme';

const ErrorMessage = ({ message, onRetry }) => {
  const { currentTheme } = useTheme();

  return (
    <div className="border-4 mb-8 animate-popIn"
      style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.border, boxShadow: `6px 6px 0px 0px ${currentTheme.shadow}` }}>
      
      <div className="border-b-4 px-5 py-3 flex items-center gap-3"
        style={{ backgroundColor: currentTheme.errorBg, borderColor: currentTheme.border }}>
        <span className="text-2xl" style={{ animation: 'wiggle 0.5s ease-in-out' }}>❌</span>
        <span className="text-lg font-extrabold uppercase tracking-wider"
          style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.errorText }}>Oops! Error</span>
      </div>

      <div className="px-5 py-5">
        <p className="text-base font-semibold mb-4"
          style={{ fontFamily: "'Lexend Exa', sans-serif", color: currentTheme.text }}>{message}</p>
        <div className="flex gap-3">
          {onRetry && (
            <button onClick={onRetry}
              className="brutal-transition brutal-active px-6 py-3 border-3 font-extrabold uppercase tracking-wider text-sm"
              style={{ fontFamily: "'Paytone One', sans-serif", backgroundColor: currentTheme.accent2, borderColor: currentTheme.border, color: currentTheme.buttonText || '#2D3436', boxShadow: `3px 3px 0px 0px ${currentTheme.shadow}` }}>
              🔄 Try Again
            </button>
          )}
          <button onClick={() => window.location.reload()}
            className="brutal-transition brutal-active px-6 py-3 border-3 font-extrabold uppercase tracking-wider text-sm"
            style={{ fontFamily: "'Paytone One', sans-serif", backgroundColor: currentTheme.surface, borderColor: currentTheme.border, color: currentTheme.text, boxShadow: `3px 3px 0px 0px ${currentTheme.shadow}` }}>
            🏠 Go Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default ErrorMessage;