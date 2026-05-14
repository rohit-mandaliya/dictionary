import { useTheme } from '../hooks/useTheme';

const ThemeToggle = () => {
  const { theme, toggleTheme, currentTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="fixed top-4 right-4 z-50 brutal-transition brutal-active"
      style={{
        fontFamily: "'Paytone One', sans-serif",
        fontWeight: 800,
        fontSize: '13px',
        padding: '10px 16px',
        border: '3px solid',
        borderColor: currentTheme.border,
        backgroundColor: currentTheme.surface,
        color: currentTheme.text,
        boxShadow: `4px 4px 0px 0px ${currentTheme.shadow}`,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      <span className="text-lg">{theme === 'light' ? '🌙' : '☀️'}</span>
      <span className="hidden sm:inline">{theme === 'light' ? 'DARK' : 'LIGHT'}</span>
    </button>
  );
};

export default ThemeToggle;