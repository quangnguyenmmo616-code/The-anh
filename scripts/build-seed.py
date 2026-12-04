#!/usr/bin/env python3
"""Build compact US-English CEFR seed cards from the restored 3000-word deck."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXTRA = ROOT / "src/data/extra-lessons.json"
LESSONS = ROOT / "src/data/lessons.ts"
OUT = ROOT / "src/data/seed-cards.json"

AMERICAN = [
    (r"\bcolour\b", "color"),
    (r"\bcolours\b", "colors"),
    (r"\bfavourite\b", "favorite"),
    (r"\bfavourites\b", "favorites"),
    (r"\bcentre\b", "center"),
    (r"\bcentres\b", "centers"),
    (r"\btheatre\b", "theater"),
    (r"\btheatres\b", "theaters"),
    (r"\brealise\b", "realize"),
    (r"\brealised\b", "realized"),
    (r"\borganisation\b", "organization"),
    (r"\borganisations\b", "organizations"),
    (r"\bdefence\b", "defense"),
    (r"\blicence\b", "license"),
    (r"\bprogramme\b", "program"),
    (r"\bprogrammes\b", "programs"),
    (r"\bgrey\b", "gray"),
    (r"\btyre\b", "tire"),
    (r"\btyres\b", "tires"),
    (r"\baluminium\b", "aluminum"),
    (r"\bstorey\b", "story"),
    (r"\bstoreys\b", "stories"),
    (r"\btravelling\b", "traveling"),
    (r"\btowards\b", "toward"),
    (r"\bbehaviour\b", "behavior"),
    (r"\bhonour\b", "honor"),
    (r"\bneighbour\b", "neighbor"),
    (r"\bneighbours\b", "neighbors"),
    (r"\bwoollen\b", "woolen"),
    (r"\btraveller\b", "traveler"),
    (r"\bdefence\b", "defense"),
    (r"\bpractise\b", "practice"),
]

TOPIC_LEVEL = {
    "Cơ thể": "A1",
    "Quần áo": "A1",
    "Nhà cửa": "A1",
    "Cảm xúc": "A1",
    "Trường học": "A1",
    "Thành phố": "A1",
    "Gia đình thêm": "A1",
    "Thức ăn thêm": "A1",
    "Đại từ": "A1",
    "Công việc": "A1",
    "Sức khỏe": "A1",
    "Nghệ thuật": "A1",
    "Hình dạng": "A1",
    "Động từ hàng ngày 6": "A2",
    "Nhà thêm": "A2",
    "Cơ thể thêm": "A2",
    "Đồ vật nhà": "A2",
    "Thức ăn thêm 3": "A2",
    "Thiên nhiên thêm 2": "A2",
    "Động vật thêm": "A2",
    "Cây cối": "A2",
    "Động từ hàng ngày 9": "B1",
    "Động từ hàng ngày 10": "B1",
    "Vật liệu": "B1",
    "Ý tưởng": "B1",
}

A1 = set(
    """
    a an the i you he she we they me him her us them my your his our their this that these those
    be am is are was were been being have has had do does did will would can could should may might
    go come see look watch listen talk speak read write open close give take put get make use help
    start finish begin end wait stay live move run jump swim cook clean wash buy sell pay choose
    need want like love hate enjoy remember forget learn teach study try find lose keep hold carry send
    ask tell answer call meet leave arrive sit stand sleep walk eat drink play sing dance draw
    hello hi yes no please sorry thanks thank goodbye welcome
    family mother father parents brother sister son daughter husband wife baby child children friend people
    man woman boy girl person name
    water food rice bread milk tea coffee fruit apple banana breakfast lunch dinner juice cake egg
    house home room door window table chair bed school book pen bag phone computer
    day today tomorrow yesterday morning evening night week month year time hour minute
    big small long short tall old young good bad new hot cold warm cool easy hard fast slow
    red blue green yellow black white brown pink orange gray grey purple gold silver dark bright
    one two three four five six seven eight nine ten eleven twelve twenty thirty forty fifty hundred
    in on at from with without about under over between into after before near far
    and but so because if when while
    city town village shop store bank hospital hotel restaurant park river beach sea mountain
    car bus train plane boat road ticket taxi bike
    dog cat bird horse fish animal chicken pig cow
    sun rain wind cloud snow weather
    job work doctor teacher student nurse farmer
    left right here there where what who how why
    monday tuesday wednesday thursday friday saturday sunday
    spring summer autumn winter
    mother father uncle aunt cousin grandmother grandfather
    shirt pants shoes hat coat dress
    head hand eye ear nose mouth hair face foot
    happy sad angry tired hungry thirsty
    bicycle skateboard scooter wagon swing slide
    wooden metallic woolen
    """.split()
)

C1 = set(
    """
    elicit illicit disinterested uninterested canvass guerrilla statute discrete discreet
    allusion allusion illusion complement compliment counsel formerly formally personnel
    principal principle stationary stationery emigrate immigrate farther further
    precede proceed waive borne canvas marital martial mourning sensible sensitive
    explicit implicit imply infer ascent assent envelop flair flare dual duel
    currant current decent descent idle idol oar ore vain vein prophet
    guerrilla guerrilla statute morale miner minor latter lessen
    """.split()
)

B2 = set(
    """
    affect effect accept except advice advise ensure insure fewer less
    patience patients personal personnel raise rise role roll sight site
    vary wander wonder warn worn altar alter bare bear brake break
    breath breathe cite coarse course council decent device devise
    desert dessert dye die flour flower heal heel later latter
    lesson lessen maybe moral morale peak peek poor pour profit
    root route sole soul stair stare tail tale wave who whom
    born cereal serial cloth clothe dairy diary hole whole
    price prize sometime sometimes statue already aloud allowed
    angel angle capital capitol gorilla rain reign rein
    storey story which witch whose weather whether peace piece
    plain plane steal steel waist waste wait weight weak week
    wear where write right new knew hear here buy by bye
    their there they're its it's your you're then than to too two
    lose loose quite quiet
    inflation recession demand supply parliament senate campaign policy
    diagnosis prescription vaccine protein mineral calcium
    ecosystem habitat wildlife pollution environment
    """.split()
)


def americanize(text: str) -> str:
    out = text
    for pat, repl in AMERICAN:
        out = re.sub(pat, repl, out, flags=re.I)
    out = out.replace("/əʊ", "/oʊ").replace("/ɒ", "/ɑ").replace("/ɪə/", "/ɪr/")
    out = out.replace("ˈmɔːnɪŋ", "ˈmɔrnɪŋ").replace("ˌɑːftəˈnuːn", "ˌæftərˈnun")
    out = out.replace("ˈiːvnɪŋ", "ˈivnɪŋ").replace("həˈləʊ", "həˈloʊ")
    out = out.replace("jɔː", "jʊr").replace("ˈsɒri", "ˈsɑri").replace("ˈpeərənts", "ˈperənts")
    return out


def key(word: str) -> str:
    t = word.strip().lower().replace("’", "'")
    t = re.sub(r"[\u0300-\u036f]", "", t)
    t = re.sub(r"\s+", " ", t)
    return t


def guess_level(front: str, topic: str, tagged: str, extra_index: int | None) -> str:
    k = key(front)
    head = re.sub(r"[^a-z' ]", "", k).split()[0] if k else ""
    if head in C1 or k in C1:
        return "C1"
    if topic == "Từ dễ nhầm":
        if head in B2 or k in B2:
            return "B2"
        if extra_index is not None and extra_index >= 8:
            return "C1"
        if extra_index is not None and extra_index >= 5:
            return "B2"
        return "A2"
    if topic in TOPIC_LEVEL:
        return TOPIC_LEVEL[topic]
    if tagged == "A1" or head in A1 or k in A1:
        return "A1"
    if head in B2 or k in B2:
        return "B2"
    academic = bool(re.search(r"(tion|sion|ment|ity|ology|graphy|ence|ance)$", head))
    if academic and len(head) >= 11:
        return "C1"
    if academic:
        return "B2"
    if extra_index is not None:
        if extra_index < 60:
            return "A2"
        if extra_index < 100:
            return "B1"
        return "B2"
    if tagged == "A2":
        return "A2"
    return "A2"


def parse_core(text: str) -> list[dict]:
    rows = []
    for m in re.finditer(
        r'c\("([^"]+)", "([^"]+)", "([^"]+)", "([^"]*)", "([^"]*)", "([^"]*)", "([^"]*)"\)',
        text,
    ):
        _lesson, slug, front, phonetic, back, example, example_vi = m.groups()
        rows.append(
            {
                "front": front,
                "phonetic": phonetic,
                "back": back,
                "example": example,
                "exampleVi": example_vi,
                "topic": "Cơ bản",
                "tagged": "A1",
                "extra_index": None,
            }
        )
    return rows


def main() -> None:
    extra = json.loads(EXTRA.read_text(encoding="utf-8"))
    core = parse_core(LESSONS.read_text(encoding="utf-8"))
    incoming: list[dict] = list(core)
    for i, lesson in enumerate(extra):
        topic = lesson.get("topic") or ""
        tagged = lesson.get("level") or "A2"
        # extra-lessons lesson numbers 1-11 are confuse; 12+ extras. Map confuse index 0-10.
        extra_index = None
        lid = str(lesson.get("id") or "")
        if "easily-confused" in lid:
            extra_index = i
        elif "extra-" in lid:
            m = re.search(r"extra-(\d+)", lid)
            extra_index = int(m.group(1)) if m else i
        for card in lesson.get("cards") or []:
            incoming.append(
                {
                    "front": card["front"],
                    "phonetic": card.get("phonetic") or "",
                    "back": card.get("back") or "",
                    "example": card.get("example") or card["front"],
                    "exampleVi": card.get("exampleVi") or card.get("back") or "",
                    "topic": topic,
                    "tagged": tagged,
                    "extra_index": extra_index,
                }
            )

    seen: set[str] = set()
    out: list[dict] = []
    dropped = 0
    for row in incoming:
        front = americanize(row["front"]).strip()
        k = key(front)
        if not k or k in seen:
            dropped += 1
            continue
        seen.add(k)
        level = guess_level(front, row["topic"], row["tagged"], row["extra_index"])
        slug = re.sub(r"[^a-z0-9]+", "-", k).strip("-")[:40] or "tu"
        out.append(
            {
                "id": f"seed-{slug}",
                "front": front,
                "phonetic": americanize(row["phonetic"]),
                "back": row["back"].strip(),
                "example": americanize(row["example"]).strip() or front,
                "exampleVi": row["exampleVi"].strip() or row["back"].strip(),
                "level": level,
            }
        )

    order = {"A1": 0, "A2": 1, "B1": 2, "B2": 3, "C1": 4}
    out.sort(key=lambda c: order[c["level"]])

    counts = {}
    for card in out:
        counts[card["level"]] = counts.get(card["level"], 0) + 1
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("cards", len(out), "dropped", dropped, "counts", counts, "bytes", OUT.stat().st_size)


if __name__ == "__main__":
    main()
