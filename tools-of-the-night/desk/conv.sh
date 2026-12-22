T="/Users/yaseenmo/.claude/projects/-Users-yaseenmo-Library-Application-Support-Claude-scratch-workspaces-ffc2bbaa-322d-40f7-a383-9817d1bc5e1b-7d4b52e9-cdb5-434a-8f3c-acb70cc58eeb-scratch-2026-12-21-ba1a7e/e524338e-2d94-45e2-b2a2-1ff89e18f89e/tool-results"
O=/private/tmp/claude-501/s/257038339302/scratchpad/memtxt
for id in "$@"; do osascript -l JavaScript $O/../p2t.js "$T/webfetch-$id.pdf" "$O/$id.txt" 2>/dev/null; done
