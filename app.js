const $=i=>document.getElementById(i),el=(t,x,c)=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e};
const D=[['الهويات والبطاقات',[['البطاقة الوطنية',86,54,2],['هوية الأحوال المدنية',0,0,2],['شهادة الجنسية',0,0,2],['بطاقة السكن',0,0,2],['البطاقة التموينية',0,0,2],['بطاقة الناخب',85.6,53.98,2],['هوية موظف',0,0,2],['هوية طالب',0,0,2],['هوية تقاعد',0,0,2],['هوية نقابة أو مؤسسة',0,0,2]]],
['السفر والمركبات',[['جواز السفر',88,125,1],['إقامة أو تأشيرة',0,0,1],['إجازة السوق',86,54,2],['سنوية السيارة',85,54,2]]],
['الوثائق المدنية والدراسية',[['شهادة ولادة أو وفاة',0,0,1],['عقد زواج أو حجة طلاق',0,0,1],['وثيقة أو شهادة دراسية',0,0,1],['كشف درجات',0,0,1]]],
['الصور الشخصية',[['صورة 3×4',30,40,1,1],['صورة 3.5×4.5',35,45,1,1],['صورة 4×6',40,60,1,1]]],
['أدوات',[['مستند مخصص (صورتان)',0,0,2],['مستند مخصص (أربع صور)',0,0,4],['مستند مخصص (ست صور)',0,0,6],['مستند مخصص (8 صور)',0,0,8],['مستند مخصص (10 صور)',0,0,10]]]];
let doc,items=[];
function list(){const q=$('q').value.trim();$('cats').replaceChildren();for(const [c,a] of D){const m=a.filter(d=>d[0].includes(q));if(!m.length)continue;const g=el('div','','grid');for(const d of m){const b=el('button',d[0]);b.onclick=()=>open_(d);g.append(b)}$('cats').append(el('h2',c),g)}}
$('q').oninput=list;list();
function stale(){job++;pages=[];$('pdf').disabled=$('jpg').disabled=true;$('pages').replaceChildren();$('status').textContent='';setTimeout(count)}
function open_(d){doc=d;items=Array(d[3]).fill(null);$('home').hidden=true;$('work').hidden=false;$('title').textContent=d[0];let s=null;try{s=JSON.parse(localStorage.getItem(d[0]))}catch(e){}
$('w').value=s?s[0]:d[1]||'';$('h').value=s?s[1]:d[2]||'';$('note').textContent=d[1]?'المقاس أولي وغير موثق رسمياً. قسه بالمسطرة على الأصل.':'لا يوجد مقاس معتمد. قس الأصل بالمسطرة وأدخل القياس.';$('copies').value=d[4]?8:1;stale();slots()}
function slots(){$('slots').replaceChildren();items.forEach((_,i)=>{const box=el('div','','box'),body=el('div'),row=el('div','','row');row.append(el('b',doc[3]==2?['الوجه','الظهر'][i]:'صورة '+(i+1)));
for(const [t,cam] of [['ارفع صورة',0],['صوّر بالكاميرا',1]]){const l=el('label',t,'file'),f=el('input');f.type='file';f.className='cover';f.accept='image/*';if(cam)f.capture='environment';f.onchange=()=>{load(f.files[0],i,body);f.value=''};l.append(f);row.append(l)}
box.ondragover=e=>e.preventDefault();box.ondrop=e=>{e.preventDefault();load(e.dataTransfer.files[0],i,body)};box.append(row,body);$('slots').append(box)})}
function load(file,i,body){if(!file)return;if(file.type&&!/^image\/(jpe?g|png|webp)$/.test(file.type))return void($('status').textContent='الصيغ المدعومة: JPG وPNG وWEBP.');const u=URL.createObjectURL(file),im=new Image();$('status').textContent='جارٍ تحميل الصورة…';im.onerror=()=>$('status').textContent='تعذرت قراءة الصورة.';im.onload=()=>{const k=Math.min(1,3600/Math.max(im.width,im.height)),c=el('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
const it={src:c,orig:c,auto:true,bg:false,pts:[[0,0],[c.width,0],[c.width,c.height],[0,c.height]],enh:false,rect:!!doc[4],cx:c.width/2,cy:c.height/2,zoom:1,ang:0,bri:0,con:1};edit(i,it,body);if(!doc[4])detect(i,it)};im.src=u}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function quad(it,mw,mh){const s=it.src;if(it.rect){if(!doc[4]&&(s.width>s.height)!=(mw>mh))[mw,mh]=[mh,mw];const r=mw/mh,w=Math.min(s.width,s.height*r)*it.zoom,h=w/r,t=it.ang*Math.PI/180,c=Math.cos(t),n=Math.sin(t);
return{mw,mh,p:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[it.cx+a*w/2*c-b*h/2*n,it.cy+a*w/2*n+b*h/2*c])}}
const p=it.pts;if((dist(p[0],p[1])>dist(p[1],p[2]))!=(mw>mh))[mw,mh]=[mh,mw];return{mw,mh,p}}
const convex=p=>p.every((a,i)=>{const b=p[(i+1)%4],c=p[(i+2)%4];return(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])>0});
function warp(it,mmW,mmH,dpi=300){const{mw,mh,p}=quad(it,mmW,mmH),W=Math.round(mw/25.4*dpi),H=Math.round(mh/25.4*dpi),[p0,p1,p2,p3]=p,dx1=p1[0]-p2[0],dx2=p3[0]-p2[0],sx=p0[0]-p1[0]+p2[0]-p3[0],dy1=p1[1]-p2[1],dy2=p3[1]-p2[1],sy=p0[1]-p1[1]+p2[1]-p3[1],den=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/den,h=(dx1*sy-sx*dy1)/den,a=p1[0]-p0[0]+g*p1[0],b=p3[0]-p0[0]+h*p3[0],d=p1[1]-p0[1]+g*p1[1],e=p3[1]-p0[1]+h*p3[1];
const s=it.src,S=s.getContext('2d').getImageData(0,0,s.width,s.height).data,c=el('canvas');c.width=W;c.height=H;const ctx=c.getContext('2d'),o=ctx.createImageData(W,H),O=o.data;
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=(x+.5)/W,v=(y+.5)/H,z=g*u+h*v+1,X=Math.max(0,Math.min(s.width-1.001,(a*u+b*v+p0[0])/z-.5)),Y=Math.max(0,Math.min(s.height-1.001,(d*u+e*v+p0[1])/z-.5)),x0=X|0,y0=Y|0,fx=X-x0,fy=Y-y0,k=(y0*s.width+x0)*4,n=k+s.width*4,t=(y*W+x)*4;
for(let j=0;j<3;j++)O[t+j]=(S[k+j]*(1-fx)+S[k+4+j]*fx)*(1-fy)+(S[n+j]*(1-fx)+S[n+4+j]*fx)*fy;O[t+3]=255;if(it.bg&&it.mask&&(doc[4]||Math.min(x,y,W-1-x,H-1-y)<.04*Math.min(W,H))){const a=Math.max(0,Math.min(1,(sample(it.mask,X/s.width,Y/s.height)-.3)/.4));for(let j=0;j<3;j++)O[t+j]=O[t+j]*a+255*(1-a)}}
if(it.auto)tune(O,W,H);ctx.putImageData(o,0,0);let bg=null;if(it.enh&&!doc[4])bg=background(c);
for(let t=0;t<O.length;t+=4)for(let j=0;j<3;j++){let v=O[t+j];if(bg)v=v*240/Math.max(60,bg[t]);else if(it.enh)v=(v-128)*1.15+138;O[t+j]=(v-128)*it.con+128+it.bri}
ctx.putImageData(o,0,0);return c}
function background(c){const m=el('canvas'),w=m.width=Math.ceil(c.width/c.width*100),h=m.height=Math.ceil(c.height/c.width*100),g=m.getContext('2d');g.drawImage(c,0,0,w,h);const I=g.getImageData(0,0,w,h),A=I.data.slice();
for(let y=0;y<h;y++)for(let x=0;x<w;x++){let best=0;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const X=Math.min(w-1,Math.max(0,x+i)),Y=Math.min(h-1,Math.max(0,y+j)),k=(Y*w+X)*4;best=Math.max(best,.3*A[k]+.6*A[k+1]+.1*A[k+2])}I.data.fill(best,(y*w+x)*4,(y*w+x)*4+3)}
g.putImageData(I,0,0);const f=el('canvas');f.width=c.width;f.height=c.height;const q=f.getContext('2d');q.drawImage(m,0,0,f.width,f.height);return q.getImageData(0,0,f.width,f.height).data}
function arm(b,fn,need=()=>true){const t=b.textContent;let timer;b.onclick=()=>{if(!need()||b.dataset.a){clearTimeout(timer);delete b.dataset.a;b.textContent=t;return fn()}b.dataset.a=1;b.textContent='اضغط ثانية للتأكيد';timer=setTimeout(()=>{delete b.dataset.a;b.textContent=t},3000)}}
function edit(i,it,body){stale();items[i]=it;const src=it.src,W=src.width,H=src.height,v=el('canvas','','ed'),x=v.getContext('2d'),pv=el('canvas'),pb=el('canvas'),info=el('div'),msg=el('div');it.say=t=>msg.textContent=t;pb.style.maxHeight='260px';v.width=W;v.height=H;pv.style.maxHeight='260px';let drag=-1,last,timer;
const size=()=>[+$('w').value,+$('h').value],ok=()=>size().every(n=>n>=10&&n<=287);
const preview=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(!ok()){pv.width=pv.height=0;info.textContent='أدخل المقاس لتظهر المعاينة.';return}const c=warp(it,...size(),90);pv.width=c.width;pv.height=c.height;pv.getContext('2d').drawImage(c,0,0);const o=warp({...it,auto:false,enh:false,bg:false,bri:0,con:1},...size(),90);pb.width=o.width;pb.height=o.height;pb.getContext('2d').drawImage(o,0,0);
const q=quad(it,...size()),res=Math.min(dist(q.p[0],q.p[1])/q.mw,dist(q.p[1],q.p[2])/q.mh)*25.4;info.textContent=res<200?'تنبيه: الدقة '+Math.round(res)+' DPI فقط، وقد تخرج الطباعة غير واضحة.':'الدقة مناسبة للطباعة.'},150)};
const frame=()=>it.rect?(ok()?quad(it,...size()).p:null):it.pts;
const paint=()=>{if(it.bg&&!it.mask&&!it.busy){it.busy=1;it.say('جارٍ تحليل الخلفية…');segment(it.src).then(m=>{it.mask=m;it.say('تمت إزالة الخلفية. راجع النتيجة.');if(items[i]===it){stale();paint()}}).catch(()=>{it.say(NET)}).finally(()=>it.busy=0)}x.drawImage(src,0,0);const p=frame();if(p){x.beginPath();p.forEach(q=>x.lineTo(...q));x.closePath();if(it.rect){x.save();x.rect(0,0,W,H);x.fillStyle='#0008';x.fill('evenodd');x.restore();x.beginPath();p.forEach(q=>x.lineTo(...q));x.closePath()}x.strokeStyle=x.fillStyle='#e0ac2b';x.lineWidth=W/200;x.stroke();if(!it.rect)for(const q of p){x.beginPath();x.arc(...q,W/40,0,7);x.fill()}}preview()};
const at=e=>{const r=v.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
const hit=p=>{if(it.rect){const q=frame();return q&&q.every((a,k)=>{const b=q[(k+1)%4];return(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>=0})?4:-1}const d=it.pts.map(q=>dist(q,p)),m=Math.min(...d);return m<32*W/v.getBoundingClientRect().width?d.indexOf(m):-1};
v.style.touchAction='auto';v.addEventListener('touchstart',e=>{if(hit(at(e.touches[0]))>=0)e.preventDefault()},{passive:false});
v.onpointerdown=e=>{last=at(e);drag=hit(last);if(drag>=0)v.setPointerCapture(e.pointerId)};
v.onpointermove=e=>{if(drag<0)return;const p=at(e),cl=(n,m)=>Math.max(0,Math.min(m,n));if(drag==4){it.cx=cl(it.cx+p[0]-last[0],W);it.cy=cl(it.cy+p[1]-last[1],H);last=p}else{const next=it.pts.slice();next[drag]=[cl(p[0],W),cl(p[1],H)];if(convex(next))it.pts=next}stale();paint()};
v.onpointerup=v.onpointercancel=()=>drag=-1;
const turn=(nw,nh,f,order,flip)=>{const c=el('canvas');c.width=nw;c.height=nh;const g=c.getContext('2d'),o=f([0,0]),ax=f([1,0]),ay=f([0,1]);g.setTransform(ax[0]-o[0],ax[1]-o[1],ay[0]-o[0],ay[1]-o[1],...o);g.drawImage(src,0,0);const [cx,cy]=f([it.cx,it.cy]);edit(i,{...it,mask:null,busy:0,src:c,cx,cy,ang:flip?-it.ang:it.ang,pts:order.map(k=>f(it.pts[k]))},body)};
const bar=el('div','','row'),btn=(t,fn)=>{const b=el('button',t);b.onclick=fn;bar.append(b);return b};
btn('تدوير يمين',()=>turn(H,W,([a,b])=>[H-b,a],[3,0,1,2]));btn('تدوير يسار',()=>turn(H,W,([a,b])=>[b,W-a],[1,2,3,0]));btn('قلب أفقي',()=>turn(W,H,([a,b])=>[W-a,b],[1,0,3,2],1));btn('قلب عمودي',()=>turn(W,H,([a,b])=>[a,H-b],[3,2,1,0],1));
arm(btn('حذف'),()=>{items[i]=null;body.replaceChildren();stale()});
const check=(t,key)=>{const l=el('label',' '+t),c=el('input');c.type='checkbox';c.checked=it[key];c.onchange=()=>{it[key]=c.checked;stale();key=='rect'?edit(i,it,body):paint()};l.prepend(c);bar.append(l)};
check('تحسين تلقائي','auto');check('إزالة الخلفية','bg');check('تحسين الإضاءة','enh');
if(!doc[4])btn('اكتشاف الإطار',()=>detect(i,it));
btn('استعادة الأصل',()=>{const o=it.orig;edit(i,{...it,src:o,pts:[[0,0],[o.width,0],[o.width,o.height],[0,o.height]],auto:false,enh:false,bg:false,mask:null,busy:0,bri:0,con:1,ang:0,zoom:1,cx:o.width/2,cy:o.height/2},body)});
if(items.length>1)btn('كرّر في خانة فارغة',()=>{const j=items.indexOf(null);if(j<0)return it.say('لا توجد خانة فارغة.');edit(j,{...it,pts:it.pts.slice(),busy:0},$('slots').children[j].lastChild);it.say('تم النسخ إلى الصورة '+(j+1))});
if(!doc[4])check('قص مستقيم بلا فرد','rect');
const slider=(t,key,min,max,step)=>{const l=el('label',t+' '),r=el('input');r.type='range';r.min=min;r.max=max;r.step=step;r.value=it[key];r.oninput=()=>{it[key]=+r.value;stale();paint()};l.append(r);bar.append(l)};
slider('السطوع','bri',-60,60,1);slider('التباين','con',.6,1.6,.05);if(it.rect){slider('حجم إطار القص','zoom',.3,1,.01);slider('زاوية','ang',-45,45,.5)}
it.paint=paint;body.replaceChildren(el('div',it.rect?'اسحب الإطار لتوسيط المطلوب، وغيّر حجمه من الشريط.':'اسحب النقاط الأربع إلى زوايا المستند.'),v,bar,msg,(()=>{const r=el('div','','row ba'),a=el('div','قبل'),b=el('div','بعد');a.append(pb);b.append(pv);r.append(a,b);return r})(),info);paint()}
let pages=[],land=false,job=0;
$('make').onclick=async()=>{stale();const my=job,say=t=>$('status').textContent=t,mw=+$('w').value,mh=+$('h').value,n=Math.floor(+$('copies').value),have=items.filter(Boolean),mode=$('mode').value;
if(!(mw>=10&&mh>=10&&mw<=287&&mh<=287))return say('أدخل العرض والارتفاع بالملليمتر.');if(!have.length)return say('ارفع صورة أولاً.');if(!(n>=1&&n<=60))return say('عدد النسخ من 1 إلى 60.');
if(mode=='duplex'&&!(doc[3]==2&&have.length==2))return say('الطباعة على الوجهين تحتاج صورتي الوجه والظهر.');
say('جارٍ المعالجة…');$('make').disabled=true;await new Promise(r=>setTimeout(r,50));
try{land=$('orient').value=='l';const c=el('canvas');c.width=land?3508:2480;c.height=land?2480:3508;const x=c.getContext('2d'),M=118,G=60;
const made=have.map(it=>warp(it,mw,mh));let w=made[0].width,h=made[0].height;made.forEach((m,k)=>{if(m.width==w)return;const r=el('canvas');r.width=w;r.height=h;const g=r.getContext('2d');g.translate(w,0);g.rotate(Math.PI/2);g.drawImage(m,0,0);made[k]=r});
if(doc[3]>=8){const fit=(a,b)=>Math.floor((c.width-2*M+G)/(a+G))*Math.floor((c.height-2*M+G)/(b+G));if(fit(h,w)>fit(w,h)){made.forEach((m,k)=>{const r=el('canvas');r.width=h;r.height=w;const g=r.getContext('2d');g.translate(h,0);g.rotate(Math.PI/2);g.drawImage(m,0,0);made[k]=r});[w,h]=[h,w]}}
const cols=Math.floor((c.width-2*M+G)/(w+G)),rows=Math.floor((c.height-2*M+G)/(h+G)),cap=cols*rows;if(cap<1)return say('المقاس أكبر من مساحة الطباعة. غيّر اتجاه الورقة أو صغّر المقاس.');
const copies=m=>Array(n).fill(m),seq=mode=='group'?made.flatMap(copies):copies(made).flat(),sheets=[];
const cut=a=>{for(let k=0;k<a.length;k+=cap)sheets.push({list:a.slice(k,k+cap)})};
if(mode=='duplex')for(let k=0;k<n;k+=cap){const q=Math.min(cap,n-k);sheets.push({list:Array(q).fill(made[0])},{list:Array(q).fill(made[1]),mirror:1})}else cut(seq);
for(const sh of sheets){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);sh.list.forEach((m,k)=>{let X=M+k%cols*(w+G);const Y=M+Math.floor(k/cols)*(h+G);if(sh.mirror)X=c.width-X-w;x.drawImage(m,X,Y);x.strokeStyle='#999';x.lineWidth=2;
if($('marks').value=='frame')x.strokeRect(X-2,Y-2,w+4,h+4);if($('marks').value=='cut'){x.beginPath();for(const [px,sx] of [[X,-1],[X+w,1]])for(const [py,sy] of [[Y,-1],[Y+h,1]]){x.moveTo(px+sx*4,py);x.lineTo(px+sx*29,py);x.moveTo(px,py+sy*4);x.lineTo(px,py+sy*29)}x.stroke()}});
const b=jpeg(c);if(my!=job)return;pages.push(b);const im=el('img','','sheet');im.src=URL.createObjectURL(new Blob([b],{type:'image/jpeg'}));$('pages').append(im);await new Promise(r=>setTimeout(r))}
$('pdf').disabled=$('jpg').disabled=false;say('جاهز: '+pages.length+' صفحة، وسعة الصفحة '+cap+'. اطبع بخيار 100%.'+(mode=='duplex'?' على الوجهين، قلب على الحافة '+(land?'القصيرة.':'الطويلة.'):''))}catch(e){say('تعذرت المعالجة. جرّب صورة أصغر.')}finally{$('make').disabled=false}};
['w','h'].forEach(i=>$(i).addEventListener('input',()=>{stale();const s=[+$('w').value,+$('h').value];if(s.every(n=>n>=10&&n<=287))try{localStorage.setItem(doc[0],JSON.stringify(s))}catch(e){}items.forEach(it=>it&&it.paint())}));
['copies','orient','marks','mode'].forEach(i=>$(i).addEventListener('input',stale));
$('reset').onclick=()=>{try{localStorage.removeItem(doc[0])}catch(e){}$('w').value=doc[1]||'';$('h').value=doc[2]||'';stale();items.forEach(it=>it&&it.paint())};
function jpeg(c){const b=Uint8Array.from(atob(c.toDataURL('image/jpeg',.95).split(',')[1]),c=>c.charCodeAt(0));if(b[3]==224)b.set([1,1,44,1,44],13);return b}
function makePDF(){const pw=land?841.89:595.28,ph=land?595.28:841.89,iw=land?3508:2480,ih=land?2480:3508,parts=[],off=[];let pos=0;const add=v=>{const b=typeof v=='string'?new TextEncoder().encode(v):v;parts.push(b);pos+=b.length},obj=(n,s)=>{off[n]=pos;add(n+' 0 obj\n'+s+'\nendobj\n')};
add('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>');obj(2,`<</Type/Pages/Kids[${pages.map((_,i)=>3+3*i+' 0 R').join(' ')}]/Count ${pages.length}>>`);
pages.forEach((img,i)=>{const n=3+3*i;obj(n,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Resources<</XObject<</I ${n+1} 0 R>>>>/Contents ${n+2} 0 R>>`);off[n+1]=pos;add(`${n+1} 0 obj\n<</Type/XObject/Subtype/Image/Width ${iw}/Height ${ih}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.length}>>\nstream\n`);add(img);add('\nendstream\nendobj\n');const s=`q ${pw} 0 0 ${ph} 0 0 cm /I Do Q`;obj(n+2,`<</Length ${s.length}>>\nstream\n${s}\nendstream`)});
const xr=pos,count=3+3*pages.length;add(`xref\n0 ${count}\n0000000000 65535 f \n`);for(let i=1;i<count;i++)add(String(off[i]).padStart(10,'0')+' 00000 n \n');add(`trailer\n<</Size ${count}/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF`);return new Blob(parts)}
const dl=window.claude&&window.claude.use?window.claude.use('downloads'):Promise.resolve(null);
async function save(data,filename){try{const d=await dl;if(d)await d.save({filename,data});else{const a=el('a');a.href=URL.createObjectURL(data);a.download=filename;a.click()}}catch(e){$('status').textContent='لم يتم الحفظ. أعد المحاولة ووافق على التنزيل.'}}
$('pdf').onclick=()=>save(makePDF(),'asaad-A4.pdf');$('jpg').onclick=async()=>{for(let i=0;i<pages.length;i++){await save(new Blob([pages[i]]),'asaad-A4'+(pages.length>1?'-'+(i+1):'')+'.jpg');await new Promise(r=>setTimeout(r,400))}};
function wipe(){items=items.map(()=>null);slots();stale()}
arm($('wipe'),wipe,()=>items.some(Boolean));arm($('back'),()=>{wipe();$('work').hidden=true;$('home').hidden=false},()=>items.some(Boolean));
const theme=t=>document.documentElement.dataset.theme=t;try{const t=localStorage.getItem('theme');if(t)theme(t)}catch(e){}
$('theme').onclick=()=>{const cur=document.documentElement.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'),t=cur=='dark'?'light':'dark';theme(t);try{localStorage.setItem('theme',t)}catch(e){}};

// ---- نموذج U²-Net (Apache-2.0) يعمل داخل المتصفح؛ الصور لا تُرفع لأي خادم ----
const ORT='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.17.3/dist/',MODEL='https://cdn.jsdelivr.net/npm/@rmbg/model-u2netp@0.0.1/u2netp.onnx',NET='تعذر تشغيل النموذج. يلزم إنترنت وفتح الملف في Chrome. التعديل اليدوي يعمل.';
let session;
function model(){return session||(session=(async()=>{if(!window.ort)await new Promise((ok,no)=>{const t=el('script');t.src=ORT+'ort.min.js';t.onload=ok;t.onerror=()=>{t.remove();no()};document.head.append(t)});ort.env.wasm.wasmPaths=ORT;ort.env.wasm.numThreads=1;const r=await fetch(MODEL);if(!r.ok)throw 0;return ort.InferenceSession.create(new Uint8Array(await r.arrayBuffer()),{executionProviders:['wasm']})})().catch(e=>{session=null;throw e}))}
async function segment(src){const s=await model(),N=320,c=el('canvas');c.width=c.height=N;const g=c.getContext('2d');g.drawImage(src,0,0,N,N);const d=g.getImageData(0,0,N,N).data,t=new Float32Array(3*N*N),mean=[.485,.456,.406],sd=[.229,.224,.225];let mx=1;for(let k=0;k<d.length;k+=4)mx=Math.max(mx,d[k],d[k+1],d[k+2]);
for(let p=0;p<N*N;p++)for(let j=0;j<3;j++)t[j*N*N+p]=(d[p*4+j]/mx-mean[j])/sd[j];
const out=(await s.run({[s.inputNames[0]]:new ort.Tensor('float32',t,[1,3,N,N])}))[s.outputNames[0]].data;let lo=1e9,hi=-1e9;for(const v of out){lo=Math.min(lo,v);hi=Math.max(hi,v)}return Float32Array.from(out,v=>(v-lo)/(hi-lo||1))}
function sample(m,u,v){const x=Math.max(0,Math.min(318.99,u*320-.5)),y=Math.max(0,Math.min(318.99,v*320-.5)),a=x|0,b=y|0,f=x-a,h=y-b,k=b*320+a;return(m[k]*(1-f)+m[k+1]*f)*(1-h)+(m[k+320]*(1-f)+m[k+321]*f)*h}
// أكبر كتلة في القناع ثم زواياها الأربع
function corners(m){const N=320,seen=new Uint8Array(N*N);let best=[];for(let s=0;s<N*N;s++){if(seen[s]||m[s]<.5)continue;const q=[s];seen[s]=1;for(let k=0;k<q.length;k++){const p=q[k],x=p%N;for(const n of [x?p-1:-1,x<N-1?p+1:-1,p-N,p+N])if(n>=0&&n<N*N&&!seen[n]&&m[n]>=.5){seen[n]=1;q.push(n)}}if(q.length>best.length)best=q}
if(best.length<N*N*.2)return null;const keys=[(x,y)=>-x-y,(x,y)=>x-y,(x,y)=>x+y,(x,y)=>y-x],top=keys.map(()=>-1e9),pt=[];for(const p of best){const x=p%N,y=p/N|0;keys.forEach((f,k)=>{const v=f(x,y);if(v>top[k]){top[k]=v;pt[k]=[x+(k==1||k==2),y+(k>1)]}})}
let area=0;pt.forEach((a,k)=>{const b=pt[(k+1)%4];area+=a[0]*b[1]-b[0]*a[1]});const r=best.length/(area/2);return r>.93&&r<1.08&&convex(pt)?pt:null}
async function detect(i,it){it.say('جارٍ اكتشاف إطار المستند…');try{const r=await smart(it.src);if(items[i]!==it)return;if(r){it.pts=r.pts;stale();it.paint();return it.say('حُدد الإطار تلقائياً (ثقة '+Math.round(r.score*100)+'%). تأكد أنه لم يقص أي طرف، وعدّل النقاط إن لزم.')}const m=await segment(it.src);if(items[i]!==it)return;it.mask=m;const p=corners(m);if(!p)return it.say('لم يُكتشف إطار موثوق. اسحب النقاط الأربع يدوياً.');
const W=it.src.width,H=it.src.height,cx=p.reduce((a,q)=>a+q[0],0)/4,cy=p.reduce((a,q)=>a+q[1],0)/4;it.pts=p.map(([x,y])=>[Math.max(0,Math.min(W,(cx+(x-cx)*1.015)*W/320)),Math.max(0,Math.min(H,(cy+(y-cy)*1.015)*H/320))]);stale();it.paint();it.say('حُدد الإطار تلقائياً. تأكد أنه لم يقص أي طرف.')}catch(e){it.say(NET)}}
// توازن أبيض ومستويات محدودة، ثم تنعيم الضجيج الخفيف وشحذ الحواف
function tune(O,W,H){const L=k=>.299*O[k]+.587*O[k+1]+.114*O[k+2],hist=new Array(256).fill(0);let n=0;for(let k=0;k<O.length;k+=28){const l=L(k)|0;if(l<253){hist[l]++;n++}}const pc=q=>{let a=0,v=0;while(v<255&&(a+=hist[v])<n*q)v++;return v};
const p90=pc(.9),sum=[0,0,0];let c=0;for(let k=0;k<O.length;k+=28){const l=L(k);if(l>=p90&&l<252&&Math.max(O[k],O[k+1],O[k+2])-Math.min(O[k],O[k+1],O[k+2])<45){c++;for(let j=0;j<3;j++)sum[j]+=O[k+j]}}
const avg=(sum[0]+sum[1]+sum[2])/3,gain=sum.map(v=>c?1+.5*(Math.max(.9,Math.min(1.12,avg/v))-1):1),lo=Math.min(pc(.005),25),hi=Math.max(pc(.99),170),k0=Math.min(1.45,245/(hi-lo)),gm=(pc(.5)-lo)*k0<105?.82:1;
const lut=gain.map(g=>Uint8ClampedArray.from({length:256},(_,v)=>255*Math.pow(Math.max(0,Math.min(1,(v*g-lo)*k0/255)),gm)));for(let k=0;k<O.length;k+=4)for(let j=0;j<3;j++)O[k+j]=lut[j][O[k+j]];
const Y=new Float32Array(W*H);for(let p=0;p<W*H;p++)Y[p]=L(p*4);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const p=y*W+x,d=Y[p]-(Y[p-1]+Y[p+1]+Y[p-W]+Y[p+W])/4,a=Math.abs(d)<5?-.5*d:Math.max(-24,Math.min(24,.6*d));for(let j=0;j<3;j++)O[p*4+j]+=a}}
function count(){const n=items.filter(Boolean).length;$('count').textContent=items.length?'الصور المضافة: '+n+'، المتبقية: '+(items.length-n):''}

// ---- القص الذكي: OpenCV.js محلي من vendor/ والصور لا تغادر المتصفح ----
let cvp;function cvReady(){return cvp||(cvp=new Promise((ok,no)=>{const t=el('script');t.src='vendor/opencv.js';t.onload=()=>{const c=window.cv;if(c&&c.Mat)return ok(1);c.onRuntimeInitialized=()=>ok(1)};t.onerror=()=>no(new Error('opencv'));document.head.append(t)}).catch(e=>{cvp=null;throw e}))}
async function smart(src){try{await cvReady();const cv=window.cv,m=cv.imread(src);try{return SmartCrop.find(cv,m)}finally{m.delete()}}catch(e){return null}}
