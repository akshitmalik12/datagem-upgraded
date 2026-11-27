import io
import re
import socket
import ipaddress
from urllib.parse import urlparse
import requests
import pandas as pd
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel

from database import models as db_models
from auth.security import get_current_active_user

router = APIRouter()

class ImportRequest(BaseModel):
    url: str

def validate_safe_url(url: str) -> None:
    """
    Guards against Server-Side Request Forgery (SSRF) by validating URL scheme,
    resolving hostname DNS, and blocking loopback, RFC1918 private, link-local,
    multicast, and cloud metadata addresses (169.254.169.254).
    """
    try:
        parsed = urlparse(url)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid URL format")

    if parsed.scheme not in ("http", "https"):
        raise HTTPException(status_code=400, detail="Only HTTP and HTTPS URLs are permitted")

    hostname = parsed.hostname
    if not hostname:
        raise HTTPException(status_code=400, detail="Missing hostname in URL")

    # Reject localhost and cloud metadata domain names explicitly
    lower_host = hostname.lower()
    blocked_hosts = {
        "localhost", "127.0.0.1", "0.0.0.0", "::1",
        "metadata.google.internal", "instance-data",
        "169.254.169.254"
    }
    if lower_host in blocked_hosts or lower_host.endswith(".internal") or lower_host.endswith(".local"):
        raise HTTPException(status_code=400, detail="Access to internal hosts is strictly forbidden")

    try:
        addr_info = socket.getaddrinfo(hostname, None)
        for _, _, _, _, sockaddr in addr_info:
            ip_str = sockaddr[0]
            ip = ipaddress.ip_address(ip_str)
            if (
                ip.is_private or
                ip.is_loopback or
                ip.is_link_local or
                ip.is_reserved or
                ip.is_multicast or
                str(ip).startswith("169.254.")
            ):
                raise HTTPException(status_code=400, detail="Requests to private or reserved IP ranges are forbidden")
    except socket.gaierror:
        raise HTTPException(status_code=400, detail=f"Could not resolve host: {hostname}")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"SSRF verification failed: {str(e)}")

@router.post("/url")
async def import_from_url(
    req: ImportRequest,
    current_user: db_models.User = Depends(get_current_active_user)
):
    validate_safe_url(req.url)
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
        url_lower = req.url.lower().split("?")[0]
        
        # 1. Direct CSV or JSON endpoints
        if url_lower.endswith(".csv"):
            resp = requests.get(req.url, headers=headers, timeout=15, allow_redirects=False)
            resp.raise_for_status()
            df = pd.read_csv(io.StringIO(resp.text))
            df = df.fillna("")
            return {"data": df.to_dict(orient="records"), "filename": req.url.split("/")[-1] or "web_data.csv"}
        elif url_lower.endswith(".json"):
            resp = requests.get(req.url, headers=headers, timeout=15, allow_redirects=False)
            resp.raise_for_status()
            df = pd.read_json(io.StringIO(resp.text))
            df = df.fillna("")
            return {"data": df.to_dict(orient="records"), "filename": req.url.split("/")[-1] or "web_data.json"}

        # 2. Scrape HTML tables from webpage
        response = requests.get(req.url, headers=headers, timeout=10, allow_redirects=False)
        response.raise_for_status()
        tables = pd.read_html(response.text)
        if not tables:
            raise HTTPException(status_code=400, detail="No HTML tables found on this page.")
        
        largest_table = max(tables, key=lambda t: len(t))
        largest_table.columns = ['_'.join(str(c) for c in col).strip() if isinstance(col, tuple) else str(col) for col in largest_table.columns]
        largest_table = largest_table.fillna("")
        
        return {"data": largest_table.to_dict(orient="records"), "filename": req.url.split("/")[-1] or "web_data"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to scrape or import URL: {str(e)}")

@router.post("/gsheet")
async def import_from_gsheet(
    req: ImportRequest,
    current_user: db_models.User = Depends(get_current_active_user)
):
    validate_safe_url(req.url)
    # Ensure URL is genuinely a Google Docs / Sheets URL
    parsed = urlparse(req.url)
    if parsed.hostname not in ("docs.google.com", "drive.google.com"):
        raise HTTPException(status_code=400, detail="URL must belong to docs.google.com or drive.google.com")

    try:
        match = re.search(r'/d/([a-zA-Z0-9-_]+)', req.url)
        if not match:
            raise HTTPException(status_code=400, detail="Invalid Google Sheets URL format.")
        
        sheet_id = match.group(1)
        csv_url = f"https://docs.google.com/spreadsheets/d/{sheet_id}/export?format=csv"
        
        df = pd.read_csv(csv_url)
        df = df.fillna("")
        
        return {"data": df.to_dict(orient="records"), "filename": f"gsheet_{sheet_id}"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to load Google Sheet: {str(e)}")
