# crosses pairs "x,y x,y" of the two close-up cameras (ground-paint, ground)
for p in "$@"; do set -- $p; node two.ts ground-paint,$1 ground,$2 | cut -c1-100; done
