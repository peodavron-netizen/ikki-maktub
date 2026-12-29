'use strict';
const $ = id => document.getElementById(id);
const stage=$('stage'), letter=$('envelope'), sky=$('sky'), lights=$('lights');
const bg=sky.getContext('2d'), ctx=lights.getContext('2d');
const nameText=(new URLSearchParams(location.search).get('ism')||'').trim().replace(/\s+/g,' ').slice(0,26)||'Muslima';
document.querySelectorAll('.who').forEach(el=>el.textContent=nameText);
document.title='Sen uchun — '+nameText;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const tau=Math.PI*2, {sin,cos,pow,sqrt}=Math;
const rand=Math.random, range=(min,max)=>min+rand()*(max-min);
const pick=a=>a[Math.floor(rand()*a.length)];
const clamp=x=>Math.min(1,Math.max(0,x)), mix=(a,b,t)=>a+(b-a)*t;
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const ramp=(x,a,b)=>smooth((x-a)/(b-a));
const jitter=()=>rand()+rand()+rand()-1.5;
function surface(w,h=w){
  const c=document.createElement('canvas'); c.width=w;c.height=h;return c;
}
const gold=['#ffd08b','#ffa86e','#ffc892','#fff1cc','#fff5d9'];
const pink=['#fa346a','#f51955','#ff6289','#ff99aa','#ffdfcb'];
const white=['#ffecd6','#fff8ed','#fff8fa','#ffe7ee'];
const green=['#28aa83','#2cd99e','#6bfac1','#c2ffe6'];
const cache=new Map();
function sprite(color,shape){
  const key=color+shape;
  if(cache.has(key))return cache.get(key);
  const canvas=surface(64), c=canvas.getContext('2d');
  c.translate(32,32);
  let g=c.createRadialGradient(0,0,0,0,0,32);
  if(shape==='haze'){
    g.addColorStop(0,color);g.addColorStop(.4,color+'86');g.addColorStop(1,color+'00');
  }else{
    g.addColorStop(0,color);g.addColorStop(.14,color+'fb');g.addColorStop(.24,color+'68');
    g.addColorStop(.42,color+'20');g.addColorStop(1,color+'00');
  }
  c.fillStyle=g;c.fillRect(-32,-32,64,64);
  if(shape==='star'){
    c.fillStyle='#fffbeb';c.beginPath();
    for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.moveTo(0,31);c.quadraticCurveTo(1,1,24,0);c.lineTo(0,0)}
    c.fill();
  }
  cache.set(key,canvas);return canvas;
}
function glow(c,x,y,w,h,color,alpha){
  if(alpha<=0)return;c.globalAlpha=alpha;c.drawImage(sprite(color,'haze'),x-w/2,y-h/2,w,h);
}
function dot(c,x,y,s,color,a,star=false){
  if(a<=.01)return;
  c.globalAlpha=Math.min(a,1);
  const d=s*(star?7:4.5);
  c.drawImage(sprite(color,star?'star':'dot'),x-d/2,y-d/2,d,d);
}
let W,H,D,cx,cy,unit,roseScale,wordScale,stars=[],petals=[],nebula;
let mx=0,my=0,px=0,py=0,drag=false,dragX=0,angle=0,spin=0;
let birth,opened=null,ascii=false,sound=true;
function resize(){
  W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2,Math.sqrt(3500000/(W*H)));
  for(const canvas of [sky,lights]){canvas.width=Math.round(W*D);canvas.height=Math.round(H*D)}
  const rect=letter.getBoundingClientRect();
  cx=W/2;cy=rect.y+rect.height/2;unit=rect.width/500;
  roseScale=Math.min(H*.48/420,W*.76/370);
  wordScale=Math.min(W*.81/800,H*.32/220,1.22);
  const title=stage.querySelector('h1');
  title.style.fontSize='';
  if(title.offsetWidth>W*.92)title.style.fontSize=(parseFloat(getComputedStyle(title).fontSize)*W*.92/title.offsetWidth)+'px';
  stars=Array.from({length:Math.max(110,Math.min(650,W*H/2700))},()=>({
    x:rand()*W,y:rand()*H,phase:rand()*tau,v:range(.35,1.6),z:rand(),col:pick(['#ffdfd5','#fff6ed','#f2c4f5','#eeb592','#b5beed'])
  }));
  petals=Array.from({length:Math.round(Math.min(34,W/40))},()=>({x:rand(),y:rand(),v:range(.5,1.6),a:rand()*tau}));
  nebula=surface(Math.round(W*D),Math.round(H*D));
  const c=nebula.getContext('2d');c.scale(D,D);c.globalCompositeOperation='lighter';
  for(let i=0;i<48;i++){
    const u=range(-.68,.68),y=(.45-u*.46+range(-.17,.17))*H;
    glow(c,(.5+u)*W,y,W*range(.09,.36),H*range(.14,.42),pick(['#c72b4a','#693883','#ed8a59']),rand()*.032);
  }
  for(let i=0;i<W*H/220;i++){
    c.globalAlpha=range(.12,.7);c.fillStyle=pick(['#fff2dd','#d7c9ff','#e99690']);
    const size=range(.3,1.25);c.fillRect(rand()*W,rand()*H,size,size);
  }
  for(let i=0;i<180;i++){
    const a=rand()*tau,r=range(.31,1.15)*unit*500;
    dot(c,cx+r*cos(a),cy+r*sin(a)*.71,range(.7,2.5),pick(gold),rand()*.36);
  }
}
function skyFrame(t,heat,rose){
  bg.setTransform(1,0,0,1,0,0);bg.globalAlpha=1;bg.clearRect(0,0,sky.width,sky.height);bg.drawImage(nebula,0,0);
  bg.setTransform(D,0,0,D,0,0);bg.globalCompositeOperation='lighter';
  glow(bg,cx,cy-rose*H*.17,Math.max(850*unit,W*.45),740*unit,'#df174a',.038+.17*heat+.065*rose);
  for(const p of stars){
    let x=p.x+px*p.z*13+3*sin(p.phase+t*.18), y=(p.y+H-t*p.z*1.15%H)%H+py*p.z*10;
    const a=.49+.33*sin(t*p.v+p.phase);
    dot(bg,x,y,.61+p.z**4*1.72,p.col,a,p.z>.977);
  }
  for(const p of petals){
    const x=p.x*W+18*cos(p.a+t*.34),y=(p.y*H+t*8*p.v)%(H+30)-15;
    bg.save();bg.translate(x,y);bg.rotate(p.a+t*.42);bg.scale(.36+.64*Math.abs(sin(t*.33+p.a)),1);
    bg.fillStyle='#ff8e89';bg.globalAlpha=.12+.18*(1+sin(p.a+1.1*t))/2;bg.beginPath();bg.ellipse(0,0,p.v*1.7,p.v*3.4,0,0,tau);bg.fill();bg.restore();
  }
  bg.globalCompositeOperation='source-over';
}
// Sample each letterform by its actual ink bounds, including the script flourishes.
function sampleText(str,font,maxW,maxH,count){
  const c=surface(2600,480).getContext('2d',{willReadFrequently:true});
  c.font=font;c.textAlign='center';c.fillStyle='white';c.fillText(str,1300,303,2390);
  const m=c.getImageData(0,0,2600,480).data, ink=[];
  let l=2600,r=0,top=480,b=0;
  for(let y=0;y<480;y++)for(let x=0;x<2600;x++){
    if(m[4*(y*2600+x)+3]<110)continue;
    ink.push(y*2600+x);l=Math.min(l,x);r=Math.max(r,x);top=Math.min(top,y);b=Math.max(b,y);
  }
  const k=Math.min(maxW/(r-l),maxH/(b-top));
  const out=Array.from({length:count},()=>{
    const pos=pick(ink);return [(pos%2600-(l+r)/2)*k,(Math.floor(pos/2600)-(top+b)/2)*k];
  });
  return out;
}
const pts=[];
function add(x,y,color,size,alpha,part){
  pts.push({x,y,color,size,alpha,part,q:rand(),a:rand()*tau,v:rand(),z:rand(),shine:rand()});
}
function seam(x1,y1,x2,y2,part){
  const length=Math.hypot(x2-x1,y2-y1);
  for(let i=0;i<length*1.23;i++){
    const t=rand(),s=rand(),diff=s<.7?1.35:5;
    add(mix(x1,x2,t)+jitter()*diff,mix(y1,y2,t)+jitter()*diff,pick(gold),range(1.05,2.8),range(.5,1),part);
  }
}
function makeLetter(){
  seam(-250,-155,250,-155,'rim');seam(-250,155,250,155,'rim');
  for(const s of [-1,1]){
    seam(250*s,-155,250*s,155,'rim');seam(250*s,155,70*s,.5,'rim');
    seam(250*s,-155,0,21,'flap');
  }
  for(let i=0;i<1480;i++){
    const x=range(-249,249),y=range(-154,154);
    add(x,y,pick(['#e77742','#ffad62','#ffd48b','#f8ac83']),range(.7,2.1),range(.18,.82),y<21-Math.abs(x)*.704?'lid':'dust');
  }
  for(const [x,y] of sampleText('FOR YOU','220px Display, sans-serif',264,46,3000))
    add(x,y+82,pick(white),range(1.2,2.3),range(.22,.62),'text');
  for(let i=0;i<815;i++){
    const a=rand()*tau,r=i<260?1:sqrt(rand());
    const x=r*16*sin(a)**3, y=-r*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a));
    add(x*1.72,17+y*1.62,i<260?'#ff7393':pick(['#ff164e','#ff375a','#ff698e','#ffdfdf']),range(1.2,2.5),range(.35,.85),'heart');
  }
  const word=sampleText(nameText,'245px Script, cursive',775,201,pts.length);
  pts.forEach((p,i)=>{
    [p.tx,p.ty]=word[i];p.red=pick(pink);p.ink=pick(['#ffddc4','#fff0de','#ff607c','#ff8095','#ff547c']);
    p.radius=75+221*sqrt(p.v);p.rose=makeRosePoint(i/pts.length);
  });
}

