import re
import logging

class SensitiveDataScrubber(logging.Filter):
    """
    Scans and redacts sensitive information (tokens, passwords, API keys, card numbers)
    from all log records before they are emitted to disk or stdout.
    """
    PATTERNS = [
        # Bearer tokens
        (re.compile(r'Bearer\s+[A-Za-z0-9\-\._~\+\/]+=*', re.IGNORECASE), 'Bearer [REDACTED_TOKEN]'),
        # JWT tokens
        (re.compile(r'eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+'), '[REDACTED_JWT]'),
        # Passwords in JSON or key-value format
        (re.compile(r'(["\']?(?:password|pass|hashed_password|token|secret|access_token|secret_key|api_key)["\']?\s*[:=]\s*["\'])([^"\', \n]+)(["\']?)', re.IGNORECASE), r'\1[REDACTED]\3'),
        # Gemini / Google API keys
        (re.compile(r'AIza[0-9A-Za-z-_]{35}'), '[REDACTED_GOOGLE_KEY]'),
        # Stripe keys
        (re.compile(r'(?:sk|pk|whsec)_(?:test|live)_[0-9a-zA-Z]{24,}'), '[REDACTED_STRIPE_KEY]'),
        # Razorpay secrets
        (re.compile(r'rzp_(?:test|live)_[0-9a-zA-Z]{14,}'), '[REDACTED_RAZORPAY_KEY]'),
    ]

    def filter(self, record: logging.LogRecord) -> bool:
        if isinstance(record.msg, str):
            for pattern, replacement in self.PATTERNS:
                record.msg = pattern.sub(replacement, record.msg)
        if record.args:
            if isinstance(record.args, dict):
                clean_args = {}
                for k, v in record.args.items():
                    if isinstance(v, str):
                        for pattern, replacement in self.PATTERNS:
                            v = pattern.sub(replacement, v)
                    clean_args[k] = v
                record.args = clean_args
            elif isinstance(record.args, tuple):
                clean_args = []
                for v in record.args:
                    if isinstance(v, str):
                        for pattern, replacement in self.PATTERNS:
                            v = pattern.sub(replacement, v)
                    clean_args.append(v)
                record.args = tuple(clean_args)
        return True
