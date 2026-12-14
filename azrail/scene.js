const c=document.createElement('canvas');c.width=1080;c.height=1920;const g=c.getContext('2d');
const N=Math.round(S.dur*30);
const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)},L=(a,b,k)=>a+(b-a)*k;
const T0=i=>S.cues[Math.min(i,S.cues.length-1)][0],T1=i=>S.cues[Math.min(i,S.cues.length-1)][1];
let t=0,n=0;
const M=w=>(S.mouth[w]||[])[n]||0;
const A=w=>{const a=S.mouth[w];if(!a)return 0;let v=0;for(let j=-10;j<=10;j++)v+=(a[n+j]>.05||a[n+j-6]>.05||a[n+j+6]>.05)?1:0;return v/21};
const box=(x,y,w,h,f,lw=8,r=0)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=f;g.fill();if(lw){g.lineWidth=lw;g.strokeStyle=OUT;g.stroke()}};
const ell=(x,y,a,b,f,lw=8,rot=0)=>{g.beginPath();g.ellipse(x,y,a,b,rot,0,7);g.fillStyle=f;g.fill();if(lw){g.lineWidth=lw;g.strokeStyle=OUT;g.stroke()}};
const poly=(p,f,lw=8)=>{g.beginPath();g.moveTo(...p[0]);p.slice(1).forEach(q=>g.lineTo(...q));g.closePath();g.fillStyle=f;g.fill();if(lw){g.lineWidth=lw;g.lineJoin='round';g.strokeStyle=OUT;g.stroke()}};
const line=(a,b,col,w)=>{g.lineCap='round';g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=col;g.lineWidth=w;g.stroke()};
const txt=(s,x,y,size,col='#f4efe4',font='Georgia, serif')=>{g.font=`bold ${size}px ${font}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y)};
const glow=(x,y,R,rgb,a)=>{const q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(${rgb},${a})`);q.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=q;g.fillRect(x-R,y-R,R*2,R*2)};
const grad=(y0,y1,c0,c1)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,c0);q.addColorStop(1,c1);return q};
const P={
 adam:{skin:'#f3dcc6',hair:null,hat:null,collar:'shirt',coat:'#2c3f6e',shirt:'#e8eef4',pants:'#232a40',brows:'flat'},
 kadin:{skin:'#f6dfca',hair:{style:'long',col:'#4a2a18'},hat:null,collar:'shirt',coat:'#b8455f',pants:'#5a2a44',brows:'flat',cheeks:.16},
 cocuk:{skin:'#f8e3cf',hair:{style:'short',col:'#8a5228'},hat:null,collar:'shirt',coat:'#e3a22f',pants:'#3a4a6a',brows:'flat',cheeks:.2},
 a1:{skin:'#ead0b4',hair:{style:'curly',col:'#2a1c14'},hat:null,collar:'shirt',coat:'#3f7a55',pants:'#24382c',brows:'flat'},
 a2:{skin:'#f6e8da',hair:{style:'side',col:'#8a8278'},hat:null,collar:'shirt',coat:'#6d4c8c',pants:'#32243e',glasses:true,brows:'flat'},
};
// konuşma duruşu: ağız, göz kırpma, el kol
function pose(w,seed=1,o={}){const a=A(w),b=Math.sin(t*7.3+seed),b2=Math.sin(t*4.1+seed*2);
 return Object.assign({mouth:M(w),blink:blink(t,seed),bob:-a*Math.abs(b)*.07+Math.sin(t*2+seed)*.015,tilt:a*b2*.07,lean:a*b2*.025,
  handL:[-.95-a*.55,-1.2-a*(.9+b*.45)],handR:[.95+a*.55,-1.2-a*(.9-b*.45)],smile:.15,brow:a*.4},o)}
