#!/usr/bin/env bash
# dstack local installer.
# Copies dstack's six core skills, commands, and knowledge engine into ~/.claude.
# Idempotent: re-running it updates dstack's own files and never removes or
# overwrites third-party skills.

set -euo pipefail

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEST="${HOME}/.claude"

SKILLS=(
  dstack
  design-review
  design-improve
  design-motion
  design-system
  design-ship
)

COMMANDS=(
  dstack
  design-review
  design-improve
  design-motion
  design-system
  design-ship
)

echo "Installing dstack into ${DEST}"

if ! command -v python3 >/dev/null 2>&1; then
  echo "  ! python3 not found. The knowledge engine needs it." >&2
  echo "    Skills will install, but queries will fail until python3 is available." >&2
fi

# Engine
mkdir -p "${DEST}/dstack"
rm -rf "${DEST}/dstack/engine"
cp -R "${SRC}/engine" "${DEST}/dstack/engine"
echo "  engine    -> ${DEST}/dstack/engine"

# Core skills (dstack-owned only)
mkdir -p "${DEST}/skills"
for s in "${SKILLS[@]}"; do
  if [ ! -d "${SRC}/.claude/skills/${s}" ]; then
    echo "  ! missing skill: ${s}" >&2
    continue
  fi
  rm -rf "${DEST}/skills/${s}"
  cp -R "${SRC}/.claude/skills/${s}" "${DEST}/skills/${s}"
  echo "  skill     -> ${s}"
done

# Commands
mkdir -p "${DEST}/commands"
for c in "${COMMANDS[@]}"; do
  cp "${SRC}/.claude/commands/${c}.md" "${DEST}/commands/${c}.md"
  echo "  command   -> /${c}"
done

# Verify the engine actually runs
ENGINE="${DEST}/dstack/engine/dstack.py"
if command -v python3 >/dev/null 2>&1; then
  STATIC=$(python3 "${ENGINE}" --categories 2>/dev/null | tail -1)
  MOTION=$(python3 "${ENGINE}" --categories --motion 2>/dev/null | tail -1)
  STYLES=$(python3 "${ENGINE}" --categories --styles 2>/dev/null | tail -1)
  echo
  echo "Engine check"
  echo "  practices  ${STATIC}"
  echo "  motion     ${MOTION}"
  echo "  styles     ${STYLES}"
fi

cat <<'EOF'

Done. Start a new Claude Code session, then try:

  /dstack                    route anything design shaped
  /design-review             audit an interface
  /design-motion             animation, transitions, video

Query the engine directly:

  python3 ~/.claude/dstack/engine/dstack.py "modal feels sluggish" --motion

Note: Optional third-party animation/video companion skills (such as Remotion,
GSAP, or FFmpeg helpers) are not bundled with dstack and can be installed
separately. See ATTRIBUTION.md for details.

EOF
