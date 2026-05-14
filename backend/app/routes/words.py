import io
import pandas as pd
from fastapi import APIRouter, Depends, HTTPException, Query, Request, UploadFile, File
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.services.word_service import WordService
from app.services.import_service import ImportService
from app.schemas.word import (
    WordSearchRequest,
    WordResponse,
    WordListItem,
    SearchHistoryResponse,
    StandardResponse,
    BulkImportResponse
)

# Create router with prefix and tags
# WHY prefix: All routes in this file start with /api/words
router = APIRouter(
    prefix="/api/words",
    tags=["Words"]
)

# ============ SAMPLE EXCEL ENDPOINT ============

@router.get("/sample-excel")
async def download_sample_excel():
    """Generate and return a sample Excel file for bulk import."""
    # Create a simple DataFrame
    df = pd.DataFrame({
        'word': ['biscuit', 'serendipity', 'ephemeral'],
        'meaning': ['a small, flat cake that is dry and usually sweet', 'the finding of interesting or valuable things by chance', 'lasting for a very short time'],
        'pronunciation': ['/ˈbɪs.kɪt/', '/ˌser.ənˈdɪp.ə.ti/', '/ɪˈfem.ər.əl/']
    })
    
    # Save to buffer
    buffer = io.BytesIO()
    # Using openpyxl as engine (it's in requirements.txt)
    with pd.ExcelWriter(buffer, engine='openpyxl') as writer:
        df.to_excel(writer, index=False, sheet_name='Words')
    
    buffer.seek(0)
    
    return StreamingResponse(
        buffer,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=sample_words.xlsx"}
    )

# ============ SEARCH ENDPOINT ============

@router.post("/search", response_model=StandardResponse)
async def search_word(
    request: WordSearchRequest,
    db: Session = Depends(get_db),
    fastapi_request: Request = None
):
    # print(f"Received search request for word: '{request.word}'")
    # Get client IP for search history (optional)
    client_ip = None
    if fastapi_request:
        client_ip = fastapi_request.client.host
    
    # Create service and search
    service = WordService(db)
    word, is_new = service.search_word(request.word, client_ip)
    
    if not word:
        raise HTTPException(
            status_code=404,
            detail=f"Word '{request.word}' not found. Please check spelling."
        )
    
    # Prepare response
    result = WordResponse.model_validate(word)
    
    return StandardResponse(
        success=True,
        message=f"Word found {'(newly scraped)' if is_new else '(from database)'}",
        data=result.model_dump()
    )

# ============ SUGGESTIONS ENDPOINT ============

@router.get("/suggestions", response_model=dict)
async def get_suggestions(
    q: str = Query(..., min_length=1, description="Search query"),
    limit: int = Query(5, ge=1, le=20, description="Limit suggestions"),
    db: Session = Depends(get_db)
):
    service = WordService(db)
    suggestions = service.get_suggestions(query=q, limit=limit)
    
    return {
        "success": True,
        "data": suggestions
    }

# ============ GET ALL WORDS ============

@router.get("/", response_model=dict)
async def get_all_words(
    skip: int = Query(0, ge=0, description="Skip N records"),
    limit: int = Query(20, ge=1, le=100, description="Limit results"),
    db: Session = Depends(get_db)
):
    service = WordService(db)
    words = service.get_all_words(skip=skip, limit=limit)
    total = service.get_word_count()
    
    return {
        "success": True,
        "message": f"Found {len(words)} words",
        "total": total,
        "data": [
            WordListItem(
                id=w.id,
                word=w.word,
                ipa_text=w.ipa_text,
                meaning_preview=w.meaning[:100] + "..." if w.meaning and len(w.meaning) > 100 else w.meaning
            ).model_dump()
            for w in words
        ]
    }

# ============ GET WORD BY ID ============

@router.get("/{word_id}", response_model=StandardResponse)
async def get_word_by_id(
    word_id: int,
    db: Session = Depends(get_db)
):
    service = WordService(db)
    word = service.get_word_by_id(word_id)
    
    if not word:
        raise HTTPException(
            status_code=404,
            detail=f"Word with ID {word_id} not found"
        )
    
    result = WordResponse.model_validate(word)
    
    return StandardResponse(
        success=True,
        message="Word retrieved successfully",
        data=result.model_dump()
    )

# ============ DELETE WORD ============

@router.delete("/{word_id}", response_model=StandardResponse)
async def delete_word(
    word_id: int,
    db: Session = Depends(get_db)
):
    service = WordService(db)
    deleted = service.delete_word(word_id)
    
    if not deleted:
        raise HTTPException(
            status_code=404,
            detail=f"Word with ID {word_id} not found"
        )
    
    return StandardResponse(
        success=True,
        message=f"Word ID {word_id} deleted successfully"
    )

# ============ SEARCH HISTORY ============

@router.get("/history/all", response_model=dict)
async def get_search_history(
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db)
):
    service = WordService(db)
    history = service.get_search_history(limit=limit)
    
    # Add word text to each history record
    history_data = []
    for record in history:
        history_data.append({
            "id": record.id,
            "word_id": record.word_id,
            "word": record.word.word if record.word else "Unknown",
            "searched_at": record.searched_at.isoformat() if record.searched_at else None
        })
    
    return {
        "success": True,
        "message": f"Found {len(history_data)} search history records",
        "data": history_data
    }

# ============ BULK IMPORT ENDPOINT ============

@router.post("/import", response_model=BulkImportResponse)
async def import_words(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    # Validate file type
    if not file.filename.endswith(('.csv', '.xlsx', '.xls')):
        raise HTTPException(
            status_code=400,
            detail="Please upload a CSV or Excel file (.csv, .xlsx, .xls)"
        )
    
    # Read file
    try:
        file_bytes = await file.read()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error reading file: {str(e)}")
    
    # Parse file
    import_service = ImportService(db)
    words_data, error = import_service.parse_file(file_bytes, file.filename)
    
    if error:
        raise HTTPException(status_code=400, detail=error)
    
    if not words_data:
        raise HTTPException(status_code=400, detail="No valid words found in file")
    
    # Import words
    results = import_service.import_words(words_data)
    
    # Build summary
    created = sum(1 for r in results if r['status'] == 'created')
    skipped = sum(1 for r in results if r['status'] == 'skipped')
    errors = sum(1 for r in results if r['status'] == 'error')
    
    return BulkImportResponse(
        success=True,
        total_words=len(results),
        created=created,
        skipped=skipped,
        errors=errors,
        results=results
    )