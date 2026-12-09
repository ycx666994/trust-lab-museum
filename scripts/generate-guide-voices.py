#!/usr/bin/env python3
"""
Trust Lab 13.0 — Offline Neural Voice Synthesizer for the 4 Anime Guides.
Extracts all guide voice lines from guidesData.ts, museumData.ts, and PrologueView.tsx,
synthesizes them into lightweight offline MP3 clips via Microsoft Azure Neural TTS (edge-tts),
and generates src/data/guideVoiceManifest.ts.
"""

import asyncio
import hashlib
import json
import os
import re
import ssl
from pathlib import Path
from typing import Dict, List, Tuple

import edge_tts
import edge_tts.communicate as edge_comm

# Use Windows system SSL certificate store so proxies/corporate CAs work seamlessly
SYS_SSL_CTX = ssl.create_default_context()
edge_comm.SSL_CTX = SYS_SSL_CTX

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio" / "guides"
MANIFEST_PATH = ROOT / "src" / "data" / "guideVoiceManifest.ts"

VOICE_CONFIG: Dict[str, Dict[str, str]] = {
    "wu": {
        "voice": "zh-CN-XiaoyiNeural",
        "rate": "+4%",
        "pitch": "+3Hz",
        "label": "清甜元气少女音",
    },
    "ce": {
        "voice": "zh-CN-XiaoxiaoNeural",
        "rate": "-3%",
        "pitch": "-5Hz",
        "label": "清冷知性御姐音",
    },
    "pi": {
        "voice": "zh-CN-YunxiNeural",
        "rate": "+6%",
        "pitch": "+3Hz",
        "label": "桀骜清朗少年音",
    },
    "dang": {
        "voice": "zh-CN-YunyangNeural",
        "rate": "-4%",
        "pitch": "-2Hz",
        "label": "温润书卷公子音",
    },
}


def clean_for_tts(text: str) -> str:
    """Clean decorative symbols/emojis so neural TTS pronounces naturally."""
    s = text.strip()
    # Strip surrounding Chinese quotes if present
    s = s.strip("“”\"'")
    # Remove emojis
    s = re.sub(r"[\U00010000-\U0010ffff\u2600-\u27bf]", "", s)
    # Replace symbols that sound awkward in TTS
    s = s.replace("ℓ*", "L星").replace("ℓ", "L").replace("ρ", "肉")
    s = s.replace("~", "。").replace("——", "，").replace("→", "到")
    s = s.replace("「", "").replace("」", "")
    s = re.sub(r"\s+", " ", s).strip()
    return s


def norm_key(text: str) -> str:
    return re.sub(r"\s+", " ", text.strip())


def extract_guides_data() -> List[Tuple[str, str, str]]:
    """Extract greetingLine, stampCheers, routeTips, and quickQAs answers from guidesData.ts."""
    content = (ROOT / "src" / "data" / "guidesData.ts").read_text(encoding="utf-8")
    items: List[Tuple[str, str, str]] = []

    # Split by persona blocks: wu:, ce:, pi:, dang:
    personas = ["wu", "ce", "pi", "dang"]
    starts = {}
    for p in personas:
        m = re.search(rf"^\s{{2}}{p}:\s*\{{", content, re.MULTILINE)
        if not m:
            raise RuntimeError(f"Could not find persona block {p} in guidesData.ts")
        starts[p] = m.start()

    end_all = content.find("export const GUIDE_LIST")
    order = sorted(personas, key=lambda p: starts[p])

    for idx, p in enumerate(order):
        block_start = starts[p]
        block_end = starts[order[idx + 1]] if idx + 1 < len(order) else end_all
        block = content[block_start:block_end]

        # greetingLine
        m = re.search(r"greetingLine:\s*'([^']+)'", block)
        if m:
            items.append((p, "greeting", m.group(1)))

        # stampCheers
        m_cheers = re.search(r"stampCheers:\s*\[(.*?)\]", block, re.DOTALL)
        if m_cheers:
            cheers = re.findall(r"'([^']+)'", m_cheers.group(1))
            for i, line in enumerate(cheers):
                items.append((p, f"cheer_{i}", line))

        # routeTips
        m_tips = re.search(r"routeTips:\s*\{(.*?)\}", block, re.DOTALL)
        if m_tips:
            for k, v in re.findall(r"(\w+):\s*'([^']+)'", m_tips.group(1)):
                items.append((p, f"route_{k}", v))

        # quickQAs answers
        m_qas = re.search(r"quickQAs:\s*\[(.*?)\]", block, re.DOTALL)
        if m_qas:
            answers = re.findall(r"a:\s*'([^']+)'", m_qas.group(1))
            for i, ans in enumerate(answers):
                items.append((p, f"qa_{i}", ans))

    return items


