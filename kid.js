// Paddle Idols: Story 1, levels 1-33. HIDDEN until the Gemini art is cut in: open index.html?kid to try.
// Each thing below is a plain block for now; `art` names the picture that will replace it.
(()=>{
const R=Math.random,TAU=Math.PI*2;
const THEMES=[
 ['Tour Bus Ambush',[['Flying Speakers','Speaker cases tumble down the road at you.'],['Runaway Couch','The band couch slides from side to side.'],['Hit the Brakes','The driver brakes and everything lurches.']]],
 ['Neon City Chase',[['Scooter Swarm','Paparazzi scooters tear across the road.'],['Camera Bike','A camera crew hunts the ball.'],['Falling Neon','Neon signs crash down and block your shot.']]],
 ['Fan Mall Frenzy',[['Shop Windows','Smash a window for an extra ball.'],['Merch Trolleys','Knock the merch trolleys out of your way.'],['Glass Lift','A lift rises and drops through the middle.']]],
 ['Mud Festival',[['Deep Ruts','Ruts drag the ball down their track.'],['Giant Beach Ball','The crowd\'s giant ball rolls across the field.'],['Pyro Pads','Hit a pad and the ball takes off.']]],
 ['Coaster Video Shoot',[['Loop the Loop','The loop swings the ball round.'],['Big Drop','The ball races down the drop.'],['Runaway Car','A coaster car rattles around its track.']]],
 ['Award Night Crash',[['Falling Lights','Stage lights crash down and pile into walls.'],['Spinning Stage','A spinning catwalk swats the ball.'],['Drum Ring','A ring of drums circles the middle.']]],
 ['Harbour Getaway',[['Wakes','Rolling wakes shove the ball sideways.'],['Ramp Jumps','Ramps launch the ball over the middle.'],['Paparazzi Boat','A camera boat cuts across your path.']]],
 ['Billboard Heights',[['Swinging Girder','A girder swings across the beam.'],['The Gap','Fall down the gap and the ball drops back anywhere.'],['Crane Hook','The hook grabs the ball and flings it.']]],
 ['Dance Battle Cage',[['Closing Cage','The cage walls squeeze in.'],['Flying Mics','Rivals hurl mic stands into the ring.'],['Laser Ropes','The laser ropes fire the ball back faster.']]],
 ['Studio on Fire',[['Falling Beams','Burning beams crash down and stay there.'],['Fire Floor','Cross the flames and the ball catches fire.'],['Smoke Out','Smoke swallows the ball.']]],
 ['Final Showdown',[['Backup Dancers','Two dancers guard the middle.'],['Ace Attacks','Ace charges at every shot.'],['The High Note','Every hit makes the ball bigger and faster.']]]];
const base=ARENAS.length;
for(const[name,vars]of THEMES)ARENAS.push({name,theme:'pk',bg:0x2a1c30,floor:0x3a3444,line:0xffd97a,rival:0xd8403a,speed:8,need:0,vars:vars.map(([n,d])=>[n,d+'|First to 5 wins.',[n.toUpperCase()+'!','HERE WE GO']])});
SND_AS.pk='site';

let M=null;
function block(w,d,color,h=.8){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color}));m.position.y=h/2;table.add(m);return m}
function disc(r,color,op=.5){const m=new THREE.Mesh(new THREE.CircleGeometry(r,24),new THREE.MeshBasicMaterial({color,transparent:true,opacity:op,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.04;table.add(m);return m}
// a solid thing: round (r) or a bar (w,d). `move(o,t,dt)` sets its place; `hit(o,b)` runs on contact.
function thing(art,o){const t=Object.assign({art,x:0,z:0,on:true,t:0},o);t.m=t.r?block(t.r*1.7,t.r*1.7,t.c,t.r*1.2):block(t.w,t.d,t.c);M.things.push(t);return t}
function zone(art,o){const z=Object.assign({art,x:0,z:0,t:0,on:true},o);z.m=z.r?disc(z.r,z.c,z.op):disc(1,z.c,z.op);if(!z.r){z.m.geometry=new THREE.PlaneGeometry(z.w,z.d)}M.zones.push(z);return z}
function remove(list,o){gone(o.m);const i=list.indexOf(o);if(i>=0)list.splice(i,1)}
const every=(s,fn)=>M.timers.push({left:s*.7,s,fn});
const speedOf=b=>Math.hypot(b.vx,b.vz);
function aim(b,a,s=speedOf(b),end=Math.sign(b.vz)||1){turnBall(b,a,s,end);b.read=R()<.25?1.6:0}
const heading=b=>Math.atan2(b.vx,Math.abs(b.vz));
function boost(b,k,max=17){const s=speedOf(b),n=Math.min(max,s*k);b.vx*=n/s;b.vz*=n/s}

const BUILD_LEVEL=[
// 1 Truck Jump
()=>every(1.6,()=>{if(M.things.length<4)thing('box',{r:.55,c:0xb07a3a,x:(R()-.5)*7,z:-6,move(o,dt){o.z+=dt*2.6;o.m.rotation.y+=dt*3;return o.z<6}})}),
()=>thing('sofa',{w:3.2,d:1,c:0x7a3fb0,move(o){o.x=Math.sin(o.t*.9)*3.2;return true}}),
()=>every(5,()=>{say('BRAKES!',.8);sfx('crack');M.lurch=.9;M.dir=R()<.5?-1:1}),
// 2 Freeway Chase
()=>every(1.3,()=>{const d=R()<.5?-1:1;thing('bike',{r:.5,c:0x222222,x:-d*6,z:(R()-.5)*7,move(o,dt){o.x+=d*dt*7;return Math.abs(o.x)<6.2}})}),
()=>thing('sidecar',{r:.75,c:0x2255aa,move(o,dt){const b=balls[0];if(b){o.x+=Math.sign(b.m.position.x-o.x)*dt*2.2;o.z+=(Math.max(-3,Math.min(3,b.m.position.z))-o.z)*dt*.6}return true}}),
()=>every(3,()=>{if(M.things.length<3)thing('sign',{w:2.2,d:.5,c:0x1f8f4a,x:(R()-.5)*6,z:(R()-.5)*6,life:7,move(o){return o.t<o.life}})}),
// 3 Mall Smash
()=>{for(const x of[-W+.3,W-.3])for(const z of[-3,0,3])thing('window',{w:.5,d:2,c:0x9fe8ff,x,z,hit(o){remove(M.things,o);say('SMASH!',.6);sfx('crack');burst(o.m.position.clone(),0xbdf2ff);if(balls.length<3)addBall(R()<.5?1:-1,0,0)}})},
()=>{for(const x of[-2.5,0,2.5])thing('trolley',{r:.6,c:0xc0c8d0,x,vx:0,vz:0,hit(o,b){o.vx=b.vx*.6;o.vz=b.vz*.3},move(o,dt){o.x+=o.vx*dt;o.z+=o.vz*dt;o.vx*=.98;o.vz*=.98;if(Math.abs(o.x)>W-.7){o.vx*=-1;o.x=Math.sign(o.x)*(W-.7)}o.z=Math.max(-4,Math.min(4,o.z));return true}})},
()=>thing('lift',{w:2.6,d:2.6,c:0x66c8d8,move(o){o.on=Math.sin(o.t*1.3)>0;o.m.position.y=o.on?.4:-.7;return true}}),
// 4 Monster Trucks
()=>{for(const x of[-2.6,2.6])zone('rut',{w:1.4,d:11,x,c:0x2a1608,op:.7,ball(z,b,h){b.vx+=(z.x-b.m.position.x)*h*14}})},
()=>thing('tyre',{r:1.1,c:0x151515,move(o,dt){o.x=Math.sin(o.t*.8)*3.6;o.z=Math.sin(o.t*.37)*3;o.m.rotation.y+=dt*4;return true}}),
()=>{for(const[x,z]of[[-2.5,2],[2.5,-2],[0,0]])zone('nitro',{r:.9,x,z,c:0xff8a00,enter(z,b){boost(b,1.35);sfx('spin');say('NITRO!',.4)}})},
// 5 Rollercoaster
()=>{zone('loop',{r:3,c:0x3a7bff,op:.25,ball(z,b,h){const s=speedOf(b),end=Math.sign(b.vz)||1;turnBall(b,heading(b)+Math.sin(M.T*1.1)*h*2.4,s,end)}})},
()=>zone('drop',{w:2*W,d:5,c:0x66ddff,op:.2,enter(z,b){boost(b,1.4)},leave(z,b){boost(b,1/1.4)}}),
()=>thing('car',{r:.8,c:0xd82a2a,move(o){const a=o.t*1.4;o.x=Math.cos(a)*3.2;o.z=Math.sin(a)*2.6;return true}}),
// 6 Demolition Derby
()=>every(3.2,()=>{if(M.things.length>=4)remove(M.things,M.things[0]);thing('wreck',{w:1.8,d:.9,c:0x8a5a2a,x:(R()-.5)*7,z:(R()-.5)*6});sfx('crack')}),
()=>thing('spinner',{w:4.2,d:.7,c:0xe0c020,spin:1.8}),
()=>{for(let i=0;i<6;i++)thing('tyres',{r:.45,c:0x101010,move(o){const a=o.t*.9+i*TAU/6;o.x=Math.cos(a)*2.4;o.z=Math.sin(a)*2.4;return true}})},
// 7 Speedboat Escape
()=>{for(const s of[1,-1])zone('wake',{w:2*W,d:1.3,c:0xffffff,op:.3,move(z){z.z=s*((z.t*1.7)%10-5)},ball(z,b,h){b.vx+=s*h*9}})},
()=>{for(const x of[-2.4,2.4])zone('ramp',{r:.9,x,c:0xc89050,op:.8,enter(z,b){b.kAir=.55;boost(b,1.15);sfx('spin')}});thing('rock',{r:.9,c:0x666a70})},
()=>thing('patrol',{w:2.4,d:1,c:0x2b3a55,move(o){o.x=Math.sin(o.t*1.3)*3.4;o.z=Math.sin(o.t*.55)*3.5;return true}}),
// 8 Skyscraper Crane
()=>thing('girder',{w:4,d:.6,c:0xc8402a,move(o){const a=Math.sin(o.t*1.4)*1.1;o.angle=a;o.x=Math.sin(a)*2.5;o.z=Math.cos(a)*2-2;return true}}),
()=>zone('gap',{r:1.2,c:0x000000,op:.9,enter(z,b){const s=speedOf(b),end=Math.sign(b.vz)||1;b.m.position.x=(R()-.5)*7;b.m.position.z=-end*2.5;aim(b,(R()-.5)*1.2,s,end);sfx('miss');say('WHOA!',.4)}}),
()=>zone('hook',{r:.8,c:0xffc400,op:.8,move(z){z.x=Math.sin(z.t*1.2)*3.5},enter(z,b){aim(b,(R()-.5)*2.2,Math.min(15,speedOf(b)*1.2));sfx('gong')}}),
// 9 Cage Night
()=>{for(const s of[-1,1])thing('cage',{w:.4,d:12,c:0x999999,move(o){const k=.5-.5*Math.cos(o.t*.7);o.x=s*(W-.1-k*1.9);return true}})},
()=>every(1.8,()=>{const x=(R()-.5)*7,z=(R()-.5)*6,mark=zone('mark',{r:.7,x,z,c:0xff3030,op:.4});M.after.push([1,()=>{remove(M.zones,mark);thing('chair',{r:.6,c:0x8a8f99,x,z,move:o=>o.t<2.5});sfx('crack')}])}),
()=>{M.ropes=1.22},
// 10 Dojo on Fire
()=>every(3.5,()=>{if(M.things.length>=4)remove(M.things,M.things[0]);thing('beam',{w:2.4,d:.55,c:0x4a1d0a,x:(R()-.5)*6,z:(R()-.5)*6,angle:(R()-.5)*1.2});burst(new THREE.Vector3(0,.6,0),0xff7a20);sfx('crack')}),
()=>{for(const[x,z]of[[-2.6,-1.5],[2.6,1.5],[0,0]])zone('flame',{r:1,x,z,c:0xff5a10,enter(z,b){if(!b.kHot){b.kHot=true;boost(b,1.4);b.m.scale.setScalar(1.25)}}})},
()=>{for(const x of[-2.2,2.2])zone('smoke',{r:2,x,c:0x777777,op:.92,move(z){z.z=Math.sin(z.t*.6+(z.x>0?3:0))*3},enter(z,b){b.m.visible=false},leave(z,b){b.m.visible=true}})},
// 11 Last Stand
()=>{for(const s of[-1,1])thing('goon',{w:1.3,d:.5,c:0x111111,z:s*1.6,cool:0,hit(o){o.cool=3},move(o,dt){o.cool=Math.max(0,o.cool-dt);o.on=!o.cool;o.m.visible=o.on;const b=balls[0];if(b)o.x+=Math.sign(b.m.position.x-o.x)*Math.min(Math.abs(b.m.position.x-o.x),dt*2.4);return true}})},
()=>thing('ace',{w:2.2,d:.7,c:0xd8d8e8,cool:0,hit(o){o.cool=2.5},move(o,dt){o.cool=Math.max(0,o.cool-dt);o.on=!o.cool;o.m.visible=o.on;const b=balls[0];const tx=b&&!o.cool?b.m.position.x:0,tz=b&&!o.cool?Math.max(-4,Math.min(1,b.m.position.z)):-3;o.x+=(tx-o.x)*dt*1.6;o.z+=(tz-o.z)*dt*1.6;return true}}),
()=>{M.grow=true}];

window.KID={base,
 setup(){M=null;if(A.theme!=='pk')return;M={T:0,things:[],zones:[],timers:[],after:[],lurch:0,last:new Map()};BUILD_LEVEL[(level-base)*3+vari]()},
 step(dt){if(!M||A.theme!=='pk')return;M.T+=dt;M.lurch-=dt;
  if(state==='play'){for(const t of M.timers)if((t.left-=dt)<=0){t.left=t.s;t.fn()}
   for(const a of[...M.after])if((a[0]-=dt)<=0){M.after.splice(M.after.indexOf(a),1);a[1]()}}
  for(const o of[...M.things]){o.t+=dt;if(o.move&&!o.move(o,dt)){remove(M.things,o);continue}if(o.spin)o.angle=o.t*o.spin;o.m.position.x=o.x;o.m.position.z=o.z;if(o.angle!==undefined)o.m.rotation.y=o.angle}
  for(const z of M.zones){z.t+=dt;if(z.move)z.move(z,dt);z.m.position.x=z.x;z.m.position.z=z.z}},
 ball(b,h){if(!M||A.theme!=='pk'||state!=='play')return;const q=b.m.position;
  if(M.lurch>0){b.vx+=M.dir*h*10}
  if(b.kAir>0){b.kAir-=h;q.y=.45+Math.sin(Math.max(0,b.kAir)/.55*Math.PI)*2;return}
  for(const o of M.things){if(!o.on)continue;let did=false;
   if(o.r)did=bounceOff(b,o.x,o.z,o.r+.3);
   else{const a=o.angle||0,c=Math.cos(a),s=Math.sin(a),dx=q.x-o.x,dz=q.z-o.z,u=dx*c-dz*s,v=dx*s+dz*c,hw=o.w/2+.25,hd=o.d/2+.25;
    if(Math.abs(u)<hw&&Math.abs(v)<hd){let vu=b.vx*c-b.vz*s,vv=b.vx*s+b.vz*c,nu=u,nv=v;
     if(hw-Math.abs(u)<hd-Math.abs(v)){nu=Math.sign(u||1)*hw;if(vu*nu<0){vu=-vu;did=true}}else{nv=Math.sign(v||1)*hd;if(vv*nv<0){vv=-vv;did=true}}
     q.x=o.x+nu*c+nv*s;q.z=o.z-nu*s+nv*c;b.vx=vu*c+vv*s;b.vz=-vu*s+vv*c;
     if(did){const sp=speedOf(b);if(Math.abs(b.vz)<sp*.35){b.vz=(Math.sign(b.vz)||1)*sp*.35;b.vx=Math.sign(b.vx)*sp*.94}sfx('wall')}}}
   if(did){b.read=R()<.2?1.6:0;if(o.hit){o.hit(o,b)}break}}
  const inside=M.last.get(b)||new Set();M.last.set(b,inside);
  for(const z of[...M.zones]){const hit=z.r?Math.hypot(q.x-z.x,q.z-z.z)<z.r:Math.abs(q.x-z.x)<z.w/2&&Math.abs(q.z-z.z)<z.d/2;
   if(hit){if(!inside.has(z)){inside.add(z);if(z.enter)z.enter(z,b)}if(z.ball)z.ball(z,b,h)}else if(inside.has(z)){inside.delete(z);if(z.leave)z.leave(z,b)}}
  if(M.ropes&&Math.abs(q.x)>W-.6&&!b.kRope){b.kRope=true;boost(b,M.ropes,15);sfx('spin')}else if(Math.abs(q.x)<W-1.2)b.kRope=false;
  if(M.grow){const end=Math.sign(b.vz);if(b.kEnd&&end!==b.kEnd){b.kHits=Math.min(8,(b.kHits||0)+1);boost(b,1.05,15);b.m.scale.setScalar(1+b.kHits*.11)}b.kEnd=end}
  // never let a push leave a ball crawling sideways
  const s=speedOf(b);if(Math.abs(b.vz)<s*.35){b.vz=(Math.sign(b.vz)||1)*s*.35;b.vx=Math.sign(b.vx)*Math.min(Math.abs(b.vx),s*.94)}}};
})();
