'use strict';
const $=s=>document.querySelector(s),main=$('main'),song=$('audio'),music=$('#music'),act=$('#act'),seal=$('#seal');
const a=$('#art'),c=a.getContext('2d'),field=$('#field'),f=field.getContext('2d');
const nameVal=new URLSearchParams(location.search).get('ism')?.trim().slice(0,20)||'Ruxshona';
$('h1').textContent=nameVal+' uchun';document.title=nameVal+' uchun — Atirgul';
const {sin,cos,sqrt,PI,abs,max,min,random:R}=Math,TAU=2*PI;
const rng=(l,h)=>l+R()*(h-l),sat=x=>max(0,min(1,x)),mix=(a,b,u)=>a+(b-a)*u;
function ease(x,l=0,h=1){let s=sat((x-l)/(h-l));return s*s*(3-2*s)}
function tile(w,h,scale=2){
 const b=document.createElement('canvas');b.width=w*scale;b.height=h*scale;const g=b.getContext('2d');g.scale(scale,scale);return g
}
function halo(g,x,y,r,color){
 const d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,color);d.addColorStop(1,'transparent');g.fillStyle=d;g.fillRect(x-r,y-r,r*2,r*2)
}
let W,H,dpr;
function resize(){
 W=innerWidth;H=innerHeight;dpr=min(2,devicePixelRatio);
 field.width=W*dpr;field.height=H*dpr;f.setTransform(dpr,0,0,dpr,0,0);
 a.width=1200;a.height=1600;c.setTransform(2,0,0,2,0,0)
}
resize();addEventListener('resize',resize);
const motes=Array.from({length:190},()=>[R(),R(),R(),R()*TAU]);
const petals=Array.from({length:33},()=>[R(),R(),rng(.3,1),R()*TAU]);
const petal=tile(54,60);petal.translate(27,30);
const red=petal.createRadialGradient(-11,-18,1,3,3,32);
red.addColorStop(0,'#ec4956');red.addColorStop(.36,'#a11830');red.addColorStop(1,'#31000c');petal.fillStyle=red;
petal.beginPath();petal.moveTo(-2,22);petal.bezierCurveTo(-26,9,-30,-25,-10,-21);petal.bezierCurveTo(9,-17,17,-34,22,-10);petal.bezierCurveTo(24,6,11,6,-2,22);petal.fill();
function background(t){
 f.clearRect(0,0,W,H);
 for(const [x,y,v,k] of motes){
 const xx=W*x+6*cos(k+t*.42),yy=(H*y+t*(2+v*7))%H;
 f.globalAlpha=(.47+.31*sin(k+t))*(.45+v*.55);f.fillStyle='#ffdb98';
 if(v>.83)halo(f,xx,yy,5,'#fabe5e99');
 f.fillStyle='#ffdfae';f.beginPath();f.arc(xx,yy,.35+v*v*1.1,0,TAU);f.fill()
 }
 for(const [x,y,v,k] of petals){
 const xx=W*x+sin(t*.71+k)*W*.05, yy=((H+90)*y+t*(16+36*v))%(H+90)-45;
 f.save();f.translate(xx,yy);f.rotate(t*v+k);const s=v*v*(W<540?.49:.69);
 f.scale(s*(.18+.82*abs(cos(k+t*1.4))),s);f.globalAlpha=.32+v*.45;
 f.drawImage(petal.canvas,-27,-30,54,60);f.restore()
 }
 f.globalAlpha=1
}
// Tiny letters create the grain and folded seams of the envelope.
function texture(kind){
 const g=tile(460,300);
 g.fillStyle='#170f0e';g.fillRect(0,0,460,300);
 const chars='love0101+*.:/xmor#%8@';
 g.font='bold 7px monospace';g.textBaseline='top';
 for(let j=0;j<300;j+=6)for(let i=0;i<460;i+=4.2){
 const v=abs(i-230)/230,edge=130+v*170;
 let b=kind?1.06:j>edge?.77:.93;
 if(!kind)b*=.51+.48*ease(abs(j-edge),0,12);
 b*=rng(.43,1.06)*(.98-.12*v);
 g.fillStyle='rgb('+b*255+','+b*231+','+b*204+')';g.fillText(chars[Math.floor(R()*chars.length)],i,j)
 }
 g.strokeStyle='#f1dab489';g.strokeRect(.5,.5,459,299);return g.canvas
}
const front=texture(0),lid=texture(1),note=tile(406,244);
note.fillStyle='#f8efdb';note.fillRect(0,0,406,244);
for(let i=0;i<33000;i++){note.fillStyle=R()<.5?'#71351110':'#ffffff70';note.fillRect(R()*406,R()*244,1,1)}
note.strokeStyle='#ac926b';note.strokeRect(7,7,392,230);note.strokeStyle='#cbb899';note.strokeRect(11,11,384,222);
const heart=tile(144,144);heart.translate(72,72);
const shape=new Path2D('M0 53 C-13 37 -60 10 -55 -20 C-51 -51 -17 -54 0 -32 C17 -54 51 -51 55 -20 C60 10 13 37 0 53Z');
heart.shadowBlur=10;heart.shadowColor='#000';heart.lineWidth=8;heart.strokeStyle='#27010a';heart.stroke(shape);heart.shadowBlur=0;
const wax=heart.createRadialGradient(-25,-26,3,0,0,57);
wax.addColorStop(0,'#fa6360');wax.addColorStop(.22,'#d51a32');wax.addColorStop(.69,'#82051b');wax.addColorStop(.94,'#4e000a');wax.addColorStop(1,'#bd2837');
heart.fillStyle=wax;heart.fill(shape);heart.clip(shape);
for(let i=0;i<6400;i++){
 heart.fillStyle=R()<.5?'#ff9e8d6b':'#3a001056';heart.fillRect(rng(-56,56),rng(-50,53),rng(.5,2),1.3)
}
heart.translate(-23,-22);heart.scale(.58,.18);halo(heart,0,0,30,'#fffad2f0');
const words=['Qaniydi, bir zum bo‘lsa ham,','o‘zingni mening ko‘zlarim','bilan ko‘ra olsang.'];
function envelope(t,still){
 const split=ease(t,.1,.79),flip=ease(t,.54,1.59),up=ease(t,1.05,2.13);
 const y=250+106*ease(t,.6,2.12)+(t<0&&!still?sin(performance.now()/850)*3:0);
 c.save();c.translate(70,y);
 function flap(){
 c.save();c.scale(1,cos(PI*flip));c.beginPath();c.moveTo(0,0);c.lineTo(230,180);c.lineTo(460,0);c.closePath();
 c.shadowColor='#000';c.shadowBlur=18;c.lineWidth=6;c.strokeStyle='#100905';c.stroke();c.shadowBlur=0;c.clip();c.drawImage(lid,0,0,460,300);c.restore()
 }
 if(flip>.5)flap();
 if(up>0){
 c.save();c.translate(27,4-up*222);
 c.drawImage(note.canvas,0,0,406,244);c.font='20px monospace';
 let count=Math.floor(words.join('').length*sat((t-1.93)/2.34));
 for(let i=0;i<3;i++){
 const txt=words[i],x=203-c.measureText(txt).width/2;
 c.fillStyle=i===2?'#9e2934':'#332621';c.fillText(txt.slice(0,max(0,count)),x,73+46*i);
 if(count>=0&&count<=txt.length&&(t<4.55||sin(t*7)>0))c.fillRect(x+count*12+2,56+46*i,2,21);
 count-=txt.length
 }
 c.restore()
 }
 c.drawImage(front,0,0,460,300);
 if(flip<=.5)flap();
 if(split<1)for(const dir of [-1,1]){
 c.save();c.translate(230+dir*split*85,174+split*48);c.rotate(dir*split*.52);
 c.globalAlpha*=1-ease(split,.43,1);c.beginPath();c.moveTo(dir*74,-72);c.lineTo(0,-72);c.lineTo(0,-14);c.lineTo(-6,0);c.lineTo(5,9);c.lineTo(-3,21);c.lineTo(0,28);c.lineTo(0,72);c.lineTo(dir*74,72);c.clip();
 c.drawImage(heart.canvas,-72,-72,144,144);c.restore()
 }
 c.restore()
}

