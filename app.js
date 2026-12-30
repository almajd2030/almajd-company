/* غرفة عمليات شركة المجد — مشهد حي مرسوم على canvas */
window.onerror=(m,src,l,c,e)=>{document.title='JSERR: '+m+' @'+l;};
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');
const TZ='Africa/Cairo';
const ON=['research','write','render','design','analyze','working'];
const LAY={
  WIDE:{vw:900,vh:600,wall:164,ps:1.5,desks:[[244,306],[492,306],[736,306],[150,478],[400,478],[650,478],[856,478]],shelf:[46,110],cab:[196,120],printer:[700,110],review:[450,236]},
  TALL:{vw:430,vh:1010,wall:236,ps:1.42,desks:[[126,352],[304,352],[126,524],[304,524],[126,696],[304,696],[215,868]],shelf:[8,142],cab:[374,914],printer:[322,146],review:[215,286]}
};
let L=LAY.WIDE,VW=0,VH=0,SC=1,DPR=1,TALL=false,BG=null;
let PEOPLE=[],DATA=null,PREV={},PREV_NEWEST=null,FLIES=[],T=0;

function AR(n){return String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);}
function mkKey(d){const p=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit'}).formatToParts(d);const g=t=>p.find(x=>x.type===t).value;return g('year')+'-'+g('month');}
function fmt(iso){if(!iso)return'';const d=new Date(iso);if(isNaN(d))return'';return new Intl.DateTimeFormat('ar-EG',{timeZone:TZ,day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}).format(d);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function ell(g,x,y,rx,ry,fill){g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fillStyle=fill;g.fill();}

/* ---------- خلفية ثابتة ---------- */
function buildBG(){
  const c=document.createElement('canvas');
  c.width=Math.round(VW*SC*DPR);c.height=Math.round(VH*SC*DPR);
  const g=c.getContext('2d');g.setTransform(DPR*SC,0,0,DPR*SC,0,0);
  const W=L.wall;
  // حيطة
  const wg=g.createLinearGradient(0,0,0,W);wg.addColorStop(0,'#1a2531');wg.addColorStop(.55,'#131c26');wg.addColorStop(1,'#0e161e');
  g.fillStyle=wg;g.fillRect(0,0,VW,W);
  for(let x=0;x<VW;x+=64){g.fillStyle='rgba(255,255,255,.022)';g.fillRect(x,0,1,W);}
  g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,W-14,VW,14);
  g.fillStyle='rgba(255,255,255,.06)';g.fillRect(0,W-16,VW,2);
  // سجادة حيطة خلفية
  g.fillStyle='rgba(34,197,94,.035)';rr(g,VW*0.5-200,W*0.44,400,64,6);g.fill();
  g.strokeStyle='rgba(34,197,94,.08)';g.lineWidth=1;g.stroke();
  g.fillStyle='rgba(200,230,255,.16)';g.font='700 13px Tajawal,sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText('شركة المجد · غرفة العمليات',VW*0.5,W*0.44+32);
  // شباك بسما ومدينة
  const ww=TALL?152:Math.min(VW*0.32,290),wh=TALL?100:W*0.58,wx=TALL?VW*0.5-ww/2-14:VW*0.5-ww/2,wy=TALL?18:W*0.16;
  g.save();rr(g,wx,wy,ww,wh,10);g.clip();
  const sky=g.createLinearGradient(0,wy,0,wy+wh);sky.addColorStop(0,'#0a1b2c');sky.addColorStop(.55,'#123048');sky.addColorStop(1,'#1d4761');
  g.fillStyle=sky;g.fillRect(wx,wy,ww,wh);
  for(let i=0;i<18;i++){const sx=wx+((i*97)%ww),sy=wy+((i*53)%(wh*0.5));g.fillStyle='rgba(255,255,255,'+(0.15+((i*7)%50)/220)+')';g.fillRect(sx,sy,1.4,1.4);}
  g.fillStyle='rgba(240,248,255,.95)';g.beginPath();g.arc(wx+ww*0.72,wy+wh*0.22,6,0,7);g.fill();
  g.fillStyle='rgba(240,248,255,.12)';g.beginPath();g.arc(wx+ww*0.72,wy+wh*0.22,13,0,7);g.fill();
  const base=wy+wh*0.78;
  for(let i=0;i<22;i++){const bx=wx+i*(ww/22),bw=ww/22-2,bh=wh*(0.14+((i*29)%45)/120);g.fillStyle=i%3?'#0c1b27':'#0f2231';g.fillRect(bx,base-bh,bw,bh);
    for(let r=0;r<3;r++)for(let c2=0;c2<3;c2++){if((i*7+r*3+c2)%4===0){g.fillStyle='rgba(255,214,140,'+(0.18+((i+r+c2)%4)*0.12)+')';g.fillRect(bx+3+c2*(bw/3),base-bh+6+r*(bh/4),2,2);}}}
  g.restore();
  g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=2;rr(g,wx,wy,ww,wh,10);g.stroke();
  g.strokeStyle='rgba(255,255,255,.10)';g.lineWidth=1.5;g.beginPath();g.moveTo(wx+ww/2,wy);g.lineTo(wx+ww/2,wy+wh);g.stroke();
  // ساعة حيطة
  const ckx=TALL?VW*0.855:VW*0.5+ww/2+72,cky=TALL?62:W*0.42;
  ell(g,ckx,cky,26,26,'#0d151d');g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=2;g.beginPath();g.arc(ckx,cky,26,0,7);g.stroke();
  for(let i=0;i<12;i++){const a=i*Math.PI/6;g.fillStyle=i%3?'rgba(200,220,240,.35)':'rgba(200,230,255,.75)';g.fillRect(ckx+Math.sin(a)*21-0.8,cky-Math.cos(a)*21-0.8,1.6,1.6);}
  g.fillStyle='rgba(200,220,240,.45)';g.font='700 8px Tajawal,sans-serif';g.textAlign='center';g.fillText('القاهرة',ckx,cky+38);
  // برواز على الحيطة
  if(!TALL){
  const fx=44,fy=26,fw=146,fh=72;
  g.fillStyle='rgba(10,16,22,.9)';rr(g,fx,fy,fw,fh,4);g.fill();g.strokeStyle='rgba(255,255,255,.14)';g.stroke();
  g.fillStyle='rgba(34,197,94,.14)';rr(g,fx+6,fy+6,fw-12,fh-12,2);g.fill();
  g.fillStyle='rgba(180,220,255,.5)';g.font='700 11px Tajawal,sans-serif';g.textAlign='center';
  g.fillText('قناة المجد',fx+fw/2,fy+fh/2-4);g.font='400 9px Tajawal,sans-serif';g.fillStyle='rgba(150,180,205,.55)';g.fillText('محتوى تاريخي',fx+fw/2,fy+fh/2+11);
  }
  // لمبات معلقة
  [VW*0.28,VW*0.5,VW*0.72].forEach((lx,i)=>{
    g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=1.5;g.beginPath();g.moveTo(lx,0);g.lineTo(lx,W*0.09);g.stroke();
    const gl=g.createRadialGradient(lx,W*0.11,1,lx,W*0.11,110);gl.addColorStop(0,'rgba(255,236,190,.30)');gl.addColorStop(.35,'rgba(255,225,170,.09)');gl.addColorStop(1,'rgba(255,225,170,0)');
    g.fillStyle=gl;g.beginPath();g.arc(lx,W*0.11,110,0,7);g.fill();
    g.fillStyle='#e9dcc0';g.beginPath();g.moveTo(lx-16,W*0.11);g.lineTo(lx+16,W*0.11);g.lineTo(lx+9,W*0.075);g.lineTo(lx-9,W*0.075);g.closePath();g.fill();
  });
  // أرضية
  const fg=g.createLinearGradient(0,W,0,VH);fg.addColorStop(0,'#101a22');fg.addColorStop(.5,'#0c141b');fg.addColorStop(1,'#070c11');
  g.fillStyle=fg;g.fillRect(0,W,VW,VH-W);
  const vx=VW/2,vy=W-40;
  g.strokeStyle='rgba(140,200,255,.055)';g.lineWidth=1;
  for(let i=-9;i<=9;i++){g.beginPath();g.moveTo(vx+i*46,vy);g.lineTo(vx+i*230,VH);g.stroke();}
  for(let j=1;j<=8;j++){const y=vy+Math.pow(j/8,1.7)*(VH-vy);g.beginPath();g.moveTo(0,y);g.lineTo(VW,y);g.stroke();}
  // سجادة خفيفة تحت المكاتب
  const rgx=VW*0.5-300,rgy=W+34,rgw=600,rgh=VH-W-70;
  const rgl=g.createRadialGradient(VW*0.5,rgy+rgh*0.45,20,VW*0.5,rgy+rgh*0.45,rgw*0.62);
  rgl.addColorStop(0,'rgba(30,52,68,.55)');rgl.addColorStop(1,'rgba(30,52,68,0)');
  g.fillStyle=rgl;g.fillRect(rgx,rgy,rgw,rgh);
  g.strokeStyle='rgba(120,180,220,.10)';g.lineWidth=2;rr(g,rgx+26,rgy+16,rgw-52,rgh-30,12);g.stroke();
  // أرشيف (رفوف)
  drawShelf(g,L.shelf[0],L.shelf[1]);
  // خزانة ملفات
  drawCabinet(g,L.cab[0],L.cab[1]);
  // طابعة + سيرفر
  drawPrinter(g,L.printer[0],L.printer[1]);
  if(!TALL)drawServer(g,L.printer[0]+74,L.printer[1]+4);
  // زرعة
  if(!TALL)drawPlant(g,VW-28,W+58);
  drawPlant(g,VW-26,VH-18);
  drawPlant(g,26,VH-24);
  BG=c;
}

function drawShelf(g,x,y){
  const w=110,h=86;
  g.fillStyle='rgba(16,24,32,.96)';rr(g,x,y,w,h,5);g.fill();
  g.strokeStyle='rgba(255,255,255,.13)';g.lineWidth=1.2;g.stroke();
  const cols=['#2b4a63','#3d5a45','#5a4636','#4a3a5c','#4b3b3b','#2f5158'];
  for(let r=0;r<3;r++){
    const sy=y+8+r*26;
    g.fillStyle='rgba(255,255,255,.07)';g.fillRect(x+6,sy+20,w-12,2);
    for(let c=0;c<5;c++){
      const bw=8+((r*5+c)%3)*2;
      g.fillStyle=cols[(r*5+c)%cols.length];
      rr(g,x+9+c*20,sy+20-(13+((r+c)%3)*3),bw,13+((r+c)%3)*3,1.5);g.fill();
      g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x+10+c*20,sy+20-(11+((r+c)%3)*3),bw-2,1.4);
    }
  }
  g.fillStyle='rgba(190,215,235,.6)';g.font='700 10px Tajawal,sans-serif';g.textAlign='center';g.fillText('الأرشيف',x+w/2,y+h+13);
}
function drawCabinet(g,x,y){
  const w=86,h=74;
  g.fillStyle='rgba(20,29,38,.97)';rr(g,x-w/2,y,w,h,5);g.fill();
  g.strokeStyle='rgba(255,255,255,.13)';g.lineWidth=1.2;g.stroke();
  for(let r=0;r<3;r++){
    const dy=y+7+r*22;
    g.strokeStyle='rgba(255,255,255,.10)';g.beginPath();g.moveTo(x-w/2+5,dy+19);g.lineTo(x+w/2-5,dy+19);g.stroke();
    g.fillStyle='rgba(120,150,175,.55)';rr(g,x-9,dy+6,18,3.5,2);g.fill();
  }
  g.fillStyle='rgba(190,215,235,.6)';g.font='700 10px Tajawal,sans-serif';g.textAlign='center';g.fillText('خزانة الملفات',x,y+h+13);
}
function drawPrinter(g,x,y){
  g.fillStyle='rgba(22,31,40,.97)';rr(g,x-34,y,68,34,4);g.fill();
  g.strokeStyle='rgba(255,255,255,.12)';g.stroke();
  g.fillStyle='rgba(255,255,255,.10)';rr(g,x-26,y+7,52,5,2);g.fill();
  g.fillStyle='#e8f1f8';rr(g,x-14,y-8,28,9,1.5);g.fill();
  g.fillStyle='rgba(190,215,235,.55)';g.font='700 9px Tajawal,sans-serif';g.textAlign='center';g.fillText('طابعة',x,y+47);
}
function drawServer(g,x,y){
  g.fillStyle='rgba(16,24,32,.97)';rr(g,x-24,y,48,58,4);g.fill();
  g.strokeStyle='rgba(255,255,255,.12)';g.stroke();
  for(let r=0;r<4;r++){g.fillStyle='rgba(255,255,255,.07)';g.fillRect(x-19,y+7+r*13,38,8);}
  g.fillStyle='rgba(190,215,235,.55)';g.font='700 9px Tajawal,sans-serif';g.textAlign='center';g.fillText('سيرفر',x,y+72);
}
function drawPlant(g,x,y){
  g.fillStyle='#243a33';rr(g,x-13,y-14,26,20,3);g.fill();
  g.fillStyle='rgba(34,197,94,.55)';
  for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*0.42;g.beginPath();g.ellipse(x+Math.cos(a)*11,y-18+Math.sin(a)*12,4,10,a,0,7);g.fill();}
}