// Cupped petals share a narrow base. The outer rims curl outwards.
function makeRosePoint(f){
  let x,y,z,color,size,lum=1;
  if(f<.72){
    const layer=pick([0,1,1,2,2,2,3,3,3,3,4,4,4,4,4]);
    const n=[3,4,5,6,7][layer],u=range(-1,1),edge=rand()<.27;
    const t=edge?1-rand()*.015:sqrt(rand());
    const radius=[36,64,94,127,167][layer],theta=tau*(Math.floor(rand()*n)+u*.64)/n+layer*2.4+t*(.96-.15*layer);
    const height=[207,199,184,155,114][layer];
    const r=radius*(.06+.83*pow(t,1.55)+.12*pow(t,7))*(1-.15*u*u)+jitter()*1.5;
    y=5-height*(Math.sin(1.46*t)-.15*u*u*t)+t*t*(sin(theta*3)*5+5*cos(7*u)+pow(t,9)*layer*6);
    x=r*cos(theta);z=r*sin(theta);
    color=edge?pick(['#ff7092','#ffbfbc','#ff456b','#ffe3c6']):pick(['#f1053e','#fc104b','#cd033e','#ff2c5d','#f6597f']);
    size=edge?range(1.2,2.95):range(1.25,3.25);
    lum=edge?.81:range(.21,.67);
  }else if(f<.82){
    y=range(-2,213);const r=(1-y/290)*7;
    x=sin(y/48)*9+jitter()*r;z=jitter()*r;
    color=pick(green);size=range(1.15,2.5);lum=.56;
  }else if(f<.965){
    const side=rand()<.5?1:-1,t=rand(),u=rand()<.35?pick([1,-1]):range(-1,1);
    const width=pow(sin(Math.PI*t),.88)*u;
    const base=side===1?98:148;
    x=sin(base/48)*9+side*t*94;y=base-49*t-14*sin(Math.PI*t)+width*19;
    z=width*36+side*t*16;
    color=Math.abs(u)>.95?pick(green.slice(1)):pick(green.slice(0,3));size=range(1.15,2.6);lum=.64;
  }else{
    const a=pick([0,1,2,3,4])*tau/5,t=rand(),w=jitter()*26*(1-t);
    x=t*69*cos(a)+w*sin(a);z=t*69*sin(a)-w*cos(a);y=-t*13+10*sin(Math.PI*t);
    color=pick(green);size=range(1,2.9);
  }
  return {x,y,z,color,size,lum};
}
const chars=' .:†+✧*#@';
let grid,cols,rows,step;
function pixel(x,y,s,col,a,glint){
  if(a<.025||x<-20||x>W+20||y<-20||y>H+20)return;
  if(!ascii){dot(ctx,x,y,s,col,a,glint);return}
  let i=Math.floor(y/step)*cols+Math.floor(x/(step*.66));
  if(i<0||i>=grid.length)return;
  const level=Math.min(8,Math.ceil(a*(s+1.25)));
  if(!grid[i])grid[i]={level,col};
  else {grid[i].level=Math.min(8,grid[i].level+level*.45);if(glint)grid[i].col='#fff9e6'}
}
function paintGrid(){
  ctx.font=step+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
  grid.forEach((p,i)=>{
    ctx.globalAlpha=.39+.075*p.level;ctx.fillStyle=p.col;
    ctx.fillText(chars[Math.round(p.level)],(i%cols+.5)*step*.66,(Math.floor(i/cols)+.5)*step);
  });
}
function paper(open,en,dx,dy,pulse){
  ctx.save();ctx.translate(cx+dx,cy+dy);ctx.scale(unit,unit);
  const tip=mix(21,-317,open);
  glow(ctx,0,4,727,477,'#ff7851',.071*en);
  ctx.fillStyle='#6c3045';ctx.globalAlpha=.106*en;ctx.fillRect(-250,-155,500,310);
  ctx.beginPath();ctx.moveTo(-250,-155);ctx.lineTo(0,tip);ctx.lineTo(250,-155);ctx.closePath();
  ctx.fillStyle='#fe764e';ctx.globalAlpha=.046*en;ctx.fill();
  if(!ascii){
    ctx.beginPath();ctx.rect(-250,-155,500,310);
    for(const s of [-1,1]){
      ctx.moveTo(250*s,-155);ctx.lineTo(0,tip);ctx.moveTo(250*s,155);ctx.lineTo(70*s,.5)
    }
    ctx.lineJoin='round';ctx.strokeStyle='#ffad56';
    for(const [w,a] of [[18,.025],[8,.068],[3,.22],[1.2,.65]]){
      ctx.globalAlpha=en*a;ctx.lineWidth=w;ctx.stroke()
    }
    ctx.font='66px Display, sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';
    ctx.globalAlpha=.62*en;ctx.fillStyle='#ffeef1';
    const m=ctx.measureText('FOR YOU');
    ctx.save();ctx.translate(0,82);ctx.scale(Math.min(264/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),46/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)),Math.min(264/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),46/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)));
    ctx.fillText('FOR YOU',0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);ctx.restore();
  }
  glow(ctx,0,23,148,136,'#e60045',.36*en*(1-open)*pulse);
  glow(ctx,0,84,380,102,'#ff8592',.091*en);ctx.restore();
}
function draw(now){
  if(!birth)birth=now;
  const still=motion.matches, clock=(now-birth)/1000,t=still?0:clock;
  const sec=opened===null?-1:still?12:(now-opened)/1000;
  const initial=still?1:ramp(clock,0,1.12),open=ramp(sec,0,.8),flight=ramp(sec,.96,2.36);
  const bloom=ramp(sec,6.56,9.75),heat=ramp(sec,.72,2)*(1-ramp(sec,3.6,5));
  if(sec>=9.68&&stage.dataset.scene!=='rose'){
    stage.dataset.scene='rose';lights.style.pointerEvents='auto';lights.style.cursor='grab';
  }
  px+=(mx-px)*.055;py+=(my-py)*.055;
  const dx=px*unit*6,dy=(py*4+sin(t*1.5)*2.5)*unit;
  skyFrame(t,heat,bloom);
  ctx.setTransform(D,0,0,D,0,0);ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='lighter';
  if(ascii){step=Math.max(5,Math.min(9,unit*8.5));cols=Math.ceil(W/(step*.66));rows=Math.ceil(H/step);grid=new Array(cols*rows)}
  const pulse=1+.045*sin(t*3.6)+.022*sin(t*7.2);
  if(sec<2.2)paper(open,ramp(initial,.5,1)*(1-ramp(flight,0,.76)),dx,dy,pulse);
  if(heat>0){
    glow(ctx,cx,cy,unit*815,unit*305,'#f11a5a',heat*.18);
    glow(ctx,cx,cy,unit*485,unit*205,'#fe2062',heat*.18);
  }
  glow(ctx,cx,H*.46,760*wordScale,200*wordScale,'#f13362',ramp(sec,3,4.7)*(1-ramp(sec,6.7,8))*.12);
  glow(ctx,cx,H*.34-95*roseScale,430*roseScale,320*roseScale,'#ed0640',bloom*.18);
  const rot=angle+spin+px*.32,cs=cos(rot),sn=sin(rot),tilt=-.32+py*.17,ct=cos(tilt),st=sin(tilt);
  const fly=sec>-.1&&sec<2.6;
  const swirl=rangeFixed(sec,0,6);
  if(heat>.01&&!ascii){
    ctx.save();ctx.translate(cx,cy);ctx.scale(unit,.349*unit);
    ctx.lineWidth=1.6;ctx.strokeStyle='#f33159';
    for(let i=0;i<140;i++){
      const r=86+210*sqrt(i/140),u=i*1.81+swirl*(3.3-i/100);
      ctx.globalAlpha=heat*heat*(.12+.11*sin(i))*ramp(sec,1.8,2.45)*(1-ramp(sec,3.01,4.05));
      ctx.beginPath();ctx.arc(0,0,r,u,u+.4+.24*sin(i*.9));ctx.stroke();
    }
    ctx.restore();
  }
  const minsize=Math.max(unit,.59);
  for(const p of pts){
    const sparkle=sin(t*(2+p.z*3)+p.a*16),twinkle=.82+.18*sparkle;
    let x,y,s,a,col;
    if(sec<5.49){
      let lx=p.x,ly=p.y;
      if(p.part==='heart'){
        lx*=pulse;ly=17+(ly-17)*pulse;
        if(fly){
          const rise=ramp(sec,p.q*.22,.87+p.q*.38);
          lx=lx*(1-rise*.56)+sin(p.a+sec*4)*rise*12;
          ly-=rise*(174+148*p.z);
        }
      }else if(p.part==='flap'||p.part==='lid')ly=-155+(ly+155)*(1-open*1.92);
      const scatter=1-ramp(initial,p.q*.21,.77+.23*p.v);
      x=cx+dx+unit*(lx+scatter*(cos(p.a)*p.v*730+lx));
      y=cy+dy+unit*(ly+scatter*(sin(p.a)*p.v*610+ly));
      a=p.alpha*(.28+.72*initial);
      col=p.color;s=p.size*minsize;
      if(sec>.95){
        const f=ramp(sec,.96+p.q*.5,2.38+p.v*.34);
        const theta=p.a+swirl*(1.72+1.6*(1-p.v))+p.z*.24;
        const r=p.radius+7*sin(theta*4+p.v*8)+3*sin(17*p.v);
        const ox=cx+cos(theta)*r*unit,oy=cy+(.349*sin(theta)*r+10*(p.z-.5))*unit;
        x=mix(x,ox,f)+sin(f*Math.PI)*p.v*unit*112*cos(theta);
        y=mix(y,oy,f)+sin(f*Math.PI)*unit*165*sin(theta);
        if(f>p.z*.75)col=p.red;s=mix(s,1.8*minsize,f);a=mix(a,.46+.25*cos(p.v*47+theta*3-sec*6),f);
        if(sec>2.88){
          const write=ramp(sec,2.9+(p.tx/775+.5)*1.32+p.z*.28,3.74+(p.tx/775+.5)*1.34+p.z*.36);
          const tail=sin(write*Math.PI);
          x=mix(x,cx+p.tx*wordScale,write)+tail*unit*p.q*128;
          y=mix(y,H*.46+p.ty*wordScale,write)+tail*unit*(p.q-.5)*124;
          if(write>.6)col=p.ink;
          a=mix(a,.78,write);s=mix(s,Math.max(1.18,wordScale*2.54),write);
        }
      }
    }else{
      x=cx+p.tx*wordScale;y=H*.46+p.ty*wordScale;
      a=.78;s=Math.max(1.18,wordScale*2.54);col=p.ink;
    }
    if(sec>6.56){
      const f=ramp(sec,6.56+.7*p.q,8.76+.94*p.v),p3=p.rose;
      const rx=cs*p3.x-sn*p3.z,rz=sn*p3.x+cs*p3.z;
      const yy=ct*p3.y-st*rz,zz=st*p3.y+ct*rz;
      const k=roseScale*880/(880-zz);
      const loop=sin(f*Math.PI),phi=p.a+f*tau*1.15;
      x=mix(x,cx+rx*k,f)+loop*roseScale*(cos(phi)*p.v*260);
      y=mix(y,H*.342+yy*k+sin(t*1.5)*2,f)+loop*roseScale*(sin(phi)*p.q*141-54);
      if(f>.12)col=f>.66?p3.color:p.red;
      a=mix(a,p3.lum*clamp(.81+zz/345),f)*(1-loop*.53);
      s=mix(s,Math.max(1.07,p3.size*k),f);
    }
    if(sec<1.65&&p.part==='heart'&&!ascii){
      ctx.globalCompositeOperation='source-over';
      dot(ctx,x,y,s,col,a*twinkle,p.shine>.989&&sparkle>.76);
    }else{
      if(sec>=2.85&&sec<7.6&&col===p.ink){
        s*=.62;
        a*=.48;
      }
      pixel(x,y,s,col,a*twinkle,p.shine>.987&&sparkle>.71);
    }
  }
  if(ascii)paintGrid();
  if(motion.matches) { frame=0; return }
  requestFrame();
}
function rangeFixed(x,a,b){return Math.max(a,Math.min(x,b))}
let frame=0,last=0;
function requestFrame(){
  if(!frame)frame=requestAnimationFrame(time=>{
    frame=0;
    if(time-last<15&&!motion.matches){requestFrame();return}
    if(!drag&&!motion.matches)spin+=(Math.min(time-last,60)/1000)*.58;
    last=time;draw(time)
  });
}

