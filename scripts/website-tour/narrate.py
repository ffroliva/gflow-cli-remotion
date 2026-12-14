"""Generate the narrator's lines for the WebsiteTour composition with ``gflow voice tts``.

Writes public/website-tour-voice/<name>.mp3 (committed: speech synthesis is not repeatable) and
each line's length to src/remotion/website-tour/voice.json. The text goes to Google's Gemini API
and is billed to the configured Gemini key; no Flow credits are used. A line that already has
audio is kept; delete the file to make it again. Needs gflow and ffmpeg on PATH:

    python scripts/website-tour/narrate.py
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "website-tour-voice"
META = ROOT / "src" / "remotion" / "website-tour" / "voice.json"
VOICE = "Puck"
# no tone tag at the start of a line: the model sometimes reads it aloud
LINES = {
    "intro": "Meet the new G-Flow website.",
    "what": "G-Flow is an open-source tool that makes Google Flow videos and images "
    "from your terminal, [short pause] or from your AI agent.",
    "play": "And that play button? [short pause] There's a surprise behind it.",
    "features": "Video, images, and voice. [short pause] One tool, built for real runs.",
    "cookbook": "In the cookbook: a finished clip, [short pause] and the exact recipe that made it.",
    "search": "Search the docs, [short pause] and get straight to it.",
    "mcp": "Connecting your agent over MCP? [short pause] The setup is written out, step by step.",
    "dark": "Diagrams show what happens under the hood. [short pause] And yes, "
    "[short pause] there's a dark mode.",
    "outro": "Are you using G-Flow? [short pause] Tell us in the comments.",
}
# trim the silence at both ends, then level every line the same
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB"
SHAPE = f"{TRIM},areverse,{TRIM},areverse,loudnorm=I=-15:TP=-1.5"


def speak(text: str, target: Path) -> None:
    with tempfile.TemporaryDirectory() as scratch:
        take, shaped = Path(scratch) / "take.wav", Path(scratch) / "shaped.mp3"
        subprocess.run(
            ["gflow", "voice", "tts", text, "--provider", "gemini",
             "--voice", VOICE, "--out-file", str(take)],
            check=True,
            env={**os.environ, "GFLOW_CLI_UPDATE_CHECK": "0"},
        )  # fmt: skip
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(take), "-af", SHAPE,
             "-ar", "48000", "-b:a", "160k", str(shaped)],
            check=True,
        )  # fmt: skip
        shutil.move(shaped, target)  # a failed encode must not leave a file that looks done


def length(path: Path) -> float:
    probe = ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0"]
    return round(float(subprocess.check_output([*probe, str(path)])), 2)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    seconds = {}
    for name, text in LINES.items():
        target = OUT / f"{name}.mp3"
        if not target.exists():
            speak(text, target)
        seconds[name] = length(target)
        print(f"{name}: {seconds[name]} s")
    META.write_text(json.dumps(seconds, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
