# sheet.sh <query> <name> <w> <h> <frames> <gap> <cols> [secs]
cd ~/Developer/unlit-try/live/flame; rm -f .cache/s/f-*.png; node .cache/look.mjs "$1" .cache/s/f "$3" "$4" "${8:-1.0}" "$5,$6"; ffmpeg -v error -y -framerate 10 -i .cache/s/f-%03d.png -vf "tile=$7x$(( ($5 + $7 - 1) / $7 ))" -frames:v 1 .cache/s/$2.png