/* ---------- عناصر متحركة ---------- */
function drawClockHands(){
  const W=L.wall,ww=TALL?152:Math.min(VW*0.32,290),ckx=TALL?VW*0.855:VW*0.5+ww/2+72,cky=TALL?62:W*0.42;
  const now=new Date(),p=new Intl.DateTimeFormat('en-GB',{timeZone:TZ,hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).formatToParts(now);
  const gv=t=>+p.find(x=>x.type===t).value;
  const h=gv('hour')%12,m=gv('minute'),s=gv('second');
  ctx.strokeStyle='rgba(232,245,255,.85)';ctx.lineWidth=2.4;ctx.lineCap='round';
  const ha=(h+m/60)*Math.PI/6,ma=m*Math.PI/30,sa=s*Math.PI/30;
  ctx.beginPath();ctx.moveTo(ckx,cky);ctx.lineTo(ckx+Math.sin(ha)*12,cky-Math.cos(ha)*12);ctx.stroke();
  ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(ckx,cky);ctx.lineTo(ckx+Math.sin(ma)*18,cky-Math.cos(ma)*18);ctx.stroke();
  ctx.strokeStyle='#22c55e';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(ckx,cky);ctx.lineTo(ckx+Math.sin(sa)*19,cky-Math.cos(sa)*19);ctx.stroke();
  ctx.fillStyle='#22c55e';ctx.beginPath();ctx.arc(ckx,cky,2,0,7);ctx.fill();
}
function drawLEDs(){
  const p=L.printer;
  for(let r=0;r<4;r++)for(let c=0;c<2;c++){
    const on=(Math.sin(T*1.6+r*1.3+c*2.1)>0.1);
    ctx.fillStyle=on?(c?'#22d3ee':'#22c55e'):'rgba(80,110,130,.35)';
    ctx.fillRect(p[0]+66+c*6,p[1]+9+r*13,3,3);
  }
  // لمبات الرفوف
  const s=L.shelf;
  for(let r=0;r<3;r++){
    const a=0.25+0.25*Math.sin(T*0.9+r);
    ctx.fillStyle='rgba(120,200,255,'+a+')';ctx.fillRect(s[0]+102,s[1]+10+r*26,4,4);
  }
}

/* ---------- مكتب وكرسي ---------- */
function drawChair(p){
  const s=L.ps,x=p.home.x,y=p.home.y;
  ctx.fillStyle='rgba(0,0,0,.35)';ell(ctx,x,y+2,16*s*0.7,4*s,'rgba(0,0,0,.35)');
  ctx.fillStyle='#1b2733';rr(ctx,x-13*s,y-31*s,26*s,20*s,5);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle='#243244';rr(ctx,x-13*s,y-24*s,4*s,12*s,2);ctx.fill();
  rr(ctx,x+9*s,y-24*s,4*s,12*s,2);ctx.fill();
  ctx.fillStyle='#141e27';ctx.fillRect(x-2,y-14*s,4,12*s);
}
function drawDesk(p){
  const s=L.ps,x=p.home.x,y=p.home.y;
  const w=34*s,h=9*s,top=y+3*s;
  // ظل
  ell(ctx,x,top+h+3,36*s,5*s,'rgba(0,0,0,.45)');
  // سطح المكتب
  const g=ctx.createLinearGradient(x,top,x,top+h);
  g.addColorStop(0,'#3a4b5c');g.addColorStop(1,'#1a242e');
  ctx.beginPath();ctx.moveTo(x-w,top);ctx.lineTo(x+w,top);ctx.lineTo(x+w*0.9,top+h);ctx.lineTo(x-w*0.9,top+h);ctx.closePath();
  ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(255,255,255,.13)';ctx.lineWidth=1;ctx.stroke();
  // جسم المكتب
  ctx.fillStyle='#141d26';ctx.fillRect(x-w*0.88,top+h,w*1.76,10*s);
  ctx.strokeStyle='rgba(255,255,255,.06)';ctx.strokeRect(x-w*0.88,top+h,w*1.76,10*s);
  // شاشة
  const mw=17*s,mh=12.5*s,mx=x+5.5*s,my=top-mh-2.5*s;
  ctx.fillStyle='#0a1118';rr(ctx,mx,my,mw,mh,2);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.18)';ctx.stroke();
  const on=ON.includes(p.status),done=p.status==='done';
  const col=on?p.color:(done?'#22d3ee':'#2a3745');
  const flick=on?0.72+0.12*Math.sin(T*3.1+p.phase):0.3;
  ctx.save();ctx.globalAlpha=on||done?flick:0.35;ctx.fillStyle=col;
  rr(ctx,mx+1.5,my+1.5,mw-3,mh-3,1);ctx.fill();ctx.restore();
  if(on||done){ctx.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<3;i++)ctx.fillRect(mx+3,my+3+i*2.6,mw-7-(i%2)*3,0.9);}
  ctx.fillStyle='#2b3946';ctx.fillRect(x+5.5*s+mw/2-3,top-2.5*s,6,2.5*s);
  // كيبورد + كوباية + ورق
  ctx.fillStyle='rgba(200,220,240,.20)';rr(ctx,x-14*s,top-3*s,12*s,2.6*s,1);ctx.fill();
  ctx.fillStyle='rgba(180,210,235,.35)';ctx.beginPath();ctx.arc(x-18*s,top-4*s,2.2*s,0,7);ctx.fill();
  const files=(p.deliveries||[]).length;
  for(let i=0;i<Math.min(files,4);i++){ctx.fillStyle='rgba(232,243,255,'+(0.85-i*0.1)+')';rr(ctx,x-24*s+i*0.6,top-5.5*s-i*1.4,9*s,2.2,0.6);ctx.fill();}
  // لمبة المكتب
  const lc=on?'#22c55e':(done?'#22d3ee':'#f59e0b');
  ctx.fillStyle=lc;ctx.globalAlpha=0.55+0.45*Math.sin(T*2+p.phase);
  ctx.beginPath();ctx.arc(x-w*0.72,top+h*0.5,2.2,0,7);ctx.fill();ctx.globalAlpha=1;
  // اسم المكتب
  ctx.font='700 '+(TALL?12:9)+'px Tajawal,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='rgba(150,175,200,.55)';ctx.fillText(p.role,x,top+h+16*s);
}

