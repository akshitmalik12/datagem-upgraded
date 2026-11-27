import os
import json
import logging
from fastapi import APIRouter, Request, HTTPException, Depends, Header
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database.database import get_db
from database import models as db_models
from auth.security import get_current_active_user
from routers.admin import verify_admin
from utils.email_utils import send_billing_receipt

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/billing", tags=["Billing & Subscriptions"])

class MockWebhookTrigger(BaseModel):
    provider: str  # 'stripe' | 'razorpay'
    email: str
    plan_tier: str = "pro" # 'pro' | 'enterprise'
    amount: str = "$15.00"

@router.get("/plans")
def get_plans():
    return {
        "plans": [
            {
                "id": "starter",
                "name": "Starter Analyst",
                "price_usd": 0,
                "price_inr": 0,
                "description": "For individual founders and solo operators exploring datasets.",
                "features": [
                    "15 Natural Language queries / day",
                    "CSV & Excel upload support (up to 10MB)",
                    "Instant Plotly interactive charts",
                    "Standard execution sandbox",
                    "Community support"
                ],
                "limits": {"daily_queries": 15, "max_file_size_mb": 10}
            },
            {
                "id": "pro",
                "name": "Pro Growth",
                "price_usd": 29,
                "price_inr": 2499,
                "description": "For high-volume merchants needing unlimited queries and dispute filing.",
                "features": [
                    "150 DuckDB OLAP queries / day",
                    "100MB dataset file uploads",
                    "Bi-weekly Watchdog Sentinel (Mon & Thu 8:00 AM alerts)",
                    "3 1-Click Amazon/Flipkart Dispute Filings / month",
                    "Full Dynamic CM3 & Hidden Bleeder Ledger",
                    "Google Sheets & CSV live synchronization",
                    "Email support (24h response)"
                ],
                "limits": {"daily_queries": 150, "max_file_size_mb": 100}
            },
            {
                "id": "operator",
                "name": "Autonomous Operator with Continuous Intelligence",
                "price_usd": 99,
                "price_inr": 7999,
                "badge": "Flagship",
                "description": "Hands-free continuous intelligence, custom scheduled briefings, and unlimited dispute recovery.",
                "features": [
                    "Everything in Pro Growth with Unlimited queries",
                    "Full Custom Watchdog Sentinel (Custom days, hours & daily alerts)",
                    "Unlimited 1-Click Amazon/Flipkart Dispute Claims & PDF export",
                    "Live Marketplace Connectors (Amazon SP-API, Flipkart & Shopify)",
                    "Price Elasticity & Cash Contribution Simulator",
                    "500MB dataset vault storage with Snappy Parquet",
                    "Priority WhatsApp & Founder Support (3 Team Seats)"
                ],
                "limits": {"daily_queries": 999999, "max_file_size_mb": 500}
            },
            {
                "id": "enterprise",
                "name": "Enterprise Scale",
                "price_usd": 299,
                "price_inr": 24999,
                "description": "For multi-brand aggregators and large data engineering teams.",
                "features": [
                    "Everything in Autonomous Operator",
                    "5GB+ out-of-core Parquet & DuckDB processing",
                    "Postgres, Snowflake, BigQuery & Supabase direct sync",
                    "Custom Dedicated Sandbox Cluster compute",
                    "Multi-user Workspaces & Role-Based Access Control (RBAC)",
                    "Audit Trail Compliance Logging & SLA Guarantee",
                    "Dedicated Solutions Engineer & Custom Normalizer"
                ],
                "limits": {"daily_queries": 999999, "max_file_size_mb": 5000}
            }
        ]
    }

@router.post("/webhook/stripe")
async def stripe_webhook(request: Request, db: Session = Depends(get_db)):
    """
    Stripe Webhook processor with strict cryptographic signature verification.
    Rejects any unverified, tampered, or missing signature payloads.
    """
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")
    stripe_key = os.environ.get("STRIPE_SECRET_KEY")
    webhook_secret = os.environ.get("STRIPE_WEBHOOK_SECRET")

    if not sig_header:
        logger.warning("Rejected Stripe webhook request: missing stripe-signature header")
        raise HTTPException(status_code=400, detail="Missing stripe-signature header")

    if not webhook_secret:
        logger.error("Stripe webhook endpoint called but STRIPE_WEBHOOK_SECRET is not configured")
        raise HTTPException(status_code=503, detail="Stripe webhook secret is not configured")

    import stripe
    if stripe_key:
        stripe.api_key = stripe_key
    try:
        event = stripe.Webhook.construct_event(payload, sig_header, webhook_secret)
    except Exception as e:
        logger.error(f"Stripe webhook signature validation failure: {e}")
        raise HTTPException(status_code=400, detail=f"Invalid webhook signature: {str(e)}")

    event_type = event.get("type", "")
    data_object = event.get("data", {}).get("object", {})

    if event_type in ["checkout.session.completed", "customer.subscription.created", "invoice.payment_succeeded"]:
        customer_email = data_object.get("customer_email") or data_object.get("customer_details", {}).get("email")
        tier = data_object.get("metadata", {}).get("tier", "pro")
        invoice_id = data_object.get("id", "inv_sample_stripe")
        amount = "$15.00" if tier == "pro" else "$49.00"

        if customer_email:
            user = db.query(db_models.User).filter(db_models.User.email == customer_email).first()
            if user:
                user.tier = tier
                db.commit()
                send_billing_receipt(customer_email, tier.capitalize(), amount, invoice_id)
                logger.info(f"User {customer_email} upgraded to {tier} via verified Stripe Webhook.")

    elif event_type in ["customer.subscription.deleted"]:
        customer_email = data_object.get("customer_email")
        if customer_email:
            user = db.query(db_models.User).filter(db_models.User.email == customer_email).first()
            if user:
                user.tier = "free"
                db.commit()
                logger.info(f"User {customer_email} downgraded to free tier via verified Stripe Webhook.")

    return {"status": "success", "processed_event": event_type}

