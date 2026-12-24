# q.sh quick samples "name:view ..."
for j in $3; do n=${j%%:*}; v=${j##*:}; ../bv/bin/python run.py $n $v $1 $2 > log-$n-$v.txt 2>&1; grep -E "RENDER|Error" log-$n-$v.txt | grep -v CUEW; done
