/* =====================================================================
   KOTA v8 – tata kota rapi, gedung pelayanan, pekerjaan 3D, bot penjahat
   ===================================================================== */
/* ---------- gedung baru: rumah sakit, hotel, koperasi desa ---------- */
Object.assign(DEF,{
 rumahsakit:{n:'Rumah Sakit',c:{kayu:40,batu:60,besi:20,bahan:50,kas:100},p:16,w:3,h:3,id:'rumahsakit'},
 hotel:{n:'Hotel Pulau Langit',c:{kayu:40,batu:60,besi:20,bahan:60,kas:120},p:20,w:3,h:3,id:'hotel'},
 koperasi:{n:'Koperasi Desa',c:{kayu:30,batu:25,bahan:30,kas:60},p:12,w:3,h:3,id:'koperasi'}});
Object.assign(SC,{rumahsakit:3,hotel:3,koperasi:3});
Object.assign(FNX,{rumahsakit:['🏥','Rumah sakit kota. Dokter & perawat bekerja di sini.',40,'info'],hotel:['🏨','Hotel: tamu menginap dan staf bekerja membawakan koper.',40,'info'],koperasi:['🏪','Koperasi desa: warga bekerja mengangkut dan mengantar barang.',30,'info']});
Object.assign(BC,{rumahsakit:'#ffffff',hotel:'#c8a46a',koperasi:'#4aa86a'});
['koperasi','rumahsakit','hotel'].forEach(t=>{if(!FACS.includes(t))FACS.splice(Math.max(0,FACS.indexOf('damkar')+1),0,t)});
const kSign=(g,txt,col,bg,w,h,x,y,z)=>{const c=document.createElement('canvas');c.width=256;c.height=64;const q=c.getContext('2d');q.fillStyle=bg;q.fillRect(0,0,256,64);q.fillStyle=col;q.font='bold 40px sans-serif';q.textAlign='center';q.fillText(txt,128,46);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(x,y,z);g.add(m);return m};
MK.rumahsakit=(g,i)=>{const W=0xf4f6f8,RD0=0xd8322f;B(g,.94,.42,.7,W,0,.21,-.08);B(g,.5,.7,.5,0xeef2f6,0,.35,-.1);B(g,.52,.04,.52,0x9aa3ab,0,.72,-.1,1);
 for(let r=0;r<2;r++)for(let k=-3;k<=3;k++)B(g,.07,.08,.02,WM,k*.12,.14+r*.18,.275,1);for(const x of[-.14,.14])for(let r=0;r<3;r++)B(g,.07,.08,.02,WM,x,.42+r*.1,.16,1);
 B(g,.2,.05,.02,RD0,0,.58,.152,1);B(g,.05,.2,.02,RD0,0,.58,.153,1);B(g,.36,.05,.3,0x2f7fd0,0,.2,.4,1);B(g,.03,.2,.03,0x555555,-.16,.1,.52,1);B(g,.03,.2,.03,0x555555,.16,.1,.52,1);
 B(g,.26,.01,.26,0x3a3f46,.3,.725,-.1,1);B(g,.16,.012,.03,0xffffff,.3,.73,-.1,1);B(g,.03,.012,.16,0xffffff,.3,.73,-.1,1);
 B(g,.26,.16,.12,0xffffff,-.35,.1,.42,1);B(g,.26,.03,.125,RD0,-.35,.12,.42,1);B(g,.06,.03,.06,0x2f7fd0,-.35,.2,.42,1);kSign(g,'RUMAH SAKIT','#d8322f','#ffffff',.44,.11,0,.66,.153)};
MK.hotel=(g,i)=>{const gd=0xd8b04a;B(g,.72,1.05,.6,0xe8dcc8,0,.525,-.1);B(g,.76,.05,.64,gd,0,1.07,-.1,1);B(g,.3,.1,.3,0x8a1a2a,0,1.14,-.1,1);
 for(let r=0;r<7;r++)for(let k=-2;k<=2;k++){B(g,.08,.07,.02,r%3==1&&k%2?0xffe38a:WM,k*.13,.2+r*.13,.205,1)}for(const s of[-1,1])B(g,.04,1.0,.04,gd,s*.37,.5,.21,1);
 B(g,.56,.05,.3,0x8a1a2a,0,.13,.36,1);B(g,.03,.14,.03,gd,-.24,.07,.5,1);B(g,.03,.14,.03,gd,.24,.07,.5,1);B(g,.22,.12,.02,0x3a2a1a,0,.07,.2,1);kSign(g,'HOTEL','#ffe38a','#5a1020',.4,.1,0,.97,.205);
 B(g,.18,.08,.3,0x222222,-.38,.04,.35,1);B(g,.16,.04,.1,gd,.36,.05,.42,1)};
MK.koperasi=(g,i)=>{const G2=0x2f7a4a;B(g,.92,.36,.6,0xe8d8a8,0,.18,-.12);B(g,.96,.06,.66,G2,0,.39,-.12,1);B(g,.62,.3,.26,0xfff3d0,0,.15,.3);for(let k=0;k<6;k++)B(g,.1,.04,.3,k%2?0xffffff:G2,-.25+k*.1,.32,.3,1);
 B(g,.36,.14,.02,WM,0,.17,.44,1);B(g,.2,.2,.02,0x3a2a1a,.35,.1,.2,1);kSign(g,'KOPERASI','#ffffff','#2f7a4a',.5,.11,0,.46,.2);
 for(let k=0;k<4;k++)B(g,.1,.1,.1,0xc9a15f,-.38+(k%2)*.1,.05+(k>>1)*.1,.42,1);B(g,.24,.14,.14,G2,.38,.09,.42,1);B(g,.12,.1,.14,0xffffff,.31,.14,.42,1)};
/* ---------- denah kota: baris bangunan menghadap jalan keliling, Jalan Niaga di jalan raya ---------- */
const kRound=v=>Math.round(v);
function kSide(s,ring,outer,sd){const lo=kRound(CX-ring-.5+.5),hi=kRound(CX+ring),out=[];const a0=lo+1,a1=hi-s,step=s+1;
 for(let a=a0;a<=a1;a+=step){let x,y;
  if(sd=='N'){x=a;y=outer?lo-s:lo+1}else if(sd=='S'){x=a;y=outer?hi+1:hi-s}else if(sd=='W'){y=a;x=outer?lo-s:lo+1}else{y=a;x=outer?hi+1:hi-s}
  out.push([x,y])}
 const c=CX-(s-1)/2;return out.sort((p,q)=>(Math.abs((sd=='N'||sd=='S'?p[0]:p[1])-c)-Math.abs((sd=='N'||sd=='S'?q[0]:q[1])-c)))}
