import math,json
import route2 as R
S=9;X0,Z0,X1,Z1=-92,-62,94,60
def sx(x):return (x-X0)*S
def sz(z):return (z-Z0)*S
def smooth(P,closed=False,n=12):
    out=[];N=len(P)
    rng=range(N) if closed else range(N-1)
    for i in rng:
        p0=P[(i-1)%N] if closed else P[max(0,i-1)];p1=P[i];p2=P[(i+1)%N] if closed else P[i+1];p3=P[(i+2)%N] if closed else P[min(N-1,i+2)]
        for k in range(n):
            u=k/n;u2=u*u;u3=u2*u
            f=lambda a,b,c,d:.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u2+(-a+3*b-3*c+d)*u3)
            out.append((f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])))
    if not closed:out.append(P[-1])
    return out
def path(P,closed=False):
    return 'M'+' L'.join(f'{sx(x):.1f},{sz(z):.1f}' for x,z in P)+(' Z' if closed else '')
def inpoly(x,z,P):
    c=False;j=len(P)-1
    for i in range(len(P)):
        xi,zi=P[i];xj,zj=P[j]
        if (zi>z)!=(zj>z) and x<(xj-xi)*(z-zi)/(zj-zi+1e-12)+xi:c=not c
        j=i
    return c
# ---- 島の外周 ----
OUT=smooth([(-78,43),(-58,48),(-30,46),(0,47),(30,45),(56,44),(72,35),(78,15),(77,-5),(80,-24),(72,-45),(50,-57),(20,-59),(-10,-57),(-40,-51),(-64,-45),(-75,-31),(-80,-10),(-80,12),(-80,30)],True,10)
# ---- 高低差（等高線の帯）----
TIER=[ # 名前, 高さ, 多角形, 色
 ('低地 0〜1.5',1.0,smooth([(-84,30),(-80,44),(-30,48),(30,47),(76,36),(82,16),(60,24),(30,22),(-30,22),(-60,20),(-84,12)],True,6),'#dff0c0'),
 ('中段 3',3.0,smooth([(-84,12),(-60,20),(-30,22),(30,22),(60,24),(82,16),(80,-6),(60,-8),(34,-14),(-30,-18),(-60,-22),(-84,-10)],True,6),'#c9e5a0'),
 ('高台 6',6.0,smooth([(-84,-10),(-60,-22),(-30,-18),(-8,-24),(34,-14),(60,-8),(80,-6),(84,-24),(74,-46),(50,-58),(-10,-52),(-66,-46),(-78,-32)],True,6),'#b4d68a'),
 ('城の丘 9',9.0,smooth([(-70,-24),(-58,-22),(-46,-28),(-44,-40),(-56,-46),(-68,-40)],True,8),'#9cc572'),
]
# ---- 川 ----
RIV=smooth([(62,-47),(63,-38),(61,-27),(68,-17),(76,-10),(82,-8)],False,10)
POND=((62,-48),4.5)
FALL=(63,-38)
# ---- 街区（地面は街区ぜんたいで連続した舗装・緑地）----
BLK=[ # 名前, 多角形(矩形), 種類, 色
 ('学校街区',[(-72,17),(-52,17),(-52,44),(-72,44)],'pave','#efe0c0'),('駅前広場',[(-52,17),(-38,17),(-38,28),(-52,28)],'pave','#f4e6c8'),
 ('商店街の街区',[(-38,18),(26,18),(26,40),(-38,40)],'pave','#f1dcc6'),
 ('オフィス前の舗装',[(-34,4),(34,4),(34,11),(-34,11)],'pave','#e6e3da'),
 ('中央広場の街区',[(-30,-24),(30,-24),(30,4),(-30,4)],'pave','#eee6d2'),
 ('住宅街の街区',[(38,-3),(68,-3),(68,13),(38,13)],'pave','#f2dccb'),
 ('遊園地の街区',[(44,-28),(60,-28),(60,-16),(44,-16)],'pave','#f0e6d0'),
 ('高級住宅街の石畳',[(-28,-48),(34,-48),(34,-26),(-28,-26)],'pave','#efe3cf'),('港の遊歩道',[(-38,40),(30,40),(30,45),(-38,45)],'pave','#f3e4cc'),('東の海岸遊歩道',[(68,-3),(77,-3),(77,16),(68,16)],'pave','#f1e1cc'),('北東の街区',[(34,-16),(44,-16),(44,-3),(34,-3)],'pave','#f0e6d0'),('学校の運動場',[(-72,44),(-52,44),(-52,46),(-72,46)],'pave','#efe0c0'),('西の街区',[(-52,17),(-38,17),(-38,-2),(-52,-2)],'pave','#efe3cf'),
]
GRN=[ # 緑地
 ('公園',[(-72,-14),(-52,-14),(-52,6),(-72,6)],'#bfe28f'),
 ('城の丘',[(-68,-44),(-46,-44),(-46,-22),(-68,-22)],'#a9d27c'),
 ('高級住宅街の庭',[(-40,-48),(-26,-48),(-26,-30),(-40,-30)],'#b7de88'),
 ('住宅街の庭',[(38,-3),(68,-3),(68,13),(38,13)],None),
 ('温泉の森',[(66,-44),(80,-44),(80,-22),(66,-22)],'#b4da86'),
]
def rect(cx,cz,w,d):return [(cx-w/2,cz-d/2),(cx+w/2,cz-d/2),(cx+w/2,cz+d/2),(cx-w/2,cz+d/2)]
# 建物：(中心x,z, 幅, 奥行, 玄関の向き, 名前, 種類)
B=[
 (-62,37,18,10,'N','学校','school'),(-33,24,11,9,'N','病院','hospital'),
 (-21,24,8,7,'N','カフェ','shop'),(-12,24,7,6,'N','コンビニ','shop'),(-4,24,7,6,'N','パン屋','shop'),(4,24,7,6,'N','雑貨店','shop'),(13,24,8,7,'N','宝くじ売り場','shop'),
 (-27,7.5,6,6,'S','オフィス','office'),(-19,7.5,6,6,'S','オフィス','office'),(-11,7.5,5,6,'S','オフィス','office'),(11,7.5,5,6,'S','オフィス','office'),(19,7.5,6,6,'S','オフィス','office'),(27,7.5,6,6,'S','オフィス','office'),
 (-17,-9,12,10,'E','銀行','bank'),(17,-9,11,10,'W','警察署','police'),(0,-22,13,9,'S','市役所','hall'),(24,-17,10,6,'W','留置所','jail'),
 (46,1.5,7,6,'N','住宅','house'),(54,1.5,7,6,'N','住宅','house'),(62,1.5,7,6,'N','住宅','house'),(46,9,7,6,'S','住宅','house'),(54,9,7,6,'S','住宅','house'),(62,9,7,6,'S','住宅','house'),
 (52,-22,14,10,'W','遊園地','park'),(64,-22,10,10,'W','観覧車','ferris'),(73,-32,11,10,'S','温泉','spring'),
 (-17,-32,9,9,'N','豪邸','mansion'),(-6,-32,9,9,'N','豪邸','mansion'),(5,-33,12,10,'N','結婚式場(標準)','wedding'),(21,-33,15,11,'N','結婚式場(豪華)','wedding2'),
 (-56,-27,11,9,'S','お城','castle'),
]
COL={'school':'#f0d49a','hospital':'#f5f5f5','shop':'#f4a7a7','office':'#b8c7e0','bank':'#d6c08a','police':'#9fc3e8','hall':'#e8d9b0','jail':'#c8c8c8','house':'#f7d7b5','park':'#f6b9d8','ferris':'#f6b9d8','spring':'#cfe6f3','mansion':'#e9d0f0','wedding':'#fbe6ee','wedding2':'#f7cfe0','castle':'#d8d2ec'}
# 枝分かれ
def tang(n,e=.3):
    a=R.tile(max(1,n-e));b=R.tile(min(150,n+e));d=math.dist(a,b) or 1;return ((b[0]-a[0])/d,(b[1]-a[1])/d)
