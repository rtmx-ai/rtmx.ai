"""Website inspection tests referenced by REQ-SITE-* rows."""

from __future__ import annotations

from pathlib import Path

import json
import os
import subprocess

import pytest

ROOT = Path(__file__).resolve().parents[1]
DEPLOY_WORKFLOW = ROOT / ".github" / "workflows" / "deploy.yml"
BLOG_DIR = ROOT / "src" / "content" / "docs" / "blog"
CONTENT_CALENDAR = ROOT / "docs" / "blog-content-calendar.md"


@pytest.mark.req("REQ-SITE-001")
@pytest.mark.technique_nominal
def test_astro_build() -> None:
    """Astro + Starlight project builds a static site."""
    package = json.loads((ROOT / "package.json").read_text())
    deps = {**package.get("dependencies", {}), **package.get("devDependencies", {})}
    assert "astro" in deps
    assert "@astrojs/starlight" in deps

    config = (ROOT / "astro.config.mjs").read_text()
    assert "starlight" in config
    assert "@astrojs/starlight" in config
    assert "starlight(" in config

    result = subprocess.run(
        ["npm", "run", "build"],
        cwd=ROOT,
        check=False,
        capture_output=True,
        text=True,
        timeout=180,
    )
    assert result.returncode == 0, result.stdout + "\n" + result.stderr
    index = ROOT / "dist" / "index.html"
    assert index.is_file(), "astro build must emit dist/index.html"
    html = index.read_text()
    assert "starlight" in html.lower() or "RTMX" in html


@pytest.mark.req("REQ-SITE-102")
@pytest.mark.technique_nominal
def test_oauth_login() -> None:
    """OAuth login stores a session; anonymous body-email bootstrap stays off."""
    login = (ROOT / "src" / "pages" / "login.astro").read_text()
    callback = (ROOT / "src" / "pages" / "auth" / "callback.astro").read_text()
    checkout = (ROOT / "src" / "pages" / "checkout.astro").read_text()
    oauth_spec = (ROOT / "tests" / "e2e" / "oauth.spec.ts").read_text()

    assert "Continue with GitHub" in login
    assert "Continue with Google" in login
    assert "session_token" in callback
    assert "rtmx.session" in callback
    assert "JSON.stringify({ code, state })" in callback
    assert "X-RTMX-Bootstrap-Token" not in callback
    assert "email" not in callback.split("JSON.stringify({ code, state })")[1][:80]
    assert "requireSignIn" in checkout
    assert "/login?next=" in checkout
    assert "OAuth login stores a session without bootstrap (SITE-102)" in oauth_spec

    host = os.environ.get("PUBLIC_RTMX_SYNC_HTTP_URL", "https://sync.rtmx.ai").rstrip("/")
    providers = json.loads(
        subprocess.check_output(["curl", "-fsS", f"{host}/auth/providers"], text=True)
    )
    assert "github" in providers["providers"]
    assert "google" in providers["providers"]

    for payload in (
        {"email": "anon@example.com", "display_name": "Anon"},
        {"code": "x", "email": "anon@example.com", "display_name": "Anon"},
    ):
        result = subprocess.run(
            [
                "curl",
                "-sS",
                "-w",
                "\n%{http_code}",
                "-X",
                "POST",
                f"{host}/auth/callback/github",
                "-H",
                "Content-Type: application/json",
                "-d",
                json.dumps(payload),
            ],
            check=False,
            capture_output=True,
            text=True,
            timeout=30,
        )
        assert result.returncode == 0, result.stderr
        body, _, status = result.stdout.rpartition("\n")
        assert status != "200", body
        parsed = json.loads(body)
        assert "session_token" not in parsed
        assert parsed.get("detail")


@pytest.mark.req("REQ-SITE-025")
@pytest.mark.technique_nominal
def test_grid_alignment() -> None:
    """Every named grid container carries not-content (REQ-SITE-025)."""
    import re

    grid_class = re.compile(r'class="([^"]*)"')
    missing: list[str] = []
    found = 0
    for path in sorted((ROOT / "src").rglob("*.astro")):
        text = path.read_text()
        for match in grid_class.finditer(text):
            classes = match.group(1).split()
            if not any(token == "grid" or token.endswith("-grid") for token in classes):
                continue
            found += 1
            if "not-content" not in classes:
                missing.append(f"{path.relative_to(ROOT)}: {match.group(1)}")
    assert found >= 10, f"expected named grid containers, found {found}"
    assert missing == [], "grid containers missing not-content:\n" + "\n".join(missing)


@pytest.mark.req("REQ-SITE-009")
@pytest.mark.technique_nominal
def test_seo_assets() -> None:
    """robots.txt exists and JSON-LD SoftwareApplication renders in page head."""
    robots = (ROOT / "public" / "robots.txt").read_text()
    assert "Sitemap: https://rtmx.ai/sitemap-index.xml" in robots
    assert "User-agent: *" in robots

    config = (ROOT / "astro.config.mjs").read_text()
    assert "application/ld+json" in config
    assert "SoftwareApplication" in config
    assert "schema.org" in config

    live_robots = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/robots.txt"],
        text=True,
        timeout=30,
    )
    assert "Sitemap: https://rtmx.ai/sitemap-index.xml" in live_robots

    for url in ("https://rtmx.ai/", "https://rtmx.ai/docs/"):
        html = subprocess.check_output(
            ["curl", "-fsSL", url],
            text=True,
            timeout=30,
        )
        assert "application/ld+json" in html, url
        assert "SoftwareApplication" in html, url


@pytest.mark.req("REQ-SITE-003")
@pytest.mark.technique_nominal
def test_landing_page() -> None:
    """Marketing landing page ships hero, feature grid, and comparison table."""
    index = (ROOT / "src" / "pages" / "index.astro").read_text()
    hero = (ROOT / "src" / "components" / "Hero.astro").read_text()
    assert "Hero" in index
    assert 'class="hero-title"' in hero
    assert "The Intent Layer for Agentic Engineering" in hero
    assert 'data-testid="home-feature-grid"' in hero
    assert 'class="comparison-table"' in hero

    live = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/"],
        text=True,
        timeout=30,
    )
    assert "The Intent Layer for Agentic Engineering" in live
    assert "home-feature-grid" in live
    assert "comparison-table" in live


@pytest.mark.req("REQ-SITE-015")
@pytest.mark.technique_nominal
def test_social_proof() -> None:
    """Landing page shows GitHub social proof and trust metrics."""
    hero = (ROOT / "src" / "components" / "Hero.astro").read_text()
    assert 'class="social-proof-strip"' in hero
    assert "Open Source on GitHub" in hero
    assert "https://github.com/rtmx-ai/rtmx" in hero
    assert "Used to build RTMX itself" in hero
    assert "Requirements tracked in git" in hero
    assert "Apache 2.0 Licensed" in hero

    live = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/"],
        text=True,
        timeout=30,
    )
    assert "social-proof-strip" in live
    assert "Open Source on GitHub" in live
    assert "Used to build RTMX itself" in live
    assert "Requirements tracked in git" in live
    assert "Apache 2.0 Licensed" in live


@pytest.mark.req("REQ-SITE-013")
@pytest.mark.technique_nominal
def test_email_capture() -> None:
    """Landing page renders the newsletter form and privacy note."""
    hero = (ROOT / "src" / "components" / "Hero.astro").read_text()
    assert 'id="newsletter-form"' in hero
    assert 'type="email"' in hero
    assert "Stay in the Loop" in hero
    assert "email-capture-privacy" in hero
    assert "No spam. Unsubscribe anytime." in hero

    live = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/"],
        text=True,
        timeout=30,
    )
    assert "newsletter-form" in live
    assert "Stay in the Loop" in live
    assert "email-capture-privacy" in live
    assert "No spam. Unsubscribe anytime." in live


@pytest.mark.req("REQ-SITE-011")
@pytest.mark.technique_nominal
def test_pricing_clarity() -> None:
    """Pricing draws a free CLI vs paid Sync boundary and has no stale dates."""
    pricing = (ROOT / "src" / "pages" / "pricing.astro").read_text()
    assert "CLI is free forever" in pricing
    assert "Is the CLI really free?" in pricing
    assert "Private hosted Sync requires a Team trial or subscription" in pricing
    assert "Q2 2025" not in pricing
    assert "Q1 2025" not in pricing
    assert "when RTMX Sync launches" not in pricing

    live = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/pricing/"],
        text=True,
        timeout=30,
    )
    assert "Is the CLI really free?" in live
    assert "free forever" in live
    assert "Team trial or subscription" in live
    assert "Q2 2025" not in live
    assert "Q1 2025" not in live


