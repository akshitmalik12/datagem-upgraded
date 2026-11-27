import unittest
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from pydantic import ValidationError
from auth.models import UserCreate, VerifyOTPRequest, ResetPasswordRequest, VerifyEmailRequest
from data_import import validate_safe_url
from utils.rate_limiter import SlidingWindowRateLimiter
from auth.auth import is_admin_email
from auth.security import is_admin
from database import models as db_models
from fastapi import HTTPException

class TestSecurityAudit(unittest.TestCase):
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

if __name__ == "__main__":
    unittest.main()