def extract_museum_exhibits() -> List[Tuple[str, str, str]]:
    """Extract all 12 exhibits' guides.{wu,ce,pi,dang} lines from museumData.ts."""
    content = (ROOT / "src" / "data" / "museumData.ts").read_text(encoding="utf-8")
    items: List[Tuple[str, str, str]] = []

    for ex_num in range(1, 13):
        ex_id = f"m{ex_num}"
        m_ex = re.search(rf"^\s{{2}}{ex_id}:\s*\{{", content, re.MULTILINE)
        if not m_ex:
            continue
        start = m_ex.start()
        next_ex = f"m{ex_num + 1}"
        m_next = re.search(rf"^\s{{2}}{next_ex}:\s*\{{", content[start + 10 :], re.MULTILINE)
        block = content[start : start + 10 + m_next.start()] if m_next else content[start:]

        m_guides = re.search(r"guides:\s*\{(.*?)\}", block, re.DOTALL)
        if m_guides:
            for p in ["wu", "ce", "pi", "dang"]:
                m_p = re.search(rf"{p}:\s*'([^']+)'", m_guides.group(1))
                if m_p:
                    items.append((p, f"exhibit_{ex_id}", m_p.group(1)))

    return items


def extract_prologue_quotes() -> List[Tuple[str, str, str]]:
    """Extract all 3 beats' guideQuotes.{wu,ce,pi,dang} from PrologueView.tsx."""
    content = (ROOT / "src" / "components" / "PrologueView.tsx").read_text(encoding="utf-8")
    items: List[Tuple[str, str, str]] = []

    blocks = re.findall(r"guideQuotes:\s*\{(.*?)\}", content, re.DOTALL)
    for beat_idx, blk in enumerate(blocks):
        for p in ["wu", "ce", "pi", "dang"]:
            m_p = re.search(rf"{p}:\s*'([^']+)'", blk)
            if m_p:
                items.append((p, f"prologue_{beat_idx}", m_p.group(1)))

    return items


def extract_guide_routes() -> List[Tuple[str, str, str]]:
    """Extract atriumBriefing and all 5 stops' introLine / interactHint / outroLine from guideRoutesData.ts."""
    content = (ROOT / "src" / "data" / "guideRoutesData.ts").read_text(encoding="utf-8")
    items: List[Tuple[str, str, str]] = []

    personas = ["wu", "ce", "pi", "dang"]
    starts = {}
    for p in personas:
        m = re.search(rf"^\s{{2}}{p}:\s*\{{", content, re.MULTILINE)
        if not m:
            raise RuntimeError(f"Could not find route block {p} in guideRoutesData.ts")
        starts[p] = m.start()

    end_all = content.find("export function findStopIndexForRoute")
    order = sorted(personas, key=lambda p: starts[p])

    for idx, p in enumerate(order):
        block_start = starts[p]
        block_end = starts[order[idx + 1]] if idx + 1 < len(order) else end_all
        block = content[block_start:block_end]

        m_brief = re.search(r"atriumBriefing:\s*\n?\s*'([^']+)'", block)
        if m_brief:
            items.append((p, "route_atrium_briefing", m_brief.group(1)))

        intros = re.findall(r"introLine:\s*'([^']+)'", block)
        hints = re.findall(r"interactHint:\s*'([^']+)'", block)
        outros = re.findall(r"outroLine:\s*'([^']+)'", block)

        for s_idx, line in enumerate(intros):
            items.append((p, f"tour_s{s_idx}_intro", line))
        for s_idx, line in enumerate(hints):
            items.append((p, f"tour_s{s_idx}_hint", line))
        for s_idx, line in enumerate(outros):
            items.append((p, f"tour_s{s_idx}_outro", line))

    return items


