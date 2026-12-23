../bv/bin/python live.py 1 32 > log-l.txt 2>&1
../bv/bin/python drink.py 440 32 part=0/2 > log-d0.txt 2>&1 &
../bv/bin/python drink.py 440 32 part=1/2 > log-d1.txt 2>&1 &
wait
for v in phone desk; do for n in sakura cosmos tiki jazz boreal riviera anatolia alchemist; do ../bv/bin/python plate.py $n $v 1 40 >> log-plate.txt 2>&1; done; done