@pytest.mark.req("REQ-SITE-105")
@pytest.mark.technique_nominal
def test_pricing_entitlement_cta() -> None:
    """Monetization MVP switches the Team CTA off waitlist-only."""
    pricing = (ROOT / "src" / "pages" / "pricing.astro").read_text()
    assert "PUBLIC_RTMX_MONETIZATION_MVP" in pricing
    assert "Join Waitlist" in pricing
    assert "Start 14-day free trial" in pricing
    assert "ctaHref: '/checkout'" in pricing
    assert "Self-managed license" in pricing
    assert "secondaryCtaHref: '/checkout?tab=self-hosted'" in pricing

    live = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/pricing/"],
        text=True,
        timeout=30,
    )
    assert "Start 14-day free trial" in live
    assert 'href="/checkout"' in live
    assert "Self-managed license" in live
    assert 'href="/checkout?tab=self-hosted"' in live
    assert "Join Waitlist" not in live

    license_page = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/license"],
        text=True,
        timeout=30,
    )
    assert "checkout?tab=self-hosted" in license_page or "Self-hosted" in license_page

    assert "ctaHref: '/contact?intent=enterprise'" in pricing
    assert "ctaHref: '/contact?intent=on-prem'" in pricing
    assert 'href="/contact?intent=enterprise"' in live
    assert 'href="/contact?intent=on-prem"' in live

    assert 'class="oss-clarification"' in pricing
    assert "Apache 2.0" in pricing
    assert "oss-clarification" in live
    assert "Apache 2.0" in live
    assert "free forever" in live

    assert 'id="waitlist-form"' in pricing
    assert "Enterprise interest list" in pricing
    assert "waitlist-form" in live
    assert "Enterprise interest list" in live
    assert 'href="#waitlist"' not in live


@pytest.mark.req("REQ-SITE-106")
@pytest.mark.technique_nominal
def test_pricing_hosted_vs_license() -> None:
    """Hosted Team CTA starts Checkout and does not go to license or waitlist."""
    pricing = (ROOT / "src" / "pages" / "pricing.astro").read_text()
    assert "ctaHref: '/checkout'" in pricing
    assert "Start 14-day free trial" in pricing

    live = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/pricing/"],
        text=True,
        timeout=30,
    )
    assert 'href="/checkout"' in live
    assert "Start 14-day free trial" in live
    assert 'href="/license"' not in live
    assert "Join Waitlist" not in live
    assert "Self-managed license" in live
    assert 'href="/checkout?tab=self-hosted"' in live

    license_page = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/license"],
        text=True,
        timeout=30,
    )
    assert "checkout?tab=self-hosted" in license_page

    checkout = (ROOT / "src" / "pages" / "checkout.astro").read_text()
    assert "/login?next=" in checkout
    live_checkout = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/checkout/"],
        text=True,
        timeout=30,
    )
    assert "sign in" in live_checkout.lower()
    assert "/login?next=" in live_checkout

    assert "ctaHref: '/contact?intent=enterprise'" in pricing
    assert "ctaHref: '/contact?intent=on-prem'" in pricing
    assert 'href="/contact?intent=enterprise"' in live
    assert 'href="/contact?intent=on-prem"' in live
    assert "mailto:sales@" not in live


@pytest.mark.req("REQ-SITE-108")
@pytest.mark.technique_nominal
def test_billing_manage_portal() -> None:
    """Signed-in billing CTA opens Stripe Billing Portal via POST /billing/portal."""
    manage = (ROOT / "src" / "pages" / "billing" / "manage.astro").read_text()
    assert 'data-testid="open-stripe-portal"' in manage
    assert "Open Stripe Billing Portal" in manage
    assert "fetch(server + '/billing/portal'" in manage
    assert "method: 'POST'" in manage
    assert "window.location.assign(body.url)" in manage

    live = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/billing/manage/"],
        text=True,
        timeout=30,
    )
    assert "Open Stripe Billing Portal" in live
    assert "/billing/portal" in live

    assert 'data-testid="billing-signed-out"' in manage
    assert 'href="/login?next=/billing/manage"' in manage
    assert "Sign in to view your subscription and invoices." in live
    assert 'href="/login?next=/billing/manage"' in live

    assert "takes effect at period end" in manage
    assert "never collects a card number" in manage
    assert "takes effect at period end" in live
    assert "never collects a card number" in live
    assert 'autocomplete="cc-number"' not in live
    assert 'name="card"' not in live


@pytest.mark.req("REQ-SITE-145")
@pytest.mark.technique_nominal
def test_customer_billing_manage_home() -> None:
    """Signed-in billing home loads Sync billing summary with the session token."""
    manage = (ROOT / "src" / "pages" / "billing" / "manage.astro").read_text()
    assert "/billing/summary?org_id=" in manage
    assert "Authorization: 'Bearer ' + token" in manage
    live = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/billing/manage/"],
        text=True,
        timeout=30,
    )
    assert 'data-testid="billing-home"' in live
    assert "/billing/summary?org_id=" in live

    assert 'data-testid="billing-plan-card"' in manage
    assert 'id="plan-status"' in manage
    assert 'data-testid="billing-plan-card"' in live
    assert 'id="plan-status"' in live

    assert 'data-testid="billing-history"' in manage
    assert "No invoices yet." in manage
    assert 'data-testid="billing-history"' in live
    assert "No invoices yet." in live

    assert 'class="secondary-button" id="portal-btn"' in manage
    assert 'data-testid="billing-advanced"' in manage
    assert "Advanced: open portal with admin API key" in manage
    assert 'class="secondary-button" id="portal-btn"' in live
    assert "Advanced: open portal with admin API key" in live

    account = (ROOT / "src" / "pages" / "account.astro").read_text()
    assert 'data-testid="account-billing-link"' in account
    assert 'href="/billing/manage"' in account
    live_account = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/account/"],
        text=True,
        timeout=30,
    )
    assert 'data-testid="account-billing-link"' in live_account
    assert 'href="/billing/manage"' in live_account

    spec = (ROOT / "tests" / "e2e" / "billing.spec.ts").read_text()
    assert "customer billing manage home (SITE-145)" in spec
    assert "SITE-145 AC6 Playwright covers the signed-in billing home" in spec


@pytest.mark.req("REQ-SITE-146")
@pytest.mark.technique_nominal
def test_muted_billing_ctas() -> None:
    """Billing manage shows muted Upgrade to Team and self-managed CTAs."""
    manage = (ROOT / "src" / "pages" / "billing" / "manage.astro").read_text()
    assert 'data-testid="billing-muted-ctas"' in manage
    assert 'data-testid="upgrade-team-cta"' in manage
    assert "Upgrade to Team" in manage
    assert 'data-testid="self-host-cta"' in manage
    assert "Self-managed license" in manage
    assert 'class="muted-cta"' in manage
    assert 'href="/checkout?tab=team"' in manage
    assert 'href="/checkout?tab=self-hosted"' in manage
    assert "upgradeCta.hidden = !!summary.team_active" in manage
    assert 'class="submit-button"' not in manage.split('data-testid="billing-muted-ctas"', 1)[1].split(
        "billing-advanced", 1
    )[0]

    live = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/billing/manage/"],
        text=True,
        timeout=30,
    )
    assert 'data-testid="billing-muted-ctas"' in live
    assert 'data-testid="upgrade-team-cta"' in live
    assert "Upgrade to Team" in live
    assert 'data-testid="self-host-cta"' in live
    assert "Self-managed license" in live
    assert 'class="muted-cta"' in live
    assert "/checkout?tab=self-hosted" in live
    assert "upgradeCta.hidden = !!summary.team_active" in live

    spec = (ROOT / "tests" / "e2e" / "billing.spec.ts").read_text()
    assert "muted billing CTAs (SITE-146)" in spec
    assert "SITE-146 AC1 Upgrade CTA is visible for free public_org and non-Team viewers" in spec
    assert "SITE-146 AC2 Upgrade CTA is hidden when the selected org is Team-active" in spec
    assert "SITE-146 AC3 self-host CTA stays visible and muted on Team and free paths" in spec
    assert "SITE-146 AC4 neither CTA uses primary-button styling above the plan card" in spec


@pytest.mark.req("REQ-SITE-107")
@pytest.mark.technique_nominal
def test_checkout_success_cancel() -> None:
    """Success does not entitle; PaaS credentials appear after fulfillment."""
    success = (ROOT / "src" / "pages" / "billing" / "success.astro").read_text()
    assert "/billing/webhooks" not in success
    assert "stripe.com" not in success
    assert "/billing/fulfillment?org_id=" in success
    assert "/keys" in success
    assert "api_key: issuedKey" in success
    assert "will not be shown again" in success

    cancel = (ROOT / "src" / "pages" / "billing" / "cancel.astro").read_text()
    assert "Nothing was charged" in cancel
    assert "No hosted tenant was created" in cancel
    assert "stays unlicensed" in cancel

    checkout = (ROOT / "src" / "pages" / "checkout.astro").read_text()
    assert "success_url: `${origin}/billing/success?session_id={CHECKOUT_SESSION_ID}`" in checkout
    assert "cancel_url: `${origin}/billing/cancel`" in checkout
    assert "app.rtmx.ai" not in checkout

    live_cancel = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/billing/cancel/"],
        text=True,
        timeout=30,
    )
    assert "Nothing was charged" in live_cancel
    assert "No hosted tenant was created" in live_cancel

    live_success = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/billing/success/"],
        text=True,
        timeout=30,
    )
    assert "Payment received" in live_success
    assert "Card numbers are never shown" in live_success

    spec = (ROOT / "tests" / "e2e" / "checkout.spec.ts").read_text()
    assert "success and cancel pages" in spec
    assert "SITE-107 AC1 GET success does not mark paid" in spec
    assert "SITE-107 AC2 PaaS success shows sync URL and one-time API key" in spec
    assert "SITE-107 AC3 cancel leaves the org unlicensed" in spec
    assert "SITE-107 AC4 Checkout Session uses billing success and cancel routes" in spec


@pytest.mark.req("REQ-SITE-110")
@pytest.mark.technique_nominal
def test_private_beta_team_checkout() -> None:
    """Private-beta pricing drives Team Checkout; Enterprise stays sales-assisted."""
    pricing = (ROOT / "src" / "pages" / "pricing.astro").read_text()
    assert "cta: 'Start 14-day free trial'" in pricing
    assert "ctaHref: '/checkout'" in pricing
    assert "secondaryCtaHref: '/checkout?tab=self-hosted'" in pricing
    assert "Team Sync Available" in pricing
    assert "ctaHref: '/contact?intent=enterprise'" in pricing
    assert "ctaHref: '/contact?intent=on-prem'" in pricing
    assert "Enterprise interest list" in pricing
    assert "Enterprise Checkout" not in pricing

    live = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/pricing/"],
        text=True,
        timeout=30,
    )
    assert "Team Sync Available" in live
    assert 'href="/checkout"' in live
    assert "Start 14-day free trial" in live
    assert 'href="/contact?intent=enterprise"' in live
    assert 'href="/contact?intent=on-prem"' in live
    assert "Enterprise interest" in live
    assert "Join Waitlist" not in live
    assert "Enterprise Checkout" not in live

    spec = (ROOT / "tests" / "e2e" / "checkout.spec.ts").read_text()
    assert "team checkout primary" in spec
    assert "enterprise not checkout" in spec
    assert "SITE-110 AC1 Team primary CTA is hosted Checkout" in spec
    assert "SITE-110 AC2 Enterprise CTA does not start Checkout" in spec
    assert "SITE-110 AC3 On-Prem CTA stays sales contact" in spec
    assert "SITE-110 AC4 pricing chrome says Team Sync is available" in spec
    assert "SITE-110 AC5 waitlist is Enterprise interest copy" in spec
    assert "SITE-110 AC6 no Enterprise self-serve Stripe Price" in spec


@pytest.mark.req("REQ-SITE-121")
@pytest.mark.technique_nominal
def test_pricing_claims_align_with_terms() -> None:
    """Pricing marketing stays aligned with Terms: no default E2E or self-serve SLA."""
    pricing = (ROOT / "src" / "pages" / "pricing.astro").read_text()
    assert "'End-to-end encryption'" not in pricing
    assert '"End-to-end encryption"' not in pricing
    assert "TLS in transit; org-isolated rooms" in pricing
    assert "server only sees ciphertext" not in pricing.lower()
    assert "99.9% SLA guarantee" not in pricing
    assert "Custom availability terms via MSA" in pricing
    assert "ctaHref: '/contact?intent=enterprise'" in pricing
    assert "Optional client-side end-to-end encryption" in pricing
    assert "it is not the managed default" in pricing

    pages = ROOT / "src" / "pages"
    assert not (pages / "_security.astro").exists()
    assert not (pages / "_enterprise.astro").exists()
    security = (pages / "security.astro").read_text()
    enterprise = (pages / "enterprise.astro").read_text()
    assert "server only sees ciphertext" not in security.lower()
    assert "99.9% SLA guarantee" not in security
    assert "Not the managed default" in security
    assert "99.9% SLA guarantee" not in enterprise
    assert "End-to-end encryption (AES-256-GCM)" not in enterprise
    assert "Custom availability terms via MSA" in enterprise

    live = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/pricing/"],
        text=True,
        timeout=30,
    )
    assert "TLS in transit" in live
    assert "Custom availability terms via MSA" in live
    assert "Optional client-side end-to-end encryption" in live
    assert "not the managed default" in live
    assert "server only sees ciphertext" not in live.lower()
    assert "99.9% SLA guarantee" not in live
    live_security_draft = subprocess.run(
        ["curl", "-sS", "-o", "/dev/null", "-w", "%{http_code}", "https://rtmx.ai/_security"],
        check=True,
        capture_output=True,
        text=True,
        timeout=30,
    )
    live_enterprise_draft = subprocess.run(
        ["curl", "-sS", "-o", "/dev/null", "-w", "%{http_code}", "https://rtmx.ai/_enterprise"],
        check=True,
        capture_output=True,
        text=True,
        timeout=30,
    )
    assert live_security_draft.stdout.strip() == "404"
    assert live_enterprise_draft.stdout.strip() == "404"

    spec = (ROOT / "tests" / "e2e" / "legal_claims.spec.ts").read_text()
    assert "pricing claims align with Terms (SITE-121)" in spec
    assert "SITE-121 AC1 Team features omit bare End-to-end encryption" in spec
    assert "SITE-121 AC2 FAQ does not claim the server only sees ciphertext" in spec
    assert "SITE-121 AC3 99.9% SLA is not a Team self-serve entitlement" in spec
    assert "SITE-121 AC4 optional E2E is customer-controlled not the managed default" in spec
    assert "SITE-121 AC6 draft security and enterprise pages stay unpublished" in spec


@pytest.mark.req("REQ-SITE-112")
@pytest.mark.technique_nominal
def test_self_serve_managed_checkout() -> None:
    """Self-serve managed Checkout signs in, pins the host, and keeps license URL editable."""
    checkout = (ROOT / "src" / "pages" / "checkout.astro").read_text()
    billing = (ROOT / "src" / "pages" / "billing" / "manage.astro").read_text()
    assert 'id="server-url"' in checkout
    assert 'type="hidden" id="server-url"' in checkout
    assert 'data-testid="hosted-oauth-help"' in checkout
    assert "You do not need to paste an admin key" in checkout
    assert "applyAnonymousHostedChrome" in checkout
    assert 'id="license-server-url"' in checkout
    assert 'type="url"' in checkout
    assert 'type="hidden" id="server-url"' in billing
    assert "Mint admin API key" in checkout

    live_checkout = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/checkout/"],
        text=True,
        timeout=30,
    )
    assert 'id="server-url"' in live_checkout
    assert 'id="license-server-url"' in live_checkout

    spec = (ROOT / "tests" / "e2e" / "checkout.spec.ts").read_text()
    assert "self-serve managed checkout funnel" in spec
    assert "SITE-112 AC1 anonymous visitors browse checkout and sign in on CTA" in spec
    assert "SITE-112 AC2 signed-in buyer can create or select an organization" in spec
    assert "SITE-112 AC3 buyer can mint an admin key or start Checkout with the session" in spec
    assert "SITE-112 AC4 hosted checkout and billing manage pin the sync host" in spec
    assert "SITE-112 AC6 self-managed license path keeps an editable server URL" in spec


@pytest.mark.req("REQ-SITE-123")
@pytest.mark.technique_nominal
def test_unified_purchase_hub() -> None:
    """Checkout hub has three tabs and one CTA whose label follows the active tab."""
    checkout = (ROOT / "src" / "pages" / "checkout.astro").read_text()
    assert 'data-testid="checkout-tabs"' in checkout
    assert 'data-testid="checkout-tab-individual"' in checkout
    assert 'data-testid="checkout-tab-team"' in checkout
    assert 'data-testid="checkout-tab-self-hosted"' in checkout
    assert checkout.count('data-testid="checkout-cta"') == 1
    assert "Continue to Stripe Checkout" in checkout
    assert "Continue with your RTMX account" in checkout
    assert "Issue and download license" in checkout

    live_checkout = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/checkout/"],
        text=True,
        timeout=30,
    )
    assert 'data-testid="checkout-tabs"' in live_checkout
    assert 'data-testid="checkout-tab-individual"' in live_checkout
    assert 'data-testid="checkout-tab-team"' in live_checkout
    assert 'data-testid="checkout-tab-self-hosted"' in live_checkout
    assert live_checkout.count('data-testid="checkout-cta"') == 1

    spec = (ROOT / "tests" / "e2e" / "checkout.spec.ts").read_text()
    assert "unified purchase hub (SITE-123)" in spec
    assert "SITE-123 AC1 checkout shows Individual Team and Self-managed tabs" in spec
    assert "SITE-123 AC2 checkout has exactly one primary CTA" in spec
    assert "SITE-123 AC3 CTA label follows Stripe or license for the active tab" in spec


@pytest.mark.req("REQ-SITE-129")
@pytest.mark.technique_nominal
def test_individual_account_copy() -> None:
    """Individual tab copy is account-first and omits seat chrome."""
    checkout = (ROOT / "src" / "pages" / "checkout.astro").read_text()
    assert 'data-testid="individual-lede"' in checkout
    assert "Your RTMX account is how you use Sync and collaborate with others." in checkout
    assert "not a seat pack, not a personal org purchase" in checkout
    assert "Continue with your RTMX account" in checkout

    live_checkout = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/checkout/?tab=individual"],
        text=True,
        timeout=30,
    )
    assert 'data-testid="individual-lede"' in live_checkout
    assert "Your RTMX account is how you use Sync and collaborate with others." in live_checkout
    assert "not a seat pack, not a personal org purchase" in live_checkout

    spec = (ROOT / "tests" / "e2e" / "checkout.spec.ts").read_text()
    assert "individual account copy (SITE-129)" in spec
    assert "SITE-129 AC1 Individual tab has no seat-locked chrome" in spec
    assert "SITE-129 AC2 Individual lede and CTA are account-oriented" in spec


@pytest.mark.req("REQ-SITE-124")
@pytest.mark.technique_nominal
def test_collapsed_org_ui() -> None:
    """Checkout org UI is create-only with zero orgs and a single selector otherwise."""
    checkout = (ROOT / "src" / "pages" / "checkout.astro").read_text()
    assert 'data-testid="org-select-wrap"' in checkout
    assert 'data-testid="org-create-wrap"' in checkout
    assert 'data-testid="org-create"' in checkout
    assert "Create organization" in checkout
    assert "Create new organization" in checkout
    assert "CREATE_SENTINEL" in checkout
    assert "orgSelect.value = org.slug || org.id" in checkout

    live_checkout = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/checkout/"],
        text=True,
        timeout=30,
    )
    assert 'data-testid="org-select-wrap"' in live_checkout
    assert 'data-testid="org-create-wrap"' in live_checkout
    assert 'data-testid="org-create"' in live_checkout
    assert "Create organization" in live_checkout
    assert "SITE-124" in live_checkout

    spec = (ROOT / "tests" / "e2e" / "checkout.spec.ts").read_text()
    assert "collapsed org UI (SITE-124)" in spec
    assert "SITE-124 AC1 zero orgs shows create-only without an org select" in spec
    assert "SITE-124 AC2 memberships show one selector with create as an option" in spec
    assert "SITE-124 AC3 creating an org selects it for Checkout" in spec


@pytest.mark.req("REQ-SITE-127")
@pytest.mark.technique_nominal
def test_org_visibility_on_create() -> None:
    """Org create exposes Public/Private visibility, defaulting to Private."""
    checkout = (ROOT / "src" / "pages" / "checkout.astro").read_text()
    assert 'data-testid="org-visibility"' in checkout
    assert 'data-testid="org-visibility-private"' in checkout
    assert 'data-testid="org-visibility-public"' in checkout
    assert "free for open-source collaboration" in checkout
    assert "Team trial or" in checkout
    assert "visibility: selectedVisibility()" in checkout

    live_checkout = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/checkout/"],
        text=True,
        timeout=30,
    )
    assert 'data-testid="org-visibility"' in live_checkout
    assert 'data-testid="org-visibility-private"' in live_checkout
    assert "free for open-source collaboration" in live_checkout

    spec = (ROOT / "tests" / "e2e" / "checkout.spec.ts").read_text()
    assert "visibility on create (SITE-127)" in spec
    assert "SITE-127 AC1 visibility control defaults to Private" in spec
    assert "SITE-127 AC2 visibility copy distinguishes public free vs private paid" in spec
    assert "SITE-127 AC3 create payload sends visibility to sync" in spec


@pytest.mark.req("REQ-SITE-125")
@pytest.mark.technique_nominal
def test_individual_path() -> None:
    """SITE-125 personal-org quantity 1 is historical; Individual is account-first."""
    req = (ROOT / "docs" / "requirements" / "WEBSITE" / "REQ-SITE-125.md").read_text()
    assert "Historical" in req
    assert "Superseded by" in req
    assert "REQ-SITE-129" in req
    assert "REQ-SITE-130" in req
    assert "REQ-SITE-131" in req

    checkout = (ROOT / "src" / "pages" / "checkout.astro").read_text()
    assert "ensurePersonalOrg" not in checkout
    assert "not a seat pack, not a personal org purchase" in checkout
    assert "SITE-130: account-only — no personal-org mint, no Team org chrome." in checkout

    live_checkout = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/checkout/?tab=individual"],
        text=True,
        timeout=30,
    )
    assert 'data-testid="individual-lede"' in live_checkout
    assert "not a seat pack, not a personal org purchase" in live_checkout
    assert "ensurePersonalOrg" not in live_checkout

    spec = (ROOT / "tests" / "e2e" / "checkout.spec.ts").read_text()
    assert "individual path (SITE-125)" in spec
    assert "SITE-125 AC1 Individual tab is the superseded account-first path" in spec
    assert "SITE-125 AC2 Individual does not create or reuse a personal org" in spec
    assert "SITE-125 AC3 Individual does not start Team quantity-1 Checkout" in spec


@pytest.mark.req("REQ-SITE-126")
@pytest.mark.technique_nominal
def test_self_hosted_tab() -> None:
    """Self-hosted license issue/download lives on /checkout; /license redirects."""
    checkout = (ROOT / "src" / "pages" / "checkout.astro").read_text()
    assert 'data-testid="checkout-tab-self-hosted"' in checkout
    assert 'data-testid="checkout-panel-self-hosted"' in checkout
    assert 'id="license-server-url"' in checkout
    assert 'id="license-org-ref"' in checkout
    assert 'id="license-api-key"' in checkout
    assert "Issue and download license" in checkout

    license_page = (ROOT / "src" / "pages" / "license.astro").read_text()
    assert "Astro.redirect('/checkout?tab=self-hosted')" in license_page

    pricing = (ROOT / "src" / "pages" / "pricing.astro").read_text()
    assert "Self-managed license" in pricing
    assert "/checkout?tab=self-hosted" in pricing

    live_checkout = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/checkout/?tab=self-hosted"],
        text=True,
        timeout=30,
    )
    assert 'data-testid="checkout-panel-self-hosted"' in live_checkout
    assert 'id="license-server-url"' in live_checkout
    assert 'id="license-org-ref"' in live_checkout
    assert 'id="license-api-key"' in live_checkout

    live_license = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/license/"],
        text=True,
        timeout=30,
    )
    assert "/checkout?tab=self-hosted" in live_license

    spec = (ROOT / "tests" / "e2e" / "checkout.spec.ts").read_text()
    assert "self-hosted tab (SITE-126)" in spec
    assert "SITE-126 AC1 Self-hosted tab embeds issue and download chrome" in spec
    assert "SITE-126 AC2 /license redirects to the Self-hosted tab" in spec
    assert "SITE-126 AC3 Pricing Self-managed license reaches the Self-hosted tab" in spec


@pytest.mark.req("REQ-SITE-130")
@pytest.mark.technique_nominal
def test_no_personal_org() -> None:
    """Individual Checkout does not mint a personal org or start Team quantity-1."""
    checkout = (ROOT / "src" / "pages" / "checkout.astro").read_text()
    assert "ensurePersonalOrg" not in checkout
    assert "SITE-130: account-only — no personal-org mint, no Team org chrome." in checkout
    assert "not a seat pack, not a personal org purchase" in checkout
    assert "Continue with your RTMX account" in checkout

    live_checkout = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/checkout/?tab=individual"],
        text=True,
        timeout=30,
    )
    assert 'data-testid="checkout-panel-individual"' in live_checkout
    assert "not a seat pack, not a personal org purchase" in live_checkout
    assert "ensurePersonalOrg" not in live_checkout

    spec = (ROOT / "tests" / "e2e" / "checkout.spec.ts").read_text()
    assert "no personal org (SITE-130)" in spec
    assert "SITE-130 AC1 Individual does not create a Personal-named org" in spec
    assert "SITE-130 AC2 Individual does not default to Team Checkout quantity 1" in spec
    assert "SITE-130 AC3 entering Individual does not POST a personal org" in spec


@pytest.mark.req("REQ-SITE-131")
@pytest.mark.technique_nominal
def test_public_affiliate() -> None:
    """Free Individual affiliates with public orgs and refuses private targets."""
    checkout = (ROOT / "src" / "pages" / "checkout.astro").read_text()
    assert 'data-testid="individual-public-panel"' in checkout
    assert 'data-testid="individual-public-org"' in checkout
    assert "Only <strong>public</strong> orgs appear here" in checkout
    assert "Free Individual only works with public organizations. Use Team for private." in checkout
    assert "(o.visibility || 'private') === 'public'" in checkout

    live_checkout = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/checkout/?tab=individual"],
        text=True,
        timeout=30,
    )
    assert 'data-testid="individual-public-panel"' in live_checkout
    assert 'data-testid="individual-public-org"' in live_checkout
    assert "Only <strong>public</strong> orgs appear here" in live_checkout

    spec = (ROOT / "tests" / "e2e" / "checkout.spec.ts").read_text()
    assert "public affiliate (SITE-131)" in spec
    assert "SITE-131 AC1 Individual shows public org select" in spec
    assert "SITE-131 AC2 private org targets rejected for free Individual" in spec


@pytest.mark.req("REQ-SITE-132")
@pytest.mark.technique_nominal
def test_multi_org_github_affiliate() -> None:
    """Account shows GitHub candidates and multi public-org memberships."""
    account = (ROOT / "src" / "pages" / "account.astro").read_text()
    assert 'data-testid="github-affiliation"' in account
    assert 'data-testid="github-org-candidates"' in account
    assert 'data-testid="org-membership-list"' in account
    assert "Private Sync orgs stay on the Team path." in account
    assert "select-org-" in account

    live_account = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/account/"],
        text=True,
        timeout=30,
    )
    assert 'data-testid="github-affiliation"' in live_account
    assert 'data-testid="github-org-candidates"' in live_account
    assert 'data-testid="org-membership-list"' in live_account

    spec = (ROOT / "tests" / "e2e" / "account.spec.ts").read_text()
    assert "multi org github affiliate (SITE-132)" in spec
    assert "SITE-132 AC1 GitHub candidates rendered when API returns orgs" in spec
    assert "SITE-132 AC2 affiliate with two public orgs without Team Checkout" in spec
    assert "SITE-132 AC3 membership list shows all orgs and active org is selectable" in spec
    assert "SITE-132 AC4 Individual still refuses private org targets" in spec


@pytest.mark.req("REQ-SITE-128")
@pytest.mark.technique_nominal
def test_oss_pricing_copy() -> None:
    """Pricing states public OSS Sync is free and private hosted Sync is paid."""
    pricing = (ROOT / "src" / "pages" / "pricing.astro").read_text()
    assert "Public organizations for open-source collaboration on managed Sync are" in pricing
    assert "Private hosted Sync requires a Team trial or subscription." in pricing
    assert 'data-testid="pricing-public-org-faq"' in pricing
    assert "99.9% SLA guarantee" not in pricing
    assert "server only sees ciphertext" not in pricing

    live_pricing = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/pricing/"],
        text=True,
        timeout=30,
    )
    assert "Public organizations for open-source collaboration on managed Sync are" in live_pricing
    assert "Private hosted Sync requires a Team trial or subscription" in live_pricing
    assert 'data-testid="pricing-public-org-faq"' in live_pricing

    spec = (ROOT / "tests" / "e2e" / "legal_claims.spec.ts").read_text()
    assert "OSS pricing copy (SITE-128)" in spec
    assert "SITE-128 AC1 Pricing mentions public OSS free collaboration" in spec
    assert "SITE-128 AC2 Pricing states private hosted Sync is paid or trial" in spec
    assert "SITE-128 AC3 pricing keeps SITE-121 SLA and E2E limits" in spec
    assert "SITE-128 AC4 public OSS pricing is shipped after BILLING-017" in spec


@pytest.mark.req("REQ-SITE-120")
@pytest.mark.technique_nominal
def test_microsoft_control() -> None:
    """Login shows Microsoft only when /auth/providers lists microsoft."""
    login = (ROOT / "src" / "pages" / "login.astro").read_text()
    assert "Continue with Microsoft" in login
    assert 'data-mark="microsoft"' in login
    assert "startOAuth('microsoft')" in login

    host = os.environ.get("PUBLIC_RTMX_SYNC_HTTP_URL", "https://sync.rtmx.ai").rstrip("/")
    providers = json.loads(
        subprocess.check_output(["curl", "-fsS", f"{host}/auth/providers"], text=True)
    )
    assert "microsoft" not in providers["providers"]

    live_login = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/login/"],
        text=True,
        timeout=30,
    )
    assert "Continue with Microsoft" in live_login
    assert 'data-provider="microsoft"' in live_login
    assert 'id="login-microsoft"' in live_login

    spec = (ROOT / "tests" / "e2e" / "oauth.spec.ts").read_text()
    assert "Microsoft control (SITE-120)" in spec
    assert "SITE-120 AC1 Microsoft control uses official mark and Continue with Microsoft" in spec
    assert "SITE-120 AC2 Microsoft control is absent when microsoft is not listed" in spec
    assert "SITE-120 AC3 click starts OAuth via startOAuth microsoft" in spec
    assert "SITE-120 AC4 Playwright covers presence when providers mock includes microsoft" in spec


@pytest.mark.req("REQ-SITE-133")
@pytest.mark.technique_nominal
def test_adoption_recommendations() -> None:
    """Account recommends seeded Sync adoption entries and Join affiliates."""
    account = (ROOT / "src" / "pages" / "account.astro").read_text()
    assert 'data-testid="adoption-recommendations"' in account
    assert 'data-testid="adoption-list"' in account
    assert "server + '/adoption'" in account
    assert "adopt-join-" in account
    assert "/orgs/' + encodeURIComponent(orgSlug) + '/join'" in account
    assert "rtmx-ai/rtmx" in account

    live_account = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/account/"],
        text=True,
        timeout=30,
    )
    assert 'data-testid="adoption-recommendations"' in live_account
    assert 'data-testid="adoption-list"' in live_account
    assert "rtmx-ai/rtmx" in live_account

    spec = (ROOT / "tests" / "e2e" / "account.spec.ts").read_text()
    assert "adoption recommendations (SITE-133)" in spec
    assert "SITE-133 AC1 recommendations panel fetches the adoption registry" in spec
    assert "SITE-133 AC2 seeded github.com/rtmx-ai/rtmx entry is visible" in spec
    assert "SITE-133 AC3 Join CTA affiliates to rtmx-ai public org when not a member" in spec
    assert "SITE-133 AC4 Playwright covers adoption recommendations and Join CTA" in spec


@pytest.mark.req("REQ-SITE-142")
@pytest.mark.technique_nominal
def test_membership_provenance_copy() -> None:
    """Organizations explain Join vs Prove with GitHub provenance."""
    account = (ROOT / "src" / "pages" / "account.astro").read_text()
    assert 'data-testid="org-provenance-help"' in account
    assert "not necessarily a GitHub" in account
    assert "no forge membership proof" in account
    assert "Join does" in account
    assert "require linking GitHub" in account
    assert "Prove with GitHub" in account
    assert "verifies GitHub organization" in account

    live_account = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/account/"],
        text=True,
        timeout=30,
    )
    assert 'data-testid="org-provenance-help"' in live_account
    assert "not necessarily a GitHub" in live_account
    assert "no forge membership proof" in live_account
    assert "Prove with GitHub" in live_account

    spec = (ROOT / "tests" / "e2e" / "account.spec.ts").read_text()
    assert "membership provenance copy (SITE-142)" in spec
    assert "SITE-142 AC1 provenance help states Sync org is not necessarily a GitHub org" in spec
    assert "SITE-142 AC2 Join path labeled without requiring GitHub" in spec
    assert "SITE-142 AC3 Prove with GitHub labeled as membership verification" in spec
    assert "SITE-142 AC4 E2E asserts both provenance phrases" in spec


@pytest.mark.req("REQ-SITE-143")
@pytest.mark.technique_nominal
def test_unified_organizations_join_first() -> None:
    """Account uses one Organizations tab and Join works without GitHub."""
    account = (ROOT / "src" / "pages" / "account.astro").read_text()
    assert 'data-tab="profile"' in account
    assert 'data-tab="organizations"' in account
    assert 'data-tab="connections"' in account
    assert 'data-testid="account-billing-link"' in account
    assert 'data-tab="adoption"' not in account
    assert 'data-tab="github"' not in account
    assert "Your Sync orgs" in account
    assert "Join a public Sync org" in account
    assert "Prove with GitHub" in account
    assert "Join does" in account
    assert "require linking GitHub" in account

    live_account = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/account/"],
        text=True,
        timeout=30,
    )
    assert 'data-tab="organizations"' in live_account
    assert 'data-tab="connections"' in live_account
    assert 'data-testid="account-billing-link"' in live_account
    assert 'data-tab="adoption"' not in live_account
    assert 'data-tab="github"' not in live_account
    assert "Your Sync orgs" in live_account
    assert "Join a public Sync org" in live_account

    spec = (ROOT / "tests" / "e2e" / "account.spec.ts").read_text()
    assert "unified Organizations Join-first (SITE-143)" in spec
    assert "SITE-143 AC1 tab strip is Profile, Organizations, Connections, and Billing" in spec
    assert "SITE-143 AC2 no top-level adoption or GitHub tabs" in spec
    assert "SITE-143 AC3 Organizations sections are Your orgs then Join then Prove with GitHub" in spec
    assert "SITE-143 AC4 Join CTA works without linking GitHub" in spec
    assert "SITE-143 AC5 Playwright covers Organizations IA and Join without GitHub" in spec


@pytest.mark.req("REQ-SITE-144")
@pytest.mark.technique_nominal
def test_connections_vault_copy() -> None:
    """SITE-144 Asana-only Connect CTAs are historical; vault copy remains."""
    req = (ROOT / "docs" / "requirements" / "WEBSITE" / "REQ-SITE-144.md").read_text()
    assert "Historical" in req
    assert "Superseded by" in req
    assert "REQ-SITE-155" in req
    assert "REQ-SITE-156" in req
    assert "REQ-SITE-157" in req

    account = (ROOT / "src" / "pages" / "account.astro").read_text()
    assert 'data-testid="connections-vault-help"' in account
    assert "Vaulted project-tool OAuth" in account
    assert "This is not forge" in account
    assert 'data-testid="connect-asana"' in account
    assert 'data-testid="connect-jira"' in account
    assert 'data-testid="connect-monday"' in account
    assert 'data-testid="connect-gitlab"' in account
    assert 'data-testid="connect-github"' in account

    live_account = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/account/"],
        text=True,
        timeout=30,
    )
    assert 'data-testid="connections-vault-help"' in live_account
    assert "Vaulted project-tool" in live_account
    assert "This is not forge" in live_account
    assert 'data-testid="connect-asana"' in live_account
    assert 'data-testid="connect-github"' in live_account

    spec = (ROOT / "tests" / "e2e" / "account.spec.ts").read_text()
    assert "Connections vault-only copy (SITE-144)" in spec
    assert "SITE-144 AC1 Connections intro describes vaulted project-tool OAuth" in spec
    assert "SITE-144 AC2 Connections copy distinguishes Organizations forge prove" in spec
    assert "SITE-144 AC3 Asana-only Connect CTAs are superseded by later providers" in spec
    assert "SITE-144 AC4 Playwright covers vault copy and current provider CTAs" in spec


@pytest.mark.req("REQ-SITE-020")
@pytest.mark.technique_nominal
def test_carousel_accessibility() -> None:
    """SITE-020 carousel supports arrow keys and ARIA live announcements."""
    carousel = (ROOT / "src" / "components" / "TerminalCarousel.astro").read_text()
    assert 'tabindex="0"' in carousel
    assert "ArrowLeft" in carousel
    assert "ArrowRight" in carousel
    assert 'aria-live="polite"' in carousel
    assert "carousel-live-region" in carousel
    assert 'role="tabpanel"' in carousel
    assert 'role="tablist"' in carousel
    assert "aria-selected" in carousel

    live = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/"],
        text=True,
        timeout=30,
    )
    assert "carousel-live-region" in live
    assert 'aria-live="polite"' in live
    assert "ArrowRight" in live

    spec = (ROOT / "tests" / "e2e" / "keyboard.spec.ts").read_text()
    assert "carousel accessibility (SITE-020)" in spec
    assert "SITE-020 AC1 arrow keys change carousel slides" in spec
    assert "SITE-020 AC2 aria-live announces carousel slide changes" in spec
    assert "SITE-020 AC3 dots expose tablist roles and aria-selected" in spec


@pytest.mark.req("REQ-SITE-021")
@pytest.mark.technique_nominal
def test_form_validation() -> None:
    """SITE-021 pricing form validates email and shows loading and result states."""
    pricing = (ROOT / "src" / "pages" / "pricing.astro").read_text()
    assert 'id="waitlist-form"' in pricing
    assert 'aria-describedby="email-error"' in pricing
    assert "aria-invalid" in pricing
    assert "is-loading" in pricing
    assert "button-spinner" in pricing
    assert "forms.rtmx.ai/api/form-submit" in pricing
    assert "is-success" in pricing
    assert "is-error" in pricing

    live = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/pricing/"],
        text=True,
        timeout=30,
    )
    assert 'id="waitlist-form"' in live
    assert 'id="email-error"' in live
    assert "aria-describedby" in live
    assert "button-spinner" in live

    spec = (ROOT / "tests" / "e2e" / "forms.spec.ts").read_text()
    assert "pricing form validation (SITE-021)" in spec
    assert "SITE-021 AC1 invalid pricing email shows error and aria-invalid" in spec
    assert "SITE-021 AC2 valid pricing submit shows loading state" in spec
    assert "SITE-021 AC3 pricing form shows success and error states" in spec


@pytest.mark.req("REQ-SITE-024")
@pytest.mark.technique_nominal
def test_header_nav_component() -> None:
    """SITE-024 header navigation is a HeaderNav Astro component."""
    config = (ROOT / "astro.config.mjs").read_text()
    assert "Header: './src/components/Header.astro'" in config
    assert "innerHTML" not in config

    header = (ROOT / "src" / "components" / "Header.astro").read_text()
    assert "import HeaderNav from './HeaderNav.astro'" in header
    assert "<HeaderNav />" in header

    nav = (ROOT / "src" / "components" / "HeaderNav.astro").read_text()
    assert 'data-testid="header-nav"' in nav
    assert 'href="/sync"' in nav
    assert 'href="/docs"' in nav
    assert 'href="/docs/blog"' in nav
    assert 'href="/pricing"' in nav

    live_home = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/"],
        text=True,
        timeout=30,
    )
    assert 'data-testid="header-nav"' in live_home
    assert 'data-testid="nav-sync"' in live_home

    spec = (ROOT / "tests" / "e2e" / "header.spec.ts").read_text()
    assert "header nav component (SITE-024)" in spec
    assert "SITE-024 AC1 Header override renders HeaderNav" in spec
    assert "SITE-024 AC2 docs header renders HeaderNav" in spec
    assert "SITE-024 AC3 HeaderNav lists Sync Docs Blog Pricing" in spec


@pytest.mark.req("REQ-SITE-005")
@pytest.mark.technique_nominal
def test_roadmap_page() -> None:
    """SITE-005 roadmap page shows phase progress and status indicators."""
    page = (ROOT / "src" / "pages" / "roadmap.astro").read_text()
    assert "Project Roadmap" in page
    assert 'data-sync="overall-pct"' in page
    assert "data-sync-phase" in page
    assert 'data-sync="phase-badge"' in page
    assert "status-complete" in page

    live = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/roadmap/"],
        text=True,
        timeout=30,
    )
    assert "Project Roadmap" in live
    assert 'data-sync="overall-pct"' in live
    assert "data-sync-phase" in live

    spec = (ROOT / "tests" / "e2e" / "roadmap.spec.ts").read_text()
    assert "roadmap page (SITE-005)" in spec
    assert "SITE-005 AC1 roadmap page exists" in spec
    assert "SITE-005 AC2 phase progress visualization with status indicators" in spec
    assert "SITE-005 AC3 static baseline remains when live overlay is unconfigured" in spec


@pytest.mark.req("REQ-SITE-023")
@pytest.mark.technique_nominal
def test_competitive_comparison() -> None:
    """SITE-023 compare page positions RTMX vs Jira, Linear, and GitHub Projects."""
    compare = (ROOT / "src" / "content" / "docs" / "docs" / "guides" / "compare.md").read_text()
    assert "## RTMX vs Jira" in compare
    assert "## RTMX vs Linear" in compare
    assert "## RTMX vs GitHub Projects" in compare
    assert "## Summary" in compare
    assert "Jira, Linear" in compare
    assert "GitHub Projects" in compare

    live = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/docs/guides/compare/"],
        text=True,
        timeout=30,
    )
    assert "RTMX vs Other Tools" in live
    assert "RTMX vs Jira" in live
    assert "RTMX vs Linear" in live
    assert "RTMX vs GitHub Projects" in live

    spec = (ROOT / "tests" / "e2e" / "compare.spec.ts").read_text()
    assert "competitive comparison (SITE-023)" in spec
    assert "SITE-023 AC1 comparison page exists" in spec
    assert "SITE-023 AC2 compare page positions Jira Linear GitHub Projects" in spec
    assert "SITE-023 AC3 summary table names Jira Linear GitHub Projects" in spec


@pytest.mark.req("REQ-SITE-017")
@pytest.mark.technique_nominal
def test_audience_pages() -> None:
    """SITE-017 distinct audience pages for developers, enterprise, and defense."""
    guides = ROOT / "src" / "content" / "docs" / "docs" / "guides"
    developers = (guides / "for-developers.md").read_text()
    enterprise = (guides / "for-enterprise.md").read_text()
    defense = (guides / "for-defense.md").read_text()
    assert "title: RTMX for Developers" in developers
    assert "title: RTMX for Enterprise" in enterprise
    assert "title: RTMX for Defense & Government" in defense

    config = (ROOT / "astro.config.mjs").read_text()
    assert "docs/guides/for-developers" in config
    assert "docs/guides/for-enterprise" in config
    assert "docs/guides/for-defense" in config

    for path, needle in (
        ("https://rtmx.ai/docs/guides/for-developers/", "RTMX for Developers"),
        ("https://rtmx.ai/docs/guides/for-enterprise/", "RTMX for Enterprise"),
        ("https://rtmx.ai/docs/guides/for-defense/", "RTMX for Defense"),
    ):
        live = subprocess.check_output(["curl", "-fsSL", path], text=True, timeout=30)
        assert needle in live

    spec = (ROOT / "tests" / "e2e" / "audience.spec.ts").read_text()
    assert "audience pages (SITE-017)" in spec
    assert "SITE-017 AC1 developers audience page exists" in spec
    assert "SITE-017 AC2 enterprise audience page exists" in spec
    assert "SITE-017 AC3 defense audience page exists" in spec


@pytest.mark.req("REQ-SITE-181")
@pytest.mark.technique_nominal
def test_docs_title_rewrite() -> None:
    """SITE-181 tab titles rewrite to RTMX Sync instead of Intent for AI."""
    cfg = (ROOT / "astro.config.mjs").read_text()
    assert "Intent for AI" not in cfg
    assert "RTMX Sync" in cfg
    assert r"\\bRTMX\\b" in cfg
    assert r"/\bRTMX\b/" not in cfg

    spec = (ROOT / "tests" / "e2e" / "title_sync.spec.ts").read_text()
    assert "docs title rewrite (SITE-181)" in spec
    assert "SITE-181 AC1 docs titles are Sync-aligned" in spec
    assert "SITE-181 AC2 home title is Sync-aligned" in spec
    assert "SITE-181 AC3 title rewrite uses word boundaries and omits Intent for AI" in spec


