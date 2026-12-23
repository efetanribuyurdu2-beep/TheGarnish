cd /tmp/claude-0/s/415480846839/scratchpad/m
while pgrep -f "drink.py 540" >/dev/null || pgrep -f "live.py 1" >/dev/null; do sleep 5; done
echo drinks+live done $(date +%H:%M)
for k in 0 1 2; do OMP_NUM_THREADS=2 ../bv/bin/python bottles.py 230 24 part=$k/3 > log-bt$k.txt 2>&1 & done; wait
echo bottles done $(date +%H:%M)
for v in phone desk; do for n in boreal riviera anatolia jazz tiki sakura cosmos alchemist; do ../bv/bin/python plate.py $n $v 1 72 > log-pl-$n-$v.txt 2>&1; echo plate $n $v $(date +%H:%M); done; done
echo ALL DONE
