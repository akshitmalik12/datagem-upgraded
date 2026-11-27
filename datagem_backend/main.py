from services import watchdog
from routers import ecommerce_connectors
from dotenv import load_dotenv
load_dotenv(override=True)
import logging
import os
import re
import uvicorn
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, Response
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from database.database import engine, Base, SessionLocal
from database import models as db_models
from chat import chat
from auth import auth
from routers import admin
from routers import dashboard
from routers import billing
from routers import ecommerce
from routers import enterprise
from routers import profit_engine
from routers import voice
import data_import
from utils.rate_limiter import enforce_rate_limit
from utils.log_scrubber import SensitiveDataScrubber

# Setup logging with automatic sensitive data scrubber
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
root_logger = logging.getLogger()
scrubber = SensitiveDataScrubber()
for handler in root_logger.handlers:
    handler.addFilter(scrubber)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Non-blocking schema initialization with graceful timeout
    try:
        logger.info("Initializing database schema...")
        db_models.Base.metadata.create_all(bind=engine)
        logger.info("Database schema initialized successfully.")

        # Safe schema migration for new security columns
        from sqlalchemy import text
        with engine.connect() as conn:
            try:
                conn.execute(text("ALTER TABLE users ADD COLUMN is_verified BOOLEAN DEFAULT 1"))
                conn.commit()
            except Exception:
                pass
            try:
                conn.execute(text("ALTER TABLE users ADD COLUMN role VARCHAR DEFAULT 'user'"))
                conn.commit()
            except Exception:
                pass

        # Ensure primary admin accounts are provisioned and set to enterprise tier with admin role
        with SessionLocal() as db:
            from auth import security
            from sqlalchemy import func
            
            admin_emails_env = os.getenv("ADMIN_EMAILS", "aakshitmalik@gmail.com,akshitmalik1203@gmail.com")
            admin_initial_pass = os.getenv("ADMIN_INITIAL_PASSWORD", "fashion1@CARE")
            
            admin_list = [e.strip().lower() for e in admin_emails_env.split(",") if e.strip()]
            for clean_email in admin_list:
                existing = db.query(db_models.User).filter(func.lower(func.trim(db_models.User.email)) == clean_email).first()
                if not existing:
                    hashed = security.get_password_hash(admin_initial_pass)
                    new_admin = db_models.User(
                        email=clean_email,
                        hashed_password=hashed,
                        full_name="Akshit Malik",
                        tier="enterprise",
                        is_verified=True,
                        role="admin"
                    )
                    db.add(new_admin)
                    db.commit()
                    logger.info(f"Provisioned new admin account: {clean_email} (enterprise, verified, admin role)")
                else:
                    # Preserve user's existing hashed password across restarts, ensure admin role and verified
                    updated = False
                    if existing.tier.lower() != "enterprise":
                        existing.tier = "enterprise"
                        updated = True
                    if not getattr(existing, "is_verified", False):
                        existing.is_verified = True
                        updated = True
                    if getattr(existing, "role", "user") != "admin":
                        existing.role = "admin"
                        updated = True
                    if updated:
                        db.commit()
                        logger.info(f"Updated {clean_email} security attributes (enterprise, verified, role=admin)")
    except Exception as e:
        logger.error(f"Non-fatal database connection warning during startup: {e}. Running in resilient mode.")
    yield

is_production = os.getenv("ENVIRONMENT") == "production" or bool(os.getenv("RAILWAY_ENVIRONMENT"))

app = FastAPI(
    title="DataGem AI Analyst Backend",
    description="Enterprise API for DataGem: AI-driven data intelligence, secure zero-trust sandboxing, and automated metric monitors.",
    version="2.0.0",
    debug=False,
    docs_url=None if is_production else "/docs",
    redoc_url=None if is_production else "/redoc",
    openapi_url=None if is_production else "/openapi.json",
    lifespan=lifespan
)

