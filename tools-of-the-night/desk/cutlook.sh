#!/bin/bash
# small pictures to look at only
out="$1"; cd "$out" || exit 1
UA="research-notes/1.0"
q() { curl -s -m 25 -A "$UA" -G 'https://commons.wikimedia.org/w/api.php' --data-urlencode "gsrsearch=$1" -d 'action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=4&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=640' -o "q.json"
 python3 -I -c "
import json
d=json.load(open('q.json'))
for p in (d.get('query',{}).get('pages',{}) or {}).values():
    i=p['imageinfo'][0]
    print(p['pageid'],i['thumburl'],p['title'].replace(' ','_'),i.get('extmetadata',{}).get('LicenseShortName',{}).get('value','?').replace(' ','_'))
" | while read id url title lic; do echo "C| $title | $lic"; curl -s -m 25 -A "$UA" "$url" -o "c$id.jpg"; done; }
q "sunken crate underwater"
q "cargo boxes seabed wreck"
q "quay wall low tide algae"
q "half underwater photo pier"
for a in 1868140:dave 304430:inside 1057090:ori; do id=${a%%:*}; n=${a##*:}
 curl -s -m 25 -A "$UA" "https://store.steampowered.com/api/appdetails?appids=$id&filters=screenshots" -o s.json
 python3 -I -c "
import json
d=list(json.load(open('s.json')).values())[0]['data']['screenshots']
for i,s in enumerate(d[:7]): print(i,s['path_thumbnail'])
" | while read i u; do curl -s -m 25 "$u" -o "g-$n-$i.jpg"; done; echo "G| $n"; done
rm -f q.json s.json; ls | wc -l
