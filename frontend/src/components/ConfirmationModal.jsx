import { useTheme } from '../hooks/useTheme';

const ConfirmationModal = ({ isOpen, title, message, onConfirm, onCancel, confirmText = 'Delete', cancelText = 'Cancel', type = 'danger' }) => {
  const { currentTheme } = useTheme();

  if (!isOpen) return null;

  const accentColor = type === 'danger' ? currentTheme.accent1 : currentTheme.accent2;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
         onClick={(e) => e.stopPropagation()}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black opacity-60 backdrop-blur-sm" onClick={onCancel}></div>
      
      {/* Modal Content */}
      <div className="relative z-10 w-full max-w-md border-4 animate-popIn"
        style={{ 
          backgroundColor: currentTheme.cardBg, 
          borderColor: currentTheme.border, 
          boxShadow: `12px 12px 0px 0px ${currentTheme.shadow}` 
        }}>
        
        {/* Header */}
        <div className="border-b-4 p-5 flex items-center gap-4"
          style={{ backgroundColor: accentColor, borderColor: currentTheme.border }}>
          <span className="text-3xl">⚠️</span>
          <h3 className="text-2xl font-extrabold uppercase tracking-tight"
            style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.buttonText || '#2D3436' }}>
            {title}
          </h3>
        </div>

        {/* Body */}
        <div className="p-8">
          <p className="text-lg font-semibold leading-relaxed"
            style={{ fontFamily: "'Lexend Exa', sans-serif", color: currentTheme.text }}>
            {message}
          </p>
        </div>

        {/* Footer */}
        <div className="p-6 pt-0 flex flex-col sm:flex-row gap-4">
          <button onClick={onConfirm}
            className="flex-1 brutal-transition brutal-active py-4 text-lg font-extrabold uppercase tracking-widest border-4"
            style={{ 
              backgroundColor: accentColor, 
              borderColor: currentTheme.border, 
              color: currentTheme.buttonText || '#2D3436',
              boxShadow: `4px 4px 0px ${currentTheme.shadow}`
            }}>
            {confirmText}
          </button>
          <button onClick={onCancel}
            className="flex-1 brutal-transition brutal-active py-4 text-lg font-extrabold uppercase tracking-widest border-4"
            style={{ 
              backgroundColor: currentTheme.surface, 
              borderColor: currentTheme.border, 
              color: currentTheme.text,
              boxShadow: `4px 4px 0px ${currentTheme.shadow}`
            }}>
            {cancelText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