const kid=(x,y,R,spec,p)=>{g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(x,y,R*1.3,R*.22,0,0,7);g.fill();drawKukla(g,spec,p,x,y,R)};
// Azrail: (x,y) = baş merkezi
function reaper(x,y,k,w='azrail'){const a=A(w),m=M(w);g.save();g.translate(x,y);g.scale(k,k);g.rotate(-a*(.1+Math.sin(t*4)*.05));
 poly([[-215,520],[-165,110],[-60,60],[110,70],[205,520]],'#141116',9);
 g.beginPath();g.moveTo(0,-225);g.bezierCurveTo(-170,-200,-200,10,-155,120);g.quadraticCurveTo(0,205,160,105);g.bezierCurveTo(210,-20,160,-200,0,-225);g.fillStyle='#141116';g.fill();g.lineWidth=9;g.strokeStyle='#3a3442';g.stroke();
 ell(-10,0,115,140,'#050405',0);ell(-15,-12,86,92,'#e9e2cf',7);poly([[-62,45],[35,45],[25,72],[-52,72]],'#e9e2cf',7);poly([[-52,80+m*34],[25,80+m*34],[14,108+m*34],[-41,108+m*34]],'#e9e2cf',7);
 ell(-48,-10,23,29,OUT,0,.3);ell(20,-10,23,29,OUT,0,-.3);poly([[-13,18],[-25,42],[-1,42]],OUT,0);
 g.restore()}
function sky(y0,y1,c0,c1){g.fillStyle=grad(y0,y1,c0,c1);g.fillRect(0,y0,1080,y1-y0)}
function moonWindow(x,y,w,h){box(x,y,w,h,'#17294a',12,10);ell(x+w*.68,y+h*.3,w*.11,w*.11,'#f4ecc8',0);for(let i=0;i<7;i++)ell(x+30+(i*97)%(w-60),y+20+(i*61)%(h-40),3,3,'#fff',0);line([x+w/2,y],[x+w/2,y+h],OUT,8);line([x,y+h/2],[x+w,y+h/2],OUT,8)}
const zoom=(z,fx,fy,f)=>{g.save();g.translate(fx,fy);g.scale(z,z);g.translate(-fx,-fy);f();g.restore()};
const SCENES={};
SCENES.baba=()=>{
 const hug=ease((t-T1(4)-.1)/1.3),ca=A('cocuk'),ma=A('adam');
 zoom(1+.07*Math.max(ca,ma,hug),(ca*760+ma*380+hug*600+1)/(ca+ma+hug+.001)||540,1250,()=>{
 sky(0,1920,'#141b2e','#3a3145');moonWindow(110,620,360,340);
 for(const y of [700,820]){box(700,y,300,22,'#6a4630',6);for(let i=0;i<6;i++)box(720+i*42,y-70,30,70,['#b8455f','#3f7a55','#e3a22f','#2c6f8c'][i%4],5)}
 g.fillStyle='#5a3f30';g.fillRect(0,1560,1080,360);line([0,1560],[1080,1560],OUT,8);
 const look=t>T0(3)-.3?[1,.3]:[.2,.8];
 const typing=(t<T0(2)&&!M('adam'))?Math.sin(t*16)*.12:0;
 const man=(x,y,sit)=>drawKukla(g,P.adam,pose('adam',2,Object.assign({sit,look:hug?[1,.5]:look,smile:t>T0(4)+1?.8:-.1,eyes:hug>.6?'happy':undefined,brow:t>T0(4)+.8?.8:-.2},
   hug?{handL:[L(-1,.2,hug),-1.8],handR:[L(1,2.3,hug),-2.2],lean:hug*.14}:ma<.3?{handL:[-.9,-1.5+typing],handR:[.9,-1.5-typing]}:{})),x,y,100);
 if(hug<.2){box(130,1330,300,330,'#4a3550',8,40);man(285,1610,true)}
 // masa ve bilgisayar
 box(60,1360,620,60,'#8a5a38',8,12);box(90,1420,46,270,'#6a4228',8);box(600,1420,46,270,'#6a4228',8);box(140,1420,450,140,'#754a2e',8);
 const open=1-hug;glow(420,1270,330,'170,210,255',.3*open);
 poly([[440,1360],[640,1360],[665-20*hug,1360-150*open-14],[440+20*hug,1360-150*open-14]],'#9aa6b8',8);ell(550,1360-80*open-8,18,18*open+2,'#dfe8f4',0);
 box(160,1295,58,66,'#e8e2d4',6,10);
 glow(110,1180,320,'255,205,120',.45);line([105,1360],[105,1200],OUT,14);poly([[50,1215],[160,1215],[130,1130],[80,1130]],'#e3a22f',7);
 if(hug>=.2)man(L(330,660,hug),1690,false);
 const cx=L(830,745,hug);
 kid(cx,1710,74,P.cocuk,pose('cocuk',5,Object.assign({look:[-1,-.6],smile:t>T0(4)?.9:.3,wide:t<T0(4),eyes:hug>.7?'happy':undefined},
   hug>.2?{handL:[-2.0,-2.6],handR:[-.4,-2.4],lean:-hug*.1}:t>T0(2)-.2&&t<T0(4)-.2?{handL:[-1.5,-2.0],holdL:(g2,x,y)=>{g2.save();g2.translate(x-.15,y-.1);g2.beginPath();g2.ellipse(0,0,.62,.46,0,0,7);g2.fillStyle='#f08ca0';g2.fill();g2.lineWidth=.09;g2.strokeStyle=OUT;g2.stroke();g2.fillStyle=OUT;g2.fillRect(-.15,-.42,.3,.07);g2.beginPath();g2.arc(-.3,-.08,.07,0,7);g2.fill();g2.restore()}}:{})));
 if(hug>.8)for(let i=0;i<5;i++){const k=((t*.7+i*.2)%1);txt('♥',600+i*55+Math.sin(k*7+i)*20,1200-k*330,60+i*6,`rgba(255,110,130,${1-k})`)}
 })};
