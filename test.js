const fs=require('fs');require('/home/claude/proj/js/smartcrop.js');
(async()=>{let cv=require('@techstark/opencv-js');console.log('cv type',typeof cv,typeof cv.then,!!cv.Mat);
if(!cv.Mat)await new Promise(r=>cv.onRuntimeInitialized=r)
const T=JSON.parse(fs.readFileSync('gt.json'));let ok=0,errs=[];
for(const t of T){const d=fs.readFileSync(t.f),m=new cv.Mat(t.h,t.w,cv.CV_8UC4);m.data.set(d);const t0=Date.now();const r=SmartCrop.find(cv,m);m.delete();
if(!r){console.log(t.f,t.k,'NONE');continue}
const gt=t.gt,e=r.pts.map(p=>Math.min(...gt.map(g=>Math.hypot(g[0]-p[0],g[1]-p[1])))),mx=Math.max(...e);
// حد أقصى لخطأ الزوايا بالبكسل على صورة 1600 عرضاً
console.log(t.f,t.k,r.method,r.score.toFixed(2),'maxErr',mx.toFixed(1),'ms',Date.now()-t0);if(mx<30){ok++}errs.push(mx)}
console.log('OK(<30px):',ok,'/',T.length)})()