def extract_app_atrium_guides() -> List[Tuple[str, str, str]]:
    """Extract ATRIUM_GUIDES fallback lines from App.tsx so every single view has a Neural MP3."""
    content = (ROOT / "src" / "App.tsx").read_text(encoding="utf-8")
    m = re.search(r"const ATRIUM_GUIDES:.*?=\s*\{(.*?)\};", content, re.DOTALL)
    if not m:
        return []
    items: List[Tuple[str, str, str]] = []
    for p in ["wu", "ce", "pi", "dang"]:
        mp = re.search(rf"{p}:\s*'([^']+)'", m.group(1))
        if mp:
            items.append((p, "atrium_fallback", mp.group(1)))
    return items


async def synthesize_one(
    sem: asyncio.Semaphore,
    guide_id: str,
    clip_key: str,
    raw_text: str,
) -> Tuple[str, str, str, str]:
    cfg = VOICE_CONFIG[guide_id]
    out_dir = AUDIO_DIR / guide_id
    out_dir.mkdir(parents=True, exist_ok=True)
    out_file = out_dir / f"{clip_key}.mp3"
    rel_url = f"./audio/guides/{guide_id}/{clip_key}.mp3"

    # Reuse existing valid MP3s so incremental runs are blazingly fast
    if out_file.exists() and out_file.stat().st_size > 800:
        return (guide_id, clip_key, raw_text, rel_url)

    spoken = clean_for_tts(raw_text)
    async with sem:
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(
                    spoken,
                    voice=cfg["voice"],
                    rate=cfg["rate"],
                    pitch=cfg["pitch"],
                )
                await comm.save(str(out_file))
                if out_file.exists() and out_file.stat().st_size > 800:
                    return (guide_id, clip_key, raw_text, rel_url)
            except Exception as exc:
                if attempt == 2:
                    raise RuntimeError(f"Failed {guide_id}/{clip_key}: {exc}") from exc
                await asyncio.sleep(1.2 * (attempt + 1))

    raise RuntimeError(f"Empty audio generated for {guide_id}/{clip_key}")


async def main() -> None:
    items = (
        extract_guides_data()
        + extract_museum_exhibits()
        + extract_prologue_quotes()
        + extract_guide_routes()
        + extract_app_atrium_guides()
    )
    print(f"Extracted {len(items)} total guide voice lines.")

    sem = asyncio.Semaphore(6)
    tasks = [synthesize_one(sem, g, k, t) for (g, k, t) in items]
    results = await asyncio.gather(*tasks)

    by_key: Dict[str, Dict[str, str]] = {"wu": {}, "ce": {}, "pi": {}, "dang": {}}
    by_text: Dict[str, Dict[str, str]] = {"wu": {}, "ce": {}, "pi": {}, "dang": {}}

    for g, k, raw_text, rel_url in results:
        by_key[g][k] = rel_url
        by_text[g][norm_key(raw_text)] = rel_url

    total_bytes = sum(f.stat().st_size for f in AUDIO_DIR.rglob("*.mp3"))
    print(f"Generated {len(results)} MP3 files ({total_bytes / 1024 / 1024:.2f} MB total).")

    ts_lines = [
        "// Auto-generated by scripts/generate-guide-voices.py — DO NOT EDIT MANUALLY",
        "import { PersonaId } from './museumData';",
        "",
        f"export const GUIDE_VOICE_BY_KEY: Record<PersonaId, Record<string, string>> = {json.dumps(by_key, ensure_ascii=False, indent=2)};",
        "",
        f"export const GUIDE_VOICE_BY_TEXT: Record<PersonaId, Record<string, string>> = {json.dumps(by_text, ensure_ascii=False, indent=2)};",
        "",
    ]
    MANIFEST_PATH.write_text("\n".join(ts_lines), encoding="utf-8")
    print(f"Wrote manifest to {MANIFEST_PATH}")


if __name__ == "__main__":
    asyncio.run(main())
