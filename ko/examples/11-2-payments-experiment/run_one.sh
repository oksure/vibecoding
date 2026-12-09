#!/bin/bash
# usage: run_one.sh VARIANT TASK REP
E="$(cd "$(dirname "$0")" && pwd)"
V=$1; T=$2; R=$3; D=$E/runs/$V-$T-$R
rm -rf $D; mkdir -p $E/runs; cp -R $E/base/$V $D; cd $D
git init -q && git add -A && git -c user.name=exp -c user.email=exp@example.invalid commit -qm base
P=$(python3 -c "import json;print(json.load(open('$E/prompts.json'))['$T'])")
claude -p "$P" --output-format stream-json --verbose --permission-mode acceptEdits \
  --allowedTools "Read,Edit,Write,Glob,Grep,Bash(python3 -m unittest*),Bash(python -m unittest*),Bash(ls*)" \
  > $E/runs/$V-$T-$R.jsonl 2> $E/runs/$V-$T-$R.err
git add -A; git diff --cached --numstat > $E/runs/$V-$T-$R.numstat
cp $E/hidden/test_$T.py $D/zz_hidden_test.py
python3 -m unittest zz_hidden_test -q > $E/runs/$V-$T-$R.hidden 2>&1; echo "exit=$?" >> $E/runs/$V-$T-$R.hidden
rm $D/zz_hidden_test.py
echo "done $V-$T-$R"
