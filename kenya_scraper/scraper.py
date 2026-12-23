# scraper.py
import argparse
import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urldefrag, urlparse

import scrapy
from scrapy.crawler import CrawlerProcess
from scrapy.linkextractors import LinkExtractor
import trafilatura

from agencies_config import AGENCY_CONFIGS, AgencyConfig, GLOBAL_DENY_PATTERNS


def url_to_filename(agency: str, url: str) -> str:
    """Create a stable, readable filename key for Postgres citation cards."""
    parsed = urlparse(url)
    slug = re.sub(r"[^a-zA-Z0-9]+", "_", parsed.path.strip("/")).strip("_").lower()
    slug = slug[:48] or "home"
    short_hash = hashlib.sha1(url.encode("utf-8")).hexdigest()[:6]
    return f"{agency.lower()}_{slug}_{short_hash}.md"


def strip_known_noise(text: str, markers: tuple[str, ...]) -> str:
    """Trim trailing boilerplate/survey blocks that survive HTML extraction."""
    for marker in markers:
        idx = text.find(marker)
        if idx != -1:
            text = text[:idx].rstrip()
    return text


class KenyaGovSpider(scrapy.Spider):
    name = "kenya_gov_spider"

    custom_settings = {
        "ROBOTSTXT_OBEY": True,
        "USER_AGENT": "KenyaCivicRAGBot/1.0 (+civic research; contact: you@example.com)",
        "DOWNLOAD_DELAY": 1.5,
        "RANDOMIZE_DOWNLOAD_DELAY": True,
        "CONCURRENT_REQUESTS_PER_DOMAIN": 2,
        "AUTOTHROTTLE_ENABLED": True,
        "AUTOTHROTTLE_START_DELAY": 1.0,
        "AUTOTHROTTLE_MAX_DELAY": 10.0,
        "DEPTH_LIMIT": 3,
        "RETRY_TIMES": 2,
        "DOWNLOAD_TIMEOUT": 25,
        "COOKIES_ENABLED": False,
        "LOG_LEVEL": "INFO",
    }

    def __init__(self, agency_cfg: AgencyConfig, raw_out: Path, pdf_out: Path, **kwargs):
        super().__init__(**kwargs)
        self.cfg = agency_cfg
        self.raw_out = raw_out
        self.pdf_out = pdf_out
        self.allowed_domains = list(agency_cfg.allowed_domains)
        self.pages_saved = 0
        self.seen_hashes: set[str] = set()
        self.seen_pdfs: set[str] = set()

        deny_list = list(GLOBAL_DENY_PATTERNS) + list(agency_cfg.deny_patterns)
        self.link_extractor = LinkExtractor(
            allow=agency_cfg.allow_patterns or (),
            deny=deny_list,
            allow_domains=agency_cfg.allowed_domains,
            deny_extensions=[
                "png", "jpg", "jpeg", "gif", "svg", "webp", "ico",
                "css", "js", "woff", "woff2", "ttf", "mp3", "mp4", "zip",
            ],
            unique=True,
        )
        # Override default IGNORED_EXTENSIONS so .pdf URLs are logged for a later PDF parser
        self.pdf_extractor = LinkExtractor(
            allow=r"\.pdf(\?.*)?$",
            deny=deny_list,
            allow_domains=agency_cfg.allowed_domains,
            deny_extensions=[],
            unique=True,
        )

    # Scrapy 2.13+/2.14+ async start() (rename to `def start_requests(self):` on older versions)
    async def start(self):
        for url in self.cfg.start_urls:
            yield scrapy.Request(url, callback=self.parse)

    def parse(self, response: scrapy.http.Response):
        if self.pages_saved >= self.cfg.max_pages:
            return

        content_type = response.headers.get("Content-Type", b"").decode("latin1").lower()
        clean_url, _ = urldefrag(response.url)

        if "pdf" in content_type or clean_url.lower().endswith(".pdf"):
            self._log_pdf(clean_url, "Direct PDF response")
            return

        if "html" not in content_type and "text" not in content_type:
            return

        # 1. Record linked PDFs (fee schedules, statutory forms, service charters)
        for link in self.pdf_extractor.extract_links(response):
            pdf_url, _ = urldefrag(link.url)
            self._log_pdf(pdf_url, link.text.strip())

        # 2. Extract main body as Markdown (preserves headings & tables)
        html = response.text
        extracted = trafilatura.extract(
            html,
            url=clean_url,
            output_format="markdown",
            include_comments=False,
            include_tables=True,
            include_links=False,
            favor_recall=True,
        )

        if extracted:
            extracted = strip_known_noise(extracted, self.cfg.custom_strip_markers).strip()

        # Quality & deduplication gates (skip empty JS shells & duplicate pages)
        if extracted and len(extracted) >= 200:
            content_hash = hashlib.sha256(extracted.encode("utf-8")).hexdigest()
            if content_hash not in self.seen_hashes:
                self.seen_hashes.add(content_hash)

                meta = trafilatura.extract_metadata(html, default_url=clean_url)
                title = (meta.title if meta and meta.title else "").strip() or (
                    response.css("title::text").get(default="").strip()
                )
                lang = "sw" if "/sw/" in clean_url else self.cfg.language

                record = {
                    "agency": self.cfg.code,
                    "filename": url_to_filename(self.cfg.code, clean_url),
                    "url": clean_url,
                    "title": title,
                    "language": lang,
                    "published_date": meta.date if meta else None,
                    "scraped_at": datetime.now(timezone.utc).isoformat(),
                    "content": extracted,
                    "content_hash": content_hash,
                }
                with self.raw_out.open("a", encoding="utf-8") as f:
                    f.write(json.dumps(record, ensure_ascii=False) + "\n")

                self.pages_saved += 1
                self.logger.info(
                    f"[{self.cfg.code}] Saved {self.pages_saved}/{self.cfg.max_pages}: {clean_url}"
                )

        # 3. Follow internal agency links until max_pages is reached
        if self.pages_saved < self.cfg.max_pages:
            for link in self.link_extractor.extract_links(response):
                target, _ = urldefrag(link.url)
                if target.lower().endswith(".pdf"):
                    self._log_pdf(target, link.text.strip())
                    continue
                yield scrapy.Request(target, callback=self.parse)

    def _log_pdf(self, url: str, anchor_text: str):
        if url in self.seen_pdfs:
            return
        self.seen_pdfs.add(url)
        rec = {
            "agency": self.cfg.code,
            "url": url,
            "label": anchor_text,
            "discovered_at": datetime.now(timezone.utc).isoformat(),
        }
        with self.pdf_out.open("a", encoding="utf-8") as f:
            f.write(json.dumps(rec, ensure_ascii=False) + "\n")


