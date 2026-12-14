"""Screen-record the public gflow website for the WebsiteTour composition.

Each chapter is one real take in a logged-out headless Chromium: scrolling, pointer, clicks and
typing on the live site. Writes the clips to public/website-tour/ (not committed) and their
lengths and click times to src/remotion/website-tour/recording.json. Run with a Python that has
Playwright, and ffmpeg on PATH:

    python scripts/website-tour/record.py
"""

from __future__ import annotations

import base64
import json
import shutil
import subprocess
import time
import urllib.request
from collections.abc import Callable
from contextlib import contextmanager
from pathlib import Path
from types import SimpleNamespace

from playwright.sync_api import Browser, Page, sync_playwright

SITE = "https://ffroliva.github.io/gflow-cli/"
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "website-tour"
META = ROOT / "src" / "remotion" / "website-tour" / "recording.json"
WIDTH, HEIGHT = 1000, 1030
# the narration sets how long each take has to last (scripts/website-tour/narrate.py)
VOICE = json.loads(META.with_name("voice.json").read_text(encoding="utf-8"))
chapters: dict[str, object] = {}

# A drawn pointer: a screencast carries page content only, not the system cursor.
CURSOR = """(() => {
  const mount = () => {
    if (document.getElementById("tour-cursor")) return;
    const style = document.createElement("style");
    style.textContent = ".md-top{display:none!important}" +
      "#tour-cursor{position:fixed;left:620px;top:860px;z-index:2147483647;pointer-events:none;" +
      "transition:left .5s cubic-bezier(.2,.7,.2,1),top .5s cubic-bezier(.2,.7,.2,1)}" +
      // the site's own svg { max-width: 100% } would shrink the arrow to nothing
      "#tour-cursor svg{max-width:none!important}" +
      "#tour-cursor i{position:absolute;left:-30px;top:-30px;width:60px;height:60px;" +
      "border-radius:50%;border:4px solid #000;opacity:0}" +
      "#tour-cursor i.on{animation:tour-ripple .45s ease-out}" +
      "@keyframes tour-ripple{from{transform:scale(.2);opacity:1}to{transform:scale(1.5);opacity:0}}";
    const cursor = document.createElement("div");
    cursor.id = "tour-cursor";
    cursor.innerHTML = '<i></i><svg width="34" height="39" viewBox="0 0 14 16" ' +
      'style="position:absolute;left:-3px;top:-2px"><path d="M1 1V13L4.4 10L6.6 15L9 14L6.8 ' +
      '9.2L11.4 9Z" fill="#fff" stroke="#000" stroke-width="1.2" stroke-linejoin="round"/></svg>';
    document.documentElement.append(style, cursor);
  };
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", mount) : mount();
})()"""

SCROLL = """([to, ms]) => {
  const from = scrollY, t0 = performance.now();
  const step = (now) => {
    const k = Math.min((now - t0) / ms, 1);
    const eased = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
    scrollTo({ top: from + (to - from) * eased, behavior: "instant" });
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}"""


# two effects made here, so no third-party licence is involved
SOUNDS = {
    "whoosh": (
        "anoisesrc=color=pink:duration=0.45:sample_rate=48000:seed=7",
        "highpass=f=400,lowpass=f=3500,afade=t=in:d=0.18:curve=qsin,"
        "afade=t=out:st=0.18:d=0.27:curve=qsin,volume=0.7",
    ),
    "click": (
        "sine=frequency=1700:duration=0.05:sample_rate=48000",
        "afade=t=out:st=0.004:d=0.046:curve=exp,volume=2",
    ),
}


def make_sounds() -> None:
    (OUT / "sfx").mkdir(parents=True, exist_ok=True)
    for name, (source, shape) in SOUNDS.items():
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", source, "-af", shape,
             str(OUT / "sfx" / f"{name}.wav")],
            check=True,
        )  # fmt: skip


def open_page(browser: Browser, path: str) -> Page:
    context = browser.new_context(
        viewport={"width": WIDTH, "height": HEIGHT},
        device_scale_factor=2,
        color_scheme="light",
        reduced_motion="no-preference",
    )
    context.add_init_script(CURSOR)
    page = context.new_page()
    page.goto(SITE + path, wait_until="networkidle")
    page.wait_for_timeout(1500)
    return page


def scroll(page: Page, to: float, ms: int) -> None:
    """Ease to a scroll position, as a flick on a trackpad does."""
    page.evaluate(SCROLL, [to, ms])
    page.wait_for_timeout(ms + 150)


def top_of(page: Page, selector: str, above: float) -> float:
    top = page.locator(selector).first.evaluate("e => e.getBoundingClientRect().top + scrollY")
    return max(top - above, 0)