/* ---------- الشخص ---------- */
function drawPerson(p){
  const s=L.ps*1.02;
  const walking=p.state==='walk';
  const ph=p.phase;
  const bob=walking?Math.sin(ph*2)*0.9*s:Math.sin(p.breath)*0.5*s;
  const x=p.x,y=p.y+bob,dir=p.dir||1;
  // ظل
  ell(ctx,x,p.y+1,9*s,3*s,'rgba(0,0,0,.42)');
  ctx.save();ctx.translate(x,0);ctx.scale(dir,1);ctx.translate(-x,0);
  const legA=walking?Math.sin(ph)*4.2*s:0;
  const hipY=y-13*s,footY=y;
  // رجلين
  ctx.strokeStyle='#243244';ctx.lineWidth=3.4*s;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x-3*s,hipY);ctx.lineTo(x-3*s+legA,footY-4*s);ctx.lineTo(x-3*s+legA*1.3,footY);ctx.stroke();
  ctx.beginPath();ctx.moveTo(x+3*s,hipY);ctx.lineTo(x+3*s-legA,footY-4*s);ctx.lineTo(x+3*s-legA*1.3,footY);ctx.stroke();
  // جزمة
  ctx.strokeStyle='#0f151c';ctx.lineWidth=3*s;
  ctx.beginPath();ctx.moveTo(x-3*s+legA*1.3,footY);ctx.lineTo(x-3*s+legA*1.3+2*s*dir,footY);ctx.stroke();
  ctx.beginPath();ctx.moveTo(x+3*s-legA*1.3,footY);ctx.lineTo(x+3*s-legA*1.3+2*s*dir,footY);ctx.stroke();
  // جسم
  const tg=ctx.createLinearGradient(x,y-30*s,x,y-12*s);
  tg.addColorStop(0,p.color);tg.addColorStop(1,'#1d2a36');
  ctx.fillStyle=tg;
  ctx.beginPath();
  ctx.moveTo(x-7.5*s,y-29*s);ctx.lineTo(x+7.5*s,y-29*s);ctx.lineTo(x+6.5*s,y-12*s);ctx.lineTo(x-6.5*s,y-12*s);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.20)';ctx.lineWidth=0.9;ctx.stroke();
  // ياقة
  ctx.fillStyle='rgba(255,255,255,.14)';ctx.beginPath();ctx.moveTo(x-3*s,y-29*s);ctx.lineTo(x+3*s,y-29*s);ctx.lineTo(x,y-25*s);ctx.closePath();ctx.fill();
  // إيدين
  const armA=walking?Math.sin(ph)*3.4*s:0;
  ctx.strokeStyle=p.color;ctx.lineWidth=3*s;
  ctx.beginPath();ctx.moveTo(x-7.5*s,y-27*s);ctx.lineTo(x-8.5*s+armA,y-19*s);ctx.lineTo(x-8*s+armA,y-14*s);ctx.stroke();
  // الإيد التانية: ماسكة الملف أو بتتحرك
  const handX=x+8*s,handY=(p.carrying?y-17*s:y-14*s+armA*0.4);
  ctx.beginPath();ctx.moveTo(x+7.5*s,y-27*s);ctx.lineTo(x+8.5*s,y-21*s);ctx.lineTo(handX,handY);ctx.stroke();
  ctx.fillStyle='#e8c9a8';ctx.beginPath();ctx.arc(x-8*s+armA,y-13.4*s,1.7*s,0,7);ctx.fill();
  ctx.beginPath();ctx.arc(handX,handY,1.7*s,0,7);ctx.fill();
  // رقبة وراس
  ctx.strokeStyle='#e8c9a8';ctx.lineWidth=2.4*s;ctx.beginPath();ctx.moveTo(x,y-30*s);ctx.lineTo(x,y-32*s);ctx.stroke();
  ctx.fillStyle='#eecfae';ctx.beginPath();ctx.arc(x,y-36*s,5.6*s,0,7);ctx.fill();
  ctx.fillStyle='#20262e';ctx.beginPath();ctx.arc(x,y-37.6*s,5.7*s,Math.PI*1.02,Math.PI*1.98);ctx.fill();
  ctx.fillStyle='rgba(0,0,0,.16)';ctx.beginPath();ctx.arc(x+1.6*s*dir,y-35.2*s,1.1*s,0,7);ctx.fill();
  // الملف في إيده
  if(p.carrying){
    const fx=handX+1.2*s,fy=handY-2*s;
    ctx.fillStyle='#eef6ff';rr(ctx,fx,fy,6.4*s,8*s,1.2*s);ctx.fill();
    ctx.strokeStyle=p.color;ctx.lineWidth=1.1;ctx.stroke();
    ctx.strokeStyle='rgba(40,60,80,.45)';ctx.lineWidth=0.8;
    for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(fx+1.4*s,fy+2.2*s+i*2*s);ctx.lineTo(fx+5*s,fy+2.2*s+i*2*s);ctx.stroke();}
  }
  ctx.restore();
  // تاج الاسم
  const label=p.person+' · '+p.role;
  ctx.font='700 '+(TALL?13:10.5)+'px Tajawal,sans-serif';
  const tw=ctx.measureText(label).width,tagH=TALL?19:15,tagW=tw+(TALL?26:20);
  const tagY=y-52*s;
  ctx.fillStyle='rgba(8,13,18,.88)';rr(ctx,x-tagW/2,tagY,tagW,tagH,TALL?6:4.5);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.16)';ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle=ON.includes(p.status)?'#22c55e':(p.status==='done'?'#22d3ee':'#f59e0b');
  ctx.beginPath();ctx.arc(x-tagW/2+8,tagY+tagH/2,TALL?3:2.4,0,7);ctx.fill();
  ctx.fillStyle='#dbe7f3';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(label,x+3,tagY+tagH/2+0.5);
}

