"""Shared, portable browser setup for the Kingdoms and Beasts Playwright checks."""
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def game_path() -> Path:
    """Select an explicit game file, otherwise the fresh build or checked-in release."""
    configured = os.environ.get("KB_GAME_HTML")
    candidates = [Path(configured).expanduser()] if configured else [
        ROOT / "build.html",
        ROOT / "Kingdoms_and_Beasts.html",
    ]
    for candidate in candidates:
        if not candidate.is_absolute():
            candidate = (ROOT / candidate).resolve()
        if candidate.is_file():
            return candidate
    raise FileNotFoundError(
        "Game HTML not found. Build it with build.py, or set KB_GAME_HTML "
        "to Kingdoms_and_Beasts.html or another game file."
    )


def game_url() -> str:
    return game_path().as_uri()


async def launch_browser(playwright):
    """Use Playwright's installed Chromium by default; allow a local binary override."""
    options = {"args": ["--no-sandbox"]}
    executable = os.environ.get("KB_CHROME")
    if executable:
        path = Path(executable).expanduser()
        if not path.is_file():
            raise FileNotFoundError(f"KB_CHROME does not point to a file: {path}")
        options["executable_path"] = str(path)
    return await playwright.chromium.launch(**options)
