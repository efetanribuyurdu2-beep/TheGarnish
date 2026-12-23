# u.sh out ids... four processes share the list
out=$1; shift; a=("$@"); for k in 0 1 2 3; do l=(); for ((q=k;q<${#a[@]};q+=4)); do l+=("${a[q]}"); done; [ ${#l[@]} -gt 0 ] && timeout 57 ../bv/bin/python drink.py 300 8 "${l[@]}" > tst/u$k.txt 2>&1 & done; wait; grep -h "^FAIL\|Error" tst/u*.txt | grep -v CUEW | cut -c1-500 | sort -u | tail; python3 dsheet.py $out 6 300 400 "$@" --q