/* ---------- حركة ---------- */
function homeOf(i){const d=L.desks[i%L.desks.length];return {x:d[0],y:d[1]};}
function shelfSpot(i){return {x:L.shelf[0]+56+((i||0)%3)*22,y:L.shelf[1]+108};}
function cabSpot(i){return {x:L.cab[0]+((i||0)%2)*30,y:L.cab[1]+96};}
function walkTo(p,to,cb,sp){p.path=[{x:to.x,y:to.y}];p.onArrive=cb;p.state='walk';p.speed=sp||(TALL?78:96);}
function update(dt){
  T+=dt;
  PEOPLE.forEach((p,i)=>{
    p.breath+=dt*1.5;
    if(p.state==='walk'&&p.path.length){
      const t=p.path[0],dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy)||1,sp=p.speed*dt;
      if(Math.abs(dx)>1)p.dir=dx>0?1:-1;
      if(d<=sp){p.x=t.x;p.y=t.y;p.path.shift();
        if(!p.path.length){p.state='act';p.actT=p.actDur||0.7;const f=p.onArrive;p.onArrive=null;p.after=f;}
      }else{p.x+=dx/d*sp;p.y+=dy/d*sp;p.phase+=dt*10;}
    }else if(p.state==='act'){
      p.actT-=dt;
      if(p.actT<=0){p.state='sit';p.dir=1;if(p.after){const f=p.after;p.after=null;f(p);}}
    }else{
      p.phase=0;p.wait-=dt;
      if(p.wait<=0)nextTask(p,i);
    }
  });
  FLIES.forEach(f=>{f.t+=dt/f.dur;});
  FLIES=FLIES.filter(f=>f.t<1);
}
function nextTask(p,i){
  const working=ON.includes(p.status);
  const roll=Math.random();
  p.wait=4+Math.random()*6;
  if(working&&roll<0.45){
    // يجيب ملف من الأرشيف ويرجع بيه
    walkTo(p,shelfSpot(i),()=>{p.carrying=true;p.wait=0.5;walkTo(p,{x:p.home.x,y:p.home.y},()=>{p.carrying=false;});});
  }else if(working&&roll<0.7){
    // يراجع واقف عند الشباك
    p.carrying=true;
    walkTo(p,{x:L.review[0]+(i%4-1.5)*54,y:L.review[1]+(i%2)*18},()=>{p.actDur=2.6;p.state='act';p.actT=2.6;
      p.after=(me)=>{me.wait=0;walkTo(me,{x:me.home.x,y:me.home.y},()=>{me.carrying=false;});};},TALL?74:92);
  }else if(roll<0.85){
    // يرجع ملف على الرف
    p.carrying=true;
    walkTo(p,shelfSpot(i),()=>{p.carrying=false;});
  }else{
    // يروح الخزانة وياخد ملف
    walkTo(p,cabSpot(i),()=>{p.carrying=true;walkTo(p,{x:p.home.x,y:p.home.y},()=>{p.carrying=false;});});
  }
}
function handoff(from,to){
  FLIES.push({x0:from.x+10*L.ps,y0:from.y-18*L.ps,x1:to.x+10*L.ps,y1:to.y-18*L.ps,t:0,dur:0.55,color:from.color});
}
function drawFlies(){
  FLIES.forEach(f=>{
    const t=f.t,e=t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
    const x=f.x0+(f.x1-f.x0)*e,y=f.y0+(f.y1-f.y0)*e-Math.sin(t*Math.PI)*26;
    ctx.save();ctx.translate(x,y);ctx.rotate(t*2.2);
    ctx.fillStyle='#eef6ff';rr(ctx,-5,-6,10,12,1.6);ctx.fill();
    ctx.strokeStyle=f.color;ctx.lineWidth=1.2;ctx.stroke();
    ctx.restore();
  });
}

