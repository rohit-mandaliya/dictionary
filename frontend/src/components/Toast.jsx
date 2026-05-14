import { useEffect } from 'react';
import { useTheme } from '../hooks/useTheme';

const Toast = ({ toast, onClose }) => {
  const { currentTheme } = useTheme();

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => onClose(), 3500);
      return () => clearTimeout(timer);
    }
  }, [toast, onClose]);

  if (!toast) return null;

  const typeConfig = {
    success: { icon: '✅', label: 'SUCCESS!' },
    error: { icon: '❌', label: 'ERROR!' },
    info: { icon: 'ℹ️', label: 'INFO' },
    warning: { icon: '⚠️', label: 'WARNING!' },
  };

  const config = typeConfig[toast.type] || typeConfig.info;

  return (
    <div className="fixed top-5 right-5 z-50 animate-slideIn max-w-sm w-full">
      <div className="border-4"
        style={{ backgroundColor: currentTheme.surface, borderColor: currentTheme.border, boxShadow: `8px 8px 0px 0px ${currentTheme.shadow}` }}>
        
        <div className="flex items-center gap-3 px-4 py-3 border-b-4"
          style={{ backgroundColor: currentTheme[toast.type === 'success' ? 'successBg' : toast.type === 'error' ? 'errorBg' : 'warningBg'] || currentTheme.accent3, borderColor: currentTheme.border }}>
          <span className="text-2xl">{config.icon}</span>
          <h4 className="text-base font-extrabold uppercase tracking-wider flex-1"
            style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.errorText || currentTheme.buttonText || '#2D3436' }}>
            {config.label}
          </h4>
          <button onClick={onClose}
            className="w-8 h-8 flex items-center justify-center border-2 font-extrabold text-sm transition-colors"
            style={{ borderColor: currentTheme.border, backgroundColor: currentTheme.surface, color: currentTheme.text }}>
            ✕
          </button>
        </div>
        
        <div className="px-4 py-3">
          <p className="text-sm font-semibold" style={{ fontFamily: "'Lexend Exa', sans-serif", color: currentTheme.text }}>
            {toast.message}
          </p>
        </div>
        
        <div className="h-1.5" style={{ backgroundColor: currentTheme.buttonHover }}>
          <div className="h-full animate-shrink" style={{ backgroundColor: currentTheme.accent1 }}></div>
        </div>
      </div>
    </div>
  );
};

export default Toast;