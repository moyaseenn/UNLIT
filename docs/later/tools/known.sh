#!/bin/zsh
# zsh .cache/known.sh 66-cost 66-sets [--beyond]
cd ~/Developer/unlit-try/live/deep-one && node_modules/.bin/rolldown ./.cache/known.mts --platform node --format esm --file .cache/known-run.mjs --log-level silent && node .cache/known-run.mjs "$@"