const KRINGS=[9.5,21.5,32.5,44.5,56.5];
const KPREF={_g:[[9.5,1,'N'],[21.5,0,'N'],[9.5,1,'W'],[9.5,1,'E']],_k:[[9.5,1,'W'],[21.5,0,'W'],[9.5,1,'E'],[21.5,0,'E']],_n:[[9.5,1,'S'],[21.5,0,'S'],[9.5,1,'E'],[9.5,1,'W']],_i:[[21.5,1,'E'],[21.5,0,'E'],[21.5,1,'W']],_r:[[21.5,1,'W'],[21.5,1,'E'],[21.5,1,'N'],[21.5,1,'S']],_h:[[21.5,1,'NSEW'],[32.5,0,'NSEW'],[32.5,1,'NSEW'],[44.5,0,'NSEW'],[44.5,1,'NSEW'],[56.5,0,'NSEW']]};
const KGRP={balaikota:'_g',kantordesa:'_g',polisi:'_g',damkar:'_g',balaidesa:'_g',gudang:'_g',puskesmas:'_k',rumahsakit:'_k',sekolah:'_k',perpus:'_k',univ:'_k',bank:'_n',supermarket:'_n',mall:'_n',hotel:'_n',koperasi:'_n',pasar:'_n',pasartrad:'_n',masjid:'_i',gereja:'_i',taman:'_r',lapangan:'_r',stadion:'_r',rumah:'_h',tanahpribadi:'_h'};
const kBad=(x,y)=>inForest(x,y)||inQuarry(x,y)||inFarm(x,y);
const KCACHE={};
function kCands(tp){if(KCACHE[tp])return KCACHE[tp];const d=DEF[tp],s=Math.max(d.w,d.h);let out=[];
 if(tp=='kavling'||tp=='warung'){ /* Jalan Niaga: kavling berderet di kiri-kanan jalan raya, antar jalan keliling */
  const roads=[0].concat(KRINGS.filter(r=>r>=21.5)).map(r=>r),pos=[];
  for(const dir of[-1,1]){let prev=CX+dir*(9.5);for(const R of[21.5,32.5,44.5,56.5]){const r1=CX+dir*R,lo=Math.min(prev,r1)+1,hi=Math.max(prev,r1)-1;prev=r1;
    for(let a=Math.ceil(lo)+ (dir<0?0:1);a+s<=hi+1;a+=s){const along=a;for(const side of[-1,1]){const off=side<0?kRound(CX-1.5)-s+1:kRound(CX+1.5);pos.push([off,along]);pos.push([along,off])}}}}
  out=pos.map(p=>[kRound(p[0]),kRound(p[1])]);out.sort((a,b)=>Math.hypot(a[0]-CX,a[1]-CX)-Math.hypot(b[0]-CX,b[1]-CX))}
 else{const grp=KPREF[KGRP[tp]];if(!grp)return KCACHE[tp]=null;for(const[ring,outer,sides]of grp)for(const sd of sides)out=out.concat(kSide(s,ring,!!outer,sd))}
 return KCACHE[tp]=out}
function planSlot(tp){try{if(!DEF[tp]||typeof S=='undefined'||!S)return null;const c=kCands(tp);if(!c)return null;const d=DEF[tp];
 for(const[x,y]of c){if(x<0||y<0||x+d.w>N||y+d.h>N||kBad(x,y))continue;if(!fits(x,y,d.w,d.h)||vilIn(x,y,d.w,d.h))continue;
  if(tp=='rumah'||tp=='tanahpribadi'||tp=='kavling'){/* beri jarak 1 petak dari bangunan lain agar rapi */}
  return[x,y]}}catch(e){console.error('planSlot',e)}return null}
/* ---------- kavling: tidak boleh berhenti membuka lahan, tampil papan "DIJUAL" ---------- */
function landInit(){if(!OWNER||typeof S=='undefined'||!S||!S.bs)return;S.land=S.land||{};delete S.noKav;const lots=S.bs.filter(b=>b.t=='kavling').length,want=Math.min(60,S.pop>=3?8+Math.floor(S.pop/2):0);if(lots>=want)return;let n=0;
 while(lots+n<want&&n<4){const p=slot('kavling');if(!p)break;const b=addB('kavling',p[0],p[1],true);b.sk='free|';S.land[p[0]+'_'+p[1]]={o:'',pr:0,rt:0,rb:'',ru:0,bt:''};n++}
 if(n){log('🟩 '+n+' kavling tanah baru dibuka di Jalan Niaga','#9ff59a');try{save()}catch(_){}}}
/* ---------- rencana induk: bangun pusat kota langsung (Pak Bani) ---------- */
const KCIVIC=['balaikota','polisi','damkar','puskesmas','rumahsakit','bank','koperasi','hotel','masjid','gereja','sekolah','pasar','supermarket','perpus'];
function kotaStatus(){return KCIVIC.map(t=>({t,n:DEF[t].n,ada:S.bs.some(b=>b.t==t&&b.st=='done'),b:S.bs.find(b=>b.t==t)}))}
function kotaInstan(){if(!OWNER){toast('Khusus Pak Bani');return}let n=0;for(const t of KCIVIC){if(S.bs.some(b=>b.t==t))continue;const p=slot(t);if(!p)continue;const b=addB(t,p[0],p[1],true);n++}
 if(n){log('🏙️ '+n+' gedung pusat kota dibangun sesuai rencana','#ffd36a');try{save();landInit();ghKick()}catch(_){}}toast(n?'🏙️ '+n+' gedung dibangun':'Semua gedung inti sudah ada');kotaMenu()}
function kotaMenu(){const L=kotaStatus(),ok=L.filter(x=>x.ada).length,kv=S.bs.filter(b=>b.t=='kavling').length,pl=S.bs.filter(b=>b.t=='tanahpribadi').length;
 hmSub('🏙️ Rencana Kota',`<div class="rw tot"><span>Gedung inti</span><b>${ok}/${L.length}</b></div>`+L.map(x=>`<div class="rw"><span>${FNX[x.t]?FNX[x.t][0]:'🏛️'} ${x.n}<small>${x.ada?'Sudah berdiri':x.b?'Sedang dibangun':'Belum dibangun'}</small></span>${x.b?`<button onclick="lihatLot(${x.b.x},${x.b.y})">Lihat</button>`:'<span></span>'}</div>`).join('')+`<div class="rw"><span>🟩 Kavling Jalan Niaga<small>warung, kos, kafe, dll</small></span><b>${kv}</b></div><div class="rw"><span>🏡 Tanah pribadi warga</span><b>${pl}</b></div>`+(OWNER?'<button class="btn" onclick="kotaInstan()">🏙️ Bangun semua gedung inti sekarang</button>':'<small>Gedung dibangun warga sesuai jumlah penduduk. Pak Bani bisa mempercepat lewat menu ini.</small>')+'<small>Pemerintahan di utara • Kesehatan & sekolah di barat • Niaga & hotel di selatan • Ibadah di timur • Rumah warga di cincin luar • Kavling berderet di Jalan Niaga.</small>','plan')}
