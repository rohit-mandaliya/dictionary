import { useState } from 'react';
import { useTheme } from '../hooks/useTheme';
import ConfirmationModal from './ConfirmationModal';

const WordCard = ({ word, onDelete, onClick }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { currentTheme } = useTheme();

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    setIsModalOpen(true);
  };

  const handleConfirmDelete = () => {
    onDelete(word.id);
    setIsModalOpen(false);
  };

  return (
    <div onClick={() => onClick && onClick(word.id)} className="group cursor-pointer">
      <div className="border-4 p-5 hover-lift brutal-transition"
        style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.border, boxShadow: `4px 4px 0px 0px ${currentTheme.shadow}` }}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-xl font-extrabold uppercase tracking-wide transition-colors"
              style={{ fontFamily: "'Paytone One', sans-serif", color: currentTheme.text }}>
              {word.word}
            </h3>
            {word.ipa_text && (
              <p className="text-sm font-bold mt-1 inline-block px-3 py-0.5 border-2"
                style={{ fontFamily: "'Lexend Exa', sans-serif", backgroundColor: currentTheme.accent3, borderColor: currentTheme.border, color: currentTheme.badgeText || '#2D3436' }}>
                {word.ipa_text}
              </p>
            )}
            {word.meaning_preview && (
              <p className="text-base font-medium mt-3 line-clamp-2"
                style={{ fontFamily: "'Lexend Exa', sans-serif", color: currentTheme.textSecondary }}>
                {word.meaning_preview}
              </p>
            )}
          </div>
          <div className="flex gap-2 flex-shrink-0">
            {word.audio_url && (
              <button onClick={(e) => { e.stopPropagation(); new Audio(word.audio_url).play(); }}
                className="w-12 h-12 flex items-center justify-center text-xl border-3 transition-colors"
                style={{ backgroundColor: currentTheme.accent2, borderColor: currentTheme.border, boxShadow: `3px 3px 0px 0px ${currentTheme.shadow}`, color: currentTheme.buttonText || '#2D3436' }}>
                🔊
              </button>
            )}
            <button onClick={handleDeleteClick}
              className="w-12 h-12 flex items-center justify-center text-xl border-3 transition-colors"
              style={{ backgroundColor: currentTheme.surface, borderColor: currentTheme.border, boxShadow: `3px 3px 0px 0px ${currentTheme.shadow}`, color: currentTheme.text }}>
              🗑️
            </button>
          </div>
        </div>
      </div>

      <ConfirmationModal 
        isOpen={isModalOpen}
        title="Confirm Deletion"
        message={`Are you sure you want to delete "${word.word}"? This action cannot be undone.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default WordCard;