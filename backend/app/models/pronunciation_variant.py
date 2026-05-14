from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class PronunciationVariant(Base):
    __tablename__ = "pronunciation_variants"
    
    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    word_id = Column(Integer, ForeignKey("words.id", ondelete="CASCADE"), nullable=False)
    type = Column(String(50), nullable=False)
    ipa_text = Column(String(500), nullable=True)
    audio_url = Column(String(1000), nullable=True)
    
    word = relationship("Word", back_populates="pronunciation_variants")
    
    def __repr__(self):
        return f"<PronunciationVariant(id={self.id}, type='{self.type}')>"
    
    def to_dict(self):
        return {
            "id": self.id,
            "word_id": self.word_id,
            "type": self.type,
            "ipa_text": self.ipa_text,
            "audio_url": self.audio_url,
        }