const music=$('music');
music.volume=.67;
function updateSound(){
  $('sound').setAttribute('aria-pressed',sound);
  $('sound').title=sound?'Ovozni o‘chirish':'Ovozni yoqish';
}
function playMusic(){
  music.play().catch(err=>{if(err.name!=='AbortError'){sound=false;updateSound()}});
}
function start(){
  if(opened!==null)return;
  opened=performance.now();stage.dataset.scene='opening';
  if(sound){music.currentTime=0;playMusic()}
  requestFrame();
}
$('open').onclick=letter.onclick=start;
$('again').onclick=()=>{
  music.pause();music.currentTime=0;
  birth=performance.now();opened=null;angle=spin=0;stage.dataset.scene='letter';
  lights.style.pointerEvents='none';requestFrame();
};
$('ascii').onclick=()=>{
  ascii=!ascii;$('ascii').setAttribute('aria-pressed',ascii);requestFrame();
};
$('sound').onclick=()=>{
  sound=!sound;updateSound();
  if(!sound)music.pause();
  else {if(music.ended)music.currentTime=0;playMusic()}
};
updateSound();
lights.style.touchAction='none';
lights.onpointerdown=e=>{
  drag=true;dragX=e.clientX;lights.setPointerCapture(e.pointerId);lights.style.cursor='grabbing';
};
lights.onlostpointercapture=()=>{drag=false;lights.style.cursor='grab'};
window.addEventListener('pointermove',e=>{
  if(drag){angle+=(e.clientX-dragX)*.018;dragX=e.clientX;requestFrame()}
  if(!motion.matches){mx=e.clientX/W*2-1;my=e.clientY/H*2-1}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause();else if(sound&&opened!==null&&!music.ended)playMusic()});
Promise.allSettled([document.fonts.load('220px Display'),document.fonts.load('245px Script')]).then(()=>{
  resize();makeLetter();requestFrame();
  window.addEventListener('resize',()=>{resize();requestFrame()});
  motion.addEventListener('change',requestFrame);
});
