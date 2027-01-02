// Turf Trail engine: territory grid, trails, loop capture, bots, drawing.
(function(){
const TT=window.TT;

// ---------- hero drawing (used in menus and in game) ----------
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return'#'+((1<<24)|(f(r)<<16)|(f(g)<<8)|f(b)).toString(16).slice(1)}
TT.shade=shade;
// local space: cube centered at 0,0 with size s; "front" (eyes) toward -y.
TT.drawHero=function(c,h,x,y,s,ang,opt={}){
  c.save();c.translate(x,y);if(ang!=null)c.rotate(ang+Math.PI/2);
  const S=s/2,acc=h.accent||shade(h.body,-.35);
  if(opt.shadow!==false){c.fillStyle='#0002';c.beginPath();c.ellipse(0,S*.55,S*1.05,S*.55,0,0,7);c.fill()}
  const f=h.feature;
  // things behind the body
  if(f==='mane'){c.fillStyle=acc;for(let i=0;i<12;i++){const a=i/12*Math.PI*2;c.beginPath();c.arc(Math.cos(a)*S*1.02,Math.sin(a)*S*1.02,S*.38,0,7);c.fill()}}
  if(f==='fluff'){c.fillStyle=h.body;c.strokeStyle=shade(h.body,-.12);c.lineWidth=S*.06;for(let i=0;i<14;i++){const a=i/14*Math.PI*2;c.beginPath();c.arc(Math.cos(a)*S*.95,Math.sin(a)*S*.95,S*.32,0,7);c.fill();c.stroke()}}
  if(h.wings){c.fillStyle='#ffffff';c.strokeStyle='#cfe6f7';c.lineWidth=S*.06;for(const d of[-1,1]){c.beginPath();c.ellipse(d*S*1.15,S*.05,S*.45,S*.7,d*.5,0,7);c.fill();c.stroke()}}
  if(f==='tentacles'){c.fillStyle=acc;for(let i=0;i<4;i++){rr(c,-S*.85+i*S*.47,S*.55,S*.34,S*.62,S*.17);c.fill()}}
  if(f==='fins'){c.fillStyle=acc;for(const d of[-1,1]){c.beginPath();c.moveTo(d*S*.9,S*.1);c.lineTo(d*S*1.35,S*.95);c.lineTo(d*S*.9,S*.85);c.fill()}}
  if(f==='pointy'||f==='tufts'){for(const d of[-1,1]){c.fillStyle=h.body;c.beginPath();c.moveTo(d*S*.95,-S*.55);c.lineTo(d*S*.8,-S*1.35);c.lineTo(d*S*.25,-S*.9);c.fill();if(f==='pointy'){c.fillStyle=acc;c.beginPath();c.moveTo(d*S*.82,-S*.72);c.lineTo(d*S*.76,-S*1.12);c.lineTo(d*S*.45,-S*.88);c.fill()}}}
  if(f==='roundears'){c.fillStyle=h.patches?'#222':h.body;for(const d of[-1,1]){c.beginPath();c.arc(d*S*.78,-S*.88,S*.38,0,7);c.fill()}c.fillStyle=h.patches?'#444':acc;for(const d of[-1,1]){c.beginPath();c.arc(d*S*.78,-S*.88,S*.2,0,7);c.fill()}}
  if(f==='horns'){c.fillStyle=acc;for(const d of[-1,1]){c.beginPath();c.moveTo(d*S*.35,-S*.85);c.quadraticCurveTo(d*S*.55,-S*1.5,d*S*.95,-S*1.45);c.lineTo(d*S*.7,-S*.8);c.fill()}}
  // body with a darker "side" for a 3D cube look
  c.fillStyle=shade(h.body,-.28);rr(c,-S,-S+S*.18,S*2,S*2,S*.42);c.fill();
  c.fillStyle=h.body;rr(c,-S,-S,S*2,S*1.86,S*.42);c.fill();
  c.fillStyle='#ffffff38';rr(c,-S*.78,-S*.86,S*1.56,S*.42,S*.2);c.fill();
  // body details
  if(h.stripes){c.fillStyle=acc;for(const d of[-1,1])for(let i=0;i<3;i++){rr(c,d>0?S*.62:-S*.98,-S*.35+i*S*.42,S*.36,S*.16,S*.08);c.fill()}}
  if(f==='shell'){c.fillStyle=acc;c.beginPath();for(let i=0;i<6;i++){const a=i/6*Math.PI*2+Math.PI/6;c.lineTo(Math.cos(a)*S*.55,S*.35+Math.sin(a)*S*.45)}c.fill();c.strokeStyle=shade(acc,-.3);c.lineWidth=S*.07;c.stroke()}
  if(f==='dots'){c.fillStyle='#e23b3b';for(const[a,b]of[[-.5,.35],[.5,.35],[0,.62]]){c.beginPath();c.arc(a*S,b*S,S*.12,0,7);c.fill()}}
  if(f==='spikes'){c.strokeStyle=shade(h.body,-.45);c.lineWidth=S*.06;for(const[a,b]of[[-.6,.2],[.6,.25],[-.3,.6],[.4,.6],[0,.3]]){c.beginPath();c.moveTo(a*S-S*.1,b*S);c.lineTo(a*S+S*.1,b*S);c.moveTo(a*S,b*S-S*.1);c.lineTo(a*S,b*S+S*.1);c.stroke()}}
  if(f==='sparkle'){c.fillStyle=acc;for(const[a,b,r]of[[-.6,.45,.13],[.55,.3,.1],[.1,.62,.08],[.65,-.6,.08]]){c.beginPath();for(let i=0;i<8;i++){const q=i/8*Math.PI*2,rad=i%2?r*.4:r;c.lineTo(a*S+Math.cos(q)*rad*S*1.6,b*S+Math.sin(q)*rad*S*1.6)}c.fill()}}
  if(f==='shine'){c.fillStyle='#ffffffaa';c.beginPath();c.moveTo(S*.2,-S*.8);c.lineTo(S*.55,-S*.8);c.lineTo(-S*.2,S*.7);c.lineTo(-S*.55,S*.7);c.fill()}
  // eyes
  const big=h.bigeyes,ey=f==='frogeyes'?-S*.95:-S*.28,ex=S*.38,er=big?S*.3:S*.22;
  if(f==='frogeyes'){c.fillStyle=h.body;for(const d of[-1,1]){c.beginPath();c.arc(d*ex,ey,S*.42,0,7);c.fill()}}
  if(h.patches){c.fillStyle='#222';for(const d of[-1,1]){c.beginPath();c.ellipse(d*ex,ey,S*.3,S*.36,d*.4,0,7);c.fill()}}
  c.fillStyle='#fff';for(const d of[-1,1]){if(big){c.beginPath();c.arc(d*ex,ey,er,0,7);c.fill()}else{rr(c,d*ex-er*.8,ey-er,er*1.6,er*2,er*.6);c.fill()}}
  const look=opt.look||0;c.fillStyle=h.patches?'#111':(h.face||'#222');
  for(const d of[-1,1]){rr(c,d*ex-er*.45+look*er*.3,ey-er*.55-er*.25,er*.9,er*1.3,er*.4);c.fill()}
  if(f==='cheeks'){c.fillStyle='#ff5b9a88';for(const d of[-1,1]){c.beginPath();c.arc(d*S*.62,S*.12,S*.16,0,7);c.fill()}}
  if(f==='beak'){c.fillStyle=acc==='#ffffff'?'#ffa21f':acc;c.beginPath();c.moveTo(-S*.18,S*.02);c.lineTo(S*.18,S*.02);c.lineTo(0,S*.3);c.fill()}
  if(h.teeth){c.fillStyle='#fff';for(let i=0;i<4;i++){c.beginPath();c.moveTo(-S*.4+i*S*.2,S*.2);c.lineTo(-S*.3+i*S*.2,S*.38);c.lineTo(-S*.2+i*S*.2,S*.2);c.fill()}}
  // things on top
  if(f==='leaf'){c.fillStyle='#35b34a';c.beginPath();c.ellipse(S*.15,-S*1.08,S*.3,S*.14,-.5,0,7);c.fill();c.fillStyle='#6b4a22';rr(c,-S*.05,-S*1.2,S*.1,S*.3,S*.04);c.fill()}
  if(f==='flame'){c.fillStyle='#ffd23f';c.beginPath();c.moveTo(-S*.3,-S*.9);c.quadraticCurveTo(-S*.35,-S*1.35,0,-S*1.65);c.quadraticCurveTo(S*.35,-S*1.3,S*.3,-S*.9);c.fill()}
  if(f==='antenna'){c.strokeStyle=acc;c.lineWidth=S*.08;c.fillStyle=acc;for(const d of[-1,1]){c.beginPath();c.moveTo(d*S*.3,-S*.95);c.lineTo(d*S*.55,-S*1.45);c.stroke();c.beginPath();c.arc(d*S*.55,-S*1.45,S*.13,0,7);c.fill()}}
  if(f==='fin'){c.fillStyle=shade(h.body,-.15);c.beginPath();c.moveTo(-S*.3,-S*.9);c.lineTo(S*.15,-S*1.6);c.lineTo(S*.35,-S*.9);c.fill()}
  if(f==='spikes'){c.fillStyle=acc;for(let i=0;i<5;i++){const a=i/5*Math.PI*2;c.beginPath();c.arc(Math.cos(a)*S*.16,-S*1.1+Math.sin(a)*S*.16,S*.14,0,7);c.fill()}c.fillStyle='#ffe45c';c.beginPath();c.arc(0,-S*1.1,S*.1,0,7);c.fill()}
  if(f==='fins'){c.fillStyle='#8fd3ff';c.beginPath();c.arc(0,S*.3,S*.24,0,7);c.fill();c.fillStyle=acc;c.beginPath();c.moveTo(-S*.4,-S*.95);c.lineTo(0,-S*1.55);c.lineTo(S*.4,-S*.95);c.fill()}
  if(f==='crown'){c.fillStyle='#ffc21a';c.beginPath();c.moveTo(-S*.6,-S*.85);c.lineTo(-S*.6,-S*1.4);c.lineTo(-S*.3,-S*1.1);c.lineTo(0,-S*1.5);c.lineTo(S*.3,-S*1.1);c.lineTo(S*.6,-S*1.4);c.lineTo(S*.6,-S*.85);c.fill();c.fillStyle=acc;c.beginPath();c.arc(0,-S*1.05,S*.1,0,7);c.fill()}
  if(f==='halo'){c.strokeStyle=acc;c.lineWidth=S*.14;c.beginPath();c.ellipse(0,-S*1.3,S*.6,S*.2,0,0,7);c.stroke()}
  c.restore();
};

// ---------- the game ----------
const PAL=['#2f8cff','#ff4d4d','#ffb000','#2ecc71','#b05cff','#ff6fb5','#13bfc9','#ff8a2b'];
const SKILL={
  easy:  {out:[4,8],  react:.6, danger:3, hunt:0, maxTrail:24,jitter:.5, turn:5,race:false},
  medium:{out:[7,13], react:.3, danger:6, hunt:6, maxTrail:36,jitter:.25,turn:6,race:false},
  hard:  {out:[12,22],react:.1, danger:7, hunt:12,maxTrail:70,jitter:.08,turn:7,race:true}
};
const MIX={chill:['easy','easy','easy','easy','medium','medium','medium'],normal:['easy','easy','medium','medium','medium','hard','hard'],tough:['medium','medium','hard','hard','hard','hard','hard']};

TT.Game=function(o){
  const teams=o.mode==='teams',N=teams?120:110,CS=14,NN=N*N;
  const own=new Uint8Array(NN),trail=new Uint16Array(NN),count=new Int32Array(20);
  const box=[];for(let i=0;i<20;i++)box.push({x0:N,y0:N,x1:-1,y1:-1});
  const players=[],fx=[],feed=[];
  const heroById=id=>TT.HEROES.find(h=>h.id===id)||TT.HEROES[0];
  const G={N,CS,t:0,over:false,players,own,trail,count,fx,feed,teams,timeLimit:teams?150:0,
    stats:{kills:0,stolen:0,loops:0,edge:0,edgeRun:0,bestPct:0,surv:0},shieldUsed:0};
  const teamColor=tm=>teams?(tm===1?'#2f8cff':'#ff4d4d'):PAL[(tm-1)%PAL.length];
  const idx=(x,y)=>y*N+x;
  let dirty=true;
  const rnd=(a,b)=>a+Math.random()*(b-a);

  // --- territory helpers
  function setOwn(c,tm){const p=own[c];if(p===tm)return;if(p)count[p]--;own[c]=tm;if(tm){count[tm]++;const b=box[tm],x=c%N,y=(c/N)|0;if(x<b.x0)b.x0=x;if(x>b.x1)b.x1=x;if(y<b.y0)b.y0=y;if(y>b.y1)b.y1=y}dirty=true}
  function clearTeam(tm){for(let c=0;c<NN;c++)if(own[c]===tm){own[c]=0}count[tm]=0;box[tm]={x0:N,y0:N,x1:-1,y1:-1};dirty=true}
  function clearTrail(p){for(const c of p.trail)if(trail[c]===p.i+1)trail[c]=0;p.trail=[]}
  function spawnSpot(){
    let best=null,bs=-1;
    for(let k=0;k<40;k++){const x=Math.floor(rnd(8,N-8)),y=Math.floor(rnd(8,N-8));let s=1e9;
      for(const q of players)if(q.alive)s=Math.min(s,Math.hypot(q.x-x,q.y-y));
      let taken=0;for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++)if(own[idx(x+dx,y+dy)])taken++;
      s-=taken*4;if(s>bs){bs=s;best={x,y}}}
    return best;
  }
  function spawn(p,first){
    let x,y;
    if(teams&&count[p.team]>20&&!first){ // respawn inside team land
      for(let k=0;k<200;k++){const c=Math.floor(Math.random()*NN);if(own[c]===p.team){x=c%N;y=(c/N)|0;break}}
    }
    if(x==null){const s=spawnSpot();x=s.x;y=s.y}
    const r=p.ab.includes('bigstart')?6:3.6;
    if(!teams||first||count[p.team]<20)for(let dy=-Math.ceil(r);dy<=Math.ceil(r);dy++)for(let dx=-Math.ceil(r);dx<=Math.ceil(r);dx++){const xx=x+dx,yy=y+dy;if(xx>0&&yy>0&&xx<N-1&&yy<N-1&&Math.hypot(dx,dy)<=r)setOwn(idx(xx,yy),p.team)}
    Object.assign(p,{x:x+.5,y:y+.5,alive:true,trail:[],cell:idx(x,y),ang:Math.random()*Math.PI*2,respawnT:0,shield:p.ab.includes('shield')?1:0,born:G.t});
    p.tang=p.ang;if(p.bot)p.bot.state='home',p.bot.next=0;
  }
  // --- players
  const mix=MIX[o.diff||'normal'].slice().sort(()=>Math.random()-.5);
  const names=TT.BOT_NAMES.slice().sort(()=>Math.random()-.5);
  const botHeroes=TT.HEROES.filter(h=>h.id!==o.heroId).sort(()=>Math.random()-.5);
  const total=8;
  for(let i=0;i<total;i++){
    const you=i===0,team=teams?(i%2===0?1:2):i+1,hero=you?heroById(o.heroId):botHeroes[i%botHeroes.length];
    const skill=you?null:mix[(i-1)%mix.length];
    players.push({i,team,you,hero,name:you?'You':names[i],ab:you?(hero.ab||[]):[],skill,kills:0,
      spd:7.4*(you&&(hero.ab||[]).includes('speed')?1.12:1),bot:you?null:{state:'home',next:0,exit:null,leg:0,L1:0,L2:0,dir:1,target:null,think:0},
      alive:false,trail:[]});
  }
  players.forEach(p=>spawn(p,true));
  const you=players[0];

  // --- capture: everything enclosed by the team's land plus this trail becomes the team's
  const seen=new Uint8Array(NN),Q=new Int32Array(NN);
  function capture(p){
    const tm=p.team,me=p.i+1,b={...box[tm]};
    for(const c of p.trail){const x=c%N,y=(c/N)|0;if(x<b.x0)b.x0=x;if(x>b.x1)b.x1=x;if(y<b.y0)b.y0=y;if(y>b.y1)b.y1=y}
    const x0=Math.max(0,b.x0-1),y0=Math.max(0,b.y0-1),x1=Math.min(N-1,b.x1+1),y1=Math.min(N-1,b.y1+1);
    const wall=c=>own[c]===tm||trail[c]===me;
    let h=0,t=0;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const c=idx(x,y);seen[c]=0;if((x===x0||x===x1||y===y0||y===y1)&&!wall(c)){seen[c]=1;Q[t++]=c}}
    while(h<t){const c=Q[h++],x=c%N,y=(c/N)|0;
      if(x>x0){const n=c-1;if(!seen[n]&&!wall(n)){seen[n]=1;Q[t++]=n}}
      if(x<x1){const n=c+1;if(!seen[n]&&!wall(n)){seen[n]=1;Q[t++]=n}}
      if(y>y0){const n=c-N;if(!seen[n]&&!wall(n)){seen[n]=1;Q[t++]=n}}
      if(y<y1){const n=c+N;if(!seen[n]&&!wall(n)){seen[n]=1;Q[t++]=n}}}
    let gained=0,stolen=0;const victims=new Set();
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const c=idx(x,y);if(!seen[c]&&own[c]!==tm){if(own[c]){stolen++;victims.add(own[c])}setOwn(c,tm);gained++}}
    for(const c of p.trail)if(trail[c]===me)trail[c]=0;
    p.trail=[];
    if(p.you){G.stats.loops++;G.stats.stolen+=stolen/NN*100}
    if(gained>4)fx.push({k:'ring',x:p.x,y:p.y,t:0,col:teamColor(tm)});
    // anyone left with no land at all is knocked out
    if(!teams)for(const v of victims){const q=players.find(z=>z.team===v);if(q&&q.alive&&count[v]<=0)die(q,p)}
  }
  function die(v,killer){
    if(!v.alive)return;
    if(killer&&killer!==v&&v.shield>0){v.shield--;clearTrail(v);fx.push({k:'text',x:v.x,y:v.y,t:0,txt:'Shield!',col:'#5ec8ff'});if(v.you)G.shieldUsed++;return}
        v.alive=false;clearTrail(v);
    for(let k=0;k<14;k++)fx.push({k:'bit',x:v.x,y:v.y,vx:rnd(-6,6),vy:rnd(-6,6),t:0,col:teamColor(v.team)});
    if(killer&&killer!==v){killer.kills++;if(killer.you){G.stats.kills++;feed.push({t:G.t,txt:`You knocked out ${v.name}!`})}else if(v.you)feed.push({t:G.t,txt:`${killer.name} got you!`});}
    if(!teams)clearTeam(v.team);
    v.respawnT=teams?3:3.5;
    if(v.you&&!teams)finish('out');
  }
  function enter(p,c){
    const tr=trail[c];
    if(tr){const v=players[tr-1];
      if(v===p){if(p.trail.lastIndexOf(c)<p.trail.length-5){die(p,p);return}else{p.cell=c;return}}
      else if(!teams||v.team!==p.team)die(v,p)}
    if(!p.alive)return;
    if(own[c]===p.team){if(p.trail.length)capture(p)}
    else if(trail[c]!==p.i+1){trail[c]=p.i+1;p.trail.push(c)}
    p.cell=c;
  }

  // --- bots
  function ownNear(p,maxR){ // nearest own cell reachable without crossing own trail (checked roughly)
    const cx=p.x|0,cy=p.y|0;
    for(let r=1;r<=maxR;r++)for(let k=0;k<8*r;k+=Math.max(1,r>>2)){
      const s=k/(8*r)*Math.PI*2,x=Math.round(cx+Math.cos(s)*r),y=Math.round(cy+Math.sin(s)*r);
      if(x<1||y<1||x>=N-1||y>=N-1)continue;const c=idx(x,y);
      if(own[c]===p.team&&clearPath(p,x+.5,y+.5))return{x:x+.5,y:y+.5};
    }return null;
  }
  function clearPath(p,tx,ty){const d=Math.hypot(tx-p.x,ty-p.y),n=Math.ceil(d*2);for(let i=2;i<n;i++){const x=(p.x+(tx-p.x)*i/n)|0,y=(p.y+(ty-p.y)*i/n)|0;if(trail[idx(x,y)]===p.i+1)return false}return true}
  function blocked(p,a,dist){for(const w of[0,.35,-.35])for(let d=1;d<=dist;d+=.5){if(w&&d>2)break;const x=p.x+Math.cos(a+w)*d,y=p.y+Math.sin(a+w)*d;if(x<1.2||y<1.2||x>N-1.2||y>N-1.2)return true;const c=idx(x|0,y|0);if(c!==p.cell&&trail[c]===p.i+1&&p.trail.indexOf(c)<p.trail.length-2)return true}return false}
  function think(p,dt){
    const B=p.bot,S=SKILL[p.skill];B.think-=dt;
    const inside=own[p.cell]===p.team;
    if(inside&&B.state!=='home'&&B.state!=='hunt'){B.state='home';B.next=rnd(.15,.7)}
    if(B.think<=0){B.think=S.react;
      // danger: an enemy close to my trail or me
      if(p.trail.length){let danger=false;
        for(const q of players){if(!q.alive||q===p||(teams&&q.team===p.team))continue;
          if(Math.hypot(q.x-p.x,q.y-p.y)<S.danger){danger=true;break}
          let near=1e9;for(let k=0;k<p.trail.length;k+=2){const c=p.trail[k];near=Math.min(near,Math.hypot(q.x-(c%N+.5),q.y-((c/N|0)+.5)))}
          if(near<S.danger*.7){danger=true;break}
          if(S.race){const T=ownNear(p,30),home=T?Math.hypot(T.x-p.x,T.y-p.y):p.trail.length;if(near<home*1.15+2.5){danger=true;break}}
          if(danger)break}
        if(danger||p.trail.length>S.maxTrail){if(B.state==='out'&&B.leg===0&&p.trail.length>3){B.leg=1;B.legStart={x:p.x,y:p.y};B.L2=3}else B.state='back'}}
      // hunting: cut a nearby enemy trail
      if(S.hunt&&p.trail.length<8&&B.state!=='back'){let best=null,bd=S.hunt;
        for(const q of players){if(!q.alive||q===p||!q.trail.length||(teams&&q.team===p.team))continue;
          for(let k=0;k<q.trail.length;k+=2){const c=q.trail[k],x=c%N+.5,y=(c/N|0)+.5,d=Math.hypot(x-p.x,y-p.y);
            if(d<bd&&Math.hypot(q.x-x,q.y-y)>d*.6){bd=d;best={x,y}}}}
        if(best){B.state='hunt';B.target=best}else if(B.state==='hunt')B.state=inside?'home':'back'}
      if(B.state==='back'){B.target=ownNear(p,26)||B.exit}
    }
    let want=p.tang;
    if(B.state==='home'){B.next-=dt;
      if(!inside&&!p.trail.length){}
      if(B.next<=0){ // plan a loop: out, sideways, back home
        const b=box[p.team],cx=(b.x0+b.x1)/2+.5,cy=(b.y0+b.y1)/2+.5;
        let a=Math.atan2(p.y-cy,p.x-cx)+rnd(-.9,.9);if(!isFinite(a))a=Math.random()*7;
        B.state='out';B.leg=0;B.exit={x:p.x,y:p.y};B.L1=rnd(S.out[0],S.out[1]);B.L2=B.L1*rnd(.6,1.3);B.dir=Math.random()<.5?1:-1;B.base=a;B.legStart={x:p.x,y:p.y};}
      else if(!inside){const T=ownNear(p,20);want=T?Math.atan2(T.y-p.y,T.x-p.x):p.ang}else want=p.ang+rnd(-.3,.3)}
    if(B.state==='out'){
      if(inside){B.legStart={x:p.x,y:p.y};B.exit={x:p.x,y:p.y}}
      const travelled=Math.hypot(p.x-B.legStart.x,p.y-B.legStart.y);
      if(B.leg===0&&travelled>=B.L1){B.leg=1;B.legStart={x:p.x,y:p.y}}
      else if(B.leg===1&&travelled>=B.L2){B.leg=2;B.legStart={x:p.x,y:p.y}}
      else if(B.leg===2&&travelled>=B.L1*.6){B.state='back';B.target=ownNear(p,30)||B.exit}
      want=B.base+B.leg*B.dir*Math.PI/2;
    }
    if(B.state==='back'||B.state==='hunt'){const T=B.target||B.exit;if(T)want=Math.atan2(T.y-p.y,T.x-p.x);if(B.state==='hunt'&&T&&Math.hypot(T.x-p.x,T.y-p.y)<.8)B.state=inside?'home':'back'}
    want+=rnd(-S.jitter,S.jitter)*dt*4;
    // steer around my own trail and the walls
    if(blocked(p,want,3)){for(const d of[.6,-.6,1.2,-1.2,1.8,-1.8,2.4,-2.4]){if(!blocked(p,want+d*B.dir,3)){want=want+d*B.dir;break}}}
    p.tang=want;
  }

  // --- input (you)
  G.steer=a=>{you.tang=a};

  // --- step
  function finish(why){if(G.over)return;G.over=true;G.why=why;const r=G.result();o.onEnd&&o.onEnd(r)}
  G.result=()=>{
    const pct=count[you.team]/NN*100;
    const alive=players.filter(p=>p.alive||p===you);
    const order=teams?[]:players.slice().sort((a,b)=>count[b.team]*(b.alive||b===you?1:0)-count[a.team]*(a.alive||a===you?1:0));
    const rank=teams?0:order.indexOf(you)+1;
    const teamWin=teams?count[1]>count[2]:false;
    return{mode:o.mode,pct:teams?count[1]/NN*100:G.stats.bestPct,endPct:pct,rank,kills:G.stats.kills,stolen:G.stats.stolen,loops:G.stats.loops,edge:G.stats.edge,surv:G.stats.surv,
      teamWin,won:teams?teamWin:rank===1,blue:count[1]/NN*100,red:count[2]/NN*100,why:G.why};
  };
  G.cashOut=()=>finish('cash');
  G.step=dt=>{
    if(G.over)return;G.t+=dt;
    for(const p of players){
      if(!p.alive){if(p.you&&!teams)continue;p.respawnT-=dt;if(p.respawnT<=0){if(!p.you&&!teams){p.name=names[(Math.random()*names.length)|0];p.hero=botHeroes[(Math.random()*botHeroes.length)|0]}spawn(p)}continue}
      if(p.bot)think(p,dt);
      // turn toward the wanted direction
      let d=p.tang-p.ang;d=Math.atan2(Math.sin(d),Math.cos(d));if(p.bot&&Math.abs(d)>2.4&&p.trail.length)d=Math.abs(d)*p.bot.dir;const tr=(p.you?9:SKILL[p.skill].turn)*dt;p.ang+=Math.max(-tr,Math.min(tr,d));
      let nx=p.x+Math.cos(p.ang)*p.spd*dt,ny=p.y+Math.sin(p.ang)*p.spd*dt;
      const m=.55,onEdge=nx<m+.3||ny<m+.3||nx>N-m-.3||ny>N-m-.3;
      nx=Math.max(m,Math.min(N-m,nx));ny=Math.max(m,Math.min(N-m,ny));
      if(p.you){if(onEdge){G.stats.edgeRun+=dt;G.stats.edge=Math.max(G.stats.edge,G.stats.edgeRun)}else G.stats.edgeRun=0}
      const ox=p.x|0,oy=p.y|0;p.x=nx;p.y=ny;const cx=nx|0,cy=ny|0;
      if(cx!==ox&&cy!==oy){enter(p,idx(cx,oy));if(!p.alive)continue}
      const c=idx(cx,cy);if(c!==p.cell)enter(p,c);
    }
    const pct=count[you.team]/NN*100;if(you.alive)G.stats.bestPct=Math.max(G.stats.bestPct,teams?0:pct);
    if(you.alive)G.stats.surv+=dt;
    for(const f of fx){f.t+=dt;if(f.k==='bit'){f.x+=f.vx*dt;f.y+=f.vy*dt}}
    for(let i=fx.length-1;i>=0;i--)if(fx[i].t>(fx[i].k==='text'?1:.6))fx.splice(i,1);
    while(feed.length&&G.t-feed[0].t>3)feed.shift();
    if(G.timeLimit&&G.t>=G.timeLimit)finish('time');
    if(!teams&&pct>=99)finish('all');
  };
  G.pct=tm=>count[tm]/NN*100;
  G.teamColor=teamColor;

  // --- drawing
  const S=4,land=document.createElement('canvas'),side=document.createElement('canvas');land.width=land.height=side.width=side.height=N*S;
  const lc=land.getContext('2d'),sc=side.getContext('2d');dirty=true;
  function repaint(){
    lc.clearRect(0,0,N*S,N*S);sc.clearRect(0,0,N*S,N*S);
    const cols={};
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=idx(x,y),tm=own[c];if(!tm)continue;
      const inner=x>0&&y>0&&x<N-1&&y<N-1&&own[c-1]===tm&&own[c+1]===tm&&own[c-N]===tm&&own[c+N]===tm;
      (cols[tm]=cols[tm]||[]).push(inner?c:-c-1)}
    for(const tm in cols){const col=teamColor(+tm);
      for(const[ctx,fill]of[[lc,col],[sc,shade(col,-.3)]]){ctx.fillStyle=fill;ctx.beginPath();
        for(const v of cols[tm]){if(v>=0){const x=v%N,y=(v/N)|0;ctx.rect(x*S-.5,y*S-.5,S+1,S+1)}}ctx.fill();
        ctx.beginPath();for(const v of cols[tm]){if(v<0){const c=-v-1,x=c%N,y=(c/N)|0;ctx.moveTo(x*S+S/2+S*.78,y*S+S/2);ctx.arc(x*S+S/2,y*S+S/2,S*.78,0,Math.PI*2)}}ctx.fill()}}
    dirty=false;
  }
  G.draw=(ctx,W,H)=>{
    if(dirty)repaint();
    const focus=you.alive?you:(G.lastFocus||you);G.lastFocus={x:focus.x,y:focus.y};
    const ox=W/2-focus.x*CS,oy=H*.52-focus.y*CS;
    ctx.fillStyle='#cfe9dc';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#f1faf5';ctx.fillRect(ox,oy,N*CS,N*CS);
    // soft dot pattern
    ctx.fillStyle='#dcefe5';const gx0=Math.max(0,Math.floor(-ox/CS/4)*4),gy0=Math.max(0,Math.floor(-oy/CS/4)*4);
    for(let y=gy0;y<Math.min(N,gy0+H/CS+8);y+=4)for(let x=gx0;x<Math.min(N,gx0+W/CS+8);x+=4){ctx.beginPath();ctx.arc(ox+x*CS+CS*2,oy+y*CS+CS*2,2,0,7);ctx.fill()}
    ctx.strokeStyle='#8fc9ad';ctx.lineWidth=6;ctx.strokeRect(ox-3,oy-3,N*CS+6,N*CS+6);
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(side,ox,oy+CS*.38,N*CS,N*CS);ctx.drawImage(land,ox,oy,N*CS,N*CS);
    // trails
    ctx.lineCap='round';ctx.lineJoin='round';
    for(const p of players){if(!p.alive||!p.trail.length)continue;const col=teamColor(p.team);
      ctx.strokeStyle=shade(col,.45);ctx.lineWidth=CS*.78;ctx.beginPath();
      p.trail.forEach((c,k)=>{const x=ox+(c%N+.5)*CS,y=oy+(((c/N)|0)+.5)*CS;k?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.lineTo(ox+p.x*CS,oy+p.y*CS);ctx.stroke()}
    // players
    for(const p of players){if(!p.alive)continue;const x=ox+p.x*CS,y=oy+p.y*CS;if(x<-40||y<-40||x>W+40||y>H+40)continue;
      TT.drawHero(ctx,p.hero,x,y,CS*1.55,p.ang);
      if(p.shield){ctx.strokeStyle='#5ec8ffaa';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,CS*1.35,0,7);ctx.stroke()}
      if(!p.you){ctx.font='800 12px system-ui,sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.strokeText(p.name,x,y-CS*1.5);ctx.fillStyle=shade(teamColor(p.team),-.35);ctx.fillText(p.name,x,y-CS*1.5)}}
    for(const f of fx){const x=ox+f.x*CS,y=oy+f.y*CS;
      if(f.k==='bit'){ctx.globalAlpha=1-f.t/.6;ctx.fillStyle=f.col;ctx.fillRect(x-4,y-4,8,8)}
      else if(f.k==='ring'){ctx.globalAlpha=1-f.t/.6;ctx.strokeStyle=f.col;ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,CS*(1+f.t*6),0,7);ctx.stroke()}
      else{ctx.globalAlpha=1-f.t;ctx.font='900 16px system-ui';ctx.textAlign='center';ctx.fillStyle=f.col;ctx.fillText(f.txt,x,y-CS*2-f.t*20)}
      ctx.globalAlpha=1}
    return{ox,oy};
  };
  G.minimap=(ctx,x,y,r)=>{
    if(dirty)repaint();
    ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle='#ffffffcc';ctx.fill();ctx.clip();
    ctx.drawImage(land,x-r,y-r,r*2,r*2);
    for(const p of players){if(!p.alive)continue;ctx.fillStyle=p.you?'#111':shade(teamColor(p.team),-.4);ctx.beginPath();ctx.arc(x-r+p.x/N*r*2,y-r+p.y/N*r*2,p.you?3.5:2.2,0,7);ctx.fill()}
    ctx.restore();ctx.strokeStyle='#2f8cff66';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();
  };
  G.you=you;
  return G;
};
})();
