#!/usr/bin/env bash
# The kit is shared by two repositories. Compares this copy with the other one: scripts/check_kit.sh /path/to/other/ui
# (Genome Lab: apps/desktop/ui, Geography Lab: geography-lab/ui)
set -euo pipefail
cd "$(dirname "$0")/.."; HERE=ui; [ -d apps/desktop/ui ] && HERE=apps/desktop/ui
OTHER=${1:?give the path of the other ui folder}; for f in report.js course.js kit.css kit.js fonts/atkinson.woff2 fonts/bricolage.woff2 fonts/OFL.txt; do cmp "$HERE/$f" "$OTHER/$f"; done; echo "kit copies match"
