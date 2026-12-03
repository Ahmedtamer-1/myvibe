import csv,sys,collections
rows=list(csv.DictReader(open(sys.argv[1],encoding='utf-8',errors='replace')))
by=collections.defaultdict(list); err=collections.Counter(); codes=collections.Counter()
for r in rows:
    if r['label'][-2:-1]=='-' : continue   # skip redirect sub-samples
    by[r['label']].append(int(r['elapsed']))
    if r['success']!='true': err[r['label']]+=1; codes[r['responseCode']]+=1
tot=sum(len(v) for v in by.values()); te=sum(err.values())
allv=sorted(x for v in by.values() for x in v)
print(f"TOTAL n={tot} err={te} ({100*te/max(tot,1):.2f}%) p95={allv[int(len(allv)*.95)-1]}ms max={allv[-1]}ms")
worst=sorted(((sorted(v)[int(len(v)*.95)-1],k,len(v),err[k]) for k,v in by.items() if k.startswith('TC')),reverse=True)
for p,k,n,e in worst[:int(sys.argv[2]) if len(sys.argv)>2 else 30]: print(f"  {k:45s} n={n:5d} err={e:4d} p95={p}ms")
if codes: print("codes",codes.most_common(6))