# Global unhandled exception handler to prevent internal stack trace leakage
@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception on {request.method} {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred. Please contact system support."}
    )

# Security Headers Middleware
class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains; preload"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        response.headers["Content-Security-Policy"] = "default-src 'self' https:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: https: blob:; connect-src 'self' https: wss:; frame-ancestors 'none';"
        return response

app.add_middleware(SecurityHeadersMiddleware)

# Strict CORS and Anti-Abuse Rate Limiter Middleware
VERCEL_PREVIEW_REGEX = re.compile(r"^https://datagem(-[a-z0-9\-]+)?\.vercel\.app$")
ALLOWED_EXACT_ORIGINS = {
    "https://www.datagem.app",
    "https://datagem.app",
    "http://localhost:5173",
    "http://localhost:3000",
    "http://localhost:5188",
    "http://127.0.0.1:5173"
}

class CORSOptionsMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        origin = request.headers.get("origin", "")
        
        # Verify if origin is authorized
        is_allowed = False
        if origin in ALLOWED_EXACT_ORIGINS:
            is_allowed = True
        elif VERCEL_PREVIEW_REGEX.match(origin):
            is_allowed = True
        elif origin.startswith("http://localhost:") or origin.startswith("http://127.0.0.1:"):
            is_allowed = True

        # Preflight handling
        if request.method == "OPTIONS":
            response = Response()
            if is_allowed:
                response.headers["Access-Control-Allow-Origin"] = origin
                response.headers["Access-Control-Allow-Credentials"] = "true"
            else:
                response.headers["Access-Control-Allow-Origin"] = "https://www.datagem.app"
            
            response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS, PATCH"
            response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization, Accept, Origin, X-Requested-With, x-report-password, x-groq-api-key"
            response.headers["Access-Control-Max-Age"] = "3600"
            return response

        # Enforce global rate limiting on non-health and non-options endpoints
        path = request.url.path
        if path not in ("/health", "/") and not path.startswith("/docs") and not path.startswith("/openapi"):
            enforce_rate_limit(request, "api_global", max_requests=200, window_seconds=60)

        response = await call_next(request)
        if is_allowed:
            response.headers["Access-Control-Allow-Origin"] = origin
            response.headers["Access-Control-Allow-Credentials"] = "true"
            response.headers["Cache-Control"] = "no-cache"
            response.headers["X-Accel-Buffering"] = "no"
        return response

app.add_middleware(CORSOptionsMiddleware)

# Register Routers
app.include_router(chat.router, prefix="/chat", tags=["Chat & Intelligence"])
app.include_router(auth.router, prefix="/auth", tags=["Auth & Users"])
app.include_router(billing.router, tags=["Billing & Subscriptions"])
app.include_router(admin.router, prefix="/admin", tags=["Admin"])
app.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])
app.include_router(data_import.router, prefix="/import", tags=["Data Import"])
app.include_router(ecommerce.router, prefix="/ecommerce", tags=["E-Commerce Marketplaces"])
app.include_router(ecommerce_connectors.router)
app.include_router(enterprise.router)
app.include_router(profit_engine.router)
app.include_router(watchdog.router)
app.include_router(voice.router)

@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "healthy", "product": "DataGem 2.0", "engine": "DuckDB + Gemini Flash"}

@app.get("/", tags=["Root"])
def read_root():
    return {"message": "Welcome to DataGem AI Analyst API. Visit /docs for OpenAPI specs."}

if __name__ == "__main__":
    current_dir = os.path.dirname(os.path.abspath(__file__))
    reload_dirs = [
        os.path.join(current_dir, "chat"),
        os.path.join(current_dir, "database"),
        os.path.join(current_dir, "auth"),
        os.path.join(current_dir, "routers"),
    ]
    
    uvicorn.run(
        "main:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
        reload_dirs=reload_dirs,
        reload_includes=["*.py"]
    )
