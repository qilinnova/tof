// The Music Mode card: the melody is written in the link itself (tools_v5/melody_code.py has the same format). It is drawn as a constellation and played with the tower's own instruments.
(()=>{
const B='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const N=[[64,71,69,67,62],[62,69,67,64,60],[69,76,74,72,67],[67,74,72,69,65],[76,69,71,72,77],[74,67,69,71,76],[64,71,69,67,62],[62,69,67,64,60],[62,67,69,71,64],[74,81,79,76,72]];
const C=[[.89,.63,.27],[.27,.68,.94],[.88,.33,.6],[.91,.72,.63],[.435,.659,.29],[.18,.61,.58],[.54,.39,.77],[.71,.86,.95],[.94,.47,.31],[.95,.95,.96]];
const PIT=[60,62,64,65,67,69,71,72,74,76,77,79,81],Q={C:[0,4,7],G:[7,11,2],Am:[9,0,4],Em:[4,7,11],F:[5,9,0],Dm:[2,5,9]};
const HARM=['C G F C Am Em F G F Em Am G C G F C','Am G Dm C Am Em F G F Em Am G C G F C'].map(s=>s.split(' ').map(c=>Q[c]));
const num=s=>[...s].reduce((a,c)=>a*64+B.indexOf(c),0);
function decode(h){
 const q=/^#?M([ez])([01]\d[0-5]\d|2[0-3][0-5]\d)([\w-]{7,})$/.exec(h);if(!q)return null;
 const s=q[3],k=B.indexOf(s[6]),r=s.slice(7);if(k>8||r.length%3||r.length<3*k+3||r.length>400)return null;
 const one=c=>{const v=num(c),p=v&255;return{t:v>>9,hand:!!(v&256),f:Math.floor(p/20),i:(p>>2)%5,s:p&3,ok:p<200}},all=r.match(/.{3}/g).map(one);if(!all.every(n=>n.ok))return null;
 const hand=B.indexOf(s[5]),notes=all.slice(k).map(n=>({...n,t:n.t/32})).sort((a,b)=>a.t-b.t),last=notes[notes.length-1].t;
 return{l:q[1],hhmm:q[2],pos:num(s.slice(0,2))/128,acts:[...s.slice(2,5)].map(c=>B.indexOf(c)).filter(v=>v<20),hand:hand<10?hand:-1,loops:all.slice(0,k).filter(n=>n.t<12),notes,span:Math.max(4,last),T:Math.max(8,last+2.6)}}
const file=(d,n)=>n.hand&&d.hand>=0?['h'+d.hand,PIT.indexOf(N[n.f][n.i])*2+(n.s&1)]:['p'+n.f,n.i*4+n.s];
// ---- picture
const viv=c=>{const l=.3*c[0]+.59*c[1]+.11*c[2];return c.map(x=>255*Math.min(1,Math.max(0,l+(x-l)*1.5)*1.15+.06))},stars={};
function star(f){if(stars[f])return stars[f];const c=f<0?[150,140,120]:viv(C[f]),n=84,v=document.createElement('canvas');v.width=v.height=2*n+1;const x=v.getContext('2d'),m=x.createImageData(2*n+1,2*n+1);
 for(let j=-n,o=0;j<=n;j++)for(let i=-n;i<=n;i++,o+=4){const z=Math.hypot(i,j),u=Math.abs(i),w=Math.abs(j),g=Math.exp(-z*z/500)*.75+Math.exp(-z/24)*.35+(Math.exp(-u/1.5-w/15)+Math.exp(-w/1.5-u/15))*.8,h=Math.exp(-z*z/42)*1.3,e=Math.min(1,Math.max(0,(84-z)/30))*(f<0?.22:1);for(let k=0;k<3;k++)m.data[o+k]=(g*c[k]+h*255)*e;m.data[o+3]=255}
 x.putImageData(m,0,0);return stars[f]=v}
function layout(d){const p=d.notes.map(n=>N[n.f][n.i]),lo=Math.min(...p),hi=Math.max(...p);d.X=t=>130+820*t/d.span;d.P=d.notes.map((n,k)=>[d.X(n.t),hi>lo?720-430*(p[k]-lo)/(hi-lo):500,n.t,n.f]);
 const v=d.line=document.createElement('canvas');v.width=1080;v.height=1000;const x=v.getContext('2d'),P=d.P;x.lineJoin='round';
 const path=()=>{x.beginPath();x.moveTo(P[0][0],P[0][1]);for(let a=0;a<P.length-1;a++){const q=[P[Math.max(0,a-1)],P[a],P[a+1],P[Math.min(P.length-1,a+2)]],w=P[a+1][0]-P[a][0],k=Math.min(1,w/60);x.bezierCurveTo(q[1][0]+w/4,q[1][1]+(q[2][1]-q[0][1])/9*k,q[2][0]-w/4,q[2][1]-(q[3][1]-q[1][1])/9*k,q[2][0],q[2][1])}x.stroke()};
 for(const[w,a]of[[22,.035],[14,.06],[8,.11],[3,.8]]){x.lineWidth=w;x.strokeStyle=`rgba(255,222,160,${a})`;path()}}
function draw(x,d,base,t,again){            // t = Infinity: the finished constellation
 x.globalCompositeOperation='source-over';x.globalAlpha=1;x.drawImage(base,0,0,1080,1000,0,0,1080,1000);x.globalCompositeOperation='lighter';
 const w=t===Infinity?1080:Math.max(0,Math.min(1080,d.X(t)));if(again){x.globalAlpha=.55;x.drawImage(d.line,0,0);x.globalAlpha=.45}if(w>=1)x.drawImage(d.line,0,0,w,1000,0,0,w,1000);x.globalAlpha=1;
 const put=(s,X,Y,k)=>{const r=84*k;x.drawImage(s,X-r,Y-r,2*r,2*r)};
 for(const[X,Y,s,f]of d.P)again&&t<s?put(star(f),X,Y,1):t>=s?put(star(f),X,Y,1+(t===Infinity?0:.75*Math.exp(-(t-s)*2.4))):put(star(-1),X,Y,.5);x.globalCompositeOperation='source-over'}
// ---- sound
let ctx,out,live=[];const buf={},raw={};
const bytes=n=>raw[n]||(raw[n]=fetch(`sound/${n}.mp3`).then(r=>{if(!r.ok)throw Error(n);return r.arrayBuffer()}).catch(e=>{delete raw[n];throw e}));
const get=n=>buf[n]||(buf[n]=bytes(n).then(a=>new Promise((k,x)=>ctx.decodeAudioData(a.slice(0),k,x))).then(b=>{const c=b.getChannelData(0),m=Math.floor(.4*b.sampleRate);let i=0;while(i<m&&Math.abs(c[i])<.25)i++;return{b,o:i<m?i/b.sampleRate-.1:0}}).catch(e=>{delete buf[n];throw e}));
const need=d=>[...new Set([...d.acts.map(a=>'w'+(a>>1)+'ab'[a&1]),...(d.acts.length?[]:['w9a']),...d.loops.concat(d.notes).map(n=>file(d,n)[0])])];
let timer=0,g0=null;
// the melody turns round for ever: a lap is 4 or 8 bars (8 or 16 s), the world underneath never stops, the last notes ring into the next lap
const lap=d=>d.L||(d.L=8*Math.ceil((d.notes[d.notes.length-1].t+.4)/8));
function chord(d,n,at){const a=d.acts.length?d.acts.map(v=>v>>1):[9],ks=[...new Set(a.map(i=>[0,1,3,7,9].includes(i)?0:1))],bar=Math.floor((d.pos+at+.01)/2)%16;let ch=HARM[ks[0]][bar];if(ks[1]!==undefined)ch=ch.filter(x=>HARM[ks[1]][bar].includes(x));
 const m=N[n.f][n.i];return 2**(([0,-1,1,-2,2,-3,3].find(q=>ch.includes((m+q+12)%12))||0)/12)}
function between(d,a,b){const r=[],L=lap(d),v=.28*(4/Math.max(4,d.loops.length))**.4;
 for(const n of d.notes)for(let k=Math.max(0,Math.ceil((a-n.t)/L));n.t+k*L<b;k++)r.push([n.t+k*L,...file(d,n),.52,1]);
 for(const n of d.loops){const o=n.t/3-d.pos%4;for(let k=Math.max(0,Math.ceil((Math.max(a,0)-o)/4));o+k*4<b;k++){const t=o+k*4;if(t>=a&&t>=0)r.push([t,...file(d,n),v,chord(d,n,t)])}}return r}
function stop(){turn++;clearInterval(timer);if(g0&&ctx){const g=g0,l=live,t=ctx.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.09);setTimeout(()=>{for(const s of l)try{s.stop()}catch(e){}},600)}live=[];g0=null}
async function play(d){const b={};await Promise.all(need(d).map(async n=>b[n]=await get(n)));stop();
 const t0=ctx.currentTime+.12,G=g0=ctx.createGain();G.gain.setValueAtTime(0,t0);G.gain.linearRampToValueAtTime(1,t0+.1);G.connect(out);
 const src=(n,at,off,len,v,sp,loop)=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b[n].b;s.playbackRate.value=sp;g.gain.value=v;s.connect(g).connect(G);if(loop){s.loop=true;s.loopStart=b[n].o+.5;s.loopEnd=b[n].o+32.5;s.start(at,b[n].o+.5+off)}else s.start(at,Math.max(0,b[n].o+.5+off),len);live.push(s);s.onended=()=>{const i=live.indexOf(s);if(i>=0)live.splice(i,1)}};
 (d.acts.length?d.acts.map((a,j)=>['w'+(a>>1)+'ab'[a&1],[.475,.29,.20][j]]):[['w9a',.215]]).forEach(([n,v])=>src(n,t0,d.pos,0,v,1,true));
 let done=0;const more=()=>{const to=ctx.currentTime-t0+4;if(to>done){for(const[t,n,k,v,sp]of between(d,done,to))src(n,Math.max(t0+t,ctx.currentTime),2.9*k,2.8,v,sp);done=to}};more();timer=setInterval(more,700);return t0}