function room(top,h){g.save();g.beginPath();g.rect(0,top,1080,h);g.clip();
 g.fillStyle=grad(top,top+h,'#6f8a84','#8fa79a');g.fillRect(0,top,1080,h);g.fillStyle='#9a6a48';g.fillRect(0,top+h-110,1080,110);line([0,top+h-110],[1080,top+h-110],OUT,8);
 moonWindow(390,top+60,230,200);ell(160,top+130,62,62,'#f4efe4',8);line([160,top+130],[160,top+88],OUT,8);line([160,top+130],[192,top+140],OUT,8);
 box(880,top+80,170,h-190,'#8c3f35',8,8);ell(905,top+h-300,11,11,'#e8c060',4);
 box(170,top+h-290,480,190,'#2f8f8a',8,40);box(150,top+h-200,520,110,'#37a39c',8,30);
 glow(720,top+80,330,'255,220,150',.35);g.restore()}
function battery(x,y,v){box(x-80,y-32,150,64,'#f4efe4',7,12);box(x+70,y-14,14,28,OUT,0,4);box(x-70,y-22,Math.max(8,130*v/100),44,v<30?'#d0443a':'#3fae62',0,6);txt(Math.round(v)+'%',x-5,y+2,38,'#14100e','"DejaVu Sans", sans-serif')}
SCENES.ev=()=>{
 const half=(top,wk,ak,good)=>{const h=590,fl=top+h-30;room(top,h);
  const enter=ease(t/1.0),mx=L(980,740,enter);
  const done=ease((t-T0(good?2:0)-.6)/1.6),v=good?L(12,100,ease((t-T0(2)-.8)/2.2)):L(12,0,done);
  kid(330,fl,74,P.kadin,pose(wk,good?3:4,good?{look:[1,0],smile:.7,holdR:(g2,x,y)=>{if(t<T0(3)){g2.fillStyle='#f4efe4';g2.fillRect(x-.25,y-.55,.6,.5);g2.lineWidth=.09;g2.strokeStyle=OUT;g2.strokeRect(x-.25,y-.55,.6,.5)}},handR:[1.7,-2.0]}
     :{look:[1,0],smile:-.6,brow:-1,handL:[-.9,-1.6],handR:[1.6+A(wk)*.3,-2.4+Math.sin(t*9)*.25*A(wk)]}));
  const sad=!good&&t>T0(1)-.3;
  kid(mx,fl,74,P.adam,pose(ak,good?6:7,{look:[-1,sad?.8:0],smile:good&&t>T0(3)-.2?.9:-.5,eyes:good&&t>T0(3)+.8?'happy':undefined,tilt:sad?.18:.04*A(ak),bob:sad?.14:0,brow:sad?.8:0,walk:enter<1?t*11:undefined}));
  battery(mx,fl-440,v);
  if(good&&t>T0(3))for(let i=0;i<4;i++){const k=(t*.6+i*.25)%1;txt('♥',520+i*50,fl-180-k*220,58,`rgba(255,110,130,${1-k})`)}
  if(!good&&t>T0(1)){for(const [dx,dy,r] of [[-60,0,48],[0,-22,62],[65,0,46]])ell(330+dx,fl-450+dy,r,r*.8,'#56606e',0);line([320,fl-405],[300,fl-370],'#ffd23f',9);line([300,fl-370],[335,fl-372],'#ffd23f',9);line([335,fl-372],[315,fl-335],'#ffd23f',9)}};
 g.fillStyle='#14100e';g.fillRect(0,0,1080,1920);half(560,'kadin','adam',false);half(1170,'kadin2','adam2',true);
 line([0,560],[1080,560],OUT,10);line([0,1160],[1080,1160],'#f4efe4',10)};