def branch(frm,to,side,out):
    A=R.tile(frm);Bp=R.tile(to);f=tang(frm);nrm=(-f[1]*side,f[0]*side)
    P=[A,(A[0]+nrm[0]*out*.5-f[0]*1.8,A[1]+nrm[1]*out*.5-f[1]*1.8),(A[0]+nrm[0]*out-f[0]*.9,A[1]+nrm[1]*out-f[1]*.9),(Bp[0]+nrm[0]*out+f[0]*.9,Bp[1]+nrm[1]*out+f[1]*.9),(Bp[0]+nrm[0]*out*.5+f[0]*1.8,Bp[1]+nrm[1]*out*.5+f[1]*1.8),Bp]
    return smooth(P,False,14)
BR=[('U',20,21,-1,17,'#e8803a','卒業ルート'),('W',20,21,1,12,'#3aa0e8','就職ルート'),('S',80,81,1,15,'#4cc07a','安定ルート'),('R',80,81,-1,15,'#e8503a','挑戦ルート'),('D',86,90,1,9,'#d4a020','寄り道D'),('C',86,90,-1,11,'#7fb2f0','寄り道C'),('G',120,124,1,12,'#b06ad9','寄り道G')]
# ---- SVG ----
o=[]
Wd=(X1-X0)*S;Hd=(Z1-Z0)*S
o.append(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {Wd} {Hd+150}" width="{Wd}" height="{Hd+150}" font-family="Hiragino Sans, Noto Sans JP, sans-serif">')
o.append(f'<rect width="{Wd}" height="{Hd+150}" fill="#bfe6f5"/>')
o.append(f'<path d="{path(OUT,True)}" fill="#8a7a58" transform="translate(0,10)"/>')
o.append(f'<path d="{path(OUT,True)}" fill="#e8dcb4"/>')
for nm,h,P,c in TIER:o.append(f'<path d="{path(P,True)}" fill="{c}" stroke="#7aa05a" stroke-width="1.5" stroke-dasharray="6 4"/>')
for nm,P,c in GRN:
    if c:o.append(f'<path d="{path(P,True)}" fill="{c}" opacity=".95" rx="12"/>')
for nm,P,k,c in BLK:o.append(f'<path d="{path(P,True)}" fill="{c}" stroke="#cdbb92" stroke-width="2"/>')
# 住宅街の庭（緑の帯）
o.append(f'<path d="{path(rect(53,5.5,26,3),True)}" fill="#e5e0d8"/>')   # 路地（行き止まり）
# 中央広場
o.append(f'<circle cx="{sx(0)}" cy="{sz(-8)}" r="{12.5*S}" fill="#f5ecd8" stroke="#d6c39b" stroke-width="3"/><circle cx="{sx(0)}" cy="{sz(-8)}" r="{9.6*S}" fill="#f6bdc8"/><circle cx="{sx(0)}" cy="{sz(-8)}" r="{8.4*S}" fill="#2b2a6e"/>')
# 川
o.append(f'<path d="{path(RIV)}" fill="none" stroke="#6fc7ee" stroke-width="{5*S}" stroke-linecap="round" stroke-linejoin="round"/>')
o.append(f'<circle cx="{sx(POND[0][0])}" cy="{sz(POND[0][1])}" r="{POND[1]*S}" fill="#6fc7ee"/>')
o.append(f'<circle cx="{sx(-62)}" cy="{sz(-4)}" r="{5*S}" fill="#6fc7ee" stroke="#f4efe0" stroke-width="6"/>')
# 学校の庭
o.append(f'<path d="{path(rect(-62,23,18,8),True)}" fill="#e6d09a"/>')
# 建物
for cx,cz,w,d,fr,nm,k in B:
    o.append(f'<rect x="{sx(cx-w/2)}" y="{sz(cz-d/2)}" width="{w*S}" height="{d*S}" rx="6" fill="{COL[k]}" stroke="#7a6a50" stroke-width="2"/>')
    dx,dz={'N':(0,-1),'S':(0,1),'E':(1,0),'W':(-1,0)}[fr]
    px,pz=cx+dx*w/2*(1 if dx else 0),cz+dz*d/2*(1 if dz else 0)
    o.append(f'<circle cx="{sx(px)}" cy="{sz(pz)}" r="6" fill="#c0392b"/>')
    o.append(f'<text x="{sx(cx)}" y="{sz(cz)+4}" font-size="{11 if w<8 else 14}" text-anchor="middle" fill="#4a3c2a">{nm}</text>')
# 本線コース
main=R.pts
o.append(f'<path d="{path(main)}" fill="none" stroke="#9a8a6a" stroke-width="{3.6*S+4}" stroke-linecap="round" stroke-linejoin="round"/>')
o.append(f'<path d="{path(main)}" fill="none" stroke="#fff6dc" stroke-width="{3.6*S}" stroke-linecap="round" stroke-linejoin="round"/>')
for pre,a,b,sd,out,col,nm in BR:
    P=branch(a,b,sd,out)
    o.append(f'<path d="{path(P)}" fill="none" stroke="{col}" stroke-width="{3.0*S}" stroke-linecap="round" opacity=".9"/>')
    mid=P[len(P)//2];o.append(f'<text x="{sx(mid[0])}" y="{sz(mid[1])}" font-size="13" text-anchor="middle" fill="#fff" font-weight="bold">{pre}</text>')
# マス番号
for n in list(range(1,151,10))+[150]:
    x,z=R.tile(n);o.append(f'<circle cx="{sx(x)}" cy="{sz(z)}" r="11" fill="#e8527a"/><text x="{sx(x)}" y="{sz(z)+4}" font-size="11" text-anchor="middle" fill="#fff" font-weight="bold">{n}</text>')
# 橋・滝・階段
bx,bz=R.tile(95);o.append(f'<rect x="{sx(bx)-30}" y="{sz(bz)-13}" width="60" height="26" rx="8" fill="#fff6dc" stroke="#8a7a58" stroke-width="3"/><text x="{sx(bx)}" y="{sz(bz)-18}" font-size="13" text-anchor="middle" fill="#2a6a8a">橋(95)</text>')
fx,fz=FALL;o.append(f'<text x="{sx(fx)+30}" y="{sz(fz)}" font-size="13" fill="#2a6a8a">滝</text>')
for (x,z,lab) in [(-26,-24,'階段 中段→高台'),(-44,-34,'坂道 高台→城の丘'),(30,16,'')]:
    if lab:
        o.append(f'<g stroke="#8a7a58" stroke-width="2">'+''.join(f'<line x1="{sx(x-3)}" y1="{sz(z)+i*6}" x2="{sx(x+3)}" y2="{sz(z)+i*6}"/>' for i in range(5))+'</g>')
        o.append(f'<text x="{sx(x)+34}" y="{sz(z)+14}" font-size="12" fill="#5a4a30">{lab}</text>')
# 木立（意味のある場所だけ）
def tr(x,z,r=1.7,c='#5fb04a'):o.append(f'<circle cx="{sx(x)}" cy="{sz(z)}" r="{r*S}" fill="{c}" opacity=".9"/>')
for x in range(-70,-52,4):tr(x,18.8,1.4,'#f4a6c0')              # 校庭の桜並木
for x in (-68,-64,-60):tr(x,-11,1.8);tr(x+2,3,1.8)               # 公園
for x,z in [(-64,-8),(-50,-10),(-62,5),(-50,3)]:tr(x,z,2)
for x in range(-40,-26,6):tr(x,-34,2,'#6fbf55');tr(x+3,-44,2,'#6fbf55')
for z in (-40,-30):tr(-60,z,2.2);tr(-66,z+4,2.2)
for x in (70,72):tr(x,2,1.8)
for x,z in [(70,-36),(76,-30),(72,-26)]:tr(x,z,2.2)
LAB=[(-62,31,'学校街区',-0),(-6,32,'商店街（南向き）',0),(0,2.2,'オフィス街',0),(0,-26.5,'中央広場（ルーレット）',0),(53,-5.5,'住宅街',0),(52,-30.5,'遊園地',0),(75,-38,'温泉',0),(-6,-44,'高級住宅街',0),(-57,-44,'城の丘（ゴール）',0),(-62,-15.5,'公園',0),(-45,22,'駅前',0),(60,44,'港・浜辺',0)]
for x,z,t,_ in LAB:o.append(f'<text x="{sx(x)}" y="{sz(z)}" font-size="19" font-weight="bold" text-anchor="middle" fill="#3a2e20" opacity=".55">{t}</text>')
# 統計（1マス=1x1の格子で数える）
def dist_seg(x,z,P):
    m=1e9
    for i in range(0,len(P),3):m=min(m,math.hypot(P[i][0]-x,P[i][1]-z))
    return m
allc=[R.pts]+[branch(a,b,sd,out) for _,a,b,sd,out,_,_ in BR]
cnt={'beach':0,'water':0,'course':0,'bld':0,'plaza':0,'pave':0,'green':0,'res':0}
tot=0
for xi in range(-95,96):
    for zi in range(-65,65):
        x,z=xi+.5,zi+.5
        if not inpoly(x,z,OUT):continue
        tot+=1
        if dist_seg(x,z,RIV)<2.6 or math.hypot(x-62,z+48)<4.5 or math.hypot(x+62,z+4)<5:cnt['water']+=1;continue
        if any(dist_seg(x,z,c)<1.8 for c in allc):cnt['course']+=1;continue
        if any(abs(x-cx)<w/2 and abs(z-cz)<d/2 for cx,cz,w,d,*_ in B):cnt['bld']+=1;continue
        if math.hypot(x,z+8)<12.5:cnt['plaza']+=1;continue
        if min(math.hypot(x-p[0],z-p[1]) for p in OUT[::4])<3.5:cnt['beach']+=1;continue
        if inpoly(x,z,[(38,-3),(68,-3),(68,13),(38,13)]):cnt['res']+=1;continue
        if any(inpoly(x,z,P) for _,P,_,_ in BLK):cnt['pave']+=1;continue
        if min(math.hypot(x-p[0],z-p[1]) for p in OUT[::4])<3.5:cnt['beach']+=1;continue
        cnt['green']+=1
cnt['green']+=cnt['res']//2;cnt['pave']+=cnt['res']-cnt['res']//2;del cnt['res']
json.dump({'tot':tot,'cnt':cnt},open('stats.json','w'))
print(tot,cnt,{k:round(v/tot*100) for k,v in cnt.items()})
# 凡例
Y=Hd+10
o.append(f'<text x="20" y="{Y+22}" font-size="22" font-weight="bold" fill="#3a2e20">LIFE ROAD 新マップ設計図（北が上）</text>')
o.append('</svg>')
open('layout.svg','w').write('\n'.join(o))
print('ok')
