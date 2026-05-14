from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database import Base

class SearchHistory(Base):
    __tablename__ = "search_history"
    
    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    word_id = Column(Integer, ForeignKey("words.id", ondelete="CASCADE"), nullable=False)
    searched_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    ip_address = Column(String(45), nullable=True)
    word = relationship("Word", back_populates="search_histories")
    
    def __repr__(self):
        return f"<SearchHistory(id={self.id}, word_id={self.word_id})>"
    
    def to_dict(self):
        return {
            "id": self.id,
            "word_id": self.word_id,
            "searched_at": self.searched_at.isoformat() if self.searched_at else None,
            "ip_address": self.ip_address,
        }