SCENES.masa=()=>{
 const out=ease((t-.1)/1.3),back=ease((t-T0(2)+1.3)/1.2),az=ease((t-T0(4)+.6)/.8);
 sky(0,1920,'#1a1f2b','#4a3a3a');glow(540,820,620,'255,205,130',.4);line([540,0],[540,640],OUT,8);poly([[430,720],[650,720],[595,630],[485,630]],'#e3a22f');ell(540,724,100,16,'#fff3c4',0);
 g.fillStyle='#5a3f30';g.fillRect(0,1500,1080,420);line([0,1500],[1080,1500],OUT,8);
 if(az>0){g.globalAlpha=az;reaper(540,L(1150,900,az),.95);g.globalAlpha=1}
 const gossip=t<T0(2)-.3;
 kid(330,1660,88,P.a1,pose('a1',3,{sit:true,look:gossip?[1,0]:[-1,-.2],smile:t>T0(3)-.2&&t<T0(4)?.9:A('a1')?.2:-.1,lean:gossip?.1:0,wide:az>.5,brow:az>.5?.9:.2}));
 kid(760,1660,88,P.a2,pose('a2',4,{sit:true,look:gossip?[-1,0]:[-.8,-.2],smile:-.1,lean:gossip?-.1:0,wide:az>.5,brow:az>.5?.9:0}));
 box(300,1440,480,56,'#8a5a38',8,26);box(515,1496,50,230,'#6a4228');box(440,1710,200,30,'#6a4228',8,12);
 for(const x of [400,680]){box(x-30,1385,60,58,'#e8e2d4',6,10);line([x-8,1370],[x-8+Math.sin(t*3+x)*9,1335],'rgba(255,255,255,.45)',7)}
 const x=t<T0(2)-1.3?L(150,-240,out):L(-240,150,back);
 kid(x,1800,98,P.adam,pose('adam',2,{look:[1,-.2],smile:t>T0(3)?.6:.1,brow:.6,walk:(out>0&&out<1&&t<2)||(back>0&&back<1)?t*11:undefined}))};
function house(x,y,col,lit){box(x-90,y-120,180,120,col);poly([[x-112,y-115],[x,y-195],[x+112,y-115]],'#8c3f35');box(x-22,y-70,44,70,'#5a3a28',6);for(const d of [-62,32])box(x+d,y-95,30,30,lit?'#ffd86b':'#31384a',5)}
SCENES.tas=()=>{
 g.fillStyle='#0c0d14';g.fillRect(0,0,1080,1920);
 const half=(top,together)=>{const y0=top+540,y1=top+250,at=x=>L(y0,y1,clamp((x-260)/620));
  glow(540,top+230,520,together?'255,200,90':'200,70,50',.33);
  poly([[0,y0],[260,y0],[880,y1],[1080,y1],[1080,top+590],[0,top+590]],together?'#4a4030':'#432b2b');
  house(130,y0,'#c9b79a',false);house(975,y1,'#e8dcc0',together&&t>T0(3));
  let k;if(together)k=.08+.72*ease((t-T0(2)-.2)/(S.dur-T0(2)-3.5));else k=t<T0(1)?.1+.28*ease(t/T0(1)):.38-.3*ease((t-T0(1)-.3)/1.4);
  const bx=470+k*370,R=88,by=at(bx)-R;
  const push=(x,spec,w,seed,o)=>kid(x,at(x),64,spec,pose(w,seed,o));
  const P1={lean:.32,handL:[1.0,-2.4],handR:[1.9,-2.7],look:[1,0],smile:-.2,brow:-.5,walk:t*7};
  if(together){const active=t>T0(2)-.2;push(bx-R-72,P.adam,'adam2',6,active?Object.assign({},P1,{smile:t>T0(3)?.8:0}):P1);
    push(active?bx-R-190:170,P.kadin,'kadin2',3,Object.assign({},active?P1:{look:[1,0]},{smile:.6,brow:0}))}
  else{push(bx-R-72,P.adam,'adam',2,t<T0(1)+.4?P1:{lean:.1,handL:[.4,-3.6],handR:[1.6,-3.6],wide:true,brow:.8,smile:-.6});
    push(105,P.kadin,'kadin',4,{look:[1,0],smile:-.4,brow:-.8,handL:[.4,-1.9],handR:[-.4,-1.9]})}
  g.save();g.translate(bx,by);g.rotate(k*9);ell(0,0,R,R,together?'#c9a45c':'#a9685a',10);ell(-35,-30,18,13,'rgba(0,0,0,.25)',0);ell(30,40,22,15,'rgba(0,0,0,.25)',0);g.restore();txt(S.tr?'HAYAT':'LIFE',bx,by,44,'#14100e','"DejaVu Sans", sans-serif');
  txt(S.tr?(together?'BİRLİKTE':'YALNIZ'):(together?'TOGETHER':'ALONE'),190,top+80,64)};
 half(560,false);half(1160,true);line([0,1155],[1080,1155],'#f4efe4',8)};