// Each petal is a curved grid wrapped around the flower axis.
const layers=[3,4,5,5,6,7],grids=[];
layers.forEach((n,k)=>{
 for(let j=0;j<n;j++){
 const A=j*TAU/n+2.33*k,b=k/5;
 const cols=20+k*3;
 for(let v=0;v<=29;v++)for(let u=0;u<=cols;u++){
 const t=v/29,s=2*u/cols-1,theta=A+s*PI*1.29/n+1.48*t*(1-b*.49);
 const crown=(1-.18*s*s+.045*sin(5*s+A)+.04*sin(2*A));
 const baseRad=(24+b*65)*sin(t*2.02)*(1-.15*s*s);
 const outer=(29+193*b**1.25)*(.1+.9*t**1.72)*(1-.29*s*s+.08*sin(3*s+A));
 const light=(.54+.34*cos(s*2+A)+.24*sin(t*3)+rng(-.11,.11));
 grids.push({x:cos(theta),z:sin(theta),k,b,t,s,baseRad,outer,
   closed:-148*t*crown+18*b*t,flat:-(155-68*b)*sin(1.42*t)*crown+19*s*t*b+29*t**8*b+10*sin(4*s+A)*t**4,
   lum:max(.11,light)*(.16+.52*t)+.55*t**14,size:rng(.88,1.21)});
 }
}});
const flower=tile(536,352,1),im=flower.createImageData(536,352),zMap=new Float32Array(536*352);
function bloom(t){
 const spin=.16*sin(t*.49),sn=sin(spin),cs=cos(spin);
 const phases=layers.map((_,k)=>ease(t,7.55+(5-k)*.32,11.3+(5-k)*.32));
 zMap.fill(-999);im.data.fill(0);
 for(const p of grids){
 const o=phases[p.k],r=mix(p.baseRad,p.outer,o);
 const x=(p.x*cs+p.z*sn)*r,z=(p.z*cs-p.x*sn)*r;
 const y=mix(p.closed,p.flat,o),depth=z*.91-y*.36;
 const sx=Math.round(268+x),sy=Math.round(222+y*.91+z*.36);
 const light=min(1.37,p.lum*(.65+.26*(z/220)+.16*p.b+.12*o));
 const radius=p.size*(1.46+o*p.b*1.39)*(.89+p.t*.23);
 const limit=Math.ceil(radius);
 for(let dy=-limit;dy<=limit;dy++)for(let dx=-limit;dx<=limit;dx++){
 const dist=(dx*dx+dy*dy)/(radius*radius);
 if(dist>1.12)continue;
 const i=(sy+dy)*536+sx+dx;if(zMap[i]>depth)continue;
 zMap[i]=depth;const k=i*4,l=light*(1.06-.52*dist);
 im.data[k]=min(255,24+l*228);im.data[k+1]=l*l*31;im.data[k+2]=11+l*54;im.data[k+3]=255
 }
 }
 flower.putImageData(im,0,0);c.drawImage(flower.canvas,32,42,536,352)
}
const stalk=tile(600,800);
function greenDot(x,y,l,s){
 stalk.fillStyle='rgb('+Math.floor(6+l*57)+','+Math.floor(22+l*113)+','+Math.floor(12+l*67)+')';
 stalk.fillRect(x,y,s,s)
}
function leaf(x,y,a,len,w){
 stalk.save();stalk.translate(x,y);stalk.rotate(a);
 for(let i=0;i<len;i+=2.1){
 const t=i/len,h=Math.pow(sin(PI*t),.83)*w*(1+.055*cos(i*.9));
 for(let j=-h;j<h;j+=2.2){
 greenDot(i,j-sin(t*PI)*7,(j>0?.37:.58)*rng(.63,1.3)+.14*sin((i-abs(j))*.56),1.9)
 }
 greenDot(i,-sin(t*PI)*7,.93,1.8)
 }
 stalk.restore()
}
for(let y=234;y<680;y+=1.5){
 const x=300-11*sin((y-247)/141);
 for(let i=-8;i<8;i+=1.6)greenDot(x+i,y,.3+R()*.26+.34*cos((i+3)/5),1.6)
}
for(const [x,y,dir] of [[289,395,-1],[291,504,1]]){
 stalk.strokeStyle='#255335';stalk.lineWidth=3;stalk.beginPath();stalk.moveTo(x,y);stalk.lineTo(x+dir*85,y+16);stalk.stroke();
 leaf(x+dir*71,y+13,dir<0?2.85:.35,115,38);
 leaf(x+dir*58,y+11,dir<0?4.01:-.89,79,25);
 leaf(x+dir*54,y+11,dir<0?1.92:1.16,67,24)
}
for(let i=-1;i<=1;i++)leaf(300,285,-1.57+i*.94,89,14);
const burst=Array.from({length:6750},(_,i)=>({
 x:i%2?rng(70,530):rng(97,503),y:i%2?rng(356,656):rng(138,356),a:R()*TAU,d:R(),v:R(),s:rng(1,3.9)
}));
function scatter(t){
 c.save();c.globalCompositeOperation='lighter';
 for(const p of burst){
 const u=ease(t,5.52+p.v*.28,7.35+p.d*.83);
 const r=sin(PI*u)*204*p.d,ang=p.a+u*2.44;
 const x=mix(p.x,300,u)+cos(ang)*r;
 const y=mix(p.y,187,u)+sin(ang)*r;
 c.globalAlpha=sin(u*PI)*.83;
 c.fillStyle=p.v<.19?'#ffead4':p.v<.45?'#ff647f':'#c10b32';c.fillRect(x,y,p.s,p.s)
 }
 c.restore()
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let start=null,last=-100,enabled=true;
song.volume=.64;
function draw(now){
 requestAnimationFrame(draw);if(now-last<32)return;last=now;
 const t=start===null?-1:(now-start)/1000;
 const time=reduced.matches?(t<0?-1:t<6?5:13):t;
 background(reduced.matches?0:now/1000);c.clearRect(0,0,600,800);
 if(time<6.28){c.globalAlpha=1-ease(time,5.53,6.23);envelope(time,reduced.matches);c.globalAlpha=1}
 if(time>=5.85){
 c.save();c.globalAlpha=ease(time,5.85,7.2);c.drawImage(stalk.canvas,0,0,600,800);
 c.globalAlpha=ease(time,6.91,7.81);bloom(time);c.restore()
 }
 if(time>5.53&&time<8.2)scatter(time);
 if(t>2&&!$('#message').textContent)$('#message').textContent=words.join(' ');
 if(t>=(reduced.matches?6:11.9)&&act.hidden){main.classList.add('done');act.textContent='Qaytadan';act.hidden=false}
}
function play(){song.play().catch(()=>{enabled=false;sync()})}
function sync(){
 music.setAttribute('aria-pressed',enabled);music.setAttribute('aria-label',enabled?'Ovozni o‘chirish':'Ovozni yoqish');
 music.classList.toggle('on',enabled&&!song.paused)
}
music.onclick=()=>{enabled=!enabled;if(!enabled)song.pause();else if(start!==null)play();sync()};
song.onplaying=song.onpause=song.onended=sync;
act.onclick=seal.onclick=()=>{
 if(start!==null){
 start=null;main.className='';act.textContent='Xatni ochish';seal.hidden=false;
 $('#message').textContent='';song.pause();song.currentTime=0;return
 }
 start=performance.now();main.className='play';act.hidden=seal.hidden=true;
 if(enabled)play()
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)song.pause();else if(enabled&&start!==null&&!song.ended)play()});
requestAnimationFrame(draw);

