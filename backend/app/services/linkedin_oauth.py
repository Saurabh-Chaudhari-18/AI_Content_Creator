"""LinkedIn sign-in for a person's own profile.

Uses LinkedIn's two self-serve products: "Sign In with LinkedIn using OpenID
Connect" (who is this?) and "Share on LinkedIn" (post as them). Company pages
need the separately approved Community Management API and are not offered.
Tokens last about 60 days; only approved partners get refresh tokens, so the
person signs in again when theirs runs out.
"""
from urllib.parse import urlencode

import httpx

from app.config import settings

POST_SCOPE = "w_member_social"
SCOPES = f"openid profile {POST_SCOPE}"


def authorization_url(state: str) -> str:
    return "https://www.linkedin.com/oauth/v2/authorization?" + urlencode({
        "response_type": "code",
        "client_id": settings.LINKEDIN_CLIENT_ID,
        "redirect_uri": settings.LINKEDIN_REDIRECT_URI,
        "state": state,
        "scope": SCOPES,
    })


async def exchange_code(code: str) -> dict:
    """code → {access_token, expires_in, scope}."""
    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.post("https://www.linkedin.com/oauth/v2/accessToken", data={
            "grant_type": "authorization_code",
            "code": code,
            "client_id": settings.LINKEDIN_CLIENT_ID,
            "client_secret": settings.LINKEDIN_CLIENT_SECRET,
            "redirect_uri": settings.LINKEDIN_REDIRECT_URI,
        })
        resp.raise_for_status()
        return resp.json()


async def fetch_member(access_token: str) -> dict:
    """{sub, name, …}; `sub` is the person id used to post."""
    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.get("https://api.linkedin.com/v2/userinfo",
                                headers={"Authorization": f"Bearer {access_token}"})
        resp.raise_for_status()
        return resp.json()


def describe_error(exc: Exception) -> str:
    """Log-safe: LinkedIn's status and error code, never tokens or the secret."""
    if isinstance(exc, httpx.HTTPStatusError):
        try:
            body = exc.response.json()
            code = str(body.get("error") or body.get("code"))[:80]
        except Exception:  # noqa: BLE001 — non-JSON body
            code = None
        return f"HTTP {exc.response.status_code} error={code}"
    return type(exc).__name__
