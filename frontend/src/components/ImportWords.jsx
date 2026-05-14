import { useState, useRef } from 'react';
import { useTheme } from '../hooks/useTheme';

const ImportWords = ({ onImportComplete, showToast }) => {
  const [file, setFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [results, setResults] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);
  const { currentTheme } = useTheme();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.name.endsWith('.csv') || 
          selectedFile.name.endsWith('.xlsx') || 
          selectedFile.name.endsWith('.xls')) {
        setFile(selectedFile);
        setResults(null);
      } else {
        showToast('Please upload CSV or Excel file only', 'error');
      }
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      if (droppedFile.name.endsWith('.csv') || 
          droppedFile.name.endsWith('.xlsx') || 
          droppedFile.name.endsWith('.xls')) {
        setFile(droppedFile);
        setResults(null);
      } else {
        showToast('Please upload CSV or Excel file only', 'error');
      }
    }
  };

  const handleImport = async () => {
    if (!file) return;
    setImporting(true);
    setResults(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/words/import`,
        { method: 'POST', body: formData }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Import failed');
      }

      const data = await response.json();
      setResults(data);
      
      showToast(
        `Imported ${data.created} words (${data.skipped} skipped, ${data.errors} errors)`,
        data.errors > 0 ? 'warning' : 'success'
      );
      
      if (onImportComplete) onImportComplete();
    } catch (err) {
      showToast(err.message || 'Import failed', 'error');
    } finally {
      setImporting(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'created': return { bg: currentTheme.accent2, label: '✅ CREATED', text: currentTheme.buttonText || '#2D3436' };
      case 'skipped': return { bg: currentTheme.accent3, label: '⏭️ SKIPPED', text: currentTheme.badgeText || '#2D3436' };
      case 'error': return { bg: currentTheme.accent1, label: '❌ ERROR', text: '#FFFFFF' };
      default: return { bg: currentTheme.buttonHover, label: status, text: currentTheme.text };
    }
  };

  const getSourceStyle = (source) => {
    switch (source) {
      case 'sheet': return { bg: currentTheme.accent2, text: currentTheme.buttonText || '#2D3436' };
      case 'scraped': return { bg: currentTheme.accent3, text: currentTheme.badgeText || '#2D3436' };
      case 'existing': return { bg: currentTheme.buttonHover, text: currentTheme.textSecondary };
      default: return { bg: currentTheme.buttonHover, text: currentTheme.textSecondary };
    }
  };

  return (
    <div>
      {/* Upload Area */}
      <div className="border-4 mb-8"
        style={{ 
          backgroundColor: currentTheme.cardBg, 
          borderColor: currentTheme.border, 
          boxShadow: `6px 6px 0px 0px ${currentTheme.shadow}` 
        }}>
        
        {/* Header */}
        <div className="border-b-4 px-5 py-3 flex flex-col sm:flex-row justify-between items-center gap-4"
          style={{ backgroundColor: currentTheme.accent3, borderColor: currentTheme.border }}>
          <h2 className="text-xl font-extrabold uppercase"
            style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.badgeText || '#2D3436' }}>
            📥 Import Words
          </h2>
          
          <a 
            href={`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/words/sample-excel`}
            download="sample_words.xlsx"
            className="inline-flex items-center gap-2 px-4 py-2 border-3 font-bold text-xs brutal-transition hover-lift whitespace-nowrap"
            style={{ 
              backgroundColor: currentTheme.surface, 
              borderColor: currentTheme.border,
              color: currentTheme.text,
              boxShadow: `3px 3px 0px 0px ${currentTheme.shadow}`,
            }}
          >
            <span className="text-lg">📊</span> SAMPLE EXCEL
          </a>
        </div>

        {/* Body */}
        <div className="p-6">
          <p className="text-base font-semibold mb-4"
            style={{ fontFamily: "'Lexend Exa', sans-serif", color: currentTheme.textSecondary }}>
            Upload a CSV or Excel file with columns: <strong style={{ color: currentTheme.text }}>word</strong> (required), 
            <strong style={{ color: currentTheme.text }}> meaning</strong> (optional), <strong style={{ color: currentTheme.text }}> pronunciation</strong> (optional)
          </p>

          {/* Sample format */}
          <div className="border-3 p-4 mb-6"
            style={{ backgroundColor: currentTheme.codeBg, borderColor: currentTheme.border }}>
            <p className="text-sm font-bold uppercase mb-2"
              style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.text }}>
              📋 Expected Format:
            </p>
            <pre className="text-sm font-mono overflow-x-auto"
              style={{ color: currentTheme.codeText }}>
{`word,meaning,pronunciation
biscuit,a small flat cake,/ˈbɪs.kɪt/
hello,a greeting,/həˈloʊ/
water,,/ˈwɔːtər/`}
            </pre>
            <p className="text-xs mt-2"
              style={{ color: currentTheme.textSecondary }}>
              Empty cells will be auto-scraped from Cambridge Dictionary
            </p>
          </div>

          {/* Drop Zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="border-4 border-dashed p-10 text-center cursor-pointer transition-all"
            style={{
              borderColor: dragActive ? currentTheme.accent1 : currentTheme.border,
              backgroundColor: dragActive 
                ? `${currentTheme.accent1}15` 
                : currentTheme.codeBg,
              opacity: dragActive ? 1 : 0.8,
            }}>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileChange}
              className="hidden"
            />
            
            {file ? (
              <div>
                <p className="text-4xl mb-3">📄</p>
                <p className="text-lg font-extrabold"
                  style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.text }}>
                  {file.name}
                </p>
                <p className="text-sm mt-1"
                  style={{ color: currentTheme.textSecondary }}>
                  {(file.size / 1024).toFixed(1)} KB
                </p>
                <button
                  onClick={(e) => { e.stopPropagation(); setFile(null); }}
                  className="mt-3 px-4 py-2 border-2 text-sm font-bold transition-colors"
                  style={{ 
                    borderColor: currentTheme.border, 
                    color: currentTheme.text,
                    backgroundColor: currentTheme.surface,
                  }}>
                  Remove
                </button>
              </div>
            ) : (
              <div>
                <p className="text-5xl mb-4">📁</p>
                <p className="text-lg font-extrabold"
                  style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.text }}>
                  Drop your file here
                </p>
                <p className="text-sm mt-1"
                  style={{ color: currentTheme.textSecondary }}>
                  or click to browse
                </p>
              </div>
            )}
          </div>

          {/* Import Button */}
          {file && !importing && (
            <div className="text-center mt-6">
              <button
                onClick={handleImport}
                className="brutal-transition brutal-active px-12 py-4 text-lg font-extrabold uppercase tracking-wider border-4"
                style={{
                  fontFamily: "'Paytone One', sans-serif",
                  backgroundColor: currentTheme.accent2,
                  borderColor: currentTheme.border,
                  color: currentTheme.buttonText || '#2D3436',
                  boxShadow: `5px 5px 0px 0px ${currentTheme.shadow}`,
                }}
              >
                🚀 Start Import
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Importing State */}
      {importing && (
        <div className="border-4 p-8 text-center mb-8 animate-popIn"
          style={{ 
            backgroundColor: currentTheme.cardBg, 
            borderColor: currentTheme.border, 
            boxShadow: `6px 6px 0px 0px ${currentTheme.shadow}` 
          }}>
          <div className="w-16 h-16 border-4 rounded-full animate-spin mx-auto mb-4"
            style={{ borderColor: currentTheme.border, borderTopColor: currentTheme.accent3 }}></div>
          <p className="text-2xl font-extrabold"
            style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.text }}>
            IMPORTING...
          </p>
          <p className="text-base font-semibold mt-2"
            style={{ fontFamily: "'Lexend Exa', sans-serif", color: currentTheme.textSecondary }}>
            This may take a while as we scrape missing data
          </p>
        </div>
      )}

      {/* Results */}
      {results && (
        <div className="border-4 animate-popIn"
          style={{ 
            backgroundColor: currentTheme.cardBg, 
            borderColor: currentTheme.border, 
            boxShadow: `6px 6px 0px 0px ${currentTheme.shadow}` 
          }}>
          
          {/* Results Header */}
          <div className="border-b-4 px-5 py-3"
            style={{ backgroundColor: currentTheme.accent2, borderColor: currentTheme.border }}>
            <h2 className="text-xl font-extrabold uppercase"
              style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.buttonText || '#2D3436' }}>
              📊 Import Results
            </h2>
          </div>

          {/* Summary */}
          <div className="p-5 border-b-3" style={{ borderColor: currentTheme.border }}>
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[120px] border-3 p-4 text-center"
                style={{ 
                  backgroundColor: currentTheme.accent2, 
                  borderColor: currentTheme.border, 
                  boxShadow: `3px 3px 0px 0px ${currentTheme.shadow}`,
                  color: currentTheme.buttonText || '#2D3436',
                }}>
                <p className="text-3xl font-extrabold">{results.created}</p>
                <p className="text-sm font-bold uppercase">Created</p>
              </div>
              <div className="flex-1 min-w-[120px] border-3 p-4 text-center"
                style={{ 
                  backgroundColor: currentTheme.accent3, 
                  borderColor: currentTheme.border, 
                  boxShadow: `3px 3px 0px 0px ${currentTheme.shadow}`,
                  color: currentTheme.badgeText || '#2D3436',
                }}>
                <p className="text-3xl font-extrabold">{results.skipped}</p>
                <p className="text-sm font-bold uppercase">Skipped</p>
              </div>
              <div className="flex-1 min-w-[120px] border-3 p-4 text-center"
                style={{ 
                  backgroundColor: currentTheme.accent1, 
                  borderColor: currentTheme.border, 
                  boxShadow: `3px 3px 0px 0px ${currentTheme.shadow}`,
                  color: '#FFFFFF',
                }}>
                <p className="text-3xl font-extrabold">{results.errors}</p>
                <p className="text-sm font-bold uppercase">Errors</p>
              </div>
            </div>
          </div>

          {/* Detailed Results */}
          <div className="p-5 max-h-96 overflow-y-auto">
            <div className="space-y-2">
              {results.results?.map((item, index) => {
                const statusStyle = getStatusStyle(item.status);
                const meaningStyle = getSourceStyle(item.meaning_source);
                const pronStyle = getSourceStyle(item.pronunciation_source);
                
                return (
                  <div key={index} className="border-3 p-3 flex items-center gap-3 flex-wrap"
                    style={{ 
                      backgroundColor: statusStyle.bg + '20',
                      borderColor: currentTheme.border,
                    }}>
                    <span className="text-lg" style={{ color: statusStyle.text }}>{statusStyle.label}</span>
                    <span className="font-extrabold uppercase flex-1"
                      style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.text }}>
                      {item.word}
                    </span>
                    <div className="flex gap-2 flex-wrap">
                      <span className="text-xs font-bold px-2 py-1 border-2"
                        style={{ 
                          backgroundColor: meaningStyle.bg, 
                          borderColor: currentTheme.border,
                          color: meaningStyle.text,
                        }}>
                        Meaning: {item.meaning_source}
                      </span>
                      <span className="text-xs font-bold px-2 py-1 border-2"
                        style={{ 
                          backgroundColor: pronStyle.bg, 
                          borderColor: currentTheme.border,
                          color: pronStyle.text,
                        }}>
                        Pron: {item.pronunciation_source}
                      </span>
                    </div>
                    {item.message && (
                      <span className="text-xs w-full"
                        style={{ color: currentTheme.textSecondary }}>
                        {item.message}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImportWords;