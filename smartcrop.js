/* القص الذكي: اكتشاف إطار المستند بـ OpenCV.js (حواف Canny + فصل لون الخلفية) ثم اختيار أفضل رباعي بالدرجة. */
(function(R){
const sortq=p=>{const cx=p.reduce((s,q)=>s+q[0],0)/4,cy=p.reduce((s,q)=>s+q[1],0)/4;p=p.slice().sort((a,b)=>Math.atan2(a[1]-cy,a[0]-cx)-Math.atan2(b[1]-cy,b[0]-cx));const k=p.map(q=>q[0]+q[1]),m=k.indexOf(Math.min(...k));return p.slice(m).concat(p.slice(0,m))};
const convex=p=>p.every((a,i)=>{const b=p[(i+1)%4],c=p[(i+2)%4];return(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])>0});
const qarea=p=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%4];return s+a[0]*b[1]-b[0]*a[1]},0))/2,len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function find(cv,src,opt={}){const del=[],M=m=>(del.push(m),m);
try{const k=Math.min(1,900/Math.max(src.cols,src.rows)),W=Math.round(src.cols*k),H=Math.round(src.rows*k),A=W*H;
const rgba=M(new cv.Mat());cv.resize(src,rgba,new cv.Size(W,H),0,0,cv.INTER_AREA);const rgb=M(new cv.Mat());cv.cvtColor(rgba,rgb,cv.COLOR_RGBA2RGB);
const g=M(new cv.Mat());cv.cvtColor(rgb,g,cv.COLOR_RGB2GRAY);cv.GaussianBlur(g,g,new cv.Size(5,5),0);
const hs=new Array(256).fill(0);for(const v of g.data)hs[v]++;let a=0,med=0;while((a+=hs[med])<A/2)med++;
const ed=M(new cv.Mat()),de=M(new cv.Mat()),K=M(cv.getStructuringElement(cv.MORPH_RECT,new cv.Size(3,3)));cv.Canny(g,ed,Math.max(15,.5*med),Math.max(45,1.2*med));const lb=M(new cv.Mat());cv.cvtColor(rgb,lb,cv.COLOR_RGB2Lab);const ch=M(new cv.MatVector());cv.split(lb,ch);const e1=M(new cv.Mat());
for(const j of[1,2]){const c=M(ch.get(j));cv.GaussianBlur(c,c,new cv.Size(5,5),0);cv.Canny(c,e1,12,36);cv.bitwise_or(ed,e1,ed)}
cv.dilate(ed,de,K,new cv.Point(-1,-1),2);const ds=M(new cv.Mat());cv.dilate(de,ds,K,new cv.Point(-1,-1),3);
// قناع المسافة اللونية عن لون الخلفية (وسيط الإطار الخارجي للصورة)
const lab=M(new cv.Mat());cv.cvtColor(rgb,lab,cv.COLOR_RGB2Lab);const L=lab.data,b=Math.max(3,Math.round(.03*Math.min(W,H))),ring=[];
for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x<b||y<b||x>=W-b||y>=H-b)ring.push((y*W+x)*3);
const m0=[0,1,2].map(j=>{const v=ring.map(i=>L[i+j]).sort((p,q)=>p-q);return v[v.length>>1]}),dm=M(new cv.Mat(H,W,cv.CV_8UC1));
for(let i=0;i<A;i++)dm.data[i]=Math.min(255,5*Math.hypot(.6*(L[i*3]-m0[0]),L[i*3+1]-m0[1],L[i*3+2]-m0[2]));
cv.GaussianBlur(dm,dm,new cv.Size(5,5),0);const bw=M(new cv.Mat()),K9=M(cv.getStructuringElement(cv.MORPH_RECT,new cv.Size(9,9)));
cv.threshold(dm,bw,0,255,cv.THRESH_BINARY|cv.THRESH_OTSU);cv.morphologyEx(bw,bw,cv.MORPH_CLOSE,K9);cv.morphologyEx(bw,bw,cv.MORPH_OPEN,K9);
const sup=q=>{let tot=0,mn=1;for(let i=0;i<4;i++){const p=q[i],r=q[(i+1)%4];let h=0;for(let t=0;t<=24;t++){const x=Math.round(p[0]+(r[0]-p[0])*t/24),y=Math.round(p[1]+(r[1]-p[1])*t/24);if(x<2||y<2||x>=W-2||y>=H-2||ds.data[y*W+x])h++}tot+=h/25;mn=Math.min(mn,h/25)}return[tot/4,mn]};
let best=null;const all=[];
for(const [img,mode,meth] of [[de,cv.RETR_LIST,'edges'],[bw,cv.RETR_EXTERNAL,'color']]){const cs=M(new cv.MatVector()),hi=M(new cv.Mat());cv.findContours(img,cs,hi,mode,cv.CHAIN_APPROX_SIMPLE);
for(let i=0;i<cs.size();i++){const c=cs.get(i),ar=cv.contourArea(c);if(ar<.1*A||ar>.97*A){c.delete();continue}
const h=new cv.Mat();cv.convexHull(c,h,false,true);const ha=cv.contourArea(h),pr=cv.arcLength(h,true);let q=null;
for(const e of[.015,.02,.03,.045,.06]){const ap=new cv.Mat();cv.approxPolyDP(h,ap,e*pr,true);if(ap.rows==4){q=sortq([0,1,2,3].map(j=>[ap.data32S[2*j],ap.data32S[2*j+1]]));ap.delete();break}ap.delete()}
if(!q||!convex(q)){const r=cv.RotatedRect.points(cv.minAreaRect(h));q=sortq(r.map(p=>[p.x,p.y]))}
c.delete();h.delete();const qa=qarea(q),rect=Math.min(1,ha/qa),sl=[len(q[0],q[1]),len(q[1],q[2]),len(q[2],q[3]),len(q[3],q[0])],asp=Math.max(sl[0]+sl[2],sl[1]+sl[3])/Math.min(sl[0]+sl[2],sl[1]+sl[3]);
const [mean,mn]=sup(q);if(opt.log)opt.log.push([meth,Math.round(qa/A*100),+rect.toFixed(2),+asp.toFixed(2),+mean.toFixed(2),+mn.toFixed(2)]);if(!convex(q)||rect<.85||asp>3.2||qa>.97*A||mn<.3)continue;
const s=.5*mean+.2*rect+.3*Math.min(1,qa/A/.6);const o={s,q,meth,a:qa};all.push(o);if(!best||s>best.s)best=o}}
if(best){const inq=(Q,p)=>Q.every((a,i)=>{const b=Q[(i+1)%4];return(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>=-6*len(a,b)});all.sort((x,y)=>x.a-y.a);for(const c of all)if(c.a>best.a&&c.s>=best.s-.2&&best.q.every(p=>inq(c.q,p)))best=c}
if(!best||best.s<(opt.min||.6))return null;
const c=best.q.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4],[0,0]),x=opt.grow||1.01;
return{score:best.s,method:best.meth,pts:best.q.map(p=>[Math.max(0,Math.min(src.cols,(c[0]+(p[0]-c[0])*x)/k)),Math.max(0,Math.min(src.rows,(c[1]+(p[1]-c[1])*x)/k))])}
}finally{del.forEach(m=>{try{m.delete()}catch(e){}})}}
R.SmartCrop={find}})(typeof window!='undefined'?window:globalThis);