def main():
    parser = argparse.ArgumentParser(description="Crawl Kenya government service pages")
    parser.add_argument(
        "--agencies",
        nargs="*",
        default=list(AGENCY_CONFIGS.keys()),
        help=f"Subset of agencies. Choices: {', '.join(AGENCY_CONFIGS.keys())}",
    )
    parser.add_argument("--out-dir", default="data", help="Output directory")
    parser.add_argument("--append", action="store_true", help="Append instead of overwriting")
    args = parser.parse_args()

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    raw_out = out_dir / "raw_pages.jsonl"
    pdf_out = out_dir / "pdf_links.jsonl"

    if not args.append:
        raw_out.write_text("", encoding="utf-8")
        pdf_out.write_text("", encoding="utf-8")

    process = CrawlerProcess()
    for code in args.agencies:
        key = code.upper()
        if key not in AGENCY_CONFIGS:
            raise ValueError(f"Unknown agency '{code}'. Choose from: {list(AGENCY_CONFIGS)}")
        process.crawl(
            KenyaGovSpider,
            agency_cfg=AGENCY_CONFIGS[key],
            raw_out=raw_out,
            pdf_out=pdf_out,
        )

    process.start()
    print(f"Done. Raw pages -> {raw_out} | Discovered PDFs -> {pdf_out}")


if __name__ == "__main__":
    main()