@pytest.mark.req("REQ-SITE-178")
@pytest.mark.technique_nominal
def test_legal_meta_sync() -> None:
    """SITE-178 Privacy/Terms legal meta names RTMX Sync and related services."""
    privacy = (ROOT / "src" / "pages" / "privacy.astro").read_text()
    terms = (ROOT / "src" / "pages" / "terms.astro").read_text()
    assert "RTMX Sync and related services" in privacy
    assert "open-source RTMX CLI and hosted Sync" in privacy
    assert "Requirements Traceability Matrix service" not in privacy
    assert "RTMX Sync and related services" in terms
    assert "open-source RTMX CLI and hosted Sync" in terms
    assert "Requirements Traceability Matrix service" not in terms

    for path, heading in (
        ("https://rtmx.ai/privacy/", "Privacy Policy"),
        ("https://rtmx.ai/terms/", "Terms of Service"),
    ):
        live = subprocess.check_output(["curl", "-fsSL", path], text=True, timeout=30)
        assert heading in live
        assert "RTMX Sync and related services" in live
        assert "open-source RTMX CLI and hosted Sync" in live
        assert "Requirements Traceability Matrix service" not in live

    spec = (ROOT / "tests" / "e2e" / "legal_meta.spec.ts").read_text()
    assert "legal meta Sync naming (SITE-178)" in spec
    assert "SITE-178 AC1 privacy legal meta names RTMX Sync" in spec
    assert "SITE-178 AC2 terms legal meta names RTMX Sync" in spec
    assert "SITE-178 AC3 legal meta omits Requirements Traceability Matrix service" in spec


@pytest.mark.req("REQ-SITE-180")
@pytest.mark.technique_nominal
def test_show_hn_sync_note() -> None:
    """SITE-180 Show HN mentions RTMX Sync as the live multiplayer room."""
    post = (ROOT / "src" / "content" / "docs" / "docs" / "blog" / "show-hn-rtmx.md").read_text()
    assert "RTMX Sync" in post
    assert "live multiplayer room" in post
    assert "Join a Sync room" in post
    assert "multiplayer" in post.lower()

    live = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/docs/blog/show-hn-rtmx/"],
        text=True,
        timeout=30,
    )
    assert "live multiplayer room" in live
    assert "Join a Sync room" in live
    assert "optional RTMX Sync multiplayer rooms" in live

    spec = (ROOT / "tests" / "e2e" / "show_hn_sync.spec.ts").read_text()
    assert "Show HN Sync-aware note (SITE-180)" in spec
    assert "SITE-180 AC1 Show HN mentions Sync as live multiplayer room" in spec


@pytest.mark.req("REQ-SITE-006")
@pytest.mark.technique_nominal
def test_dark_theme() -> None:
    """SITE-006 website uses dark mode by default."""
    provider = (ROOT / "src" / "components" / "ThemeProvider.astro").read_text()
    select = (ROOT / "src" / "components" / "ThemeSelect.astro").read_text()
    cfg = (ROOT / "astro.config.mjs").read_text()
    css = (ROOT / "src" / "styles" / "custom.css").read_text()
    assert "dataset.theme = 'dark'" in provider
    assert "theme selector removed" in provider
    assert "Dark-only site" in select
    assert 'setAttribute("data-theme","dark")' in cfg
    assert "--sl-color-bg: #0a0a0a" in css

    for path in ("https://rtmx.ai/", "https://rtmx.ai/docs/", "https://rtmx.ai/pricing/"):
        live = subprocess.check_output(["curl", "-fsSL", path], text=True, timeout=30)
        assert 'data-theme="dark"' in live

    spec = (ROOT / "tests" / "e2e" / "dark_theme.spec.ts").read_text()
    assert "dark theme default (SITE-006)" in spec
    assert "SITE-006 AC1 dark theme is active by default" in spec


@pytest.mark.req("REQ-SITE-022")
@pytest.mark.technique_nominal
def test_community_links() -> None:
    """SITE-022 community channels are linked from footers and docs sidebar."""
    hero = (ROOT / "src" / "components" / "Hero.astro").read_text()
    pricing = (ROOT / "src" / "pages" / "pricing.astro").read_text()
    cfg = (ROOT / "astro.config.mjs").read_text()
    assert 'aria-label="Community links"' in hero
    assert "https://github.com/rtmx-ai/rtmx/issues" in hero
    assert "https://github.com/rtmx-ai/rtmx/releases" in hero
    assert "mailto:dev@rtmx.ai" in hero
    assert 'aria-label="Community links"' in pricing
    assert "label: 'Community'" in cfg
    assert "https://github.com/rtmx-ai/rtmx/issues" in cfg
    assert "https://github.com/rtmx-ai/rtmx/releases" in cfg

    home = subprocess.check_output(["curl", "-fsSL", "https://rtmx.ai/"], text=True, timeout=30)
    assert "Community links" in home
    assert "https://github.com/rtmx-ai/rtmx/issues" in home
    assert "https://github.com/rtmx-ai/rtmx/releases" in home

    docs = subprocess.check_output(["curl", "-fsSL", "https://rtmx.ai/docs/"], text=True, timeout=30)
    assert "Community" in docs
    assert "https://github.com/rtmx-ai/rtmx/issues" in docs
    assert "https://github.com/rtmx-ai/rtmx/releases" in docs

    spec = (ROOT / "tests" / "e2e" / "community.spec.ts").read_text()
    assert "community links (SITE-022)" in spec
    assert "SITE-022 AC1 home footer shows community links" in spec
    assert "SITE-022 AC2 docs sidebar Community lists Issues and Releases" in spec


@pytest.mark.req("REQ-WEB-005b")
@pytest.mark.technique_nominal
def test_dashboard_status_overview() -> None:
    """WEB-005b dashboard UI renders overview percentage and phase breakdown."""
    page = (ROOT / "src" / "pages" / "dashboard.astro").read_text()
    assert 'data-testid="dashboard-overview"' in page
    assert 'data-testid="dashboard-overview-summary"' in page
    assert 'data-testid="dashboard-phase-list"' in page
    assert "completion_percent" in page
    assert "/api/overview" in page
    spec = (ROOT / "tests" / "e2e" / "dashboard.spec.ts").read_text()
    assert "WEB-005b AC1 dashboard renders completion percentage and phase breakdown" in spec
    assert "dashboard status overview WEB-005b" in spec

    live = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/dashboard/"],
        text=True,
        timeout=30,
    )
    assert 'data-testid="dashboard-overview"' in live
    assert 'data-testid="dashboard-phase-list"' in live


def _parse_headers_file(text: str) -> dict[str, str]:








    headers: dict[str, str] = {}
    for raw in text.splitlines():
        line = raw.strip()
        if not line or line == "/*" or line.startswith("#"):
            continue
        if ":" not in line:
            continue
        name, value = line.split(":", 1)
        headers[name.strip()] = value.strip()
    return headers


@pytest.mark.req("REQ-SITE-010")
@pytest.mark.technique_nominal
def test_security_headers() -> None:
    """_headers declares CSP and frame options; live responses serve them."""
    headers_path = ROOT / "public" / "_headers"
    assert headers_path.is_file(), "public/_headers required"
    policy = _parse_headers_file(headers_path.read_text())
    assert policy.get("X-Frame-Options") == "DENY"
    csp = policy.get("Content-Security-Policy", "")
    assert "default-src 'self'" in csp
    assert "frame-ancestors 'none'" in csp
    assert "https://static.cloudflareinsights.com" in csp
    assert "https://sync.rtmx.ai" in csp
    assert "wss://sync.rtmx.ai" in csp
    assert policy.get("X-Content-Type-Options") == "nosniff"
    assert policy.get("Referrer-Policy") == "strict-origin-when-cross-origin"

    worker = (
        ROOT / "infra" / "workers" / "security-headers" / "src" / "index.ts"
    ).read_text()
    assert "X-Frame-Options" in worker
    assert "Content-Security-Policy" in worker
    assert "applySecurityHeaders" in worker

    live = subprocess.run(
        ["curl", "-fsSI", "https://rtmx.ai/"],
        check=False,
        capture_output=True,
        text=True,
        timeout=30,
    )
    assert live.returncode == 0, live.stderr
    live_headers = {
        line.split(":", 1)[0].strip().lower(): line.split(":", 1)[1].strip()
        for line in live.stdout.splitlines()
        if ":" in line
    }
    assert live_headers.get("x-frame-options", "").upper() == "DENY"
    live_csp = live_headers.get("content-security-policy", "")
    assert "default-src 'self'" in live_csp
    assert "https://static.cloudflareinsights.com" in live_csp
    assert "https://sync.rtmx.ai" in live_csp
    assert "wss://sync.rtmx.ai" in live_csp


