for k in 0 1 2; do OMP_NUM_THREADS=2 ../bv/bin/python drink.py 540 16 part=$k/3 > log-d$k.txt 2>&1 & done; wait
