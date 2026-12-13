import math,itertools
from t import W2,cr
import sys
pts=cr(W2,60);cum=[0]
for i in range(1,len(pts)):cum.append(cum[-1]+math.dist(pts[i],pts[i-1]))
L=cum[-1]
def at(P,C,s):
    for i in range(1,len(C)):
        if C[i]>=s:
            u=(s-C[i-1])/(C[i]-C[i-1]);return (P[i-1][0]+(P[i][0]-P[i-1][0])*u,P[i-1][1]+(P[i][1]-P[i-1][1])*u)
    return P[-1]
tile=lambda k:at(pts,cum,(k-1)/149*L)
def head(k):
    a=tile(max(1,k-.3));b=tile(min(150,k+.3));d=math.dist(a,b);return ((b[0]-a[0])/d,(b[1]-a[1])/d)
def curve(P):
    q=cr(P,40);c=[0]
    for i in range(1,len(q)):c.append(c[-1]+math.dist(q[i],q[i-1]))
    return q,c
def branch(a,b,side,out,count):
    A=tile(a);B=tile(b);f=head(a);n=(-f[1]*side,f[0]*side)
    P=[A,(A[0]+n[0]*out*.5-f[0]*1.8,A[1]+n[1]*out*.5-f[1]*1.8),(A[0]+n[0]*out-f[0]*.9,A[1]+n[1]*out-f[1]*.9),(B[0]+n[0]*out+f[0]*.9,B[1]+n[1]*out+f[1]*.9),(B[0]+n[0]*out*.5+f[0]*1.8,B[1]+n[1]*out*.5+f[1]*1.8),B]
    return samp(P,count)
def detour(a,b,side,out,count):
    A=tile(a);B=tile(b);d=math.dist(A,B);f=((B[0]-A[0])/d,(B[1]-A[1])/d);n=(-f[1]*side,f[0]*side);M=((A[0]+B[0])/2,(A[1]+B[1])/2)
    P=[A,(A[0]+n[0]*out*.6-f[0]*out*.25,A[1]+n[1]*out*.6-f[1]*out*.25),(M[0]+n[0]*out,M[1]+n[1]*out),(B[0]+n[0]*out*.6+f[0]*out*.25,B[1]+n[1]*out*.6+f[1]*out*.25),B]
    return samp(P,count)
def samp(P,count):
    q,c=curve(P);return [at(q,c,c[-1]*j/(count+1)) for j in range(1,count+1)],q
def score(cfg):
    sets={}
    sets['U']=branch(20,21,cfg['U'][0],cfg['U'][1],12)
    sets['W']=branch(20,21,cfg['W'][0],cfg['W'][1],8)
    sets['S']=branch(80,81,cfg['S'][0],cfg['S'][1],10)
    sets['R']=branch(80,81,cfg['R'][0],cfg['R'][1],10)
    sets['D']=detour(86,90,cfg['D'][0],cfg['D'][1],8)
    sets['C']=detour(86,90,cfg['C'][0],cfg['C'][1],8)
    sets['G']=detour(120,124,cfg['G'][0],cfg['G'][1],8)
    ends={'U':(20,21),'W':(20,21),'S':(80,81),'R':(80,81),'D':(86,90),'C':(86,90),'G':(120,124)}
    bad=0;det={}
    mainpts=[(k,tile(k)) for k in range(1,151)]
    for k,(t,q) in sets.items():
        a,b=ends[k]
        for p in t:
            for n,m in mainpts:
                if n<a-3 or n>b+3 or True:
                    if (n<=a-2 or n>=b+2) and math.dist(p,m)<2.6:bad+=1;det[k]=det.get(k,0)+1
        # outside island / check spacing
    ks=list(sets)
    for i in range(len(ks)):
        for j in range(i+1,len(ks)):
            for p in sets[ks[i]][0]:
                for q in sets[ks[j]][0]:
                    if math.dist(p,q)<2.6:bad+=1;det[ks[i]+ks[j]]=det.get(ks[i]+ks[j],0)+1
        # tile spacing within branch
        t=sets[ks[i]][0]
        for u in range(len(t)-1):
            if math.dist(t[u],t[u+1])<2.2:bad+=1
    return bad,det
cur={'U':(-1,13),'W':(1,9),'S':(1,9),'R':(-1,9),'D':(1,6),'C':(-1,7),'G':(-1,8)}
print(score(cur))
for s in itertools.product([1,-1],[1,-1]):
    for o in (6,8,10):
        c=dict(cur);c['S']=(s[0],o);c['R']=(-s[0],o);c['D']=(s[1],6);c['C']=(-s[1],7);print(s,o,score(c))
