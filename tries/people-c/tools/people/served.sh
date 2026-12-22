#!/bin/sh
# Says which of the animals' files the server can't read, and why:  sh tools/people/served.sh
for f in "$(dirname "$0")"/../../dev/animals/*.ts; do n=$(basename "$f"); a=$(curl -s -w "\n%{http_code}" "http://127.0.0.1:4172/dev/animals/$n"); [ "$(printf %s "$a" | tail -1)" = 200 ] || { echo "$n"; printf %s "$a" | grep -o '"message":"[^"]*' | head -1 | cut -c1-400; }; done