/* ---------- حلقة الرسم ---------- */
let last=0;
function frame(ts){
  const dt=Math.min(0.05,(ts-last)/1000||0.016);last=ts;
  update(dt);
  ctx.setTransform(DPR*SC,0,0,DPR*SC,0,0);
  ctx.clearRect(0,0,VW,VH);
  if(BG)ctx.drawImage(BG,0,0,VW,VH);
  drawClockHands();drawLEDs();
  const items=[];
  PEOPLE.forEach((p,i)=>{items.push({y:p.home.y-6,f:()=>drawChair(p)});items.push({y:p.y,f:()=>drawPerson(p)});items.push({y:p.home.y+12,f:()=>drawDesk(p)});});
  items.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
  drawFlies();
  requestAnimationFrame(frame);
}
function layout(){
  TALL=window.innerWidth<900;
  L=TALL?LAY.TALL:LAY.WIDE;VW=L.vw;VH=L.vh;
  DPR=Math.min(2,window.devicePixelRatio||1);
  const cssW=cv.clientWidth||cv.parentNode.clientWidth||VW;
  SC=cssW/VW;
  cv.width=Math.round(cssW*DPR);cv.height=Math.round(VH*SC*DPR);
  cv.style.height=Math.round(VH*SC)+'px';
  PEOPLE.forEach((p,i)=>{p.home=homeOf(i);if(p.state==='sit'){p.x=p.home.x;p.y=p.home.y;}});
  buildBG();
}
window.addEventListener('resize',()=>{clearTimeout(window.__rz);window.__rz=setTimeout(layout,140);});