SCENES.ucurum=()=>{
 const za=A('adam'),up=ease((t-T0(3)+.3)/.8);
 zoom(1+.08*Math.max(za,A('a1'),up),L(600,520,up),1300,()=>{
 sky(0,1920,'#141a2a','#7a6070');glow(940,900,500,'255,150,90',.35);
 for(let i=0;i<9;i++)box(30+i*125,900-(i*67)%180,80,200+(i*67)%180,'#2a2c3c',0);
 g.fillStyle=grad(1100,1920,'#4a4438','#1c1a18');g.fillRect(0,1100,1080,820);
 poly([[850,1100],[900,1280],[860,1420],[940,1600],[900,1920],[1080,1920],[1080,1100]],'#07070c',10);
 const walk=Math.min(t,T0(0)+.6);
 const phone=(g2,x,y)=>{g2.fillStyle='#14100e';g2.beginPath();g2.roundRect(x-.3,y-.65,.6,.95,.1);g2.fill();g2.fillStyle='#8fd8ff';g2.fillRect(-.22+x,y-.55,.44,.72)};
 const walker=(x,y,R,spec,w,seed,o={})=>{const moving=t<T0(0)+.6;glow(x+R*.6,y-R*3.4,R*2.2,'140,210,255',.25);
   kid(x,y,R,spec,pose(w,seed,Object.assign({look:[.6,.9],smile:-.1,tilt:.14,handL:[.2,-2.3],handR:[.9,-2.3],holdR:phone,walk:moving?t*6+seed:undefined},o)))};
 const specs=[P.a2,P.kadin,P.a1,P.cocuk,P.kadin,P.a2];
 for(let i=13;i>=0;i--){const k=i/14,R=58-34*k;walker(150+((i*173)%520)*(1-k*.3)+walk*(24-12*k),1520-400*k+(i%2)*18,R,specs[i%6],'x',i+9)}
 walker(330+walk*55,1640,80,P.a1,'a1',3,A('a1')>.3?{look:[1,0],tilt:0,smile:.3}:{});
 walker(110+walk*55,1790,88,P.a2,'a2',4,up>0?{look:up>.5?[Math.sin(t*2.5),-.6]:[0,0],tilt:L(.14,-.08,up),wide:true,brow:up,handR:[L(.9,1.2,up),L(-2.3,-1.2,up)],smile:-.3}:{});
 kid(755,1640,86,P.adam,pose('adam',2,{look:[-1,0],brow:.6,smile:-.4,wide:t<T0(2),handL:[-2.1-Math.sin(t*9)*.15*za,-3.0],handR:[1.7,-3.0]}))})};
function roach(x,y,k){g.save();g.translate(x,y);g.scale(k,k);const f=Math.sin(t*60)*.35;
 ell(-18,-48,26,62,'rgba(220,235,255,.75)',4,-.7+f);ell(30,-48,26,62,'rgba(220,235,255,.75)',4,.7-f);
 for(const s of [-1,1])for(let i=0;i<3;i++){line([s*30,-18+i*26],[s*72,-34+i*40],OUT,7)}
 line([-10,-58],[-44,-112],OUT,5);line([10,-58],[44,-112],OUT,5);ell(0,8,36,64,'#6b3416',7);ell(0,-50,24,20,'#4a2410',6);line([0,-24],[0,66],OUT,4);g.restore()}
