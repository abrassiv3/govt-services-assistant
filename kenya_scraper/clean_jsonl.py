import argparse
import hashlib
import json
import re
import unicodedata
from pathlib import Path

# Common .go.ke navigation/footer boilerplate lines to strip.
# Regex shorthand used below:
#   (?i)   = case-insensitive match
#   ^  $   = start and end of the line (must match the whole line)
#   (a|b)  = match either "a" or "b"
#   ?      = previous item/group is optional (0 or 1 time)
#   *      = 0 or more times
#   +      = 1 or more times
#   \s     = any whitespace (space, tab)
#   \.     = literal period (escaped because "." normally means "any char")
BOILERPLATE_PATTERNS = [
    r"(?i)^skip to (main )?content$",                 # "Skip to content" or "Skip to main content"
    r"(?i)^back to top$",                             # "Back to top"
    r"(?i)^toggle navigation$",                       # "Toggle navigation"
    r"(?i)^(share|follow us|connect with us)( on)?[:\s]*$",  # Optional " on", then optional ":" or spaces
    r"(?i)^copyright\s*©?.*$",                        # Starts with "copyright", optional spaces & ©, then anything
    r"(?i)^all rights reserved\.?$",                  # Optional trailing period
    r"(?i)^powered by\s+.*$",                         # "Powered by " followed by anything
    r"(?i)^(privacy policy|terms of service|terms & conditions|cookie policy)$",
    r"(?i)^we use cookies.*$",                        # Cookie banner text starting with "We use cookies"
    r"(?i)^(facebook|twitter|x|instagram|youtube|linkedin|whatsapp|tiktok)$",
    r"(?i)^read more\.{0,3}$",                        # "Read more" with 0 to 3 trailing dots (e.g. "Read more...")
    r"(?i)^home\s*[>/»|]\s*.*$",                      # Breadcrumbs: "Home" followed by any separator inside [...]
]

BOILERPLATE_RE = [re.compile(p) for p in BOILERPLATE_PATTERNS]

# Characters to strip outright using Unicode code points (\uXXXX):
#   \u200b-\u200f = zero-width space/joiners & directional marks
#   \u202a-\u202e = bidirectional text embedding/override marks
#   \u2060        = word joiner, \ufeff = BOM, \u00ad = soft hyphen, \ufffd = replacement ""
INVISIBLE_RE = re.compile(r"[\u200b-\u200f\u202a-\u202e\u2060\ufeff\u00ad\ufffd]")

# ASCII control characters (keeps \x09 tab, \x0a newline \n, and \x0d carriage return \r)
CONTROL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")

# Markdown / HTML clutter:
#   <[^>]+>                   = "<" + one or more chars that aren't ">" + ">"
HTML_TAG_RE = re.compile(r"<[^>]+>")

#   !\[[^\]]*\]\([^)]*\)      = Markdown image: ![alt text](url)
#   \[ and \] match literal brackets; \( and \) match literal parentheses
MD_IMAGE_RE = re.compile(r"!\[[^\]]*\]\([^)]*\)")

#   \[\s*\]\([^)]*\)          = Empty Markdown link: [](url) or [   ](url)
EMPTY_MD_LINK_RE = re.compile(r"\[\s*\]\([^)]*\)")

#   \[([^\]]+)\]\((https?://[^)]+)\) = Markdown link: [text](http/https url)
#   Group 1 = ([^\]]+) link text, Group 2 = (https?://[^)]+) URL ("s?" makes https optional)
MD_LINK_RE = re.compile(r"\[([^\]]+)\]\((https?://[^)]+)\)")

#   ^\s*([=\-|*_~`#|•·\.]{3,})\s*$ = Line containing 3+ separator symbols only (e.g. "---", "===", "***")
#   To add more symbols, put them inside [...] (escape "-" as "\-" so it's not read as a range)
SEPARATOR_LINE_RE = re.compile(r"^\s*([=\-|*_~`#|•·\.]{3,})\s*$")

