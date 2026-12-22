#!/bin/zsh
# The Lip, the Vaults or the Chains as somebody meets them: zsh .cache/walk.sh lip|vaults|chains|<ids> [more flags]
cd ~/Developer/unlit-try/live/deep-one
case $1 in lip) ids=66-indices,66-cost,66-sets,66-functional,66-json;; vaults) ids=66-classes,66-containers,66-adt,66-stacks,66-queues,66-debug,66-workshop;; chains) ids=66-links,66-linked,66-nodes,66-binary,66-search,66-chains,66-hashing;; *) ids=$1;; esac
name=$1; shift
rm -rf .cache/deep/walk-$name; node tools/watch/houses.mjs .cache/deep/walk-$name --url http://127.0.0.1:4192 --pages 1 --size 1366x768 --limit 900 --at $ids --every --with tools/watch/cover.js "$@" > .cache/deep/walk-$name.log 2>&1; echo end >> .cache/deep/walk-$name.log
