import uvicorn
from app.database import init_db, test_connection

if __name__ == "__main__":
    print("=" * 60)
    print("  Dictionary Pronunciation System Backend")
    print("=" * 60)
    
    # Test database connection before starting
    print("\n🔍 Testing MySQL connection...")
    if test_connection():
        print("✅ Database connected successfully!")
    else:
        print("❌ Database connection failed!")
        print("   Please check your MySQL settings in .env file")
        print("   Make sure MySQL is running and credentials are correct")
        exit(1)  # Stop if database is not accessible
    
    # Initialize database tables
    init_db()
    
    print("\n🚀 Starting FastAPI server...")
    print(f"   API: http://127.0.0.1:8000")
    print(f"   Docs: http://127.0.0.1:8000/docs")
    print(f"   Health: http://127.0.0.1:8000/health")
    print("\n   Press CTRL+C to stop")
    print("=" * 60)

    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True, log_level="info")