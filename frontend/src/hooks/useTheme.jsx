import { useState, useEffect, createContext, useContext } from 'react';

const ThemeContext = createContext();

export const themes = {
  light: {
    name: 'light',
    bg: '#FFF7E6',
    surface: '#FFFFFF',
    border: '#2D3436',
    text: '#2D3436',
    textSecondary: '#2D343680',
    accent1: '#FF6B6B',
    accent2: '#4ECDC4',
    accent3: '#FFD700',
    headerBg: '#FFF7E6',
    tabBg: '#FFFFFF',
    tabActive: '#FFD700',
    shadow: '#2D3436',
    inputBg: '#FFFFFF',
    cardBg: '#FFFFFF',
    variantBg1: '#FF6B6B20',
    variantBg2: '#4ECDC420',
    badgeBg: '#FFD700',
    badgeText: '#2D3436',
    buttonHover: '#E8E8E8',
    errorBg: '#FF6B6B',
    errorText: '#2D3436',
    successBg: '#4ECDC4',
    warningBg: '#FFD700',
    codeBg: '#F5F5F5',
    codeText: '#2D3436',
    kbdBg: '#FFFFFF',
    kbdBorder: '#2D343620',
    kbdText: '#FF6B6B',
  },
  dark: {
    name: 'dark',
    bg: '#0D1117',
    surface: '#161B22',
    border: '#30363D',
    text: '#E6EDF3',
    textSecondary: '#8B949E',
    accent1: '#58A6FF',
    accent2: '#3FB950',
    accent3: '#F9F4DA',
    headerBg: '#0D1117',
    tabBg: '#161B22',
    tabActive: '#1F2937',
    shadow: '#00000080',
    inputBg: '#0D1117',
    cardBg: '#161B22',
    variantBg1: '#58A6FF20',
    variantBg2: '#3FB95020',
    badgeBg: '#F9F4DA20',
    badgeText: '#2d3436fc',
    buttonHover: '#21262D',
    errorBg: '#DA3633',
    errorText: '#FFFFFF',
    successBg: '#238636',
    warningBg: '#D29922',
    codeBg: '#0D1117',
    codeText: '#E6EDF3',
    kbdBg: '#161B22',
    kbdBorder: '#30363D',
    kbdText: '#58A6FF',
  }
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('dictionary-theme') || 'light';
    }
    return 'light';
  });

  useEffect(() => {
    localStorage.setItem('dictionary-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const currentTheme = themes[theme];

  return (
    <ThemeContext.Provider value={{ theme, currentTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};