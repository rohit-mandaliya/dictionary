import { useState, useRef } from 'react';
import { useTheme } from '../../hooks/useTheme';

const AudioPlayer = ({ audioUrl, label = 'Audio Pronunciation' }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);
  const { currentTheme } = useTheme();
  
  if (!audioUrl) return null;

  const handleTogglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
  };

  return (
    <div className="border-4 p-4 mb-6 brutal-transition"
      style={{ 
        backgroundColor: currentTheme.cardBg, 
        borderColor: currentTheme.border, 
        boxShadow: `5px 5px 0px 0px ${currentTheme.shadow}` 
      }}>
      
      {/* Clickable row */}
      <button
        onClick={handleTogglePlay}
        className="w-full flex items-center gap-4 cursor-pointer brutal-transition hover:translate-x-[-2px] hover:translate-y-[-2px]"
        style={{ background: 'none', border: 'none', padding: 0 }}
      >
        {/* Play/Pause icon container */}
        <div 
          className="w-14 h-14 flex items-center justify-center border-3 flex-shrink-0 brutal-transition"
          style={{ 
            backgroundColor: isPlaying ? currentTheme.accent2 : currentTheme.accent3,
            borderColor: currentTheme.border,
            boxShadow: `3px 3px 0px 0px ${currentTheme.shadow}`,
          }}
        >
          <span className="text-2xl" style={{ color: currentTheme.badgeText || '#1A1A1A' }}>
            {isPlaying ? '⏸️' : '▶️'}
          </span>
        </div>

        {/* Label and status */}
        <div className="flex-1 text-left">
          <span className="text-xs font-extrabold uppercase tracking-wider block"
            style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.textSecondary }}>
            {label}
          </span>
          <span className="text-sm font-bold"
            style={{ 
              fontFamily: "'Lexend Exa', sans-serif", 
              color: isPlaying ? currentTheme.accent2 : currentTheme.text,
              animation: isPlaying ? 'wiggle 0.5s ease-in-out infinite' : 'none'
            }}>
            {isPlaying ? '● NOW PLAYING' : 'Click to play'}
          </span>
        </div>

        {/* Sound wave bars when playing */}
        {isPlaying && (
          <div className="flex items-end gap-1 h-8 flex-shrink-0">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="w-1.5 rounded-full"
                style={{
                  backgroundColor: currentTheme.accent2,
                  height: `${12 + Math.random() * 20}px`,
                  animation: `floatIcon 0.5s ease-in-out ${i * 0.15}s infinite alternate`,
                }}
              ></div>
            ))}
          </div>
        )}
      </button>

      {/* Hidden audio element */}
      <audio
        ref={audioRef}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={handleEnded}
        className="hidden"
      >
        <source src={audioUrl} type="audio/mpeg" />
      </audio>
    </div>
  );
};

export default AudioPlayer;