@contextmanager
def take(page: Page, name: str, at_least: float):
    """Record the viewport while the block runs, for ``at_least`` seconds or longer.

    Yields the hands of the take: ``click``, ``point`` (move without pressing), ``cue`` (note
    when something starts) and ``wait_until`` (seconds into the take).
    """
    frames = OUT / "frames" / name
    shutil.rmtree(frames, ignore_errors=True)
    frames.mkdir(parents=True)
    shots: list[tuple[float, Path]] = []
    clicks: list[float] = []
    cues: dict[str, float] = {}
    session = page.context.new_cdp_session(page)

    def on_frame(event: dict) -> None:
        path = frames / f"{len(shots):05d}.jpg"
        path.write_bytes(base64.b64decode(event["data"]))
        shots.append((event["metadata"]["timestamp"], path))
        session.send("Page.screencastFrameAck", {"sessionId": event["sessionId"]})

    def point(selector: str) -> None:
        target = page.locator(selector).first
        rect = target.bounding_box()
        assert rect, f"{selector} is not visible"
        x, y = rect["x"] + rect["width"] / 2, rect["y"] + rect["height"] / 2
        page.evaluate(
            "([x, y]) => Object.assign(document.getElementById('tour-cursor').style,"
            " {left: x + 'px', top: y + 'px'})",
            [x, y],
        )
        page.wait_for_timeout(600)
        page.mouse.move(x, y)

    def wait_until(seconds: float) -> None:
        left = shots[0][0] + seconds - time.time()
        if left > 0:
            page.wait_for_timeout(left * 1000)

    def cue(label: str) -> None:
        cues[label] = time.time()

    def click(selector: str) -> None:
        point(selector)
        page.evaluate(
            "() => { const r = document.querySelector('#tour-cursor i');"
            " r.classList.remove('on'); void r.offsetWidth; r.classList.add('on'); }"
        )
        clicks.append(time.time())
        page.mouse.down()
        page.mouse.up()

    session.on("Page.screencastFrame", on_frame)
    session.send(
        "Page.startScreencast",
        {"format": "jpeg", "quality": 90, "maxWidth": WIDTH * 2, "maxHeight": HEIGHT * 2},
    )
    page.wait_for_timeout(300)
    yield SimpleNamespace(click=click, point=point, cue=cue, wait_until=wait_until)
    wait_until(at_least)
    stopped = time.time()  # a still page sends no frames: hold the last one until now
    session.send("Page.stopScreencast")
    assert len(shots) > 2, f"{name}: the screencast returned {len(shots)} frames"
    lines = []
    for index, (stamp, path) in enumerate(shots):
        until = shots[index + 1][0] if index + 1 < len(shots) else stopped
        lines += [f"file '{path.as_posix()}'", f"duration {max(until - stamp, 0.001):.4f}"]
    listing = frames / "list.txt"
    listing.write_text("\n".join([*lines, f"file '{shots[-1][1].as_posix()}'"]), encoding="utf-8")
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(listing),
         "-vf", "fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2", "-c:v", "libx264", "-crf", "17",
         "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(OUT / "frames" / f"{name}.mp4")],
        check=True,
    )  # fmt: skip
    start = shots[0][0]
    chapters[name] = {
        "seconds": round(stopped - start, 2),
        "clicks": [round(at - start, 2) for at in clicks],
        "cues": {label: round(at - start, 2) for label, at in cues.items()},
    }
    print(f"{name}: {chapters[name]} {len(shots) / (stopped - start):.0f} frames/s")


def landing(page: Page) -> None:
    play = VOICE["what"] + 0.4
    features = play + VOICE["play"] + 0.6
    with take(page, "landing", features + VOICE["features"] + 0.8) as hand:
        # hover only: what the button says is a surprise for the visitor who presses it
        hand.wait_until(play)
        hand.cue("play")
        hand.point("#speech .play")
        hand.wait_until(features)
        hand.cue("features")
        scroll(page, 1500, 2200)
        page.wait_for_timeout(300)
        scroll(page, top_of(page, "h2:has-text('Built for real runs')", 90), 2800)


def cookbook(page: Page) -> None:
    page.locator(".player video").first.evaluate(
        "v => v.scrollIntoView({block: 'center', behavior: 'instant'})"
    )
    page.wait_for_timeout(800)
    with take(page, "cookbook", VOICE["cookbook"] + 0.8) as hand:
        hand.click(".player .big-play")
        page.wait_for_timeout(2600)
        scroll(page, page.evaluate("scrollY + 900"), 1800)


def search(page: Page) -> None:
    with take(page, "search", VOICE["search"] + 0.8) as hand:
        hand.click("input.md-search__input")
        page.wait_for_timeout(300)
        page.keyboard.type("upscale", delay=130)
        page.wait_for_timeout(1600)


def mcp(page: Page) -> None:
    with take(page, "mcp", VOICE["mcp"] + 0.8):
        page.wait_for_timeout(300)
        scroll(page, top_of(page, "h2[id*='setup']", 90), 1500)
        page.wait_for_timeout(900)
        scroll(page, page.evaluate("scrollY + 750"), 1500)


def dark(page: Page) -> None:
    page.locator(".mermaid").first.wait_for(state="attached")
    page.evaluate("y => scrollTo(0, y)", top_of(page, ".mermaid", 500))
    page.wait_for_timeout(3000)
    with take(page, "dark", VOICE["dark"] + 0.8) as hand:
        scroll(page, top_of(page, ".mermaid", 110), 1100)
        hand.wait_until(4.2)  # so the theme flips as the narrator says "dark mode"
        hand.click("form.md-header__option label.md-header__button:visible")
        page.wait_for_timeout(1800)


TOUR: list[tuple[str, Callable[[Page], None]]] = [
    ("", landing),
    ("cookbook.html", cookbook),
    ("docs/", search),
    ("docs/MCP/", mcp),
    ("docs/BROWSER_MODES/", dark),
]


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    make_sounds()
    urllib.request.urlretrieve(SITE + "assets/favicon.svg", OUT / "favicon.svg")
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
        for path, chapter in TOUR:
            page = open_page(browser, path)
            chapter(page)
            page.context.close()
        browser.close()
    # clips and their timings change together, or not at all
    for name in chapters:
        (OUT / "frames" / f"{name}.mp4").replace(OUT / f"{name}.mp4")
    META.write_text(json.dumps(chapters, indent=2) + "\n", encoding="utf-8")
    shutil.rmtree(OUT / "frames", ignore_errors=True)


if __name__ == "__main__":
    main()
