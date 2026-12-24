# waits until n more finals are done
n=$1; while [ "$(grep -c RENDER final.txt)" -lt "$n" ]; do sleep 15; pgrep -f "q.sh 1 80" >/dev/null || break; done; cat final.txt; ../bv/bin/python post.py