#   ([!?.,;:_\-=*~#\|/\\])\1{2,} = Same punctuation char repeated 3+ times in a row (1 match + \1 repeated 2+ times)
#   e.g. "!!!!" -> "!", "----" -> "-". Add new punctuation inside the [...] group.
REPEATED_PUNCT_RE = re.compile(r"([!?.,;:_\-=*~#\|/\\])\1{2,}")

#   [...]+ = One or more decorative symbols in a row (arrows, shapes, checkmarks, © ® ™ § ¶ † ‡).
#   Add any extra symbol directly inside the square brackets.
DECORATIVE_SYMBOLS_RE = re.compile(r"[►◄▶◀▲▼★☆✦✧◆◇●○■□▪▫➤➔➜→←↑↓✓✔✗✘✓©®™§¶†‡|]+")

# Emojis, pictographs, flags, skin-tone modifiers, and variation selectors:
#   \U0001F600-\U0001F64F = emoticons (😀-🙏)
#   \U0001F300-\U0001F5FF = symbols & pictographs (🌀-🗿)
#   \U0001F680-\U0001F6FF = transport & map symbols (🚀-🛿)
#   \U0001F1E0-\U0001F1FF = regional indicator flags (e.g. 🇰🇪)
#   \U0001F900-\U0001F9FF = supplemental symbols & emojis (🤀-🧿)
#   \U0001FA70-\U0001FAFF = extended symbols & pictographs (🩰-🫿)
#   \U0001F3FB-\U0001F3FF = skin-tone modifiers
#   \u2600-\u26FF         = miscellaneous symbols (☀️, ☎, ⚠️)
#   \u2700-\u27BF         = dingbats (✂️, ✈️, ❤️)
#   \uFE0F                = emoji variation selector-16
EMOJI_RE = re.compile(
    r"[\U0001F600-\U0001F64F"
    r"\U0001F300-\U0001F5FF"
    r"\U0001F680-\U0001F6FF"
    r"\U0001F1E0-\U0001F1FF"
    r"\U0001F900-\U0001F9FF"
    r"\U0001FA70-\U0001FAFF"
    r"\U0001F3FB-\U0001F3FF"
    r"\u2600-\u26FF"
    r"\u2700-\u27BF"
    r"\uFE0F]+",
    flags=re.UNICODE,
)

# Normalize fancy Unicode quotes/dashes/spaces to plain ASCII:
#   \u2018 \u2019 = ‘ ’ (single quotes)   \u201c \u201d = “ ” (double quotes)
#   \u2013 \u2014 = – — (en/em dashes)    \u2026 = … (ellipsis)   \u00a0 = non-breaking space
CHAR_MAP = str.maketrans({
    "\u2018": "'", "\u2019": "'", "\u201c": '"', "\u201d": '"',
    "\u2013": "-", "\u2014": "-", "\u2026": "...", "\u00a0": " ",
})


def newlines_to_periods(text: str) -> str:
    # 1. Replace one or more newlines (with surrounding spaces) with a single ". "
    #    unless the line already ends with sentence punctuation (. ! ? : ; ,)
    text = re.sub(r"(?<![.!?:;,])\s*\n+\s*", ". ", text)
    # 2. If the line already ended with punctuation, just replace the newline(s) with a space
    text = re.sub(r"(?<=[.!?:;,])\s*\n+\s*", " ", text)
    # 3. Clean up any extra spaces and trailing whitespace
    return re.sub(r"\s{2,}", " ", text).strip()


