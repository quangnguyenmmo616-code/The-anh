#!/usr/bin/env python3
"""Add pos + US IPA to seed-cards.json from vocab scripts and CMUdict."""

from __future__ import annotations

import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SEED = ROOT / "src/data/seed-cards.json"
CMU_URL = "https://raw.githubusercontent.com/cmusphinx/cmudict/master/cmudict.dict"

ARPABET = {
    "AA": "ɑ",
    "AE": "æ",
    "AH": "ʌ",
    "AO": "ɔ",
    "AW": "aʊ",
    "AY": "aɪ",
    "B": "b",
    "CH": "tʃ",
    "D": "d",
    "DH": "ð",
    "EH": "ɛ",
    "ER": "ɝ",
    "EY": "eɪ",
    "F": "f",
    "G": "ɡ",
    "HH": "h",
    "IH": "ɪ",
    "IY": "i",
    "JH": "dʒ",
    "K": "k",
    "L": "l",
    "M": "m",
    "N": "n",
    "NG": "ŋ",
    "OW": "oʊ",
    "OY": "ɔɪ",
    "P": "p",
    "R": "r",
    "S": "s",
    "SH": "ʃ",
    "T": "t",
    "TH": "θ",
    "UH": "ʊ",
    "UW": "u",
    "V": "v",
    "W": "w",
    "Y": "j",
    "Z": "z",
    "ZH": "ʒ",
}

PHRASE = {
    "hello",
    "hi",
    "good morning",
    "good afternoon",
    "good evening",
    "goodbye",
    "see you later",
    "thank you",
    "you're welcome",
    "please",
    "excuse me",
    "nice to meet you",
    "how are you",
    "how are you?",
    "i'm fine",
    "what's your name",
    "what's your name?",
    "my name is",
    "yes",
    "no",
    "sorry",
    "how old are you",
    "how old are you?",
}


def key(word: str) -> str:
    t = word.strip().lower().replace("’", "'")
    t = re.sub(r"[?!.,]", "", t)
    t = re.sub(r"\s+", " ", t)
    return t


def load_pos() -> dict[str, str]:
    pos: dict[str, str] = {}
    for name in ("make_vocab.py", "make_vocab_more.py"):
        ns: dict = {"__name__": "vocab", "__file__": str(ROOT / "scripts" / name)}
        text = (ROOT / "scripts" / name).read_text(encoding="utf-8")
        # Stop before writing files; we only need DATA.
        cut = text.split("Path(OUT)")[0]
        exec(compile(cut, name, "exec"), ns)
        for front, tag, _back, _level, _topic in ns.get("DATA", []):
            pos.setdefault(key(str(front).replace("_", " ")), tag)
    return pos


def phone_to_ipa(phone: str) -> str:
    stress = ""
    if phone and phone[-1].isdigit():
        mark, phone = phone[-1], phone[:-1]
        if mark == "1":
            stress = "ˈ"
        elif mark == "2":
            stress = "ˌ"
    if phone == "AH" and not stress:
        return "ə"
    if phone == "ER" and not stress:
        return "ɚ"
    return stress + ARPABET.get(phone, phone.lower())


def load_cmu() -> dict[str, str]:
    print("downloading CMUdict…")
    with urllib.request.urlopen(CMU_URL, timeout=60) as res:
        text = res.read().decode("utf-8", errors="replace")
    ipa: dict[str, str] = {}
    for line in text.splitlines():
        if not line or line.startswith(";;;"):
            continue
        word, *phones = line.split()
        word = re.sub(r"\(\d+\)$", "", word).lower()
        if word in ipa or not phones:
            continue
        parts = [phone_to_ipa(p) for p in phones]
        rendered = "".join(parts)
        ipa[word] = "/" + rendered + "/"
    return ipa


def phrase_ipa(text: str, cmu: dict[str, str]) -> str:
    tokens = re.findall(r"[a-zA-Z']+", text)
    if not tokens:
        return ""
    bits = []
    for token in tokens:
        piece = cmu.get(token.lower())
        if not piece:
            return ""
        bits.append(piece.strip("/"))
    return "/" + " ".join(bits) + "/"


def guess_pos(front: str, mapped: str) -> str:
    if mapped:
        return mapped
    k = key(front)
    if k in PHRASE or " " in k or "?" in front:
        return "phrase"
    return "n"


def main() -> None:
    rows = json.loads(SEED.read_text(encoding="utf-8"))
    pos_map = load_pos()
    cmu = load_cmu()
    filled_ipa = 0
    filled_pos = 0
    for row in rows:
        front = row.get("front") or row.get("word") or ""
        k = key(front)
        pos = guess_pos(front, pos_map.get(k, ""))
        row["pos"] = pos
        filled_pos += 1
        phonetic = (row.get("phonetic") or row.get("ipa") or "").strip()
        if not phonetic:
            phonetic = cmu.get(k) or phrase_ipa(front, cmu)
            if phonetic:
                row["phonetic"] = phonetic
                filled_ipa += 1
        else:
            row["phonetic"] = phonetic
        row["word"] = front
        row["ipa"] = row.get("phonetic") or ""
        row["vi"] = row.get("back") or ""
        if not row.get("image"):
            slug = re.sub(r"^seed-", "", row.get("id") or "")
            row["image"] = f"photo:{slug}" if slug else f"photo:{k.replace(' ', '-')}"
    SEED.write_text(json.dumps(rows, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    missing_ipa = sum(1 for row in rows if not row.get("phonetic"))
    print("cards", len(rows), "pos", filled_pos, "ipa_added", filled_ipa, "ipa_missing", missing_ipa)


if __name__ == "__main__":
    main()