/* ---------- MODE KERJA 3D: karakter dikendalikan joystick, tugas berupa titik di dunia (tahan AKSI) ---------- */
const KC={on:false,job:null,earn:0,done:0,jx:0,jy:0,act:false,near:null,work:0,carry:null,t0:0,hud:0,rest:null,hg:null},KT=[],KB=[],KF=[];
let KID=0;const kTim={crim:90,fire:200,pas:120,cus:15};
const kV=()=>ME&&ME.v&&S.vil.includes(ME.v)?ME.v:null;
const kEn=()=>ME&&ME.en!=null?ME.en:100;
(()=>{const st=document.createElement('style');st.textContent=`
#kjc{position:absolute;inset:0;z-index:40;display:none;pointer-events:none;font-family:inherit}#kjc.on{display:block}
#kjc>*{pointer-events:auto;touch-action:none;user-select:none}
#kjh{position:absolute;left:2.5cqw;top:23cqw;right:16cqw;background:#0d1b3acc;color:#fff;border-radius:3cqw;padding:1.6cqw 2.6cqw;font-size:3cqw;line-height:1.35;pointer-events:none}
#kjh b{color:#ffe14d}#kjh .en{display:inline-block;width:22cqw;height:2.2cqw;background:#ffffff33;border-radius:2cqw;vertical-align:middle;overflow:hidden}#kjh .en i{display:block;height:100%;background:linear-gradient(90deg,#ff5a5a,#ffd36a,#4cff6a)}
#kjs{position:absolute;left:4cqw;bottom:20cqw;width:26cqw;height:26cqw;border-radius:50%;background:#ffffff26;border:.6cqw solid #ffffff66}
#kjk{position:absolute;left:50%;top:50%;width:11cqw;height:11cqw;margin:-5.5cqw;border-radius:50%;background:#ffffffcc;box-shadow:0 .6cqw 2cqw #0006}
#kja{position:absolute;right:5cqw;bottom:22cqw;width:22cqw;height:22cqw;border-radius:50%;border:.8cqw solid #fff;background:radial-gradient(circle,#ffb020,#e8761a);color:#fff;font-size:3.2cqw;font-weight:800;line-height:1.1;box-shadow:0 1cqw 3cqw #0006}
#kja.rdy{background:radial-gradient(circle,#4cff6a,#1fa84a);animation:kjp .8s infinite}#kja.dis{opacity:.55;filter:grayscale(.6)}
@keyframes kjp{50%{transform:scale(1.07)}}
#kjc .sm{position:absolute;top:13.5cqw;border:0;border-radius:3cqw;padding:2cqw 3cqw;font-size:3cqw;background:#0d1b3acc;color:#fff}
#kjx{left:2.5cqw;top:13.5cqw}#kjr{left:26cqw;top:13.5cqw}
#kjar{position:absolute;left:50%;top:44cqw;width:9cqw;height:9cqw;margin-left:-4.5cqw;font-size:7cqw;text-align:center;line-height:9cqw;color:#ffe14d;text-shadow:0 0 2cqw #000;pointer-events:none;transition:transform .12s}
#kjrest{position:absolute;inset:0;z-index:55;display:none;align-items:center;justify-content:center;background:#050b1ccc;color:#fff;text-align:center;flex-direction:column;gap:3cqw;font-size:4cqw}#kjrest.on{display:flex}
#kjrest .zz{font-size:16cqw;animation:kjz 2s infinite}@keyframes kjz{50%{transform:translateY(-3cqw);opacity:.6}}
#kjrest .en{width:60cqw;height:4cqw;background:#ffffff33;border-radius:3cqw;overflow:hidden}#kjrest .en i{display:block;height:100%;background:linear-gradient(90deg,#ffd36a,#4cff6a)}#kjrest button{border:0;border-radius:4cqw;padding:3cqw 8cqw;font-size:4cqw;background:#2f8fe8;color:#fff}`;document.head.appendChild(st)})();
function kjUI(){if($('kjc'))return;const c=document.createElement('div');c.id='kjc';c.innerHTML='<div id="kjh"></div><div id="kjs"><i id="kjk"></i></div><button id="kja">TAHAN<br>AKSI</button><button class="sm" id="kjx">✔ Selesai</button><button class="sm" id="kjr">🏠 Istirahat</button><div id="kjar">▲</div>';(typeof fr!='undefined'&&fr?fr:document.body).appendChild(c);
 const r=document.createElement('div');r.id='kjrest';r.innerHTML='<div class="zz">💤</div><b id="kjrt">Beristirahat…</b><div class="en"><i id="kjrb" style="width:0"></i></div><button onclick="kjBangun()">⏰ Bangun</button>';(typeof fr!='undefined'&&fr?fr:document.body).appendChild(r);
 const base=$('kjs'),kn=$('kjk');let pid=null;const R=base.clientWidth?base.clientWidth/2:60;
 const mvj=e=>{const b=base.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const m=Math.hypot(dx,dy),lim=b.width/2||60;if(m>lim){dx=dx/m*lim;dy=dy/m*lim}KC.jx=dx/lim;KC.jy=dy/lim;kn.style.transform='translate('+dx+'px,'+dy+'px)'};
 base.onpointerdown=e=>{pid=e.pointerId;try{base.setPointerCapture(pid)}catch(_){}mvj(e)};base.onpointermove=e=>{if(e.pointerId==pid)mvj(e)};
 const up=e=>{pid=null;KC.jx=KC.jy=0;kn.style.transform='none'};base.onpointerup=up;base.onpointercancel=up;
 const a=$('kja');a.onpointerdown=e=>{KC.act=true;try{a.setPointerCapture(e.pointerId)}catch(_){}};const ua=()=>{KC.act=false};a.onpointerup=ua;a.onpointercancel=ua;a.onlostpointercapture=ua;
 $('kjx').onclick=()=>kjSelesai();$('kjr').onclick=()=>kjIstirahat()}
/* ---------- gerak karakter pemain ---------- */
function ctlStep(v,dt,t,u,g,p){let jx=KC.jx,jy=KC.jy;const m=Math.hypot(jx,jy);let mv=false,w=0;const lel=kEn();
 if(m>.12){const fx=tg.x-cam.position.x,fz=tg.z-cam.position.z,fl=Math.hypot(fx,fz)||1,f0=fx/fl,f1=fz/fl,r0=-f1,r1=f0,dx=(r0*jx-f0*jy)/m,dz=(r1*jx-f1*jy)/m,sp=SPD*1.25*(u.spd||1)*Math.min(1,m)*(lel<=0?.6:1)*dt;
  const tryM=(ax,az)=>{const nx=p.x+ax,nz=p.z+az,cx=cellOf(nx),cy=cellOf(nz);if(cx<0||cy<0||cx>=N||cy>=N||blk[cx][cy])return false;p.x=nx;p.z=nz;return true};
  if(!tryM(dx*sp,dz*sp)){if(!tryM(dx*sp,0))tryM(0,dz*sp)}mv=true;g.rotation.y=Math.atan2(dx,dz);w=Math.sin(t*10+v.ph)*.7;u.L[0].rotation.x=w;u.L[1].rotation.x=-w;u.A[0].rotation.x=-w;u.A[1].rotation.x=w}
 else{u.L[0].rotation.x=u.L[1].rotation.x=0;u.A[0].rotation.x=u.A[1].rotation.x=0}
 u.A[0].rotation.z=u.A[1].rotation.z=0;
 if(KC.work){const a=Math.sin(t*13)*.9;if(KC.work=='swing'){u.A[1].rotation.x=-1.6+a;u.A[0].rotation.x=-.5}else if(KC.work=='spray'){u.A[0].rotation.x=u.A[1].rotation.x=-1.5}else if(KC.work=='cuff'){u.A[0].rotation.x=-1.2;u.A[1].rotation.x=-1.2+a*.3}else{u.A[1].rotation.x=-1.2+a*.5;u.A[0].rotation.x=-.8}}
 if(KC.carry&&KC.carry.m){u.A[0].rotation.x=u.A[1].rotation.x=-1.3}
 if(u.fx)for(const f of u.fx)f(t,mv,w);p.y=(mv?Math.abs(w)*.04:0)+(u.lift?u.lift+Math.sin(t*2.2)*.03:0);v.lb.material.opacity=1;v.lb.visible=true}