@router.post("/webhook/razorpay")
async def razorpay_webhook(request: Request, db: Session = Depends(get_db)):
    """
    Razorpay Webhook processor with strict HMAC-SHA256 signature verification.
    Rejects any unverified, tampered, or missing signature payloads.
    """
    payload = await request.body()
    rzp_signature = request.headers.get("x-razorpay-signature")
    rzp_secret = os.environ.get("RAZORPAY_WEBHOOK_SECRET")

    if not rzp_signature:
        logger.warning("Rejected Razorpay webhook request: missing x-razorpay-signature header")
        raise HTTPException(status_code=400, detail="Missing x-razorpay-signature header")

    if not rzp_secret:
        logger.error("Razorpay webhook endpoint called but RAZORPAY_WEBHOOK_SECRET is not configured")
        raise HTTPException(status_code=503, detail="Razorpay webhook secret is not configured")

    import hmac
    import hashlib
    expected_signature = hmac.new(
        key=rzp_secret.encode('utf-8'),
        msg=payload,
        digestmod=hashlib.sha256
    ).hexdigest()

    if not hmac.compare_digest(expected_signature, rzp_signature):
        logger.error("Razorpay webhook HMAC signature mismatch")
        raise HTTPException(status_code=400, detail="Invalid Razorpay webhook signature")

    try:
        data = json.loads(payload.decode('utf-8'))
    except Exception:
        return {"status": "skipped", "message": "Invalid JSON body"}

    event = data.get("event")

    if event in ["payment.captured", "subscription.charged", "order.paid"]:
        payment_entity = data.get("payload", {}).get("payment", {}).get("entity", {})
        customer_email = payment_entity.get("email")
        tier = data.get("payload", {}).get("notes", {}).get("tier", "pro")
        payment_id = payment_entity.get("id", "pay_sample_razorpay")
        amount = "₹1,299" if tier == "pro" else "₹3,999"

        if customer_email:
            user = db.query(db_models.User).filter(db_models.User.email == customer_email).first()
            if user:
                user.tier = tier
                db.commit()
                send_billing_receipt(customer_email, tier.capitalize(), amount, payment_id)
                logger.info(f"User {customer_email} upgraded to {tier} via Razorpay Webhook.")

    return {"status": "success", "processed_event": event}

@router.post("/webhook/simulate")
def simulate_payment_webhook(
    payload: MockWebhookTrigger,
    current_user: db_models.User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Admin-only simulation endpoint to test webhook subscription upgrading and receipt generation.
    Strictly verifies admin authorization.
    """
    verify_admin(current_user)
    target_user = db.query(db_models.User).filter(db_models.User.email == payload.email.strip().lower()).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="Target user not found")

    target_user.tier = payload.plan_tier.lower()
    db.commit()

    sample_id = f"{payload.provider}_tx_sim_{os.urandom(4).hex()}"
    send_billing_receipt(payload.email, payload.plan_tier.capitalize(), payload.amount, sample_id)

    return {
        "success": True,
        "provider": payload.provider,
        "upgraded_email": payload.email,
        "tier": target_user.tier,
        "transaction_id": sample_id,
        "message": f"Successfully simulated {payload.provider.upper()} webhook and activated {target_user.tier} plan."
    }

@router.get("/subscription-status")
def get_subscription_status(
    current_user: db_models.User = Depends(get_current_active_user)
):
    """Returns current user tier, capabilities, and quota limits."""
    tier = getattr(current_user, "tier", None) or getattr(current_user, "plan_tier", "starter")
    tier_lower = tier.lower()
    is_pro = tier_lower in ["pro", "operator", "enterprise"]
    is_operator_or_higher = tier_lower in ["operator", "enterprise"]
    
    return {
        "user_email": current_user.email,
        "tier": tier_lower,
        "is_pro": is_pro,
        "features": {
            "clawback_auto_dispute": is_pro,
            "unlimited_disputes": is_operator_or_higher,
            "monday_watchdog_automation": is_operator_or_higher,
            "unlimited_duckdb_queries": is_pro,
            "price_simulator": is_operator_or_higher,
            "parquet_vault_export": tier_lower == "enterprise",
            "dedicated_audit_trail": tier_lower == "enterprise"
        },
        "limits": {
            "daily_queries": 999999 if is_operator_or_higher else (150 if is_pro else 15),
            "max_file_size_mb": 5000 if tier_lower == "enterprise" else (500 if is_operator_or_higher else (100 if is_pro else 10))
        }
    }
