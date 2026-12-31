# quick look at a room: bash ab.sh <world> [q] [samples] → pn/<w>.png (phone and desktop side by side)
cd "$(dirname "$0")"; w=$1; q=${2:-.4}; s=${3:-24}
for v in phone desk; do timeout 280 ../bv/bin/python room.py $w $v $q $s > pn/$w-$v.log 2>&1 & done; wait
grep -hE "RENDER|Error|error|line [0-9]+" pn/$w-phone.log pn/$w-desk.log | grep -v cycles | tail -12
convert \( pn/$w-phone-q.png -resize x700 \) \( pn/$w-desk-q.png -resize x700 \) +append pn/$w.png
