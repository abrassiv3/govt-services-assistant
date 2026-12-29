# agencies_config.py
from dataclasses import dataclass


@dataclass(frozen=True)
class AgencyConfig:
    code: str                         # Matches Postgres `agency` column
    start_urls: tuple[str, ...]
    allowed_domains: tuple[str, ...]
    denied_domains: tuple[str, ...]
    deny_patterns: tuple[str, ...] = ()
    allow_patterns: tuple[str, ...] = ()
    max_pages: int = 80
    language: str = "en"
    custom_strip_markers: tuple[str, ...] = ()


# Shared noise patterns excluded across every agency
GLOBAL_DENY_PATTERNS: tuple[str, ...] = (
    r"/wp-admin",
    r"/wp-login",
    r"/feed/?$",
    r"/tag/",
    r"/author/",
    r"/careers?",
    r"/vacanc(y|ies)",
    r"/jobs?/",
    r"/recruitment",
    r"/tenders?/",
    r"/procurement",
    r"/events?/",
    r"/gallery",
    r"/log-?in",
    r"/sign-?in",
    r"/sign-?up",
    r"/register$",
    r"search\?",
    r"[?&]replytocom=",
    r"mailto:",
    r"tel:",
)

AGENCY_CONFIGS: dict[str, AgencyConfig] = {
    "KRA": AgencyConfig(
        code="KRA",
        start_urls=(
            "https://www.kra.go.ke/",
            "https://www.kra.go.ke/online-services/etims",
        ),
        allowed_domains=("www.kra.go.ke", "kra.go.ke"),
        denied_domains=("kratv.kra.go.ke",),
        deny_patterns=(
            r"/news-center",
            r"/press-releases",
            r"/tenders",
            r"/publications/annual",
        ),
        max_pages=100,
    ),
    "NTSA": AgencyConfig(
        code="NTSA",
        start_urls=(
            "https://ntsa.go.ke/",
            "https://ntsa.ecitizen.go.ke/",
        ),
        allowed_domains=("ntsa.go.ke", "www.ntsa.go.ke", "ntsa.ecitizen.go.ke"),
        denied_domains=(),
        deny_patterns=(r"/news", r"/press", r"/downloads/tenders"),
        max_pages=80,
    ),
    "DIS": AgencyConfig(
        code="DIS",
        start_urls=(
            "https://immigration.go.ke/",
            "https://immigration.go.ke/passport-section/",
            "https://immigration.go.ke/passes-and-work-permits/",
            "https://immigration.go.ke/temporary-permit-2/",
        ),
        allowed_domains=("immigration.go.ke", "www.immigration.go.ke"),
        denied_domains=(),
        deny_patterns=(r"/news", r"/category/notice"),
        max_pages=80,
    ),
    "NRB": AgencyConfig(
        code="NRB",
        start_urls=("https://nrb.ecitizen.go.ke/",),
        allowed_domains=("nrb.ecitizen.go.ke",),
        denied_domains=(),
        max_pages=40,
    ),
    "SHA": AgencyConfig(
        code="SHA",
        start_urls=(
            "https://sha.go.ke/",
            "https://portal.sha.go.ke/facility-lookup",
        ),
        allowed_domains=("sha.go.ke", "www.sha.go.ke", "portal.sha.go.ke"),
        denied_domains=(),
        # Deny subdomains for recruitment/jobs and login walls
        deny_patterns=(r"recruitment\.sha\.go\.ke", r"assisted\.sha\.go\.ke"),
        max_pages=60,
    ),
    "BRS": AgencyConfig(
        code="BRS",
        start_urls=(
            "https://brs.go.ke/",
            "https://brs.go.ke/companies-registry/",
        ),
        allowed_domains=("brs.go.ke", "www.brs.go.ke"),
        denied_domains=(),
        deny_patterns=(r"/news", r"/tenders", r"/careers"),
        custom_strip_markers=("Dear Customer, We value your feedback",),
        max_pages=60,
    ),
    "HUDUMA": AgencyConfig(
        code="HUDUMA",
        start_urls=(
            "https://www.hudumakenya.go.ke/services-0",
            "https://www.hudumakenya.go.ke/centers",
        ),
        allowed_domains=("www.hudumakenya.go.ke", "hudumakenya.go.ke"),
        denied_domains=(),
        deny_patterns=(r"/news", r"/tenders", r"/staff", r"/hkmis"),
        custom_strip_markers=("Builder Hub, Newyork", "info@daudo-demo.com"),
        max_pages=50,
    ),
    "ECITIZEN": AgencyConfig(
        code="ECITIZEN",
        start_urls=(
            "https://accounts.ecitizen.go.ke/en/agencies",
            "https://accounts.ecitizen.go.ke/sw/agencies",
        ),
        allowed_domains=("accounts.ecitizen.go.ke",),
        denied_domains=(),
        deny_patterns=(r"/login", r"/register"),
        max_pages=30,
    ),
}