SCENES.bocek=()=>{
 const goIn=ease((t-T1(1)-.05)/1.0),outk=ease((t-T0(2)+.35)/.6),az=ease((t-T0(4)+.6)/.8);
 sky(0,1920,'#e6cfa6','#d9b98a');for(let y=640;y<1500;y+=150)for(let x=60+((y/150)%2)*90;x<1080;x+=180){for(let i=0;i<5;i++){const a=i*1.256;ell(x+Math.cos(a)*16,y+Math.sin(a)*16,11,11,'#c9705c',0)}ell(x,y,9,9,'#f4d060',0)}
 g.fillStyle='#8a5a38';g.fillRect(0,1560,1080,360);line([0,1560],[1080,1560],OUT,8);
 box(690,780,340,780,'#f4efe4',10);box(720,810,280,750,'#2c3a52',8);for(let i=0;i<3;i++)box(735+i*85,850,80,210,'#a06a42',6);box(720,1210,280,40,'#c9c2b4',6);box(720,1250,280,310,'#8a5a38',6);
 const kx=260,flying=t>T0(2)-.35;
 const wp=flying?{look:t<T0(4)?[1,-.3]:[0,0],wide:t<T0(3),brow:t>T0(3)-.2?-.7:.9,smile:-.3,handL:[.5,-2.2],handR:[2.2,-2.4]}:{look:[1,0],wide:true,brow:.9,smile:-.6,handR:t<T1(0)?[2.4,-3.0]:[.6,-2.6],handL:[-.6,-2.6]};
 kid(kx,1700,100,P.kadin,pose('kadin',3,wp));
 if(!flying){if(goIn<1)kid(L(540,860,goIn),L(1700,1555,goIn),L(100,84,goIn),P.adam,pose('adam',2,{look:goIn?[1,0]:[-1,0],smile:.8,brow:.6,handL:[-.8,-1.7],handR:[.8,-1.7],walk:goIn>0?t*11:undefined,lean:-.05}))}
 else{const x=L(860,430,outk),y=L(1560,1480,outk)-Math.sin(outk*Math.PI)*240;
   drawKukla(g,P.adam,pose('adam',2,{wide:true,brow:1,smile:-.7,look:[1,-.6],mouth:Math.max(M('adam'),outk<1?.8:0),lean:-.22,handL:[-2.1,-3.2],handR:[t>T0(3)?1.4:2.3,-3.6+Math.sin(t*25)*.12]}),x,y,92);
   const r=ease((t-T0(2)+.1)/1.2);roach(L(860,620,r)+Math.sin(t*7)*130*r,L(1250,850,r)+Math.cos(t*11)*70*r,1.25)}
 if(az>0)reaper(L(1260,880,az),1130,.85)};
const COL={adam:'#ffe27a',adam2:'#ffe27a',kadin:'#ffb3c6',kadin2:'#ffb3c6',cocuk:'#a8f0c0',a1:'#a9d8ff',a2:'#d9c2ff',azrail:'#ff8a75'};
window.g=g;window.c=c;
window.draw=tt=>{t=tt;n=Math.min(Math.round(t*30),N-1);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1080,1920);
 SCENES[S.sahne]();
 // üst bant: başlık ve altyazı
 g.fillStyle=grad(0,640,'rgba(8,10,16,.82)','rgba(8,10,16,0)');g.fillRect(0,0,1080,S.sahne==='ev'||S.sahne==='tas'?0:640);
 g.font='bold 76px Georgia, serif';const w=g.measureText(S.title).width;box(540-w/2-24,215,w+48,112,'rgba(12,12,14,.85)',0);txt(S.title,540,273,76);
 const q=S.cues.find(q=>t>=q[0]-.05&&t<q[1]);
 if(q){g.font='bold 50px "DejaVu Sans", sans-serif';const ls=[''];for(const word of q[2].split(' ')){const m=(ls[ls.length-1]+' '+word).trim();if(g.measureText(m).width>940)ls.push(word);else ls[ls.length-1]=m}
  ls.forEach((l,i)=>{const y=400+i*66;g.lineJoin='round';g.lineWidth=12;g.strokeStyle='#14100e';g.textAlign='center';g.textBaseline='middle';g.font='bold 50px "DejaVu Sans", sans-serif';g.strokeText(l,540,y);g.fillStyle=COL[q[3]];g.fillText(l,540,y)})}
 return c.toDataURL('image/jpeg',.92)};
