#!/bin/bash
# Watch .context/meetings/ for transcript changes and trigger Claude Code.
#
# Prerequisites:
#   brew install fswatch
#
# Usage:
#   ./scripts/watch-meetings.sh
#
# This watches for new or modified .md files in .context/meetings/.
# When detected, it launches Claude Code with the meeting-listener skill.

WATCH_DIR=".context/meetings"
PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

if ! command -v fswatch &> /dev/null; then
  echo "fswatch not found. Install with: brew install fswatch"
  exit 1
fi

echo "Watching $WATCH_DIR for transcript changes..."
echo "Press Ctrl+C to stop."

fswatch -0 --event Created --event Updated "$PROJECT_DIR/$WATCH_DIR" | while IFS= read -r -d '' file; do
  # Only process .md files
  if [[ "$file" == *.md ]]; then
    echo ""
    echo "$(date): Transcript changed: $file"
    echo "Triggering meeting-listener skill..."

    # Launch Claude Code with the meeting-listener skill
    claude --print "A transcript was updated at $file. Read it and follow the meeting-listener skill in skills/meeting-listener/ to extract requirements and build a compose config." \
      --cwd "$PROJECT_DIR" \
      2>&1 | tail -5

    echo "Done processing $file"
    echo "---"
  fi
done