// the music of one world under its film: the whole 32 s of the tower, round and round, apart from the picture
const LU=[-11.7,-11.6,-12.2,-12.1,-12.9,-12.2,-12.7,-12.6,-11.9,-11.8];let turn=0;
async function world(i){const me=++turn,v=10**((-16-LU[i])/20)/.85,n='w'+i+'a',q=await get(n);if(me!==turn)return false;stop();turn=me;const t=ctx.currentTime+.05,G=g0=ctx.createGain(),s=ctx.createBufferSource();G.gain.setValueAtTime(0,t);G.gain.linearRampToValueAtTime(v,t+.03);s.buffer=q.b;s.loop=true;s.loopStart=q.o+.5;s.loopEnd=q.o+32.5;s.connect(G).connect(out);s.start(t,q.o+16.5);live.push(s);return true}
function unlock(){if(!ctx){ctx=new(window.AudioContext||webkitAudioContext);out=ctx.createGain();out.gain.value=.85;const c=ctx.createDynamicsCompressor();c.threshold.value=-8;c.ratio.value=6;out.connect(c).connect(ctx.destination)}try{navigator.audioSession.type='playback'}catch(e){}return ctx.resume()}
const warm=d=>need(d).forEach(n=>bytes(n).catch(()=>{}));            // the sound comes while the card is being looked at
window.Melody={warm,decode,layout,draw,play,stop,unlock,between,lap,world,bytes,now:()=>ctx.currentTime,_out:()=>out,_ctx:()=>ctx,_buf:buf};
})();
