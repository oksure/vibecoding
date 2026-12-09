"""실행 기록(runs/*.jsonl)과 변경 내역(runs/*.numstat), 채점 결과(runs/*.hidden)를 모아
실행별 지표를 runs/metrics.csv에 쓰고, 구조와 요청별 평균을 출력한다."""
import csv,json,glob,os,re,collections,statistics as st
E=os.path.dirname(os.path.abspath(__file__)); rows=[]
for f in sorted(glob.glob(f"{E}/runs/*.jsonl")):
    key=os.path.basename(f)[:-6]; V,T,R=key.split('-')
    reads=set(); tools=collections.Counter(); res=None; model=set()
    for line in open(f):
        try: ev=json.loads(line)
        except: continue
        if ev.get('type')=='assistant':
            for c in ev['message'].get('content',[]):
                if c.get('type')=='tool_use':
                    tools[c['name']]+=1
                    if c['name']=='Read': reads.add(os.path.basename(c['input'].get('file_path','')))
            model.add(ev['message'].get('model'))
        if ev.get('type')=='result': res=ev
    add=dele=0; files=[]; tests_add=0
    for l in open(f"{E}/runs/{key}.numstat"):
        a,d,p=l.rstrip('\n').split('\t')
        if a=='-' : continue
        files.append(p)
        if 'test' in p: tests_add+=int(a)+int(d)
        else: add+=int(a); dele+=int(d)
    hid=open(f"{E}/runs/{key}.hidden").read()
    u=res['usage'] if res else {}
    tok=sum(u.get(k,0) for k in ('input_tokens','cache_read_input_tokens','cache_creation_input_tokens'))
    rows.append(dict(V=V,T=T,R=R,ok='exit=0' in hid,files_read=len(reads),files_changed=len([p for p in files if 'test' not in p]),
        new_files=sum(1 for p in files if not os.path.exists(f"{E}/base/{V}/{p}")),src_lines=add+dele,test_lines=tests_add,
        tools=sum(tools.values()),turns=res.get('num_turns') if res else None,in_tok=tok,out_tok=u.get('output_tokens'),
        cost=res.get('total_cost_usd') if res else None,sec=round(res.get('duration_ms',0)/1000) if res else None,model=",".join(sorted(m for m in model if m))))
for r in rows: print(r)
with open(f"{E}/runs/metrics.csv","w",newline="") as fh:
    w=csv.DictWriter(fh,fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
print()
for V in 'AB':
  for T in ('t1','t2'):
    g=[r for r in rows if r['V']==V and r['T']==T]
    if not g: continue
    m=lambda k: st.mean(r[k] for r in g)
    print(f"{V} {T} n={len(g)} 통과 {sum(r['ok'] for r in g)}/{len(g)} | 읽은파일 {m('files_read'):.1f} 수정소스파일 {m('files_changed'):.1f} 새파일 {m('new_files'):.1f} 소스변경줄 {m('src_lines'):.1f} 테스트변경줄 {m('test_lines'):.1f} 도구호출 {m('tools'):.1f} 입력토큰 {m('in_tok'):,.0f} 출력토큰 {m('out_tok'):,.0f} 비용$ {m('cost'):.3f} 시간s {m('sec'):.0f}")
