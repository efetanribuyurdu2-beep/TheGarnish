( ../bv/bin/python bottles.py 230 24 part=0/1 > log-b.txt 2>&1; ../bv/bin/python live.py 1 28 > log-l.txt 2>&1; ../bv/bin/python shelf.py maison anatolia cosmos jazz sakura alchemist tiki boreal riviera > log-s.txt 2>&1 ) &
../bv/bin/python drink.py 440 20 part=0/2 > log-d0.txt 2>&1 &
../bv/bin/python drink.py 440 20 part=1/2 > log-d1.txt 2>&1 &
wait
for v in phone desk; do for n in sakura cosmos tiki jazz boreal riviera anatolia alchemist; do ../bv/bin/python plate.py $n $v 1 28 >> log-plate.txt 2>&1; done; done