/* ---------- seragam ---------- */
const KHAT=(g,c,k)=>{if(k=='helm'){B(g,.36,.14,.36,c,0,.77,0,1);B(g,.4,.03,.4,c,0,.7,0,1);B(g,.1,.05,.02,0xffffff,0,.77,.19,1)}else if(k=='cap'){B(g,.34,.1,.34,c,0,.74,0,1);B(g,.3,.03,.16,c,0,.71,.2,1);B(g,.07,.05,.02,0xffd36a,0,.75,.18,1)}else if(k=='straw'){B(g,.5,.03,.5,0xd8b868,0,.72,0,1);B(g,.3,.12,.3,0xe8cc7a,0,.78,0,1)}else{B(g,.36,.12,.36,c,0,.76,0,1);B(g,.4,.03,.4,c,0,.7,0,1)}};
function kUni(on){if(!ME)return;const j=on&&KJB[on];ME._uni=j?j.uni:null;KC.hg=null;try{kusTerap(1)}catch(e){console.error(e)}}
function kHatCek(){const v=kV();if(!v||!KC.on)return;if(KC.hg!==v.g){KC.hg=v.g;const j=KJB[KC.job];if(j&&j.hat){const hg=new THREE.Group();KHAT(hg,j.hat[0],j.hat[1]);v.g.add(hg)}}}
/* ---------- tugas di dunia ---------- */
const kGlowT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const kSpr=(col,s,op)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:kGlowT,color:col,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:op==null?1:op}));m.scale.set(s,s,1);return m};
const kBar=c=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({color:c,depthTest:false,transparent:true}));m.renderOrder=11;m.scale.set(1.2,.14,1);return m};
function kTask(o){const t=Object.assign({prog:0,r:1.7,need:1.5,col:0xffe14d,em:'❗',label:'Tugas',x:0,z:0},o);t.id=++KID;const g=new THREE.Group();g.position.set(t.x,0,t.z);
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,3,10,1,true),new THREE.MeshBasicMaterial({color:t.col,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}));beam.position.y=1.5;g.add(beam);
 const ring=new THREE.Mesh(new THREE.RingGeometry(.9,1.05,28),new THREE.MeshBasicMaterial({color:t.col,transparent:true,opacity:.8,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.06;g.add(ring);
 const lb=label(t.em+' '+t.label,'#fff',2.4);lb.position.y=3.3;g.add(lb);const bg=kBar(0x222222),fg=kBar(0x4cff6a);bg.position.set(0,2.85,0);fg.position.set(-.6,2.85,0);fg.scale.x=.001;g.add(bg);g.add(fg);
 t.g=g;t.ring=ring;t.fg=fg;t.beam=beam;dyn.add(g);KT.push(t);return t}
function kTaskDel(t){const i=KT.indexOf(t);if(i>=0)KT.splice(i,1);try{dyn.remove(t.g)}catch(_){}}
function kTaskClear(f){KT.slice().forEach(t=>{if(!f||f(t))kTaskDel(t)})}
const kCellW=(cx,cy)=>[wx(cx),wx(cy)];
function kPerimW(b,from){const q=perim(b,from||[b.x,b.y+b.h])||[b.x,b.y+b.h];return kCellW(q[0],q[1])}
function kPay(base,xp,lab){const L=lvl(),pay=Math.max(500,Math.round(base*(1+(L-1)*.03)/100)*100);swAdd(pay,'Kerja 3D: '+lab);xpAdd(xp,true);KC.earn+=pay;KC.done++;ME.en=Math.max(0,kEn()-2);meSave();try{fl('+'+rp(pay),'#ffe14d')}catch(_){}}
/* ---------- bot ---------- */
function kBot(role,x,z,uni,txt,col,sp){const look=Object.assign({},newLook('bot'+(++KID)),uni||{});const g=mkChar(look);g.scale.setScalar(look.sc||1);g.position.set(x,0,z);const lb=label(txt,col||'#fff',2.3);lb.position.set(0,1.45,0);g.add(lb);dyn.add(g);
 const b={role,g,lb,u:g.userData,path:[],sp:sp||2.2,ph:Math.random()*6,tm:0};KB.push(b);return b}
function kBotDel(b){const i=KB.indexOf(b);if(i>=0)KB.splice(i,1);try{dyn.remove(b.g)}catch(_){}}
function kGo(b,cx,cy){const p=b.g.position,sx=cl(cellOf(p.x),0,N-1),sy=cl(cellOf(p.z),0,N-1);if(blk[sx][sy]){const q=nearestFree(sx,sy);p.x=wx(q[0]);p.z=wx(q[1])}const r=astar(cl(cellOf(p.x),0,N-1),cl(cellOf(p.z),0,N-1),cx,cy);b.path=r||[];return !!r}
function kBotStep(b,dt,t){const p=b.g.position,u=b.u;let mv=false;if(b.path.length){const q=b.path[0],dx=q[0]-p.x,dz=q[1]-p.z,d=Math.hypot(dx,dz),st=b.sp*dt;mv=true;if(d>.001){const k=Math.min(d,st)/d;p.x+=dx*k;p.z+=dz*k;b.g.rotation.y=Math.atan2(dx,dz)}if(d<=st+.001)b.path.shift()}
 const w=mv?Math.sin(t*10+b.ph)*.7:0;u.L[0].rotation.x=w;u.L[1].rotation.x=-w;u.A[0].rotation.x=-w;u.A[1].rotation.x=w;if(b.sit){u.A[0].rotation.x=u.A[1].rotation.x=-.4}}
/* ---------- daftar pekerjaan 3D ---------- */
const KNO=['pusat','tugu','monumen','tanahpribadi','kavling'];
const kBlds=()=>S.bs.filter(b=>b.st=='done'&&!KNO.includes(b.t));
const KCD=new Map();
const KJB={
 polisi:{n:'Polisi',ic:'👮',need:['polisi'],uni:{shirt:0x2a4a8a,pants:0x1c2a4a},hat:[0x1c2a4a,'cap'],tip:'Patroli! Kalau ada 🦹 buron, kejar dan TAHAN tombol AKSI di dekatnya.',init:()=>{kTim.crim=Math.min(kTim.crim,10)}},
 pemadam:{n:'Pemadam Kebakaran',ic:'🧑‍🚒',need:['damkar'],uni:{shirt:0xc8322f,pants:0x2a2a30},hat:[0xffd21a,'helm'],tip:'Kalau ada 🔥 api di gedung, lari ke titik oranye dan TAHAN AKSI untuk menyemprot.',init:()=>{kTim.fire=Math.min(kTim.fire,8);KF.forEach(f=>kFireTask(f))}},
 dokter:{n:'Dokter & Perawat',ic:'🩺',need:['puskesmas','rumahsakit'],uni:{shirt:0xf4f6f8,pants:0x6aa8d8},hat:[0xffffff,'cap'],tip:'Temui pasien 🤒 dan TAHAN AKSI untuk merawat.',init:()=>{kTim.pas=Math.min(kTim.pas,6);KB.filter(b=>b.role=='pas').forEach(kPasTask)}},
 teller:{n:'Teller Bank',ic:'🏦',need:['bank'],uni:{shirt:0x20345a,pants:0x20202a},hat:null,tip:'Layani nasabah 💳 yang datang ke bank (TAHAN AKSI).',init:()=>{kTim.cus=2}},
 koperasi:{n:'Petugas Koperasi',ic:'📦',need:['koperasi'],uni:{shirt:0x3aa86a,pants:0x3a3a42},hat:[0x2f7a4a,'cap'],tip:'Angkat 📦 dari koperasi (TAHAN AKSI), lalu antar ke titik tujuan.',init:()=>{for(let i=0;i<2;i++)kCrate()}},
 hotel:{n:'Staf Hotel',ic:'🧳',need:['hotel'],uni:{shirt:0x8a1a2a,pants:0x2a2a30},hat:[0x8a1a2a,'cap'],tip:'Ambil 🧳 koper tamu lalu antar ke pintu kamar hotel.',init:()=>{kGuest()}},
 pengurus:{n:'Pengurus Ibadah',ic:'🧹',need:['masjid','gereja'],uni:{shirt:0xf4f6f8,pants:0x4a4a52},hat:[0xf4f6f8,'cap'],tip:'Bersihkan 🧹 area tempat ibadah (TAHAN AKSI di tiap titik).',init:()=>{kSweep(4)}},
 petani:{n:'Petani',ic:'🌾',need:['ladang'],uni:{shirt:0x3aa84a,pants:0x6b4a2a},hat:[0xe8cc7a,'straw'],tip:'Panen 🌾 di ladang: dekati titik dan TAHAN AKSI.',init:()=>kResFill()},
 penebang:{n:'Penebang Kayu',ic:'🪓',need:[],uni:{shirt:0xc8322f,pants:0x3a3a42},hat:[0xc8322f,'cap'],tip:'Tebang 🌳: dekati titik di hutan dan TAHAN AKSI.',init:()=>kResFill()},
 penambang:{n:'Penambang Batu',ic:'⛏️',need:[],uni:{shirt:0xe8b923,pants:0x3a3a42},hat:[0xe8b923,'helm'],tip:'Pecahkan 🪨 di tambang: TAHAN AKSI di titik.',init:()=>kResFill()},
 nelayan:{n:'Nelayan',ic:'🎣',need:[],uni:{shirt:0x2f7fd0,pants:0x3a3a42},hat:[0x2f7fd0,'cap'],tip:'Pancing 🐟 di tepi danau: TAHAN AKSI di titik.',init:()=>kResFill()}};
const KRES={petani:['panen','Hasil panen','🌾'],penebang:['kayu','Kayu','🌳'],penambang:['batu','Batu','🪨'],nelayan:['ikan','Ikan','🐟']};
function kjSyarat(k){const j=KJB[k];if(!j)return'Pekerjaan tidak ada';if(j.need.length&&!j.need.some(t=>cntD(t)))return'Butuh bangunan: '+j.need.map(t=>DEF[t].n).join(' / ');if(kEn()<8)return'Kamu kelelahan. Istirahat dulu (tombol 😴)';return''}
function kjMenu(){if(!ME){kartu(1);return}const v=kV();hmSub('🎮 Kerja 3D',(KC.on?`<div class="rw tot"><span>${KJB[KC.job].ic} Sedang: ${KJB[KC.job].n}</span><b>${rp(KC.earn)}</b></div><button class="btn" onclick="hm(0);kjSelesai()">✔ Akhiri shift</button>`:'')+`<div class="rw"><span>⚡ Energi<small>turun saat bekerja, pulih saat istirahat</small></span><b>${Math.round(kEn())}%</b></div><button onclick="kjIstirahat()">😴 Pulang & istirahat di rumah</button><small>Pilih pekerjaan, lalu kendalikan karakter dengan joystick dan TAHAN tombol AKSI di titik tugas. Ada penjahat bot yang harus ditangkap polisi!</small>`+
 Object.entries(KJB).map(([k,j])=>{const m=kjSyarat(k);return m?`<button class="gr" onclick="toast('🔒 ${m.replace(/'/g,'')}')">🔒 ${j.ic} ${j.n}<br><small>${m}</small></button>`:`<button onclick="kjMulai('${k}')">${j.ic} ${j.n}</button>`}).join(''),'kj')}
const KMAP={polisi:'polisi',damkar:'pemadam',puskesmas:'dokter',rumahsakit:'dokter',bank:'teller',koperasi:'koperasi',hotel:'hotel',masjid:'pengurus',gereja:'pengurus',ladang:'petani'};
function kjBtn(b){const k=KMAP[b.t];if(!k||b.st!='done')return'';const m=kjSyarat(k);return`<button class="btn" onclick="kjMulai('${k}')">🎮 Kerja di sini: ${KJB[k].n}</button>`+(m?`<small>${m}</small>`:'')}
function kjMulai(k){const j=KJB[k];if(!j)return;if(!ME){kartu(1);return}const v=kV();if(!v){toast('Karakter belum muncul di peta');return}const m=kjSyarat(k);if(m){toast('🔒 '+m);return}
 try{hm(0);kerja(0)}catch(_){}if(KC.on)kjSelesai(true);if(KC.rest)kjBangun();if(v.inside)keluarRumah(v);kjUI();KC.on=true;KC.job=k;KC.earn=0;KC.done=0;KC.t0=Date.now();KC.walkHome=null;v.ctl=true;v.path=[];v.act=null;v.sit=null;v.bench=null;v.wait=99;
 $('kjc').classList.add('on');kUni(k);followV=v;follow=true;auto=false;rad=13;ph=1.12;toast(j.ic+' '+j.tip);try{j.init(v)}catch(e){console.error(e)}}
function kjSelesai(quiet){if(!KC.on)return;const v=kV();KC.on=false;KC.act=false;KC.work=0;kTaskClear();KB.filter(b=>b.role=='cus'||b.role=='tamu').forEach(kBotDel);KB.forEach(b=>{b.task=null});KF.forEach(f=>{f.task=null});
 if(KC.carry&&KC.carry.m&&v)try{v.g.remove(KC.carry.m)}catch(_){}KC.carry=null;if(v){v.ctl=false;v.wait=1;v.path=[]}$('kjc').classList.remove('on');kUni(null);
 if(!quiet){try{msAdd('kerja');msAdd('jenis',KC.job)}catch(_){}toast('✅ Shift selesai • '+KC.done+' tugas • '+rp(KC.earn))}meSave()}
/* ---------- tugas per pekerjaan ---------- */
function kRand(a){return a[Math.random()*a.length|0]}
function kSweep(n){const b=kRand(S.bs.filter(x=>(x.t=='masjid'||x.t=='gereja')&&x.st=='done'));if(!b)return;const cells=[];for(let i=-1;i<=b.w;i++)for(let j=-1;j<=b.h;j++){if(i>=0&&i<b.w&&j>=0&&j<b.h)continue;const a=b.x+i,c=b.y+j;if(a>=0&&c>=0&&a<N&&c<N&&!blk[a][c])cells.push([a,c])}
 for(let k=0;k<n&&cells.length;k++){const q=cells.splice(Math.random()*cells.length|0,1)[0];kTask({x:wx(q[0]),z:wx(q[1]),need:1.4,r:1.5,col:0x9fd8ff,em:'🧹',label:'Bersihkan',anim:'swing',done:t=>{kPay(600,6,'Membersihkan '+DEF[b.t].n);setTimeout(()=>{if(KC.on&&KC.job=='pengurus')kSweep(1)},800)}})}}
function kCrate(){const b=S.bs.find(x=>x.t=='koperasi'&&x.st=='done');if(!b)return;const p=kPerimW(b,[b.x+Math.random()*b.w|0,b.y+b.h]);
 kTask({x:p[0]+(Math.random()-.5)*1.6,z:p[1]+(Math.random()-.5)*1.6,need:1,r:1.7,col:0xc9a15f,em:'📦',label:'Angkat barang',anim:'tend',done:t=>kBawa('📦',t,'Mengantar barang',['pasar','supermarket','warung','hotel','bank','pasartrad'])})}
function kGuest(){const b=S.bs.find(x=>x.t=='hotel'&&x.st=='done');if(!b)return;const p=kPerimW(b,[b.x+1,b.y+b.h]);const g=kBot('tamu',p[0]+(Math.random()-.5),p[1]+(Math.random()-.5),{shirt:0xd8a8c8,pants:0x3a3a52},'🧳 Tamu','#ffd36a',1);
 g.task=kTask({x:g.g.position.x,z:g.g.position.z,need:1,r:1.7,col:0xffd36a,em:'🧳',label:'Ambil koper',anim:'tend',done:t=>{kBotDel(g);kBawa('🧳',t,'Mengantar koper',['hotel'],true)}})}
function kBawa(em,t,lab,types,hotel){const v=kV();if(!v)return;KC.carry={m:null,lab};const m=new THREE.Group();B(m,.3,.24,.3,hotel?0x8a1a2a:0xc9a15f,0,1.0,0,1);v.g.add(m);KC.carry.m=m;
 let L=S.bs.filter(b=>b.st=='done'&&types.includes(b.t));if(hotel){const hb=L[0];if(hb){const side=[hb.x-1,hb.y+(hb.h>>1)];const q=blk[side[0]]&&!blk[side[0]][side[1]]?side:[hb.x+hb.w,hb.y+(hb.h>>1)];L=[Object.assign({},hb,{px:wx(q[0]),pz:wx(q[1])})]}}if(!L.length){L=kBlds()}
 const b=kRand(L),p=b.px!=null?[b.px,b.pz]:kPerimW(b,[cellOf(v.g.position.x),cellOf(v.g.position.z)]);
 kTask({x:p[0],z:p[1],need:.7,r:1.9,col:0x4cff6a,em:'📍',label:'Antar ke '+DEF[b.t].n,anim:'tend',done:t=>{try{v.g.remove(KC.carry.m)}catch(_){}KC.carry=null;kPay(1000,10,lab);setTimeout(()=>{if(KC.on&&KC.job=='koperasi')kCrate();if(KC.on&&KC.job=='hotel')kGuest()},900)}})}
function kResFill(){const k=KC.job,R=KRES[k];if(!R)return;const v=kV();if(!v)return;const px=cellOf(v.g.position.x),py=cellOf(v.g.position.z);let L=[];
 if(k=='petani')L=S.bs.filter(b=>b.t=='ladang'&&b.st=='done').map(b=>[b.x+b.w/2-.5,b.y+b.h/2-.5]);else{const nm={penebang:'kayu',penambang:'batu',nelayan:'makanan'}[k];L=(NODE[nm]||[]).map(n=>[n[0],n[1]])}
 const now=Date.now();L=L.filter(n=>!(KCD.get(n[0]+'_'+n[1])>now)&&!KT.some(t=>t.key==n[0]+'_'+n[1])).map(n=>[Math.hypot(n[0]-px,n[1]-py),n]).sort((a,b)=>a[0]-b[0]).slice(0,Math.max(0,3-KT.length));
 for(const[,n]of L){const key=n[0]+'_'+n[1];kTask({key,x:wx(n[0]),z:wx(n[1]),need:k=='nelayan'?2.2:1.6,r:2.4,col:k=='nelayan'?0x6ad0ff:0xffe14d,em:R[2],label:k=='petani'?'Panen':k=='nelayan'?'Memancing':k=='penebang'?'Tebang':'Pecahkan',anim:k=='nelayan'?'tend':'swing',
  done:t=>{ME.inv=ME.inv||{};ME.inv[R[0]]=(ME.inv[R[0]]|0)+1;KCD.set(key,Date.now()+30000);kPay(500,5,KJB[k].n);try{burst(t.g.position,0xffffff)}catch(_){}setTimeout(()=>{if(KC.on&&KC.job==k)kResFill()},500)}})}}
/* ---------- penjahat, polisi bot, kebakaran, pasien, nasabah ---------- */
function kSpawnCrim(){if(KB.filter(b=>b.role=='crim').length>=2)return;const L=kBlds();if(!L.length)return;const tg=kRand(L),a=Math.random()*6.28,q=nearestFree(Math.round(CX+Math.cos(a)*48),Math.round(CX+Math.sin(a)*48));
 const b=kBot('crim',wx(q[0]),wx(q[1]),{shirt:0x2a2a30,pants:0x15151a},'🦹 Buron','#ff5a5a',2.4);B(b.g,.3,.1,.02,0x111111,0,.58,.14,1);b.st='sneak';b.tgt=tg;b.age=0;const pq=perim(tg,[q[0],q[1]]);if(!pq||!kGo(b,pq[0],pq[1])){kBotDel(b);return}
 log('🚨 Ada buron mendekati '+DEF[tg.t].n+'!','#ff9a7a');try{fl('🚨 Buron!','#ff5a5a')}catch(_){}if(KC.on&&KC.job=='polisi')kCrimTask(b)}
function kCrimTask(b){if(b.task)return;b.task=kTask({x:b.g.position.x,z:b.g.position.z,need:1.4,r:1.9,col:0xff3a3a,em:'🦹',label:'Tangkap!',anim:'cuff',upd:t=>{t.x=b.g.position.x;t.z=b.g.position.z;t.g.position.set(t.x,0,t.z)},done:t=>kArrest(b,true)})}
function kArrest(b,byMe){if(b.st=='caught')return;b.st='caught';b.path=[];try{burst(b.g.position,0x6ad0ff)}catch(_){}drawLabel(b.lb,'⛓️ Tertangkap','#6ad0ff');if(b.task){kTaskDel(b.task);b.task=null}log(byMe?'👮 Buron berhasil kamu tangkap!':'👮 Polisi menangkap buron','#6ad0ff');if(byMe)kPay(1300,14,'Menangkap buron');setTimeout(()=>kBotDel(b),1600);KB.filter(x=>x.role=='cop'&&x.tgt===b).forEach(c=>setTimeout(()=>kBotDel(c),1600))}
function kCrimStep(b,dt){b.age+=dt;if(b.st=='sneak'){if(!b.path.length){b.st='steal';b.tm=2.8;const s=kSpr(0xffd36a,.6);s.position.y=1.8;b.g.add(s);b.spk=s}}
 else if(b.st=='steal'){b.tm-=dt;b.u.A[1].rotation.x=-1.2;if(b.tm<=0){if(b.spk){b.g.remove(b.spk);b.spk=null}if(OWNER)S.kas=Math.max(0,S.kas-3);log('🦹 Buron mencuri dari '+DEF[b.tgt.t].n+'! Kas desa berkurang','#ff5a5a');b.st='flee';b.sp=2.7;const a=Math.random()*6.28,q=nearestFree(Math.round(CX+Math.cos(a)*50),Math.round(CX+Math.sin(a)*50));kGo(b,q[0],q[1]);if(KC.on&&KC.job=='polisi')kCrimTask(b)}}
 else if(b.st=='flee'){const pl=KC.on&&KC.job=='polisi';if(!b.cop&&(!pl||(b.copT=(b.copT||0)+dt)>40)){const pb=S.bs.find(x=>x.t=='polisi'&&x.st=='done'),q=pb?perim(pb,[pb.x,pb.y]):[Math.round(CX-7),Math.round(CX+7)];const c=kBot('cop',wx(q[0]),wx(q[1]),{shirt:0x2a4a8a,pants:0x1c2a4a},'👮 Polisi','#7fb8ff',pb?3.4:2);KHAT(c.g,0x1c2a4a,'cap');c.tgt=b;b.cop=c}
  if(!b.path.length||b.age>130){log('🦹 Buron kabur dari kota…','#ff9a7a');if(b.task){kTaskDel(b.task);b.task=null}KB.filter(x=>x.role=='cop'&&x.tgt===b).forEach(kBotDel);kBotDel(b)}}}
function kCopStep(c,dt){const b=c.tgt;if(!b||!KB.includes(b)||b.st=='caught'){c.path=[];return}c.cd=(c.cd||0)-dt;if(c.cd<=0){c.cd=.9;kGo(c,cl(cellOf(b.g.position.x),0,N-1),cl(cellOf(b.g.position.z),0,N-1))}if(Math.hypot(c.g.position.x-b.g.position.x,c.g.position.z-b.g.position.z)<1.1)kArrest(b,false)}
function kSpawnFire(){if(KF.length)return;const L=kBlds();if(!L.length)return;const b=kRand(L),c=b.g.position,H=(b.h||2)*.9+.4,f={b,age:0,sp:[],task:null};
 for(let i=0;i<8;i++){const s=kSpr(i%2?0xffb020:0xff5a1a,.9,.9);s.position.set(c.x+(Math.random()-.5)*b.w*.5,H,c.z+(Math.random()-.5)*b.h*.5);dyn.add(s);f.sp.push(s)}KF.push(f);log('🔥 Kebakaran di '+DEF[b.t].n+'!','#ff7a2a');try{fl('🔥 Kebakaran!','#ff7a2a')}catch(_){}if(KC.on&&KC.job=='pemadam')kFireTask(f)}
function kFireTask(f){if(f.task||!kV())return;const v=kV(),p=kPerimW(f.b,[cellOf(v.g.position.x),cellOf(v.g.position.z)]);f.task=kTask({x:p[0],z:p[1],need:2.6,r:2.3,col:0xff7a2a,em:'🔥',label:'Padamkan!',anim:'spray',aim:[f.b.g.position.x,f.b.g.position.z],done:t=>kFireOut(f,1)})}
function kFireOut(f,mode){const i=KF.indexOf(f);if(i<0)return;KF.splice(i,1);f.sp.forEach(s=>dyn.remove(s));if(f.task){kTaskDel(f.task);f.task=null}
 if(mode==1){log('🧯 Api berhasil kamu padamkan!','#7fd8ff');kPay(1100,12,'Memadamkan api')}else if(mode==2){if(OWNER)S.kas=Math.max(0,S.kas-4);log('🔥 '+DEF[f.b.t].n+' rusak terbakar! Bangun/tambah Pemadam Kebakaran','#ff5a5a')}else log('🧯 Api dipadamkan regu pemadam','#7fd8ff')}
function kFireStep(f,dt,t){f.age+=dt;f.sp.forEach((s,i)=>{s.material.opacity=.5+.4*Math.sin(t*9+i);s.scale.setScalar(.7+.3*Math.sin(t*7+i));s.position.y+=Math.sin(t*5+i)*.004});const pl=KC.on&&KC.job=='pemadam',lim=pl?85:(cntD('damkar')?45:85);if(f.age>lim)kFireOut(f,(!pl&&cntD('damkar'))?0:2)}
function kSpawnPas(){if(KB.filter(b=>b.role=='pas').length>=2)return;const hs=S.bs.filter(b=>b.t=='rumah'&&b.st=='done'),h=hs.length?kRand(hs):null,q=h?(perim(h,[h.x,h.y])||[h.x,h.y+h.h]):nearestFree(Math.round(CX+6),Math.round(CX+8));
 const b=kBot('pas',wx(q[0]),wx(q[1]),{shirt:0xcfe8cf,pants:0x8aa0c0},'🤒 Sakit','#9ff59a',1.2);b.age=0;b.st='sick';b.sit=1;log('🤒 Seorang warga jatuh sakit','#9ff59a');if(KC.on&&KC.job=='dokter')kPasTask(b)}
function kPasTask(b){if(b.task||b.st!='sick')return;b.task=kTask({x:b.g.position.x,z:b.g.position.z,need:2.2,r:1.9,col:0x4cff9a,em:'🩺',label:'Rawat pasien',anim:'tend',done:t=>kPasCure(b,true)})}
function kPasCure(b,byMe){b.st='cured';b.sit=0;drawLabel(b.lb,'😊 Sembuh','#9ff59a');if(b.task){kTaskDel(b.task);b.task=null}if(byMe){kPay(900,10,'Merawat pasien');log('🩺 Pasien sembuh berkat kamu','#9ff59a')}else log('🩺 Pasien sembuh dirawat tenaga medis','#9ff59a');setTimeout(()=>kBotDel(b),1500)}
function kSpawnCus(){const b=S.bs.find(x=>x.t=='bank'&&x.st=='done');if(!b||KB.filter(x=>x.role=='cus').length>=3)return;const p=kPerimW(b,[b.x+1,b.y+b.h]);
 const c=kBot('cus',p[0]+(Math.random()-.5)*1.2,p[1]+(Math.random()-.5)*1.2,{shirt:kRand([0xd8a8c8,0xa8c8d8,0xc8d8a8]),pants:0x3a3a52},'💳 Nasabah','#9fd8ff',1);c.st='wait';c.task=kTask({x:c.g.position.x,z:c.g.position.z,need:1.6,r:1.8,col:0x6ad0ff,em:'💳',label:'Layani nasabah',anim:'tend',done:t=>{c.st='leave';c.tm=6;c.task=null;const q=nearestFree(Math.round(CX+(Math.random()-.5)*30),Math.round(CX+(Math.random()-.5)*30));kGo(c,q[0],q[1]);kPay(700,8,'Melayani nasabah')}})}
function kEvents(dt,t){if(typeof S=='undefined'||!S||!S.bs||!S.bs.length)return;
 if((kTim.crim-=dt)<=0){kTim.crim=(KC.on&&KC.job=='polisi')?40:110+Math.random()*90;if(S.pop>=6||(KC.on&&KC.job=='polisi'))kSpawnCrim()}
 if((kTim.fire-=dt)<=0){kTim.fire=(KC.on&&KC.job=='pemadam')?35:220+Math.random()*140;if(S.pop>=8||(KC.on&&KC.job=='pemadam'))kSpawnFire()}
 if((kTim.pas-=dt)<=0){kTim.pas=(KC.on&&KC.job=='dokter')?25:140+Math.random()*100;if(S.pop>=10||(KC.on&&KC.job=='dokter'))kSpawnPas()}
 if(KC.on&&KC.job=='teller'&&(kTim.cus-=dt)<=0){kTim.cus=14;kSpawnCus()}
 for(const b of KB.slice()){if(b.role=='crim')kCrimStep(b,dt);else if(b.role=='cop')kCopStep(b,dt);else if(b.role=='pas'){b.age+=dt;if(b.st=='sick'){if(!(KC.on&&KC.job=='dokter')&&(cntD('puskesmas')||cntD('rumahsakit'))&&b.age>70)kPasCure(b,false);else if(b.age>170){if(b.task){kTaskDel(b.task);b.task=null}kBotDel(b)}}}
  else if(b.role=='cus'&&b.st=='leave'){b.tm-=dt;if(b.tm<=0)kBotDel(b)}}
 for(const f of KF.slice())kFireStep(f,dt,t)}
/* ---------- bingkai per frame: tugas, progres, semprotan, HUD, istirahat ---------- */
const KSP={pool:null,dyn:null,emit:0};let kHudT=0,kUIok=false;
function kSprayStep(dt){if(!KSP.pool||KSP.dyn!==dyn){KSP.dyn=dyn;KSP.pool=[];for(let i=0;i<14;i++){const m=kSpr(0x7fd8ff,.3,.9);m.visible=false;dyn.add(m);KSP.pool.push({m,life:0})}}
 for(const s of KSP.pool){if(s.life>0){s.life-=dt;const k=1-s.life/.55;s.m.position.set(s.x0+(s.x1-s.x0)*k,.9+Math.sin(k*Math.PI)*1.1,s.z0+(s.z1-s.z0)*k);if(s.life<=0)s.m.visible=false}}}
function kSpray(v,tk,dt){if(!KSP.pool)return;KSP.emit-=dt;if(KSP.emit<=0){KSP.emit=.04;const s=KSP.pool.find(x=>x.life<=0);if(s){const p=v.g.position,a=tk.aim;s.life=.55;s.x0=p.x;s.z0=p.z;s.x1=a[0]+(Math.random()-.5)*.6;s.z1=a[1]+(Math.random()-.5)*.6;s.m.visible=true}}}
function kHud(best,bd){const j=KJB[KC.job],h=$('kjh');if(!h||!j)return;const en=Math.round(kEn());
 h.innerHTML=`${j.ic} <b>${j.n}</b> • ${KC.done} tugas • <b>${rp(KC.earn)}</b><br>⚡ <span class="en"><i style="width:${en}%"></i></span> ${en}%${en<=0?' <b style="color:#ff8a8a">kelelahan!</b>':''}<br>${best?(best.em+' '+best.label+' • '+Math.round(bd*1.5)+' m'):'<small>Menunggu tugas… keliling kota</small>'}`;
 const a=$('kja');a.className=KC.near?'rdy':'dis';a.innerHTML=KC.near?('TAHAN<br>'+String(KC.near.label).split(' ')[0].toUpperCase()):'TAHAN<br>AKSI';
 const ar=$('kjar'),v=kV();if(best&&v&&bd>1.8){const fx=tg.x-cam.position.x,fz=tg.z-cam.position.z,fl=Math.hypot(fx,fz)||1,f0=fx/fl,f1=fz/fl,dx=best.x-v.g.position.x,dz=best.z-v.g.position.z,dl=Math.hypot(dx,dz)||1,ux=dx/dl,uz=dz/dl;ar.style.display='block';ar.style.transform='rotate('+Math.round(Math.atan2(ux*(-f1)+uz*f0,ux*f0+uz*f1)*180/Math.PI)+'deg)'}else ar.style.display='none'}
function kjFrame(dt,t){if(!kUIok){kjUI();kUIok=true}
 if(KC.dynRef!==dyn){KC.dynRef=dyn;KT.length=0;KB.length=0;KF.length=0;KSP.pool=null;if(KC.on){KC.on=false;KC.act=false;KC.work=0;KC.carry=null;const e=$('kjc');if(e)e.classList.remove('on');if(ME)ME._uni=null}KC.rest=null;const r=$('kjrest');if(r)r.classList.remove('on')}
 for(const b of KB.slice())kBotStep(b,dt,t);kEvents(dt,t);kSprayStep(dt);if(KC.rest)kRestStep(dt);
 if(KC.walkHome){const v=kV();if(!v)KC.walkHome=null;else if(!v.path.length){const b=KC.walkHome;KC.walkHome=null;kjMasuk(v,b)}}
 if(!KC.on)return;const v=kV();if(!v){kjSelesai(true);return}kHatCek();
 const p=v.g.position;let best=null,bd=1e9;for(const tk of KT){if(tk.upd)tk.upd(tk);tk.d=Math.hypot(tk.x-p.x,tk.z-p.z);if(tk.d<bd){bd=tk.d;best=tk}tk.ring.rotation.z=t}
 const near=KT.filter(x=>x.d<=x.r).sort((a,b)=>a.d-b.d)[0]||null;KC.near=near;
 if(near&&KC.act){KC.work=near.anim||'swing';near.prog+=dt/(near.need*(kEn()<=0?2:1));near.fg.scale.x=Math.max(.001,near.prog*1.2);near.fg.position.x=-.6+near.prog*.6;if(KC.work=='spray'&&near.aim)kSpray(v,near,dt);
  if(near.prog>=1){KC.work=0;try{near.done&&near.done(near)}catch(e){console.error(e)}kTaskDel(near)}}
 else KC.work=0;
 for(const tk of KT)if(!(tk===near&&KC.act)&&tk.prog>0){tk.prog=Math.max(0,tk.prog-dt*.6);tk.fg.scale.x=Math.max(.001,tk.prog*1.2);tk.fg.position.x=-.6+tk.prog*.6}
 if((kHudT-=dt)<=0){kHudT=.25;kHud(best,bd)}}
/* ---------- pulang & istirahat ---------- */
function kjIstirahat(){const v=kV();if(!ME||!v){toast('Karakter belum muncul');return}try{hm(0);kerja(0)}catch(_){}if(KC.on)kjSelesai(true);if(KC.rest)return;let b=null;try{b=rumahMilik()}catch(_){}if(!b||b.st!='done')b=S.bs.find(x=>x.t=='hotel'&&x.st=='done')||null;
 if(!b){toast('🏡 Belum punya rumah atau hotel untuk istirahat');return}if(v.inside)keluarRumah(v);v.ctl=false;v.path=[];v.sit=null;v.act='kjrest';v.wait=999;const q=perim(b,[cellOf(v.g.position.x),cellOf(v.g.position.z)]);followV=v;follow=true;auto=false;rad=15;ph=1.1;
 if(!q||!goTo(v,q[0],q[1])){kjMasuk(v,b);return}KC.walkHome=b;toast('🚶 Menuju '+(b.t=='hotel'?'hotel':'rumah')+' untuk istirahat…')}
function kjMasuk(v,b){if(b.t=='hotel'){if((ME.sw|0)<500){toast('💰 Menginap butuh Rp500 SWP');v.wait=1;return}swAdd(-500,'Menginap di hotel')}
 v.inside=true;v.insideT=Infinity;v.g.visible=false;v.face=b;v.path=[];v.act=null;const z=label('💤 Zzz','#fff',1.8);z.position.set(b.g.position.x,2.9+(b.t=='hotel'?1.5:0),b.g.position.z);dyn.add(z);KC.rest={b,z};const r=$('kjrest');if(r)r.classList.add('on');const tt=$('kjrt');if(tt)tt.textContent=b.t=='hotel'?'Menginap di hotel…':'Beristirahat di rumah…'}
function kRestStep(dt){ME.en=Math.min(100,kEn()+dt*(KC.rest.b.t=='hotel'?7:5));const e=$('kjrb');if(e)e.style.width=Math.round(kEn())+'%';if(kEn()>=100)kjBangun()}
function kjBangun(){const r=KC.rest;if(!r)return;KC.rest=null;try{dyn.remove(r.z)}catch(_){}const e=$('kjrest');if(e)e.classList.remove('on');const v=kV();if(v){v.face=r.b;v.inside=true;keluarRumah(v);v.wait=1;v.ctl=false}meSave();toast('☀️ Segar kembali! Energi '+Math.round(kEn())+'%')}
