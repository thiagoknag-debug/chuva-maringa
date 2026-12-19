# Calibra a chance de chuva forte (uso: node scripts/nowcast_forte.js <eventos> && python3 scripts/nowcast_forte_cal.py)
import json,collections
D=json.load(open('forte.json'))
evs=sorted(set(d[0] for d in D))
def iso(xs,ys):
    # isotônica (PAV) -> lista de (x_max, p)
    o=sorted(zip(xs,ys));bl=[]
    for x,y in o:
        bl.append([x,x,y,1])
        while len(bl)>1 and bl[-2][2]/bl[-2][3]>=bl[-1][2]/bl[-1][3]:
            a=bl.pop();b=bl.pop();bl.append([b[0],a[1],a[2]+b[2],a[3]+b[3]])
    return [(b[1],b[2]/b[3],b[3]) for b in bl]
def aplica(T,x):
    for xm,p,n in T:
        if x<=xm:return p
    return T[-1][1]
def brier(ps,ys):return sum((p-y)**2 for p,y in zip(ps,ys))/len(ys)
print('casos',len(D),'base (chuva forte chegou em 60 min):',round(sum(d[7] for d in D)/len(D),3),{e:round(sum(d[7] for d in D if d[0]==e)/sum(1 for d in D if d[0]==e),3) for e in evs})
feats={'A (disco)':lambda d:d[3],'B (disco 2x)':lambda d:d[4],'R (chuva ≥20)':lambda d:d[5],'núcleo perto':lambda d:max(0,1-d[6]/40)}
for nm,f in feats.items():
    # validação deixando um evento de fora
    tot=[];ref=[]
    for e in evs:
        tr=[d for d in D if d[0]!=e];te=[d for d in D if d[0]==e]
        T=iso([f(d) for d in tr],[d[7] for d in tr]);base=sum(d[7] for d in tr)/len(tr)
        tot+= [(aplica(T,f(d)),d[7]) for d in te]; ref+=[(base,d[7]) for d in te]
    b=brier(*zip(*tot));b0=brier(*zip(*ref))
    print(f"{nm:15} Brier {b:.4f} | climatologia {b0:.4f} | habilidade {100*(1-b/b0):.0f}%")
print()
f=lambda d:d[4]
T=iso([f(d) for d in D],[d[7] for d in D])
print('tabela isotônica B (pontuação até → % observada, n):')
for xm,p,n in T: print(f"  ≤{xm:.3f} → {100*p:4.1f}%  (n={n})")
# confiabilidade por faixas
print('\nfaixas de B: n | % observada (todos) | por evento')
for lo,hi in ((0,0),(1e-9,.02),(.02,.05),(.05,.1),(.1,.2),(.2,.35),(.35,.5),(.5,.7),(.7,1.01)):
    S=[d for d in D if (d[4]==0 if hi==0 else lo<=d[4]<hi)]
    if S: print(f"  {lo:.2f}–{hi:.2f}: n={len(S):6} | {100*sum(d[7] for d in S)/len(S):5.1f}% |",{e[:12]+e[-5:]:f"{100*sum(d[7] for d in S if d[0]==e)/max(1,sum(1 for d in S if d[0]==e)):.0f}% n{sum(1 for d in S if d[0]==e)}" for e in evs})
