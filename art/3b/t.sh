# t.sh out ids...  quick looks, one process each
out=$1; shift; for i in "$@"; do timeout 57 ../bv/bin/python drink.py 300 10 $i > tst/$i.txt 2>&1 & done; wait; grep -h "FAIL\|Error\|^DRINK" tst/*.txt | cut -c1-500 | sort -u | tail -12; python3 dsheet.py $out 6 330 460 "$@" --q
