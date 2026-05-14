import { useTheme } from '../../hooks/useTheme';
import WordHeader from './WordHeader';
import PronunciationDisplay from './PronunciationDisplay';
import MeaningDisplay from './MeaningDisplay';
import AudioPlayer from './AudioPlayer';
import VariantsList from './VariantsList';
import WordMeta from './WordMeta';

const WordResult = ({ result }) => {
  const { currentTheme } = useTheme();
  if (!result) return null;

  return (
    <div className="border-4 p-6 md:p-8 animate-popIn"
      style={{ backgroundColor: currentTheme.cardBg, borderColor: currentTheme.border, boxShadow: `10px 10px 0px 0px ${currentTheme.shadow}` }}>
      <WordHeader word={result.word} />
      <PronunciationDisplay ipaText={result.ipa_text} />
      <MeaningDisplay meaning={result.meaning} />
      <VariantsList variants={result.pronunciation_variants} />
      <WordMeta source={result.source} createdAt={result.created_at} />
    </div>
  );
};

export default WordResult;