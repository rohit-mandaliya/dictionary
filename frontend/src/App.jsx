import { useState, useEffect, useCallback } from 'react';
import { wordAPI } from './services/api';
import useToast from './hooks/useToast';
import { useTheme } from './hooks/useTheme';
import {
  Header, SearchBar, LoadingSpinner, ErrorMessage, EmptyState,
  WordResult, Toast, WordList, HistoryList, ImportWords, ThemeToggle,
} from './components';

function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('search');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const { toast, showToast, hideToast } = useToast();
  const { currentTheme } = useTheme();

  const handleSearch = useCallback(async (searchTerm) => {
    setLoading(true); setError(null); setResult(null); setActiveTab('search');
    try {
      const response = await wordAPI.searchWord(searchTerm);
      if (response.data?.data) {
        setResult(response.data.data);
        showToast(response.data.message || `Found "${searchTerm}"`, 'success');
        setRefreshTrigger(prev => prev + 1);
      } else { setError('No data received for this word'); }
    } catch (err) {
      if (err.response?.status === 404) { setError(`"${searchTerm}" not found.`); showToast(`"${searchTerm}" not found`, 'error'); }
      else if (err.request) { setError('Cannot connect to server.'); showToast('Backend connection failed', 'error'); }
      else { setError('An unexpected error occurred.'); showToast('Something went wrong', 'error'); }
    } finally { setLoading(false); }
  }, [showToast]);

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        document.querySelector('input[type="text"]')?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  const tabs = [
    { id: 'search', icon: '🔍', label: 'Search' },
    { id: 'list', icon: '📚', label: 'All Words' },
    { id: 'history', icon: '🕐', label: 'History' },
    { id: 'import', icon: '📥', label: 'Import' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'list':
        return <WordList onWordClick={(id) => {
          setLoading(true);
          wordAPI.getWordById(id).then(res => {
            if (res.data?.data) { setResult(res.data.data); setActiveTab('search'); }
          }).catch(() => showToast('Failed to load word', 'error')).finally(() => setLoading(false));
        }} refresh={refreshTrigger} />;
      case 'history':
        return <HistoryList onWordClick={(word) => handleSearch(word)} refresh={refreshTrigger} />;
      case 'import':
        return <ImportWords onImportComplete={() => setRefreshTrigger(prev => prev + 1)} showToast={showToast} />;
      default:
        if (loading) return <LoadingSpinner message="Fetching word data..." />;
        if (error && !result) return <ErrorMessage message={error} onRetry={() => setError(null)} />;
        if (result) return <WordResult result={result} />;
        return <EmptyState />;
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: currentTheme.bg }}>
      <Header />
      <ThemeToggle />

      <div className="sticky top-0 z-20 border-b-4"
        style={{ backgroundColor: currentTheme.tabBg, borderColor: currentTheme.border }}>
        <div className="container mx-auto px-4 max-w-3xl">
          <nav className="flex overflow-x-auto">
            {tabs.map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className="brutal-transition px-6 py-4 font-extrabold text-sm uppercase tracking-wider whitespace-nowrap relative"
                style={{
                  fontFamily: "'Paytone One', sans-serif",
                  backgroundColor: activeTab === tab.id ? currentTheme.tabActive : 'transparent',
                  color: currentTheme.text,
                  borderBottom: activeTab === tab.id ? `4px solid ${currentTheme.accent1}` : '4px solid transparent',
                  marginBottom: '-4px',
                }}>
                <span className="mr-2">{tab.icon}</span>{tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        {activeTab === 'search' && <SearchBar onSearch={handleSearch} loading={loading} />}
        {renderContent()}
      </main>

      <Toast toast={toast} onClose={hideToast} />
    </div>
  );
}

export default App;