from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

# ============ Pronunciation Variant Schemas ============

class PronunciationVariantBase(BaseModel):
    type: str = Field(..., example="UK", description="Pronunciation type (UK/US)")
    ipa_text: Optional[str] = Field(None, example="/ˈbɪs.kɪt/")
    audio_url: Optional[str] = Field(None, example="https://dictionary.cambridge.org/media/...")

class PronunciationVariantCreate(PronunciationVariantBase):
    pass

class PronunciationVariantResponse(PronunciationVariantBase):
    id: int
    word_id: int
    
    model_config = {"from_attributes": True}

# ============ Word Schemas ============

class WordSearchRequest(BaseModel):
    word: str = Field(
        ..., 
        min_length=1, 
        max_length=255,
        example="biscuit",
        description="The word to search for"
    )

class WordBase(BaseModel):
    word: str = Field(..., example="biscuit")
    meaning: Optional[str] = Field(None, example="a small, flat cake...")
    ipa_text: Optional[str] = Field(None, example="/ˈbɪs.kɪt/")
    audio_url: Optional[str] = Field(None, example="https://...")
    source: Optional[str] = Field(None, example="cambridge-dictionary")

class WordCreate(WordBase):
    pass

class WordResponse(WordBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    pronunciation_variants: List[PronunciationVariantResponse] = []
    
    model_config = {"from_attributes": True}

class WordListItem(BaseModel):
    id: int
    word: str
    ipa_text: Optional[str]
    meaning_preview: Optional[str] = Field(None, description="First 100 chars of meaning")
    
    model_config = {"from_attributes": True}

# ============ Search History Schemas ============

class SearchHistoryResponse(BaseModel):
    id: int
    word_id: int
    word: Optional[str] = Field(None, description="The actual word text")
    searched_at: datetime
    
    model_config = {"from_attributes": True}

# ============ Standard Response ============

class StandardResponse(BaseModel):
    success: bool = True
    message: str = "Operation successful"
    data: Optional[dict] = None

# ============ Bulk Import Schemas ============

class ImportWordItem(BaseModel):
    """Single word item from spreadsheet"""
    word: str = Field(..., description="The word")
    pronunciation: Optional[str] = Field(None, description="IPA pronunciation from sheet")
    meaning: Optional[str] = Field(None, description="Meaning from sheet")

class ImportResultItem(BaseModel):
    """Result for a single word import"""
    word: str
    status: str  # 'created', 'skipped', 'error'
    meaning_source: str  # 'sheet', 'scraped', 'existing'
    pronunciation_source: str  # 'sheet', 'scraped', 'existing'
    message: str

class BulkImportResponse(BaseModel):
    """Response for bulk import"""
    success: bool
    total_words: int
    created: int
    skipped: int
    errors: int
    results: List[ImportResultItem]