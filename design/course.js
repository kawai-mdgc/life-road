// 設計データ生成：本線の中心線→149区間の等間隔でマス150枚。分岐は「枠の輪」を手で指定。
const S=3.1;
function fillet(C,r){const o=[C[0]];for(let i=1;i<C.length-1;i++){const a=C[i-1],b=C[i],c=C[i+1];const v1=[a[0]-b[0],a[1]-b[1]],v2=[c[0]-b[0],c[1]-b[1]];const l1=Math.hypot(...v1),l2=Math.hypot(...v2);const u1=[v1[0]/l1,v1[1]/l1],u2=[v2[0]/l2,v2[1]/l2];const d=Math.min(r,l1*.45,l2*.45);const p1=[b[0]+u1[0]*d,b[1]+u1[1]*d],p2=[b[0]+u2[0]*d,b[1]+u2[1]*d];for(let k=0;k<=8;k++){const t=k/8,q=1-t;o.push([q*q*p1[0]+2*q*t*b[0]+t*t*p2[0],q*q*p1[1]+2*q*t*b[1]+t*t*p2[1]])}}o.push(C[C.length-1]);return o}
function resample(P,n){const acc=[0];for(let i=1;i<P.length;i++)acc.push(acc[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=acc[acc.length-1];const out=[];let k=1;for(let i=0;i<n;i++){const d=L*i/(n-1);while(k<acc.length-1&&acc[k]<d)k++;const u=(d-acc[k-1])/Math.max(1e-9,acc[k]-acc[k-1]);out.push([P[k-1][0]+(P[k][0]-P[k-1][0])*u,P[k-1][1]+(P[k][1]-P[k-1][1])*u])}return {pts:out,L}}
module.exports={S,fillet,resample};
