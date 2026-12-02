#!/usr/bin/env python3
"""Bootstrap a ready-to-use 60fps Remotion explainer project from the bundled template."""

import argparse
import shutil
from pathlib import Path


def main() -> int:
    parser = argparse.ArgumentParser(description="Initialize a Remotion explainer video project.")
    parser.add_argument("target_dir", help="Directory to create the Remotion project in.")
    args = parser.parse_args()

    skill_root = Path(__file__).resolve().parent.parent
    template_dir = skill_root / "assets" / "template"
    textures_dir = skill_root / "assets" / "textures"
    target = Path(args.target_dir).expanduser().resolve()

    target.mkdir(parents=True, exist_ok=True)
    shutil.copytree(template_dir, target, dirs_exist_ok=True)

    pub_textures = target / "public" / "textures"
    pub_textures.mkdir(parents=True, exist_ok=True)
    shutil.copytree(textures_dir, pub_textures, dirs_exist_ok=True)

    (target / "public" / "audio" / "freesound").mkdir(parents=True, exist_ok=True)
    (target / "out").mkdir(parents=True, exist_ok=True)

    print(f"Initialized explainer project at: {target}")
    print("Next step: cd into the directory and run `pnpm install` (or `npm install`).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
