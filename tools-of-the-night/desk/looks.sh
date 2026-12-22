#!/bin/zsh
cd /private/tmp/claude-501/s/257038339302/scratchpad
node stand.mjs 4194 > stand.log 2>&1
node moth-line.mjs 4194 > moth-line.log 2>&1
