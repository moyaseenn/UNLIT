#!/bin/bash
# Puts all of UNLIT on GitHub, into its own PRIVATE repo: the game, the notes, the research, what every helper made
# (branches live/...), every version that opened (tags opens-...), our pictures (branch pictures) and the file to play (a download under Releases).
#
#   bash ~/Developer/unlit/tools/to-github.sh
#
# Only Mo runs this. It can be run again any time, then it only sends what's new. Nothing on GitHub is ever deleted or overwritten by it.
set -euo pipefail
cd "$(dirname "$0")/.."

owner=$(gh api user --jq .login)
repo="$owner/UNLIT"
if ! gh repo view "$repo" >/dev/null 2>&1; then
  gh repo create "$repo" --private --description "UNLIT, a game that teaches coding by writing real code"
fi
# never send anything when it isn't private
if [ "$(gh repo view "$repo" --json visibility --jq .visibility)" != "PRIVATE" ]; then
  echo "$repo isn't private, so nothing was sent."; exit 1
fi

url="https://github.com/$repo.git"
if git remote get-url origin >/dev/null 2>&1; then
  [ "$(git remote get-url origin)" = "$url" ] || { echo "origin is $(git remote get-url origin), not $url, so nothing was sent."; exit 1; }
else
  git remote add origin "$url"
fi

send() { git -c credential.helper= -c credential.helper='!gh auth git-credential' -c http.postBuffer=524288000 push origin "$@"; }
send main          # first, so it becomes the page one sees
send --all         # every branch
send --tags        # every version that opened

# the file to play, as a download on https://github.com/<you>/UNLIT/releases/latest
if [ -f play/UNLIT.html ]; then
  tag="play-$(date -r play/UNLIT.html +%Y-%m-%d-%H%M)"
  if ! gh release view "$tag" -R "$repo" >/dev/null 2>&1; then
    gh release create "$tag" play/UNLIT.html "play/How we play.html" -R "$repo" --target main --title "UNLIT, $(date -r play/UNLIT.html '+%B %e, %l:%M %p' | tr -s ' ')" \
      --notes "Download UNLIT.html and double-click it. It opens in Chrome or Edge, and nothing gets installed. Your progress stays when you open a newer file." \
      || echo "The file to play didn't go up this time. Run this again, everything else is there."
  fi
fi

echo
echo "Everything is on https://github.com/$repo (private)."
echo "Branches here: $(git for-each-ref refs/heads | wc -l | tr -d ' '), there: $(git -c credential.helper= -c credential.helper='!gh auth git-credential' ls-remote --heads origin | wc -l | tr -d ' ')"
