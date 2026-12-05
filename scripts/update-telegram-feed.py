import json, re, urllib.request, html
from pathlib import Path
from datetime import datetime, timezone

URL = "https://rsshub.app/telegram/channel/tazkarti74?format=json"
OUT = Path("public/telegram-feed.json")
request = urllib.request.Request(URL, headers={"User-Agent": "Ahly-Ticket-Alert/1.0"})
with urllib.request.urlopen(request, timeout=25) as response:
    payload = json.loads(response.read().decode("utf-8"))

items = payload.get("items", []) if isinstance(payload, dict) else []
clean = []
for item in items[:20]:
    title = html.unescape(re.sub(r"<[^>]+>", "", str(item.get("title", "")))).strip()
    content = item.get("content_text") or item.get("summary") or item.get("content_html") or ""
    content = html.unescape(re.sub(r"<[^>]+>", " ", str(content)))
    content = re.sub(r"\s+", " ", content).strip()
    clean.append({
        "id": str(item.get("id") or item.get("url") or title),
        "title": title[:180],
        "content_text": content[:500],
        "url": str(item.get("url") or "https://t.me/tazkarti74"),
        "date_published": item.get("date_published") or item.get("date_modified") or ""
    })

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(
    json.dumps({
        "source": "@tazkarti74",
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "items": clean
    }, ensure_ascii=False, indent=2) + "\n",
    encoding="utf-8"
)
print(f"Updated {len(clean)} Telegram posts")
