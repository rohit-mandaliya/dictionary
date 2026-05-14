from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database import Base

class Word(Base):
    __tablename__ = "words"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    word = Column(String(255), unique=True, nullable=False, index=True)
    meaning = Column(Text, nullable=True)
    ipa_text = Column(String(500), nullable=True)
    audio_url = Column(String(1000), nullable=True)
    source = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=datetime.now(timezone.utc), onupdate=datetime.now(timezone.utc), nullable=True)

    search_histories = relationship("SearchHistory", back_populates="word", lazy="dynamic")
    pronunciation_variants = relationship("PronunciationVariant", back_populates="word", lazy="dynamic")

    def __repr__(self):
        return f"<Word(id={self.id}, word='{self.word}')>"
    
    def to_dict(self):
        return {
            "id": self.id,
            "word": self.word,
            "meaning": self.meaning,
            "ipa_text": self.ipa_text,
            "audio_url": self.audio_url,
            "source": self.source,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None
        }