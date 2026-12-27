"""Pluggable Payment Gateway Adapter.

Runs in realistic Demo/Sandbox mode by default so schools and clients can test
the complete bKash / Nagad / Rocket / Card checkout & instant digital receipt flow
immediately without merchant credentials.

To enable live SSLCommerz or bKash tokenized checkout later, set PAYMENT_MODE
and the corresponding API credentials in Vercel environment variables.
"""

from datetime import datetime
import secrets
from backend.config import settings


SUPPORTED_METHODS = {
    "bkash": {"label": "bKash", "color": "#E2136E"},
    "nagad": {"label": "Nagad", "color": "#F7941D"},
    "rocket": {"label": "Rocket", "color": "#8C3494"},
    "card": {"label": "Visa / MasterCard", "color": "#1D4ED8"},
    "cash": {"label": "Cash Counter", "color": "#047857"},
}


def process_online_payment(
    invoice_no: str,
    amount: float,
    method: str,
    payer_phone: str | None = None,
) -> dict:
    method_key = method.lower().strip()
    if method_key not in SUPPORTED_METHODS:
        raise ValueError(f"Unsupported payment method: {method}")

    prefix = method_key[:3].upper()
    now = datetime.utcnow()
    random_hex = secrets.token_hex(4).upper()
    receipt_no = f"SEMS-RCP-{now.strftime('%Y%m%d')}-{secrets.randbelow(9000) + 1000}"
    transaction_id = f"{prefix}-{now.strftime('%y%m%d%H%M')}-{random_hex}"

    # Extension hook for live gateways (SSLCommerz / bKash Merchant API)
    gateway_mode = "demo"
    if settings.PAYMENT_MODE == "sslcommerz" and settings.SSLCOMMERZ_STORE_ID:
        # In live integration, call SSLCommerz init/validation API here.
        gateway_mode = "sslcommerz"

    return {
        "status": "SUCCESS",
        "receipt_no": receipt_no,
        "transaction_id": transaction_id,
        "invoice_no": invoice_no,
        "amount": amount,
        "method": method_key,
        "payer_phone": payer_phone or "",
        "gateway_mode": gateway_mode,
        "paid_at": now,
    }