@pytest.mark.req("REQ-SITE-004")
@pytest.mark.technique_nominal
def test_gh_pages_deploy() -> None:
    """Push to main builds and deploys the site to GitHub Pages (REQ-SITE-004)."""
    assert DEPLOY_WORKFLOW.exists(), "deploy.yml required"
    content = DEPLOY_WORKFLOW.read_text()
    assert "push:" in content
    assert "branches: [main]" in content
    assert "npm run build" in content
    assert "actions/upload-pages-artifact@" in content
    assert "path: dist" in content
    assert "actions/deploy-pages@" in content
    assert "name: Deploy to GitHub Pages" in content

    cname = (ROOT / "public" / "CNAME").read_text().strip()
    assert cname == "rtmx.ai"

    headers = subprocess.run(
        ["curl", "-fsSI", "https://rtmx.ai/"],
        check=False,
        capture_output=True,
        text=True,
        timeout=30,
    )
    assert headers.returncode == 0, headers.stderr
    lowered = headers.stdout.lower()
    assert " 200" in lowered.splitlines()[0]
    assert "x-github-request-id:" in lowered

    body = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/"],
        text=True,
        timeout=30,
    )
    assert "RTMX" in body


@pytest.mark.req("REQ-SITE-109")
@pytest.mark.technique_nominal
def test_production_sync_url_in_deploy_workflow() -> None:
    """Build step passes PUBLIC_RTMX_SYNC_HTTP_URL to Astro."""
    assert DEPLOY_WORKFLOW.exists(), "deploy.yml required"
    content = DEPLOY_WORKFLOW.read_text()
    assert "PUBLIC_RTMX_SYNC_HTTP_URL" in content
    assert "npm run build" in content
    build_idx = content.index("npm run build")
    env_section = content[:build_idx]
    assert "PUBLIC_RTMX_SYNC_HTTP_URL" in env_section


@pytest.mark.req("REQ-SITE-018")
@pytest.mark.technique_nominal
def test_demo_video() -> None:
    """Landing page ships a product demo video asset and embeds it."""
    demo = ROOT / "public" / "demo" / "rtmx-product-demo.mp4"
    assert demo.exists(), "public/demo/rtmx-product-demo.mp4 required"
    assert demo.stat().st_size > 50_000

    hero = (ROOT / "src" / "components" / "Hero.astro").read_text()
    assert 'data-testid="product-demo-video"' in hero
    assert "/demo/rtmx-product-demo.mp4" in hero
    assert "<video" in hero


@pytest.mark.req("REQ-SITE-014")
@pytest.mark.technique_nominal
def test_about_page() -> None:
    """About page source includes company info and a founder bio (REQ-SITE-014)."""
    about = ROOT / "src" / "pages" / "about.astro"
    assert about.exists(), "src/pages/about.astro required"
    body = about.read_text()
    assert "<h2>Company</h2>" in body
    assert "ioTACTICAL LLC" in body
    assert "<h2>Founder</h2>" in body
    assert "Ryan McLean" in body
    assert "TAK.gov" in body
    footer = (ROOT / "src" / "components" / "ProductFooter.astro").read_text()
    assert 'href="/about"' in footer


@pytest.mark.req("REQ-SITE-008")
@pytest.mark.technique_nominal
def test_keyboard_navigation() -> None:
    """Keyboard focus rings and carousel arrow-key navigation are present."""
    css = (ROOT / "src" / "styles" / "custom.css").read_text()
    assert "a:focus-visible" in css
    assert "button:focus-visible" in css
    assert "input:focus-visible" in css
    assert "summary:focus-visible" in css
    assert "video:focus-visible" in css
    assert "iframe:focus-visible" in css
    assert "outline: 2px solid var(--rtmx-emerald)" in css
    assert ".carousel-container:focus-visible" in css
    assert ".skip-link:focus" in css

    hero = (ROOT / "src" / "components" / "Hero.astro").read_text()
    assert '.email-capture-form input[type="email"]:focus-visible' in hero
    assert "outline: none" not in hero.split('.email-capture-form input[type="email"]')[1].split(".email-capture-form button")[0]

    pricing = (ROOT / "src" / "pages" / "pricing.astro").read_text()
    assert ".email-input:focus-visible" in pricing
    assert "outline: none" not in pricing.split(".email-input:focus")[1].split(".submit-button")[0]

    carousel = (ROOT / "src" / "components" / "TerminalCarousel.astro").read_text()
    assert 'tabindex="0"' in carousel
    assert "ArrowLeft" in carousel
    assert "ArrowRight" in carousel
    assert "use arrow keys to navigate" in carousel

    config = (ROOT / "astro.config.mjs").read_text()
    assert "Skip to content" in config
    assert "skip-link" in config

    spec = (ROOT / "tests" / "e2e" / "keyboard.spec.ts").read_text()
    assert "SITE-008 AC1 focus rings visible on tab" in spec
    assert "SITE-008 AC1 carousel navigable via arrow keys" in spec

    live = subprocess.check_output(
        ["curl", "-fsSL", "https://rtmx.ai/"],
        text=True,
        timeout=30,
    )
    assert "carousel-container" in live
    assert "ArrowRight" in live
    assert "Skip to content" in live


def _inventory_commands(markdown: str) -> list[str]:
    commands: list[str] = []
    in_inventory = False
    for line in markdown.splitlines():
        if line.startswith("## Complete command inventory"):
            in_inventory = True
            continue
        if in_inventory and line.startswith("## "):
            break
        if in_inventory and line.startswith("| `rtmx "):
            commands.append(line.split("`")[1].removeprefix("rtmx "))
    return commands


def _sibling_cli_commands() -> list[str] | None:
    sibling = ROOT.parent / "rtmx"
    if not (sibling / "go.mod").exists():
        return None
    help_out = subprocess.check_output(
        ["go", "run", "./cmd/rtmx", "--help"],
        cwd=sibling,
        text=True,
        timeout=180,
    )
    commands: list[str] = []
    in_cmds = False
    for line in help_out.splitlines():
        if line.startswith("Available Commands:"):
            in_cmds = True
            continue
        if in_cmds:
            if line.startswith("Flags:"):
                break
            if line.strip():
                commands.append(line.split()[0])
    return commands


@pytest.mark.req("REQ-SITE-002")
@pytest.mark.technique_nominal
def test_cli_docs() -> None:
    """CLI reference documents every current top-level rtmx command."""
    cli_ref = (ROOT / "src" / "content" / "docs" / "docs" / "guides" / "cli-reference.md").read_text()
    assert "## Complete command inventory" in cli_ref
    assert "lists every current top-level command" in cli_ref
    documented = _inventory_commands(cli_ref)
    assert len(documented) > 17
    assert len(documented) == len(set(documented))

    sibling_commands = _sibling_cli_commands()
    if sibling_commands is not None:
        assert documented == sibling_commands

    spec = (ROOT / "tests" / "e2e" / "cli_docs.spec.ts").read_text()
    assert "SITE-002 AC1 CLI reference documents every current top-level command" in spec
    for command in documented:
        assert f"`rtmx {command}`" in cli_ref
        assert f"'{command}'" in spec


@pytest.mark.req("REQ-SITE-012")
@pytest.mark.technique_nominal
def test_css_quality() -> None:
    """custom.css uses design tokens, shared terminal styles, and no !important."""
    css = (ROOT / "src" / "styles" / "custom.css").read_text()
    assert "!important" not in css
    assert "--rtmx-emerald:" in css
    assert "--rtmx-bg:" in css
    assert "--rtmx-text:" in css
    assert "--rtmx-white:" in css
    assert "--rtmx-status-complete:" in css
    assert "--rtmx-terminal-header-from:" in css
    assert "Shared Terminal Component Styles" in css
    assert ".terminal-header" in css
    assert "color: var(--rtmx-status-complete)" in css
    assert "var(--rtmx-terminal-close)" in css
    assert "var(--rtmx-early-access)" in css

    leftover: list[str] = []
    for line in css.splitlines():
        stripped = line.strip()
        if stripped.startswith("--") or stripped.startswith("*") or stripped.startswith("/*"):
            continue
        if any(token in stripped for token in ("#", "rgb(", "rgba(", "hsl(", "hsla(")):
            if "var(" in stripped and "#" in stripped:
                continue
            leftover.append(stripped)
    assert leftover == []

    terminal = (ROOT / "src" / "components" / "Terminal.astro").read_text()
    animated = (ROOT / "src" / "components" / "AnimatedTerminal.astro").read_text()
    assert "shared terminal styles are in custom.css" in terminal
    assert "shared terminal styles are in custom.css" in animated

    spec = (ROOT / "tests" / "e2e" / "css_quality.spec.ts").read_text()
    assert "SITE-012 AC1 custom.css has tokens, shared terminal styles, and no !important" in spec


@pytest.mark.req("REQ-SITE-016")
@pytest.mark.technique_nominal
def test_blog_cadence() -> None:
    """Blog index has 2+ dated posts and a documented content calendar."""
    assert CONTENT_CALENDAR.exists(), "docs/blog-content-calendar.md required"
    calendar = CONTENT_CALENDAR.read_text()
    assert "one post per month" in calendar.lower() or "cadence" in calendar.lower()

    posts = [
        p
        for p in BLOG_DIR.iterdir()
        if p.suffix in {".md", ".mdx"} and p.name != "index.mdx"
    ]
    assert len(posts) >= 2, f"expected 2+ blog posts, found {len(posts)}"
    for post in posts:
        body = post.read_text()
        assert body.startswith("---"), f"{post.name} missing frontmatter"
        assert "\ndate:" in body or body.startswith("---\ndate:"), f"{post.name} missing date"
        assert "title:" in body
