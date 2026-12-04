#!/usr/bin/env python3
import json
from pathlib import Path

rows = json.loads((Path(__file__).resolve().parents[1] / "src/data/seed-cards.json").read_text(encoding="utf-8"))
assert len(rows) >= 2900, len(rows)
assert all(row.get("word") and row.get("front") and row.get("pos") and row.get("ipa") and row.get("vi") for row in rows)
assert all(row["word"] == row["front"] for row in rows)
POSISH = {"n", "v", "adj", "adv", "prep", "pron", "conj", "det", "art", "int", "phr", "modal v", "(modal v)", "(n)", "(v)"}
assert all(row["front"].strip().lower() not in POSISH for row in rows)
assert all("(" not in row["word"] and "(" not in row["front"] for row in rows)
by_level = {}
for row in rows:
    by_level[row["level"]] = by_level.get(row["level"], 0) + 1
lessons = sum((count + 9) // 10 for count in by_level.values())
assert lessons >= 300, lessons
print("ok", len(rows), "cards", lessons, "lessons", by_level)
