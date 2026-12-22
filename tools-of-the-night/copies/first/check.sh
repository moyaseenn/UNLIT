npx tsc --noEmit -p . 2>&1 | grep -v "src/memory\|tools/memory\|to type .boolean.\|In line" > .cache/tsc.log; echo done >> .cache/tsc.log
npx vitest run tests/ahead.test.ts tests/spare.test.ts tests/seats.test.ts > .cache/test.log 2>&1; echo done >> .cache/test.log
