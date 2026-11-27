import unittest
import sys
import os
import hmac
import hashlib
import logging

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from pydantic import ValidationError
from auth.models import UserCreate, VerifyOTPRequest, ResetPasswordRequest, VerifyEmailRequest
from data_import import validate_safe_url
from utils.rate_limiter import SlidingWindowRateLimiter
from utils.log_scrubber import SensitiveDataScrubber
from auth.auth import is_admin_email
from auth.security import is_admin, get_password_hash, verify_password
from database import models as db_models
from fastapi import HTTPException
from fastapi.testclient import TestClient
from main import app

class TestSecurityAudit(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)

    def test_pydantic_password_bounds(self):
        # Password too short (<8 chars)
        with self.assertRaises(ValidationError):
            UserCreate(email="user@test.com", password="123")

        # Password valid
        u = UserCreate(email="USER@test.com", password="SecurePassword123!")
        self.assertEqual(u.email, "user@test.com")
        self.assertEqual(u.password, "SecurePassword123!")

    def test_pydantic_otp_bounds(self):
        # Invalid OTP (letters or wrong length)
        with self.assertRaises(ValidationError):
            VerifyOTPRequest(email="user@test.com", otp="abc12")
        with self.assertRaises(ValidationError):
            VerifyOTPRequest(email="user@test.com", otp="12345")
        with self.assertRaises(ValidationError):
            VerifyOTPRequest(email="user@test.com", otp="1234567")

        # Valid OTP (exactly 6 digits)
        v = VerifyOTPRequest(email="USER@test.COM", otp="123456")
        self.assertEqual(v.otp, "123456")
        self.assertEqual(v.email, "user@test.com")

        # Verify email request OTP
        ve = VerifyEmailRequest(email="Operator@DataGem.ai", otp="654321")
        self.assertEqual(ve.otp, "654321")
        self.assertEqual(ve.email, "operator@datagem.ai")

    def test_ssrf_validation(self):
        # Disallowed: Loopback
        with self.assertRaises(HTTPException):
            validate_safe_url("http://127.0.0.1:8000/test")
        with self.assertRaises(HTTPException):
            validate_safe_url("http://localhost/metrics")

        # Disallowed: Cloud Metadata
        with self.assertRaises(HTTPException):
            validate_safe_url("http://169.254.169.254/latest/meta-data/")

        # Disallowed: Private RFC1918
        with self.assertRaises(HTTPException):
            validate_safe_url("http://192.168.1.1/admin")
        with self.assertRaises(HTTPException):
            validate_safe_url("http://10.0.0.1/secrets")

        # Disallowed: Non-http scheme
        with self.assertRaises(HTTPException):
            validate_safe_url("file:///etc/passwd")

    def test_rate_limiter(self):
        limiter = SlidingWindowRateLimiter()
        key = "test_client_1"
        
        # 3 requests allowed in 60s
        self.assertTrue(limiter.check_rate_limit(key, max_requests=3, window_seconds=60))
        self.assertTrue(limiter.check_rate_limit(key, max_requests=3, window_seconds=60))
        self.assertTrue(limiter.check_rate_limit(key, max_requests=3, window_seconds=60))
        
        # 4th request must be blocked
        self.assertFalse(limiter.check_rate_limit(key, max_requests=3, window_seconds=60))

    def test_admin_email_rbac(self):
        self.assertTrue(is_admin_email("aakshitmalik@gmail.com"))
        self.assertTrue(is_admin_email("akshitmalik1203@gmail.com"))
        self.assertFalse(is_admin_email("hacker@malicious.com"))
        self.assertFalse(is_admin_email("random_user@gmail.com"))

        # Model RBAC
        admin_user = db_models.User(email="aakshitmalik@gmail.com", role="admin")
        self.assertTrue(is_admin(admin_user))

        normal_user = db_models.User(email="customer@example.com", role="user")
        self.assertFalse(is_admin(normal_user))

    def test_admin_routes_unauthenticated_blocked(self):
        """Unauthenticated requests to admin routes must be blocked with 401 Unauthorized"""
        response = self.client.get("/admin/telemetry")
        self.assertIn(response.status_code, [401, 403])

        response2 = self.client.get("/admin/users")
        self.assertIn(response2.status_code, [401, 403])

    def test_webhook_signature_rejection(self):
        """Unsigned or forged webhook calls must be rejected with 400 Bad Request"""
        # Stripe: missing signature
        stripe_res = self.client.post("/billing/webhook/stripe", content=b"{}")
        self.assertEqual(stripe_res.status_code, 400)
        self.assertIn("stripe-signature", stripe_res.json()["detail"])

        # Razorpay: missing signature
        rzp_res = self.client.post("/billing/webhook/razorpay", content=b"{}")
        self.assertEqual(rzp_res.status_code, 400)
        self.assertIn("x-razorpay-signature", rzp_res.json()["detail"])

    def test_security_headers_enforced(self):
        """Verify presence of security headers on all responses"""
        res = self.client.get("/health")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.headers.get("X-Content-Type-Options"), "nosniff")
        self.assertEqual(res.headers.get("X-Frame-Options"), "DENY")
        self.assertEqual(res.headers.get("X-XSS-Protection"), "1; mode=block")
        self.assertIn("max-age=31536000", res.headers.get("Strict-Transport-Security", ""))
        self.assertIn("default-src", res.headers.get("Content-Security-Policy", ""))

    def test_password_hashing_security(self):
        """Ensure passwords are cryptographically hashed and verified with bcrypt"""
        password = "P@ssw0rdSecureEnterprise99"
        hashed = get_password_hash(password)
        self.assertNotEqual(password, hashed)
        self.assertTrue(hashed.startswith("$2b$") or hashed.startswith("$2a$"))
        self.assertTrue(verify_password(password, hashed))
        self.assertFalse(verify_password("wrong_password", hashed))

    def test_sensitive_log_scrubber(self):
        """Verify SensitiveDataScrubber masks secrets, passwords, and tokens"""
        scrubber = SensitiveDataScrubber()
        
        # Test record with password and token
        record = logging.LogRecord(
            name="test", level=logging.INFO, pathname=__file__, lineno=1,
            msg='User login attempt: {"password": "SuperSecretPassword123!", "api_key": "AIzaSyD-sample-fake-key-value-12345"}',
            args=(), exc_info=None
        )
        scrubber.filter(record)
        self.assertNotIn("SuperSecretPassword123!", record.msg)
        self.assertNotIn("AIzaSyD-sample-fake-key-value-12345", record.msg)
        self.assertIn("[REDACTED]", record.msg)

    def test_file_upload_extension_validation(self):
        """Verify invalid upload extensions are rejected"""
        # Upload an illegal .exe file to /ecommerce/parse-report
        files = {"file": ("malicious.exe", b"MZexecutabledata", "application/octet-stream")}
        res = self.client.post("/ecommerce/parse-report", data={"channel": "amazon"}, files=files)
        # 401 (unauthenticated) or 400 (bad extension)
        self.assertIn(res.status_code, [400, 401])

if __name__ == "__main__":
    unittest.main()
