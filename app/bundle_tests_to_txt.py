#!/usr/bin/env python3
"""Concatenate test sources under app/tests into a single .txt file."""

from __future__ import annotations

from pathlib import Path

APP_DIR = Path(__file__).resolve().parent
TESTS_ROOT = APP_DIR / "tests"
DEFAULT_OUT = TESTS_ROOT / "all_tests_concatenated.txt"

SKIP_DIR_NAMES = frozenset({"node_modules", ".git", ".vite", "dist", "build"})
TEST_SUFFIXES = {".ts", ".tsx", ".js", ".jsx"}


def iter_candidate_files(root: Path) -> list[Path]:
    out: list[Path] = []
    for path in root.rglob("*"):
        if not path.is_file():
            continue
        rel = path.relative_to(root)
        if any(part in SKIP_DIR_NAMES for part in rel.parts):
            continue
        if path.suffix not in TEST_SUFFIXES:
            continue
        name = path.name
        parts = rel.parts
        if name == "setup.ts":
            out.append(path)
            continue
        if "suites" in parts:
            out.append(path)
            continue
        if ".test." in name or ".spec." in name:
            out.append(path)
    return sorted(out, key=lambda p: str(p).lower())


def main() -> None:
    if not TESTS_ROOT.is_dir():
        raise SystemExit(f"Tests directory not found: {TESTS_ROOT}")

    files = iter_candidate_files(TESTS_ROOT)
    lines: list[str] = []
    bar = "=" * 80
    sub = "-" * 80

    for i, fpath in enumerate(files):
        if i:
            lines.append("")
            lines.append(bar)
            lines.append("")
        rel = fpath.relative_to(TESTS_ROOT)
        lines.append(f"FILE: {rel.as_posix()}")
        lines.append(sub)
        text = fpath.read_text(encoding="utf-8")
        lines.append(text.rstrip("\n"))
        lines.append("")

    DEFAULT_OUT.write_text("\n".join(lines).rstrip() + "\n", encoding="utf-8")
    print(f"Wrote {len(files)} file(s) -> {DEFAULT_OUT}")


if __name__ == "__main__":
    main()