def clean_text(raw: str, keep_urls: bool = True) -> str:
    if not raw:
        return ""

    # 1. Unicode normalize & remove invisible/control chars
    text = unicodedata.normalize("NFKC", raw)
    text = text.translate(CHAR_MAP)
    text = INVISIBLE_RE.sub("", text)
    text = CONTROL_RE.sub("", text)

    # 2. Strip leftover HTML tags and image/empty markdown links
    text = HTML_TAG_RE.sub(" ", text)
    text = MD_IMAGE_RE.sub("", text)
    text = EMPTY_MD_LINK_RE.sub("", text)

    # Keep readable link text (and optionally URL) without markdown brackets
    if keep_urls:
        text = MD_LINK_RE.sub(lambda m: f"{m.group(1).strip()} ({m.group(2)})", text)
    else:
        text = MD_LINK_RE.sub(r"\1", text)

    # 3. Remove decorative symbols & collapse excessive markdown emphasis/borders
    text = DECORATIVE_SYMBOLS_RE.sub(" ", text)
    text = EMOJI_RE.sub(" ", text)
    text = text.replace("**", "").replace("__", "").replace("~~", "").replace("`", "")

    # 4. Line-by-line filtering
    cleaned_lines: list[str] = []
    for line in text.splitlines():
        line = line.strip()
        if not line:
            continue
        if SEPARATOR_LINE_RE.match(line):
            continue
        if any(p.match(line) for p in BOILERPLATE_RE):
            continue

        # Collapse repeated punctuation like "----" or "...."
        line = REPEATED_PUNCT_RE.sub(r"\1", line)

        # Normalize leading markdown bullet symbols to "- "
        line = re.sub(r"^[•·*+]\s+", "- ", line)

        # Collapse horizontal whitespace
        line = re.sub(r"[ \t]{2,}", " ", line).strip()

        # Drop lines that are just punctuation/symbols
        if not re.search(r"[A-Za-z0-9]", line):
            continue

        cleaned_lines.append(line)

    text = newlines_to_periods("\n".join(cleaned_lines))
    return text


def is_low_quality(text: str, min_chars: int, min_alpha_ratio: float) -> bool:
    if len(text) < min_chars:
        return True
    alpha_count = sum(ch.isalnum() for ch in text)
    if alpha_count / max(len(text), 1) < min_alpha_ratio:
        return True
    return False


def main():
    parser = argparse.ArgumentParser(description="Clean scraped JSONL chunks for RAG ingestion.")
    parser.add_argument("input", type=Path, help="Input .jsonl file")
    parser.add_argument("output", type=Path, help="Output cleaned .jsonl file")
    parser.add_argument("--field", default="content", help="Text field name (auto-falls back to 'text')")
    parser.add_argument("--min-chars", type=int, default=60, help="Drop chunks shorter than this")
    parser.add_argument("--min-alpha-ratio", type=float, default=0.55, help="Drop symbol-heavy junk chunks")
    parser.add_argument("--strip-urls", action="store_true", help="Drop URLs inside markdown links")
    args = parser.parse_args()

    stats = {"total": 0, "kept": 0, "invalid_json": 0, "low_quality": 0, "duplicate": 0}
    seen_hashes: set[str] = set()

    args.output.parent.mkdir(parents=True, exist_ok=True)

    with args.input.open("r", encoding="utf-8", errors="replace") as fin, \
         args.output.open("w", encoding="utf-8") as fout:
        for line in fin:
            line = line.strip()
            if not line:
                continue
            stats["total"] += 1

            try:
                record = json.loads(line)
            except json.JSONDecodeError:
                stats["invalid_json"] += 1
                continue

            key = args.field if args.field in record else ("text" if "text" in record else None)
            if not key or not isinstance(record[key], str):
                stats["low_quality"] += 1
                continue

            cleaned = clean_text(record[key], keep_urls=not args.strip_urls)

            if is_low_quality(cleaned, args.min_chars, args.min_alpha_ratio):
                stats["low_quality"] += 1
                continue

            digest = hashlib.sha256(cleaned.lower().encode("utf-8")).hexdigest()
            if digest in seen_hashes:
                stats["duplicate"] += 1
                continue
            seen_hashes.add(digest)

            record[key] = cleaned
            fout.write(json.dumps(record, ensure_ascii=False) + "\n")
            stats["kept"] += 1

    print("Cleaning summary:", json.dumps(stats, indent=2))


if __name__ == "__main__":
    main()
