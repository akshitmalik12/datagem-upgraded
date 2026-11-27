import os
import re
import boto3
from botocore.exceptions import ClientError
from fastapi import UploadFile, HTTPException
import shutil

ALLOWED_EXTENSIONS = {'.csv', '.tsv', '.txt', '.parquet', '.json'}
MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024  # 100 MB

def get_s3_client():
    if not os.getenv('AWS_ACCESS_KEY_ID'):
        return None
    return boto3.client(
        's3',
        aws_access_key_id=os.getenv('AWS_ACCESS_KEY_ID'),
        aws_secret_access_key=os.getenv('AWS_SECRET_ACCESS_KEY'),
        endpoint_url=os.getenv('AWS_ENDPOINT_URL'),
        region_name='us-east-1' # Default for Supabase
    )

def upload_dataset(file: UploadFile, user_id: int):
    # Sanitize and validate filename to prevent path traversal
    raw_filename = file.filename or "dataset.csv"
    base_name = os.path.basename(raw_filename)
    safe_filename = re.sub(r'[^a-zA-Z0-9_\-\.]', '_', base_name)
    
    ext = os.path.splitext(safe_filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        return {"success": False, "error": f"Invalid file format: '{ext}'. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"}

    s3_client = get_s3_client()
    
    # LOCAL FALLBACK (Enterprise Grade Fallback)
    if not s3_client:
        local_dir = os.path.abspath(f"uploads/users/{user_id}/datasets")
        os.makedirs(local_dir, exist_ok=True)
        local_path = os.path.abspath(os.path.join(local_dir, safe_filename))
        
        # Verify confinement within local_dir
        if not local_path.startswith(local_dir):
            return {"success": False, "error": "Invalid file path traversal detected"}
        
        # Reset file pointer and enforce size limit during chunked copy
        file.file.seek(0)
        bytes_written = 0
        with open(local_path, "wb") as buffer:
            while True:
                chunk = file.file.read(1024 * 1024)
                if not chunk:
                    break
                bytes_written += len(chunk)
                if bytes_written > MAX_FILE_SIZE_BYTES:
                    buffer.close()
                    try:
                        os.remove(local_path)
                    except OSError:
                        pass
                    return {"success": False, "error": "File size exceeds 100MB limit"}
                buffer.write(chunk)
            
        return {"success": True, "path": local_path, "url": f"file://{local_path}"}
        
    # S3 FLOW
    bucket_name = os.getenv('AWS_BUCKET_NAME')
    object_name = f"users/{user_id}/datasets/{safe_filename}"
    try:
        file.file.seek(0)
        s3_client.upload_fileobj(file.file, bucket_name, object_name)
        url = s3_client.generate_presigned_url(
            'get_object', Params={'Bucket': bucket_name, 'Key': object_name}, ExpiresIn=3600
        )
        return {"success": True, "path": object_name, "url": url}
    except Exception as e:
        print(f"S3 Upload Error: {e}")
        return {"success": False, "error": str(e)}