/* ---------- بيانات ---------- */
function build(data){
  DATA=data;
  PEOPLE=(data.desks||[]).map((d,i)=>{
    const home=homeOf(i);
    return {id:d.id,person:d.person,role:d.role,color:d.color||'#22d3ee',status:String(d.status||'waiting').toLowerCase(),
      deliveries:(d.deliveries||[]).filter(Boolean),home,x:home.x,y:home.y,path:[],state:'sit',phase:0,breath:Math.random()*6,
      carrying:false,speed:96,wait:1.5+i*0.9,dir:1,actT:0,after:null};
  });
  layout();
  paintSide(data);
}
function paintSide(data){
  const mk=mkKey(new Date());let on=0,wait=0,total=0;
  const work=document.getElementById('work');
  work.innerHTML=(data.desks||[]).map(d=>{
    const st=String(d.status||'waiting').toLowerCase();
    if(ON.includes(st))on++;else if(st!=='done')wait++;
    const ds=(d.deliveries||[]).filter(x=>x&&x.at&&mkKey(new Date(x.at))===mk);
    total+=ds.length;
    const last=[...(d.deliveries||[])].filter(Boolean).sort((a,b)=>new Date(b.at||0)-new Date(a.at||0))[0];
    return '<li><span class="nm">'+esc(d.person)+'</span><span class="tx'+(last?'':' none')+'">'+esc(last?last.title:'مستني أول مهمة')+'</span></li>';
  }).join('');
  const cOn=document.getElementById('c-on');
  if(on>0){cOn.className='chip on';cOn.innerHTML='<b>'+AR(on)+'</b> شغالين';}
  else{cOn.className='chip calm';cOn.textContent='المكتب هادي — محدش شغال';}
  document.getElementById('c-wait').innerHTML='<b>'+AR(wait)+'</b> مستنيين';
  document.getElementById('c-all').innerHTML='<b>'+AR(total)+'</b> تسليمات الشهر';
  const tl=(data.timeline||[]).filter(Boolean).sort((a,b)=>new Date(b.at||0)-new Date(a.at||0)).slice(0,10);
  const ul=document.getElementById('tl');
  if(!tl.length){ul.innerHTML='<li class="empty">التايم لاين فاضي — أول حدث حقيقي هيظهر هنا.</li>';PREV_NEWEST=null;}
  else{
    const newest=tl[0].at;
    ul.innerHTML=tl.map((e,i)=>'<li'+(i===0&&newest!==PREV_NEWEST?' class="new"':'')+'><span class="when">'+fmt(e.at)+'</span><span>'+esc(e.text)+(e.who?'<span class="who">'+esc(e.who)+'</span>':'')+'</span></li>').join('');
    PREV_NEWEST=newest;
  }
}
function react(data){
  (data.desks||[]).forEach((d,i)=>{
    const p=PEOPLE.find(x=>x.id===d.id);if(!p)return;
    const st=String(d.status||'waiting').toLowerCase(),prev=PREV[d.id];
    if(prev&&prev!==st&&ON.includes(st)){p.wait=0;}
    if(prev&&prev!==st&&st==='done'){
      const nxt=PEOPLE[(i+1)%PEOPLE.length];
      p.carrying=true;
      walkTo(p,{x:nxt.home.x-16,y:nxt.home.y},()=>{
        handoff(p,nxt);p.carrying=false;nxt.carrying=true;
        setTimeout(()=>{nxt.carrying=false;},1500);
        walkTo(p,{x:p.home.x,y:p.home.y});
      });
    }
    PREV[d.id]=st;
  });
}
async function load(){
  try{
    const res=await fetch('data.json?v='+Date.now(),{cache:'no-store'});
    if(!res.ok)throw new Error('HTTP '+res.status);
    const data=await res.json();
    if(!PEOPLE.length){build(data);requestAnimationFrame(frame);}
    else{PEOPLE.forEach(p=>{const d=(data.desks||[]).find(x=>x.id===p.id);if(d){p.status=String(d.status||'waiting').toLowerCase();p.deliveries=(d.deliveries||[]).filter(Boolean);}});}
    react(data);paintSide(data);
    document.getElementById('err').style.display='none';
  }catch(e){
    const b=document.getElementById('err');b.style.display='block';
    b.textContent='مش قادر أقرا data.json ('+e.message+') — الصفحة شغالة والبيانات مش واصلة.';
  }
}
function tickClock(){document.getElementById('clock').textContent=new Intl.DateTimeFormat('ar-EG',{timeZone:TZ,hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(new Date());}
tickClock();setInterval(tickClock,1000);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>layout());
load();setInterval(load,60000);
