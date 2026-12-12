/* =====================================================================
   TOKO PREMIUM PULAU LANGIT (v7) – semua produk dibeli dengan Diamond.
   Berjalan di atas sistem lama: ME.dm (Diamond), ME.bp/ME.sk (skin), hadir (online), perintah bertanda tangan.
   ===================================================================== */
const PRM_TABS=[['skin','👤','Skin'],['rumah','🏠','Rumah'],['kend','🚗','Kendaraan'],['furn','🛋️','Furnitur'],['dekor','⛲','Dekorasi'],['gelar','🏅','Gelar'],['vip','👑','VIP'],['pet','🐾','Pet'],['efek','✨','Efek'],['aksesori','🪄','Aksesori']];
const PRM_MULTI={furn:5,dekor:6},PRM_SL=['rumah','tema','papan','ride','pet','gerak','nama','partikel','aura','tongkat','gelar','badge','datang','koleksi'];
const PRM_TRYSL=['ride','pet','gerak','nama','partikel','aura','tongkat','gelar','koleksi'];
const prmTierOf=p=>p<=150?'common':p<=250?'rare':p<=450?'epic':p<=900?'legend':'mythic';
/* id, tab, slot, nama, harga Diamond, ikon, deskripsi, [tier] */
const PRM0=[
['r_modern','rumah','rumah','Rumah Modern',300,'🏢','Rumah kaca & beton minimalis dengan atap datar dan carport.'],
['r_sultan','rumah','rumah','Rumah Sultan',800,'🕌','Rumah berkubah emas dengan menara dan lengkung pintu mewah.'],
['r_villa','rumah','rumah','Villa Premium',1200,'🏝️','Villa dua lantai dengan balkon, kolam renang, dan pohon palem.'],
['r_bangsawan','rumah','rumah','Rumah Bangsawan',1500,'🏛️','Mansion berpilar putih dengan atap mansard dan taman depan.'],
['r_istana','rumah','rumah','Istana Pulau Langit',2500,'🏰','Istana megah bermenara dengan bendera dan gerbang emas.','mythic'],
['t_cyber','rumah','tema','Tema Rumah Cyberpunk',350,'🌃','Garis neon cyan–magenta mengelilingi rumahmu.'],
['t_sakura','rumah','tema','Tema Rumah Sakura',350,'🌸','Pohon sakura dan kelopak merah muda di sekitar rumah.'],
['t_kerajaan','rumah','tema','Tema Rumah Kerajaan',350,'🚩','Panji merah, finial emas, dan pilar gerbang batu.'],
['t_salju','rumah','tema','Tema Rumah Salju',350,'⛄','Atap bersalju, pohon cemara, dan manusia salju.'],
['pn_neon','rumah','papan','Papan Nama Neon',350,'💡','Papan nama pribadi bercahaya neon di depan rumah.'],
['pn_emas','rumah','papan','Papan Nama Emas',350,'🥇','Papan nama berbingkai emas dengan kilau bergerak.'],
['pn_mythic','rumah','papan','Papan Nama Mythic',350,'🌈','Papan nama berwarna pelangi yang berganti warna.','mythic'],
['v_motorsport','kend','ride','Motor Sport',200,'🏍️','Motor sport merah, jalan 2x lebih cepat.'],
['v_motorklasik','kend','ride','Motor Klasik',350,'🛵','Motor klasik krem dengan lampu bulat, jalan 1,5x lebih cepat.'],
['v_mobilsultan','kend','ride','Mobil Sultan',600,'🚘','Mobil terbuka hitam berhias emas.'],
['v_mobilsport','kend','ride','Mobil Sport',800,'🏎️','Mobil sport rendah warna kuning dengan spoiler.'],
['v_limo','kend','ride','Limousine Emas',1000,'🚙','Limousine panjang hitam dengan garis emas.'],
['awan','kend','ride','Awan Terbang',900,'☁️','Awan empuk untuk duduk dan melayang di atas kota.'],
['f_gaming','furn','furn','Set Kamar Gaming',150,'🎮','Meja, monitor ganda, dan kursi gaming di kamar tidur.'],
['f_sofa','furn','furn','Sofa Sultan',100,'🛋️','Sofa merah-emas mewah di ruang tamu.'],
['f_meja','furn','furn','Meja Gaming RGB',180,'🖥️','Meja gaming dengan lampu RGB berganti warna.'],
['f_aquarium','furn','furn','Aquarium Raksasa',200,'🐠','Aquarium besar berisi ikan berenang di ruang tamu.'],
['f_bed','furn','furn','Tempat Tidur Premium',150,'🛏️','Ranjang kanopi emas dengan sprei sutra.'],
['d_fountain','dekor','dekor','Air Mancur Emas',350,'⛲','Air mancur emas dengan air yang memancar di halaman rumah.'],
['d_patung','dekor','dekor','Patung Sultan',300,'🗿','Patung emas di atas alas batu.'],
['d_sakura','dekor','dekor','Taman Sakura',250,'🌸','Pohon sakura dengan kelopak berguguran.'],
['d_gerbang','dekor','dekor','Gerbang Emas',400,'⛩️','Gerbang lengkung emas di depan halaman.'],
['d_lampu','dekor','dekor','Lampu Jalan Premium',100,'🏮','Lampu taman klasik bercahaya hangat.'],
['d_mythic','dekor','dekor','Dekorasi Rumah Mythic',600,'🔮','Kristal melayang dengan cincin energi berputar.','mythic'],
['g_sultan','gelar','gelar','Sultan Pulau Langit',250,'👑','Gelar emas di atas namamu.'],
['g_legenda','gelar','gelar','Legenda Desa',500,'🏆','Gelar untuk warga yang menjadi legenda.'],
['g_raja','gelar','gelar','Raja Pulau Langit',800,'👑','Gelar tertinggi di atas namamu.'],
['g_donatur','gelar','gelar','Donatur Abadi',5000,'💎','Gelar eksklusif untuk donatur sejati.','mythic'],
['vip30','vip','vip','VIP 30 Hari',300,'⭐','Membership 30 hari. Dibeli lagi = masa aktif diperpanjang 30 hari.'],
['vip_badge','vip','badge','Badge VIP Eksklusif',150,'🎖️','Lencana ⭐ VIP di atas namamu (aktif selama VIP berjalan).'],
['vip_aura','vip','aura','Efek Aura Karakter',300,'🌟','Aura emas-biru VIP mengelilingi karakter (aktif selama VIP berjalan).'],
['vip_datang','vip','datang','Efek Kedatangan Premium',200,'🎆','Ledakan cahaya saat kamu muncul di kota (aktif selama VIP berjalan).'],
['p_kucing','pet','pet','Kucing Sultan',500,'🐱','Kucing bermahkota yang mengikutimu ke mana-mana.'],
['p_burung','pet','pet','Burung Emas',700,'🐤','Burung emas yang terbang mengitarimu.'],
['p_rubah','pet','pet','Rubah Mistis',900,'🦊','Rubah berekor putih dengan bola cahaya mistis.'],
['p_naga','pet','pet','Naga Mini',1200,'🐲','Naga kecil bersayap yang menyemburkan api mungil.'],
['p_phoenix','pet','pet','Phoenix Pendamping',1000,'🔥','Burung phoenix merah-emas bersayap lebar dengan jejak api keemasan.','mythic'],
['m_cahaya','efek','gerak','Jejak Cahaya',300,'💫','Jejak cahaya lembut saat kamu berjalan.'],
['m_bintang','efek','gerak','Jejak Bintang',300,'⭐','Bintang kecil berjatuhan di belakangmu.'],
['m_api','efek','gerak','Gerakan Api',300,'🔥','Api menyala di setiap langkahmu.'],
['m_energi','efek','gerak','Efek Energi',300,'⚡','Gelombang energi biru di setiap langkah.'],
['n_api','efek','nama','Nama Api Emas',600,'🔥','Namamu dibakar api emas.'],
['n_petir','efek','nama','Nama Petir Biru',600,'⚡','Petir biru menyambar di sekitar namamu.'],
['n_mythic','efek','nama','Nama Cahaya Mythic',600,'🌈','Cahaya pelangi berputar di namamu.','mythic'],
['n_galaxy','efek','nama','Nama Galaxy',600,'🌌','Bintang galaksi berkelip di namamu.'],
['pt_bintang','efek','partikel','Partikel Bintang',450,'✨','Bintang berkelip di sekitar karakter.'],
['pt_salju','efek','partikel','Partikel Salju',450,'❄️','Salju turun lembut di sekitarmu.'],
['pt_sakura','efek','partikel','Partikel Kelopak Sakura',450,'🌸','Kelopak sakura berguguran di sekitarmu.'],
['pt_api','efek','partikel','Partikel Api',450,'🔥','Percikan api naik di sekitarmu.'],
['pt_emas','efek','partikel','Partikel Emas',450,'🪙','Serpihan emas berputar mengitarimu.'],
['au_api','efek','aura','Aura Api Emas',700,'🔥','Aura api emas menyala dari kakimu.'],
['au_petir','efek','aura','Aura Petir Biru',700,'⚡','Aura petir biru yang berkedip.'],
['au_mythic','efek','aura','Aura Energi Mythic',700,'🌈','Aura pelangi yang berputar naik.','mythic'],
['au_galaxy','efek','aura','Aura Galaxy',700,'🌌','Aura galaksi dengan bintang mengorbit.'],
['tk_api','aksesori','tongkat','Tongkat Api',650,'🔥','Tongkat dengan api menyala di ujungnya.'],
['tk_es','aksesori','tongkat','Tongkat Es',650,'❄️','Tongkat berkristal es yang berkilau.'],
['tk_petir','aksesori','tongkat','Tongkat Petir',650,'⚡','Tongkat dengan petir kecil berkedip.'],
['tk_emas','aksesori','tongkat','Tongkat Emas Mythic',650,'🪄','Tongkat emas dengan tiga bola cahaya mengorbit.','mythic']];
const PRM_BASE={};PRM0.forEach(a=>PRM_BASE[a[0]]={id:a[0],tab:a[1],slot:a[2],n:a[3],p:a[4],e:a[5],d:a[6],t:a[7]||prmTierOf(a[4]),perm:a[0]!='vip30'});
function prmKat(){return(typeof S!='undefined'&&S&&S.kat)||null}
/* daftar produk = bawaan + perubahan admin (S.kat) + produk baru admin */
function prmAll(){const k=prmKat(),o=(k&&k.o)||{},L=PRM0.map(a=>{const b=PRM_BASE[a[0]],x=o[a[0]]||{};return Object.assign({},b,x.n?{n:String(x.n).slice(0,40)}:{},x.p>0?{p:Math.min(1e6,x.p|0)}:{},RAR[x.t]?{t:x.t}:{},x.a===false?{a:false}:{},x.st!=null?{st:Math.max(0,x.st|0)}:{},x.img?{img:String(x.img)}:{})});
 ((k&&k.nw)||[]).forEach(n=>{if(!n||!n.id)return;const x=o[n.id]||{};L.push({id:String(n.id),tab:PRM_TABS.some(t=>t[0]==n.tab)?n.tab:'aksesori',slot:'koleksi',n:String(x.n||n.n||'Item').slice(0,40),p:(x.p>0?x.p:n.p)|0||100,e:String(n.e||'🎁').slice(0,4),d:String(n.d||'Item koleksi premium.').slice(0,120),t:RAR[x.t||n.t]?(x.t||n.t):'common',perm:true,a:x.a===false?false:undefined,st:x.st!=null?x.st|0:undefined,img:x.img||n.img||'',nw:1})});
 return L}
function prmItem(id){return prmAll().find(q=>q.id==id)||null}
const prmOwn=id=>!!ME&&(ME.pi||[]).includes(id),prmVip=()=>!!ME&&(+ME.vip||0)>Date.now(),prmVipHari=()=>Math.max(0,Math.ceil(((ME?+ME.vip||0:0)-Date.now())/864e5));
const prmSkinKey=k=>k=='donatur'?'donatur':k;
/* item aktif milik pemain (aturan: aura/badge/efek kedatangan VIP hanya aktif selama VIP berjalan) */
let PRM_TRY=null;
function prmEqMe(){const q=(ME&&ME.pq)||{},m={};for(const k of PRM_SL){let id=q[k];if(!id)continue;if(prmOwn(id))m[k]=id}
 for(const k of['badge','datang'])if(m[k]&&!prmVip())delete m[k];if(m.aura=='vip_aura'&&!prmVip())delete m.aura;if(PRM_TRY)m[PRM_TRY.slot]=PRM_TRY.id;return m}
const prmPe=()=>{if(!ME)return'';const m=prmEqMe();return PRM_SL.filter(k=>m[k]).map(k=>m[k]).join(',').slice(0,150)};
function prmEqOf(v){if(v.me&&ME)return prmEqMe();const m={};String(v.pes||'').split(',').forEach(id=>{const it=PRM_BASE[id]||prmItem(id);if(it)m[it.slot]=id});return m}
/* ---------- pembelian ---------- */
let PRM_BUSY=0;
async function prmStokTerjual(id){if(!DBU())return 0;try{const r=await fetch(DBU()+'/stok/'+encodeURIComponent(id)+'.json?shallow=true');if(!r.ok)return 0;const d=await r.json();return d&&typeof d=='object'?Object.keys(d).length:0}catch(_){return 0}}
async function prmCatat(id,price){if(!ME||!DBU())return false;try{const r=await fetch(DBU()+'/beli/'+encodeURIComponent(keyU(ME.u))+'.json',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({i:id,p:price,t:Date.now()})});return r.ok}catch(_){return false}}
async function prmBeli(id){if(PRM_BUSY||!ME)return;const it=prmItem(id);if(!it){toast('Produk tidak ditemukan');return}if(it.a===false){toast('Produk ini sedang dinonaktifkan');return}
 if(it.perm&&prmOwn(id)){toast('Item permanen ini sudah kamu miliki');return}
 const price=it.p|0;if(!(price>0)||price>1e6){toast('Harga tidak valid');return}
 if((ME.dm|0)<price){toast('💎 Diamond kurang: butuh '+price+', kamu punya '+(ME.dm|0));return}
 PRM_BUSY=1;try{
  if(it.st!=null){const n=await prmStokTerjual(id);if(n>=it.st){toast('😔 Stok habis');return}}
  if((ME.dm|0)<price)return;
  ME.dm-=price;if(id=='vip30')ME.vip=Math.max(+ME.vip||0,Date.now())+30*864e5;else{ME.pi=(ME.pi||[]).concat(id)}
  ME.ptx=(ME.ptx||[]).concat([[Date.now(),id,price]]).slice(-60);meSave();
  const ok=await prmCatat(id,price);if(it.st!=null&&DBU())dbPut('/stok/'+encodeURIComponent(id)+'/'+keyU(ME.u),1);
  toast((id=='vip30'?'⭐ VIP aktif sampai '+new Date(ME.vip).toLocaleDateString('id-ID'):'🎁 '+it.n+' masuk inventaris')+(DBU()&&!ok?' (catatan online tertunda)':''));
  if(DBU()&&!ok)ME.pqq=(ME.pqq||[]).concat([[id,price,Date.now()]]).slice(-20);
  if(id=='vip30'){prmApply(ME.v);hadirKirim(true)}}finally{PRM_BUSY=0;try{prmRender()}catch(_){}}}
/* kirim ulang catatan yang gagal & pulihkan kepemilikan dari database (ganti HP, hapus data) */
async function prmPulih(){if(!ME||!DBU())return;try{if(ME.pqq&&ME.pqq.length){const q=ME.pqq.slice();ME.pqq=[];for(const a of q){if(!(await prmCatat(a[0],a[1])))ME.pqq.push(a)}}
 const d=await dbGet('/beli/'+encodeURIComponent(keyU(ME.u))+'.json');if(!d||typeof d!='object')return;let ch=0,vs=[];
 for(const k of Object.keys(d)){const e=d[k];if(!e||!e.i)continue;const it=PRM_BASE[e.i]||prmItem(e.i);if(!it)continue;if(e.i=='vip30'){vs.push(+e.t||0);continue}if(!prmOwn(e.i)){ME.pi=(ME.pi||[]).concat(e.i);ch++}}
 if(vs.length){vs.sort((a,b)=>a-b);let exp=0;vs.forEach(t=>{exp=Math.max(exp,t)+30*864e5});if(exp>(+ME.vip||0)){ME.vip=exp;ch++}}
 if(ch){meSave();try{prmApply(ME.v)}catch(_){}}}catch(_){}}
/* ---------- pakai / lepas ---------- */
function prmPakai(id){const it=prmItem(id);if(!ME||!it)return;if(!prmOwn(id)){toast('Beli dulu item ini');return}
 if((it.slot=='badge'||it.slot=='datang'||id=='vip_aura')&&!prmVip()){toast('⭐ Aktifkan VIP 30 Hari dulu');return}
 ME.pq=ME.pq||{};const q=ME.pq,s=it.slot;
 if(PRM_MULTI[s]){q[s]=q[s]||[];if(q[s].includes(id))return;if(q[s].length>=PRM_MULTI[s]){toast('Maksimal '+PRM_MULTI[s]+' item '+(s=='furn'?'furnitur':'dekorasi')+' dipasang');return}q[s].push(id)}else q[s]=id;
 prmSetelah(s,'🎁 '+it.n+' dipakai')}
function prmLepas(id){const it=prmItem(id)||PRM_BASE[id];if(!ME||!it||!ME.pq)return;const q=ME.pq,s=it.slot;if(PRM_MULTI[s])q[s]=(q[s]||[]).filter(x=>x!=id);else if(q[s]==id)q[s]='';prmSetelah(s,'Item dilepas')}
function prmSetelah(s,msg){meSave();try{prmApply(ME.v)}catch(e){console.error(e)}if(['rumah','tema','papan','furn','dekor'].includes(s))try{rgSimpan()}catch(e){console.error(e)}try{hadirKirim(true)}catch(_){}toast(msg);try{prmRender()}catch(_){}}
const prmAktif=id=>{if(!ME||!ME.pq)return false;const it=PRM_BASE[id]||prmItem(id);if(!it)return false;const v=ME.pq[it.slot];return PRM_MULTI[it.slot]?(v||[]).includes(id):v==id};
/* ---------- efek karakter 3D (aura, partikel, jejak, nama, gelar, tongkat, kendaraan, pet) ---------- */
const PRM_GLOW=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const prmSpr=(col,sz,op)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:PRM_GLOW,color:col,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:op==null?1:op}));s.scale.set(sz,sz,1);return s};
const prmBox=(w,h,d,c,op)=>new THREE.Mesh(G(w,h,d),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op==null?1:op}));
const PRM_FX={};
PRM_FX.aura=(C,id)=>{const K={au_api:['up',[0xffc233,0xff5a00]],au_petir:['bolt',[0x6ad0ff,0xe8f8ff]],au_mythic:['ring',null],au_galaxy:['orbit',[0xb06cff,0xff7ad9,0xffffff]],vip_aura:['orbit',[0xffd36a,0x7fd8ff]]}[id]||['up',[0xffd36a]],mode=K[0],cols=K[1],n=mode=='bolt'?6:16,ps=[];
 const ring=new THREE.Mesh(new THREE.RingGeometry(.34,.44,28),new THREE.MeshBasicMaterial({color:cols?cols[0]:0xff66cc,transparent:true,opacity:.8,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;C.addK(ring);
 for(let i=0;i<n;i++){const m=mode=='bolt'?prmBox(.025,.5,.025,cols[i%2],1):prmSpr(cols?cols[i%cols.length]:0xffffff,.16);C.addK(m);ps.push(m)}
 C.fx(t=>{const k=.5+.5*Math.sin(t*3);ring.scale.setScalar(1+.12*k);ring.material.opacity=.55+.3*k;if(!cols)ring.material.color.setHSL((t*.3)%1,1,.6);
  ps.forEach((m,i)=>{const a=i/n*Math.PI*2;
   if(mode=='up'){const f=(t*.8+i/n)%1;m.position.set(Math.cos(a+t)*.32*(1-f*.4),f*1.3,Math.sin(a+t)*.32*(1-f*.4));m.material.opacity=1-f;m.scale.setScalar(.2*(1-f*.6))}
   else if(mode=='orbit'){const aa=t*1.6+a;m.position.set(Math.cos(aa)*.5,.55+.4*Math.sin(t*1.1+i),Math.sin(aa)*.5);m.material.opacity=.5+.5*Math.sin(t*4+i)}
   else if(mode=='ring'){const aa=-t*1.2+a,f=(t*.4+i/n)%1;m.position.set(Math.cos(aa)*.46,.1+.9*f,Math.sin(aa)*.46);m.material.color.setHSL((t*.3+i/n)%1,1,.65);m.material.opacity=1-f}
   else{m.visible=Math.sin(t*38+i*9)>.15;m.position.set(Math.cos(a)*.42,.5,Math.sin(a)*.42);m.rotation.set(Math.sin(t*20+i)*.6,0,Math.sin(t*17+i*3)*.6)}})})};
PRM_FX.partikel=(C,id)=>{const K={pt_bintang:[0xffe14d,'tw'],pt_salju:[0xffffff,'fall'],pt_sakura:[0xffa3c8,'fall'],pt_api:[0xff7a1a,'up'],pt_emas:[0xffd36a,'orb']}[id]||[0xffffff,'tw'],n=14,ps=[];
 for(let i=0;i<n;i++){const m=id=='pt_sakura'?prmBox(.07,.015,.05,K[0],.95):prmBox(.05,.05,.05,K[0],1);C.addK(m);ps.push(m)}
 C.fx(t=>ps.forEach((m,i)=>{const s=i*1.7,md=K[1];
  if(md=='fall'){const f=(t*.35+i/n)%1;m.position.set(Math.sin(s+t*.8)*.45,1.3-f*1.3,Math.cos(s+t*.7)*.45);m.rotation.set(t*2+s,t*1.5,t)}
  else if(md=='up'){const f=(t*.9+i/n)%1;m.position.set(Math.sin(s)*.3,f*1.1,Math.cos(s)*.3);m.scale.setScalar(1-f*.7);m.material.opacity=1-f}
  else if(md=='orb'){const a=t*1.8+s;m.position.set(Math.cos(a)*.5,.2+((s*.3+t*.25)%1)*.9,Math.sin(a)*.5);m.rotation.y=t*3}
  else{m.position.set(Math.sin(s*2.1)*.5,.2+(i%7)*.15,Math.cos(s*1.3)*.5);const k=.5+.5*Math.sin(t*5+i);m.scale.setScalar(.4+k*1.2);m.material.opacity=.3+.7*k;m.rotation.y=t*2}}))};
PRM_FX.gerak=(C,id)=>{const K={m_cahaya:[0xfff2a8,'g'],m_bintang:[0xffe14d,'s'],m_api:[0xff6a1a,'f'],m_energi:[0x4ad8ff,'e']}[id]||[0xffffff,'g'],NP=18,pool=[];
 for(let i=0;i<NP;i++){const m=K[1]=='e'?new THREE.Mesh(new THREE.RingGeometry(.1,.16,14),new THREE.MeshBasicMaterial({color:K[0],transparent:true,opacity:0,side:THREE.DoubleSide})):prmBox(K[1]=='g'?.2:.1,K[1]=='g'?.02:.1,K[1]=='g'?.2:.1,K[0],0);if(K[1]=='e')m.rotation.x=-Math.PI/2;m.visible=false;C.addW(m);pool.push({m,b:-9})}
 let last=0,idx=0;
 C.fx((t,mv)=>{if(mv&&t-last>.07){last=t;const o=pool[idx++%NP],p=C.g.position;o.b=t;o.m.position.set(p.x+(Math.random()-.5)*.15,.05,p.z+(Math.random()-.5)*.15);o.m.visible=true}
  pool.forEach(o=>{const a=(t-o.b)/.75;if(a>=1||a<0){o.m.visible=false;return}const m=o.m,f=1-a;m.material.opacity=f;
   if(K[1]=='g'){m.scale.setScalar(f);m.position.y=.04}else if(K[1]=='s'){m.position.y=.1+a*.5;m.rotation.y=t*6;m.scale.setScalar(.6+f*.6)}else if(K[1]=='f'){m.position.y=.08+a*.7;m.scale.setScalar(f*1.2);m.material.color.setHex(a<.5?0xffb020:0xff3a10)}else{m.scale.setScalar(.6+a*3);m.position.y=.04}})})};
PRM_FX.nama=(C,id)=>{const lb=C.v.lb;if(!lb)return;const ly=lb.position.y,K={n_api:[0xff9a1a,'api'],n_petir:[0x5ac8ff,'pet'],n_mythic:[0xff66cc,'myth'],n_galaxy:[0x9a5cff,'gal']}[id]||[0xffd36a,'api'],glow=prmSpr(K[0],1,.55),ps=[];glow.scale.set(2.8,.9,1);glow.position.set(0,ly,0);glow.renderOrder=8;glow.material.depthTest=false;C.addK(glow);
 for(let i=0;i<9;i++){const s=prmSpr(K[1]=='pet'?0xdff6ff:0xffffff,K[1]=='gal'?.14:.22,1);s.material.depthTest=false;s.renderOrder=9;C.addK(s);ps.push(s)}
 C.fx(t=>{const o=lb.visible?lb.material.opacity:0;glow.visible=lb.visible;glow.material.opacity=o*(K[1]=='pet'?(Math.sin(t*40)>0?.9:.35):.45+.2*Math.sin(t*4));if(K[1]=='myth')glow.material.color.setHSL((t*.3)%1,1,.6);
  ps.forEach((s,i)=>{s.visible=lb.visible;const a=(t*.9+i/9)%1,x=(i/8-.5)*1.7;
   if(K[1]=='api'){s.position.set(x+Math.sin(t*3+i)*.05,ly-.1+a*.5,0);s.material.opacity=o*(1-a);s.material.color.setHex(a<.5?0xffd23a:0xff5a1a)}
   else if(K[1]=='pet'){s.position.set(x,ly+Math.sin(t*30+i*5)*.12,0);s.material.opacity=o*(Math.sin(t*30+i*7)>.3?1:0)}
   else if(K[1]=='myth'){s.position.set(x,ly+Math.sin(t*2+i)*.16,0);s.material.color.setHSL((t*.4+i/9)%1,1,.7);s.material.opacity=o*(.5+.5*Math.sin(t*5+i))}
   else{s.position.set(x+Math.sin(i*3)*.1,ly+Math.sin(i*2.3)*.18,0);s.material.color.setHex([0xffffff,0xff9ae0,0x9ad0ff][i%3]);s.material.opacity=o*(.3+.7*Math.abs(Math.sin(t*3+i*1.7)))}})})};
PRM_FX.judul=(C,eq)=>{const parts=[];if(eq.badge)parts.push('⭐ VIP');if(eq.gelar){const it=PRM_BASE[eq.gelar]||prmItem(eq.gelar);if(it)parts.push(it.e+' '+it.n)}if(eq.koleksi){const it=prmItem(eq.koleksi);if(it)parts.push(it.e+' '+it.n)}
 const lb=C.v.lb;if(!parts.length||!lb)return;const sp=label(parts.join('  ·  '),'#ffd36a',2.1);sp.position.set(0,lb.position.y+.36,0);C.addK(sp);C.fx(()=>{sp.visible=lb.visible;sp.material.opacity=lb.material.opacity})};
PRM_FX.tongkat=(C,id)=>{const arm=C.u.A&&C.u.A[1];if(!arm)return;const K={tk_api:[0xff7a1a,'api'],tk_es:[0x8ae6ff,'es'],tk_petir:[0xffe83a,'pet'],tk_emas:[0xffd36a,'myth']}[id]||[0xffd36a,'myth'],tg=new THREE.Group();
 B(tg,.04,.8,.04,id=='tk_emas'?0xd8b04a:id=='tk_es'?0xb8e8f4:0x7a5a3a,0,-.05,.1,1);id=='tk_es'?B(tg,.1,.18,.1,K[0],0,.44,.1,1):B(tg,.1,.1,.1,K[0],0,.42,.1,1);
 const gl=prmSpr(K[0],.5,.9);gl.position.set(0,.46,.1);tg.add(gl);const ps=[];for(let i=0;i<5;i++){const s=prmSpr(K[0],.14,1);tg.add(s);ps.push(s)}C.addA(arm,tg);
 C.fx(t=>{gl.material.opacity=.7+.3*Math.sin(t*(K[1]=='pet'?40:6));gl.scale.setScalar(.45+.1*Math.sin(t*5));ps.forEach((s,i)=>{const a=(t*(K[1]=='api'?1.4:.8)+i/5)%1;
  if(K[1]=='api'){s.position.set(Math.sin(i*2)*.05,.45+a*.3,.1);s.material.opacity=1-a}
  else if(K[1]=='es'){s.position.set(Math.cos(t*2+i*1.3)*.14,.44+Math.sin(t*1.6+i)*.1,.1+Math.sin(t*2+i*1.3)*.14);s.material.opacity=.6+.4*Math.sin(t*4+i)}
  else if(K[1]=='pet'){s.position.set(Math.sin(t*31+i*7)*.16,.44+Math.sin(t*37+i*3)*.16,.1);s.material.opacity=Math.sin(t*29+i*5)>.2?1:0}
  else{const aa=t*2.2+i*1.26;s.position.set(Math.cos(aa)*.17,.44+Math.sin(aa*1.3)*.05,.1+Math.sin(aa)*.17);s.material.opacity=1}})})};
PRM_FX.ride=(C,id)=>{const u=C.u,R=new THREE.Group(),wh=[];let lift=.22,spd=1.6,legs=-1.35,arms=-.9;
 const W=(x,z,r)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.07,12),M(0x222226));m.rotation.z=Math.PI/2;m.position.set(x,r,z);R.add(m);wh.push(m)},gd=0xd8b04a;
 const car=(w,l,c,tr,lh)=>{B(R,w,.3,l*.34,c,0,.3,l*.33,1);B(R,w,.3,l*.34,c,0,.3,-l*.33,1);B(R,.08,.34,l*.34,c,w/2-.04,.32,0,1);B(R,.08,.34,l*.34,c,-w/2+.04,.32,0,1);B(R,w,.08,l*.34,0x2a2a30,0,.18,0,1);B(R,w+.02,.05,l*1.02,tr,0,.49,0,1);B(R,w*.7,.12,.05,0x9fd8ff,0,.58,l*.18,1);
  W(w/2,l*.32,.2);W(-w/2,l*.32,.2);W(w/2,-l*.32,.2);W(-w/2,-l*.32,.2);const h=prmSpr(0xfff2c0,.3,.9);h.position.set(w/2-.15,.32,l/2+.02);R.add(h);const h2=prmSpr(0xfff2c0,.3,.9);h2.position.set(-(w/2-.15),.32,l/2+.02);R.add(h2);lift=lh;spd=1.6;legs=-1.5;arms=-.7};
 if(id=='v_motorsport'){B(R,.18,.16,.8,0xd8322f,0,.3,0,1);B(R,.2,.14,.3,0x1a1a1f,0,.2,-.1,1);B(R,.3,.04,.04,0x333333,0,.5,.3,1);B(R,.12,.12,.12,0xffe14d,0,.42,.42,1);W(0,.38,.17);W(0,-.38,.17);lift=.2;spd=2}
 else if(id=='v_motorklasik'){B(R,.2,.18,.78,0xf0e2c0,0,.3,0,1);B(R,.22,.06,.4,0x6b4226,0,.42,-.05,1);B(R,.34,.04,.04,0xcfcfcf,0,.52,.3,1);B(R,.14,.14,.1,0xfff2c0,0,.42,.44,1);W(0,.36,.2);W(0,-.36,.2);lift=.22;spd=1.5}
 else if(id=='v_mobilsultan')car(.8,1.7,0x1a1a1f,gd,.3);
 else if(id=='v_mobilsport'){car(.85,1.6,0xffd21a,0x1a1a1f,.2);B(R,.8,.06,.16,0x1a1a1f,0,.62,-.75,1);spd=1.9}
 else if(id=='v_limo'){car(.8,2.6,0x15151a,gd,.3);B(R,.82,.04,2.5,gd,0,.36,0,1);spd=1.5}
 else{[[0,.15,0,.9],[-.35,.12,.1,.6],[.35,.12,-.1,.6],[.1,.1,.4,.5],[-.1,.1,-.4,.5]].forEach(c=>{const m=new THREE.Mesh(G(c[3],c[3]*.6,c[3]),new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.95}));m.position.set(c[0],c[1],c[2]);R.add(m)});lift=.45;spd=1.4;legs=-1.2;arms=-.3}
 R.position.y=-lift;C.addK(R);u.lift=lift;u.spd=spd;
 C.fx((t,mv)=>{if(mv)wh.forEach(w=>{w.rotation.x=t*14});u.L[0].rotation.x=u.L[1].rotation.x=legs;if(id=='awan'){u.A[0].rotation.x=u.A[1].rotation.x=arms}else{u.A[0].rotation.x=u.A[1].rotation.x=arms}})};
/* pet pendamping */
PRM_FX.pet=(C,id)=>{const P=new THREE.Group(),wings=[],gd=0xd8b04a,fly=id=='p_burung'||id=='p_naga'||id=='p_phoenix';let tail=null;const ps=[];
 const body=(w,h,d,c,x,y,z)=>B(P,w,h,d,c,x,y,z,1);
 const wing=(s,c1,c2,sz)=>{const g=new THREE.Group();g.position.set(s*.1,.26,-.02);B(g,.3*sz,.02,.18*sz,c1,s*.16*sz,0,0,1);B(g,.22*sz,.02,.14*sz,c2,s*.13*sz,0,-.12*sz,1);P.add(g);wings.push([g,s])};
 if(id=='p_kucing'){body(.22,.16,.34,0xe8a050,0,.18,0);body(.2,.17,.17,0xe8a050,0,.3,.2);body(.06,.07,.04,0xe8a050,-.07,.42,.2);body(.06,.07,.04,0xe8a050,.07,.42,.2);body(.1,.02,.02,0x222222,0,.31,.29);body(.12,.04,.12,gd,0,.46,.2);body(.18,.03,.12,gd,0,.2,.15);
  [[-.07,.1],[.07,.1],[-.07,-.1],[.07,-.1]].forEach(a=>body(.05,.1,.05,0xf4efe6,a[0],.05,a[1]));tail=new THREE.Group();tail.position.set(0,.24,-.18);B(tail,.04,.22,.04,0xe8a050,0,.1,0,1);P.add(tail)}
 else if(id=='p_rubah'){body(.2,.15,.36,0xe86a1a,0,.18,0);body(.18,.15,.16,0xe86a1a,0,.3,.22);body(.1,.07,.1,0xffffff,0,.27,.31);body(.05,.09,.04,0xe86a1a,-.06,.42,.22);body(.05,.09,.04,0xe86a1a,.06,.42,.22);body(.03,.03,.02,0x222222,0,.3,.37);
  [[-.06,.1],[.06,.1],[-.06,-.1],[.06,-.1]].forEach(a=>body(.05,.1,.05,0x4a2a1a,a[0],.05,a[1]));tail=new THREE.Group();tail.position.set(0,.24,-.2);B(tail,.14,.14,.3,0xe86a1a,0,.04,-.14,1);B(tail,.12,.12,.12,0xffffff,0,.04,-.32,1);P.add(tail);
  for(let i=0;i<2;i++){const o=prmSpr(0x6ad0ff,.22,.9);P.add(o);ps.push(o)}}
 else if(id=='p_burung'){body(.18,.15,.26,gd,0,.2,0);body(.13,.13,.13,gd,0,.32,.14);body(.05,.04,.08,0xe86a1a,0,.3,.23);body(.12,.04,.16,0xffe14d,0,.14,-.2);body(.03,.03,.02,0x222222,.05,.34,.2);wing(-1,gd,0xffe14d,1);wing(1,gd,0xffe14d,1)}
 else if(id=='p_naga'){body(.18,.15,.34,0x2fae6a,0,.2,0);body(.16,.15,.15,0x2fae6a,0,.31,.2);body(.04,.1,.04,0xf4efe6,-.05,.43,.2);body(.04,.1,.04,0xf4efe6,.05,.43,.2);body(.1,.06,.08,0x1f8a52,0,.28,.3);body(.12,.03,.28,0xe8c42a,0,.1,0);
  tail=new THREE.Group();tail.position.set(0,.2,-.18);B(tail,.1,.1,.2,0x2fae6a,0,0,-.1,1);B(tail,.06,.06,.18,0x2fae6a,0,.04,-.28,1);P.add(tail);wing(-1,0xd8322f,0xffb020,.9);wing(1,0xd8322f,0xffb020,.9);for(let i=0;i<4;i++){const o=prmSpr(0xff8a1a,.14,1);P.add(o);ps.push(o)}}
 else{ /* phoenix */ body(.2,.18,.36,0xd8322f,0,.24,0);body(.13,.2,.14,0xe8561a,0,.4,.17);body(.12,.12,.12,0xffc233,0,.52,.2);body(.04,.04,.1,0xe86a1a,0,.5,.3);body(.03,.03,.02,0x222222,.05,.54,.26);body(.03,.12,.03,0xffc233,0,.64,.16);body(.03,.1,.03,0xff7a1a,-.04,.63,.14);body(.03,.1,.03,0xff7a1a,.04,.63,.14);
  wing(-1,0xd8322f,0xffc233,1.5);wing(1,0xd8322f,0xffc233,1.5);tail=new THREE.Group();tail.position.set(0,.22,-.2);B(tail,.05,.04,.34,0xd8322f,-.06,0,-.17,1);B(tail,.05,.04,.4,0xff7a1a,0,0,-.2,1);B(tail,.05,.04,.34,0xffc233,.06,0,-.17,1);P.add(tail);
  const gl=prmSpr(0xff9a1a,1,.45);gl.position.set(0,.3,-.05);P.add(gl);ps.push(gl);for(let i=0;i<12;i++){const o=prmSpr(i%2?0xffc233:0xff5a1a,.16,1);P.add(o);ps.push(o)}}
 C.addW(P);P.position.copy(C.g.position);let px=P.position.x,pz=P.position.z;
 C.fx((t,mv)=>{const gp=C.g.position,ry=C.g.rotation.y;let tx,tz,ty=0;
  if(id=='p_phoenix'){const a=t*1.5;tx=gp.x+Math.cos(a)*.8;tz=gp.z+Math.sin(a)*.8;ty=(C.u.lift||0)+1.2+Math.sin(t*2.3)*.12}
  else if(fly){const a=t*.9+(id=='p_naga'?2:0);tx=gp.x+Math.cos(a)*.75;tz=gp.z+Math.sin(a)*.75;ty=(C.u.lift||0)+.85+Math.sin(t*2)*.1}
  else{tx=gp.x+Math.sin(ry+2.4)*.75;tz=gp.z+Math.cos(ry+2.4)*.75;ty=mv?Math.abs(Math.sin(t*11))*.07:0}
  const k=id=='p_phoenix'?.3:.12;P.position.x+=(tx-P.position.x)*k;P.position.z+=(tz-P.position.z)*k;P.position.y=ty;
  const vx=P.position.x-px,vz=P.position.z-pz;px=P.position.x;pz=P.position.z;if(fly){if(vx*vx+vz*vz>1e-6)P.rotation.y=Math.atan2(vx,vz)}else P.rotation.y=Math.atan2(gp.x-P.position.x,gp.z-P.position.z);
  wings.forEach(([g,s])=>{g.rotation.z=s*(.35+.65*Math.sin(t*(id=='p_phoenix'?9:14)))});if(tail)tail.rotation.y=Math.sin(t*5)*.4;
  if(id=='p_rubah'){ps.forEach((o,i)=>{const a=t*1.8+i*Math.PI;o.position.set(Math.cos(a)*.3,.5+Math.sin(t*2+i)*.08,Math.sin(a)*.3)})}
  if(id=='p_naga'){ps.forEach((o,i)=>{const f=(t*1.1+i/4)%1;o.position.set(0,.28+f*.12,.32+f*.3);o.material.opacity=1-f;o.scale.setScalar(.14*(1-f*.5))})}
  if(id=='p_phoenix'){ps[0].material.opacity=.35+.15*Math.sin(t*4);for(let i=1;i<ps.length;i++){const f=(t*1.2+i/12)%1;ps[i].position.set(Math.sin(i*2.1+t)*.12,.15+f*.35,-.15-f*.45);ps[i].material.opacity=1-f;ps[i].scale.setScalar(.2*(1-f*.6))}}})};
/* ---------- terapkan semua efek ke satu karakter (pemain sendiri atau pemain online) ---------- */
function prmApply(v){if(!v||!v.g||typeof S=='undefined'||!S)return;try{if(v.prmClean)v.prmClean()}catch(_){}
 const eq=prmEqOf(v),g=v.g,u=g.userData;u.fx=u.fx||[];const mine=[],kids=[],world=[];
 const C={g,u,v,addK:o=>{g.add(o);kids.push([g,o]);return o},addA:(p,o)=>{p.add(o);kids.push([p,o]);return o},addW:o=>{dyn.add(o);world.push(o);return o},fx:f=>{u.fx.push(f);mine.push(f)}};
 const run=(fn,a,b)=>{try{fn(C,a,b)}catch(e){console.error('prm',e)}};
 if(eq.aura)run(PRM_FX.aura,eq.aura);if(eq.partikel)run(PRM_FX.partikel,eq.partikel);if(eq.gerak)run(PRM_FX.gerak,eq.gerak);if(eq.nama)run(PRM_FX.nama,eq.nama);run(PRM_FX.judul,eq);if(eq.tongkat)run(PRM_FX.tongkat,eq.tongkat);if(eq.ride)run(PRM_FX.ride,eq.ride);if(eq.pet)run(PRM_FX.pet,eq.pet);
 v.prmClean=()=>{u.fx=(u.fx||[]).filter(f=>!mine.includes(f));kids.forEach(([p,o])=>p.remove(o));world.forEach(o=>dyn.remove(o));u.lift=0;u.spd=1;try{u.L[0].rotation.x=u.L[1].rotation.x=0;u.A[0].rotation.x=u.A[1].rotation.x=0}catch(_){}v.prmClean=null};
 if(eq.datang&&!v.dtg){v.dtg=1;prmDatang(v)}}
function prmDatang(v){try{const p=v.g.position;for(let i=0;i<3;i++)setTimeout(()=>{try{burst(p,[0xffd36a,0x7fd8ff,0xffffff][i])}catch(_){}},i*220);const m=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,6,16,1,true),new THREE.MeshBasicMaterial({color:0xffe9a0,transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false}));m.position.set(p.x,3,p.z);dyn.add(m);const t0=performance.now();const iv=setInterval(()=>{const a=(performance.now()-t0)/2200;if(a>=1){clearInterval(iv);dyn.remove(m);return}m.material.opacity=.6*(1-a);m.scale.set(1+a*1.5,1,1+a*1.5)},50)}catch(_){}}
/* ---------- kosmetik rumah: model rumah premium, tema, papan nama, dekorasi halaman, furnitur interior ---------- */
const RG={};   // kunci pemain -> {ps,th,pn,pt,dk,fu,t}
const prmMesh=(geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,M(c));m.position.set(x,y,z);m.castShadow=true;return m};
const PRM_HOUSE={
 r_modern:g=>{B(g,.9,.5,.8,0xf4f4f4,0,.25,0);B(g,.6,.32,.6,0x2f3640,.12,.66,0);B(g,.92,.04,.82,0x333b44,0,.52,0,1);B(g,.5,.28,.02,0x7fd0ff,-.1,.26,.41,1);B(g,.2,.5,.02,0xa66a3a,.3,.25,.41,1);B(g,.4,.18,.02,0x7fd0ff,.1,.68,.31,1);B(g,.34,.03,.5,0x333b44,-.78,.36,.1,1);B(g,.03,.36,.03,0x333b44,-.92,.18,.32,1);B(g,.03,.36,.03,0x333b44,-.64,.18,.32,1);B(g,.28,.1,.46,0xd8322f,-.78,.06,.1,1)},
 r_sultan:g=>{const gd=0xd8b04a;B(g,.9,.42,.8,0xf0e2c0,0,.21,0);B(g,.94,.05,.84,gd,0,.43,0,1);g.add(prmMesh(new THREE.SphereGeometry(.24,12,8),gd,0,.62,0));B(g,.03,.14,.03,gd,0,.94,0,1);for(const s of[-1,1]){g.add(prmMesh(new THREE.SphereGeometry(.13,10,6),gd,s*.34,.55,.1));B(g,.1,.72,.1,0xf6ecd0,s*.43,.36,-.36);B(g,.12,.05,.12,gd,s*.43,.74,-.36,1);g.add(prmMesh(new THREE.ConeGeometry(.08,.16,8),gd,s*.43,.84,-.36))}B(g,.18,.26,.02,0x5a3a22,0,.14,.41,1);B(g,.2,.04,.02,gd,0,.28,.42,1);for(const x of[-.3,.3])B(g,.1,.14,.02,0x7fd0ff,x,.26,.41,1)},
 r_villa:g=>{B(g,.9,.3,.8,0xf6f0e6,0,.15,0);B(g,.7,.3,.7,0xf6f0e6,-.05,.45,0);Rf(g,.8,.22,0xc8582e,-.05,.72,0);B(g,.6,.03,.22,0xd8c8a8,-.05,.32,.44,1);B(g,.6,.1,.02,0xffffff,-.05,.38,.54,1);B(g,.4,.16,.02,0x7fd0ff,-.05,.46,.36,1);B(g,.5,.03,.3,0x6ad0ff,.25,.02,.78,1);B(g,.54,.04,.34,0xf4efe6,.25,.01,.78,1);for(const[x,z]of[[-.8,.8],[.85,-.7]]){B(g,.05,.5,.05,0x8a5a2a,x,.25,z,1);for(let i=0;i<4;i++){const m=B(g,.4,.03,.1,0x2f9a3a,x,.52,z,1);m.rotation.y=i*Math.PI/4}}},
 r_bangsawan:g=>{B(g,.95,.45,.8,0xf4f0e8,0,.225,0);B(g,.95,.15,.8,0x4a4f5a,0,.52,0);Rf(g,.85,.25,0x3a3f4a,0,.72,0);for(const x of[-.3,-.1,.1,.3])B(g,.07,.45,.07,0xffffff,x,.225,.45,1);B(g,.8,.06,.14,0xe8e0d0,0,.48,.45,1);B(g,.5,.05,.22,0xd8d0c0,0,.03,.58,1);for(const x of[-.3,.3])B(g,.08,.2,.08,0x8a4a3a,x,.9,-.2,1);for(const x of[-.55,.55])B(g,.12,.34,.02,0xd8b04a,x*.7,.26,.41,1)},
 r_istana:g=>{const gd=0xd8b04a,cn=(r,h,c,x,y,z)=>g.add(prmMesh(new THREE.ConeGeometry(r,h,8),c,x,y,z));B(g,.9,.5,.8,0xf2ead8,0,.25,0);B(g,.3,.9,.3,0xf2ead8,0,.7,0);B(g,.34,.05,.34,gd,0,1.02,0,1);cn(.24,.3,0x2f6fd0,0,1.2,0);B(g,.02,.2,.02,0x555555,0,1.45,0,1);B(g,.14,.09,.02,0xd8322f,.08,1.5,0,1);
  for(const[x,z]of[[-.42,-.36],[.42,-.36],[-.42,.36],[.42,.36]]){B(g,.16,.7,.16,0xf6eede,x,.35,z);B(g,.2,.04,.2,gd,x,.72,z,1);cn(.13,.22,0xd8322f,x,.85,z)}B(g,.24,.3,.02,0x5a3a22,0,.15,.41,1);B(g,.28,.04,.02,gd,0,.32,.42,1);for(const x of[-.2,.2])B(g,.1,.16,.02,0x7fd0ff,x,.38,.41,1);B(g,.9,.04,.06,gd,0,.52,.4,1)}};
const PRM_THEME={
 t_cyber:(g,prem,an)=>{const ms=[];for(const[w,d,x,z]of[[1.04,.03,0,.54],[1.04,.03,0,-.54],[.03,1.04,.54,0],[.03,1.04,-.54,0]]){const m=prmBox(w,.04,d,0x00e5ff,.95);m.position.set(x,.05,z);g.add(m);ms.push(m);const n=prmBox(w,.04,d,0xff2bd6,.95);n.position.set(x*1.12,.62,z*1.12);n.scale.y=1;g.add(n);ms.push(n)}
  for(const[x,z]of[[-.55,.55],[.55,.55],[-.55,-.55],[.55,-.55]]){const s=prmSpr(0xff2bd6,.7,.7);s.position.set(x,.3,z);g.add(s);ms.push(s)}B(g,1.1,.01,1.1,0x131a3a,0,.012,0,1);an(t=>ms.forEach((m,i)=>{m.material.opacity=.6+.35*Math.sin(t*3+i)}))},
 t_sakura:(g,prem,an)=>{for(const[x,z]of[[-.85,.8],[.85,-.8]]){B(g,.06,.5,.06,0x6b4a2a,x,.25,z,1);B(g,.4,.26,.4,0xffa3c8,x,.62,z,1);B(g,.28,.2,.28,0xffc2dc,x,.8,z,1)}for(let i=0;i<14;i++)B(g,.05,.01,.04,0xffa3c8,Math.sin(i*2.4)*.9,.015,Math.cos(i*1.9)*.9,1);
  const ps=[];for(let i=0;i<8;i++){const m=prmBox(.05,.012,.04,0xffa3c8,.95);g.add(m);ps.push(m)}an(t=>ps.forEach((m,i)=>{const f=(t*.3+i/8)%1;m.position.set(Math.sin(i*2.2+t)*.8,.9-f*.9,Math.cos(i*1.7+t*.8)*.8);m.rotation.set(t+i,t*1.3,0)}))},
 t_kerajaan:(g,prem,an)=>{for(const x of[-.55,.55]){B(g,.03,.8,.03,0x7a5a3a,x,.4,.55,1);B(g,.2,.3,.02,0xc8322f,x+.11,.66,.55,1);B(g,.06,.06,.06,0xd8b04a,x,.83,.55,1)}for(const x of[-.3,.3]){B(g,.12,.42,.12,0xb9bec6,x,.21,.98,1);B(g,.15,.05,.15,0xd8b04a,x,.45,.98,1)}B(g,.2,.01,.6,0xc8322f,0,.012,.8,1);B(g,.2,.012,.02,0xd8b04a,.11,.016,.8,1);B(g,.2,.012,.02,0xd8b04a,-.11,.016,.8,1)},
 t_salju:(g,prem,an)=>{B(g,1.9,.02,1.9,0xf4f8ff,0,.012,0,1);B(g,.06,.2,.06,0x6b4a2a,-.8,.1,.78,1);for(let i=0;i<3;i++){B(g,.5-i*.14,.14,.5-i*.14,0x2f7a4a,-.8,.28+i*.15,.78,1);B(g,.4-i*.12,.03,.4-i*.12,0xffffff,-.8,.36+i*.15,.78,1)}
  const sn=(r,y,c)=>g.add(prmMesh(new THREE.SphereGeometry(r,10,8),c,.8,y,.8));sn(.13,.13,0xffffff);sn(.1,.3,0xffffff);sn(.07,.43,0xffffff);B(g,.03,.03,.1,0xe8761a,.8,.43,.88,1);B(g,.02,.02,.02,0x222222,.77,.45,.87,1);B(g,.02,.02,.02,0x222222,.83,.45,.87,1);B(g,.12,.03,.12,0xc8322f,.8,.5,.8,1);
  const ps=[];for(let i=0;i<12;i++){const m=prmBox(.04,.04,.04,0xffffff,.9);g.add(m);ps.push(m)}an(t=>ps.forEach((m,i)=>{const f=(t*.25+i/12)%1;m.position.set(Math.sin(i*2.7+t*.5)*.95,1.1-f*1.1,Math.cos(i*1.3+t*.4)*.95)}))}};
const PRM_SIGN={
 pn_neon:(g,name,an)=>prmSign(g,name,'neon',an),pn_emas:(g,name,an)=>prmSign(g,name,'emas',an),pn_mythic:(g,name,an)=>prmSign(g,name,'myth',an)};
function prmSign(g,name,st,an){const sg=new THREE.Group();sg.position.set(.62,0,.9);const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');
 if(st=='neon'){x.fillStyle='#070b1c';x.fillRect(0,0,256,96);x.strokeStyle='#00e5ff';x.lineWidth=6;x.strokeRect(5,5,246,86);x.shadowColor='#00e5ff';x.shadowBlur=14;x.fillStyle='#bff8ff'}
 else if(st=='emas'){const gr=x.createLinearGradient(0,0,256,0);gr.addColorStop(0,'#8a6a1a');gr.addColorStop(.5,'#f5d96a');gr.addColorStop(1,'#8a6a1a');x.fillStyle=gr;x.fillRect(0,0,256,96);x.fillStyle='#3a2a0a';x.fillRect(8,8,240,80);x.fillStyle='#f5d96a'}
 else{const gr=x.createLinearGradient(0,0,256,96);gr.addColorStop(0,'#3a1a7a');gr.addColorStop(.5,'#8a2a9a');gr.addColorStop(1,'#1a2a8a');x.fillStyle=gr;x.fillRect(0,0,256,96);x.strokeStyle='#ffd6ff';x.lineWidth=4;x.strokeRect(5,5,246,86);x.fillStyle='#ffffff'}
 let f=40,t=String(name||'').slice(0,18)||'Rumah';x.font='bold '+f+'px sans-serif';while(x.measureText(t).width>220&&f>14){f-=2;x.font='bold '+f+'px sans-serif'}x.textAlign='center';x.fillText(t,128,58);
 const tex=new THREE.CanvasTexture(c),bd=new THREE.Mesh(new THREE.PlaneGeometry(.6,.225),new THREE.MeshBasicMaterial({map:tex}));bd.position.set(0,.4,.03);
 B(sg,.04,.3,.04,0x555555,-.24,.15,0,1);B(sg,.04,.3,.04,0x555555,.24,.15,0,1);const rim=prmBox(.66,.28,.02,st=='neon'?0x00e5ff:st=='emas'?0xf5d96a:0xff66cc,1);rim.position.set(0,.4,0);sg.add(rim);sg.add(bd);
 const gl=prmSpr(st=='neon'?0x00e5ff:st=='emas'?0xffd36a:0xff66cc,.9,.5);gl.position.set(0,.4,.06);sg.add(gl);const sh=prmBox(.05,.2,.01,0xffffff,.6);sh.position.set(0,.4,.045);sg.add(sh);
 an(t=>{if(st=='neon'){gl.material.opacity=.35+.3*Math.abs(Math.sin(t*2.2));rim.material.opacity=.7+.3*Math.sin(t*5)}else if(st=='emas'){sh.position.x=-.28+((t*.4)%1)*.56;sh.visible=true;gl.material.opacity=.3}else{rim.material.color.setHSL((t*.3)%1,1,.6);gl.material.color.setHSL((t*.3+.3)%1,1,.6);gl.material.opacity=.45}});g.add(sg)}
const DK_POS=[[-.85,.85],[.85,.85],[-.85,-.85],[.85,-.85],[0,1.02],[1.02,0]];
const PRM_DEK={
 d_fountain:(g,an)=>{const gd=0xd8b04a;B(g,.9,.12,.9,0xcfc8b8,0,.06,0,1);B(g,.8,.08,.8,0x6ad0ff,0,.13,0,1);B(g,.14,.6,.14,gd,0,.4,0,1);B(g,.5,.08,.5,gd,0,.64,0,1);B(g,.4,.04,.4,0x8ad8ff,0,.69,0,1);const ps=[];for(let i=0;i<8;i++){const s=prmSpr(0xbfeaff,.14,.9);g.add(s);ps.push(s)}an(t=>ps.forEach((s,i)=>{const f=(t*.9+i/8)%1,a=i*.78;s.position.set(Math.cos(a)*f*.4,.7+Math.sin(f*Math.PI)*.45,Math.sin(a)*f*.4);s.material.opacity=1-f*.6}))},
 d_patung:g=>{const gd=0xd8b04a;B(g,.6,.2,.6,0xb9bec6,0,.1,0,1);B(g,.4,.1,.4,0xcfd3d8,0,.25,0,1);B(g,.18,.4,.12,gd,0,.5,0,1);B(g,.14,.14,.14,gd,0,.78,0,1);B(g,.1,.07,.1,0xd8322f,0,.9,0,1);B(g,.06,.3,.06,gd,-.13,.5,0,1);B(g,.06,.3,.06,gd,.13,.55,0,1);B(g,.04,.5,.04,0x555555,.16,.62,0,1)},
 d_sakura:(g,an)=>{B(g,.1,.7,.1,0x6b4a2a,0,.35,0,1);B(g,.6,.35,.6,0xffa3c8,0,.85,0,1);B(g,.42,.25,.42,0xffc2dc,0,1.1,0,1);const ps=[];for(let i=0;i<8;i++){const m=prmBox(.05,.012,.04,0xffa3c8,.95);g.add(m);ps.push(m)}an(t=>ps.forEach((m,i)=>{const f=(t*.3+i/8)%1;m.position.set(Math.sin(i*2.2+t)*.4,1-f*1,Math.cos(i*1.7+t*.8)*.4);m.rotation.set(t+i,t*1.3,0)}))},
 d_gerbang:g=>{const gd=0xd8b04a;for(const s of[-1,1]){B(g,.12,.9,.12,gd,s*.5,.45,0,1);B(g,.16,.06,.16,0xfff0b0,s*.5,.93,0,1)}B(g,1.2,.12,.12,gd,0,.9,0,1);B(g,.7,.08,.1,gd,0,1.04,0,1);B(g,.3,.1,.1,gd,0,1.14,0,1)},
 d_lampu:(g,an)=>{B(g,.1,.06,.1,0x2b2b33,0,.03,0,1);B(g,.05,.9,.05,0x2b2b33,0,.48,0,1);B(g,.22,.05,.22,0x2b2b33,0,.95,0,1);const l=B(g,.16,.2,.16,0xfff2c0,0,1.07,0,1);B(g,.24,.05,.24,0x2b2b33,0,1.2,0,1);const gl=prmSpr(0xffe6a0,.9,.7);gl.position.set(0,1.07,0);g.add(gl);an(t=>{gl.material.opacity=.55+.15*Math.sin(t*3)})},
 d_mythic:(g,an)=>{B(g,.5,.1,.5,0x3a2a6a,0,.05,0,1);const cr=new THREE.Mesh(G(.28,.28,.28),new THREE.MeshBasicMaterial({color:0xb06cff,transparent:true,opacity:.9}));cr.position.y=.8;g.add(cr);const r1=new THREE.Mesh(new THREE.RingGeometry(.3,.34,24),new THREE.MeshBasicMaterial({color:0xff7ad9,transparent:true,opacity:.8,side:THREE.DoubleSide})),r2=new THREE.Mesh(new THREE.RingGeometry(.4,.44,24),new THREE.MeshBasicMaterial({color:0x6ad0ff,transparent:true,opacity:.8,side:THREE.DoubleSide}));r1.position.y=r2.position.y=.8;g.add(r1);g.add(r2);const gl=prmSpr(0xb06cff,1.2,.5);gl.position.y=.8;g.add(gl);an(t=>{cr.rotation.set(t,t*1.3,0);cr.position.y=.8+Math.sin(t*1.5)*.08;r1.rotation.set(t*.8,t,0);r2.rotation.set(t*1.1,-t*.7,1);cr.material.color.setHSL((t*.15)%1,.9,.65);gl.material.opacity=.4+.2*Math.sin(t*3)})}};
function rgBangun(b,d){if(!b.g||b.st!='done')return;const sig=JSON.stringify([d.ps,d.th,d.pn,d.pt,d.dk,b.lv]);if(b.rgs===sig)return;b.rgs=sig;
 if(b.rgG){b.g.remove(b.rgG);b.rgG=null}(b.rgH||[]).forEach(m=>{m.visible=true});b.rgH=[];b.rgA=[];const an=f=>b.rgA.push(f);
 const G0=new THREE.Group(),sc=SC.rumah||2;let prem=false;
 if(d.ps&&PRM_HOUSE[d.ps]){b.g.children.forEach(m=>{if(m.isMesh&&m.visible){m.visible=false;b.rgH.push(m)}});try{PRM_HOUSE[d.ps](G0,an);prem=true}catch(e){console.error(e)}}
 try{if(d.th&&PRM_THEME[d.th])PRM_THEME[d.th](G0,prem,an)}catch(e){console.error(e)}
 try{if(d.pn&&PRM_SIGN[d.pn])PRM_SIGN[d.pn](G0,d.pt||'',an)}catch(e){console.error(e)}
 (d.dk||[]).slice(0,6).forEach((id,i)=>{const f=PRM_DEK[id];if(!f)return;try{const s=new THREE.Group(),p=DK_POS[i];s.position.set(p[0],0,p[1]);s.scale.setScalar(.8/sc);f(s,an);G0.add(s)}catch(e){console.error(e)}});
 b.g.add(G0);b.rgG=G0}
function rgTerap(){if(typeof S=='undefined'||!S||!S.bs)return;for(const b of S.bs){if(b.t!='rumah'||!b.o)continue;const d=RG[b.o];if(d)rgBangun(b,d)}}
function rgDataMe(){const q=(ME&&ME.pq)||{};return{ps:q.rumah&&prmOwn(q.rumah)?q.rumah:'',th:q.tema&&prmOwn(q.tema)?q.tema:'',pn:q.papan&&prmOwn(q.papan)?q.papan:'',pt:String((ME&&(ME.nm||ME.u))||'').slice(0,20),dk:(q.dekor||[]).filter(prmOwn).slice(0,6),fu:(q.furn||[]).filter(prmOwn).slice(0,5),t:Date.now()}}
function rgSimpan(){if(!ME)return;const d=rgDataMe();RG[keyU(ME.u)]=d;try{rgTerap()}catch(e){console.error(e)}if(DBU())dbPut('/rumahgaya/'+keyU(ME.u),d)}
let rgT=-1e9;
async function rgTarik(force){if(!DBU())return;const n=performance.now();if(!force&&n-rgT<45000)return;rgT=n;const d=await dbGet('/rumahgaya.json');if(!d||typeof d!='object')return;const me=ME?keyU(ME.u):'';for(const k of Object.keys(d)){const e=d[k];if(!e||typeof e!='object')continue;if(k==me&&RG[k])continue;RG[k]={ps:PRM_HOUSE[e.ps]?e.ps:'',th:PRM_THEME[e.th]?e.th:'',pn:PRM_SIGN[e.pn]?e.pn:'',pt:String(e.pt||'').slice(0,20),dk:(Array.isArray(e.dk)?e.dk:[]).filter(i=>PRM_DEK[i]).slice(0,6),fu:(Array.isArray(e.fu)?e.fu:[]).filter(i=>PRM_FUR[i]).slice(0,5),t:+e.t||0}}rgTerap()}
/* ---------- furnitur interior ---------- */
const PRM_RA=[];
const PRM_FUR={
 f_gaming:{r:'tidur',f:(g)=>{const gd=0x1a1a22;bb(g,1.4,.06,.6,gd,1.75,.72,1.3);bb(g,.06,.72,.5,gd,1.1,FLR,1.3);bb(g,.06,.72,.5,gd,2.4,FLR,1.3);for(const x of[1.5,2.0]){B(g,.5,.32,.04,TVM,x,1.05,1.12,1);bb(g,.05,.1,.05,0x333333,x,.78,1.15)}const st=B(g,1.4,.03,.03,0xff2bd6,1.75,.74,1.0,1);const s2=new THREE.Mesh(G(1.4,.03,.03),new THREE.MeshBasicMaterial({color:0xff2bd6}));s2.position.set(1.75,.76,1.6);g.add(s2);PRM_RA.push(t=>s2.material.color.setHSL((t*.3)%1,1,.6));
   bb(g,.55,.5,.55,0x22222a,1.75,FLR,1.95);bb(g,.55,.7,.1,0xd8322f,1.75,.5,2.2);bb(g,.4,.12,.3,0x0a0a10,2.2,.78,1.35)}},
 f_meja:{r:'tidur',f:(g)=>{bb(g,1.3,.06,.65,0x2a2a33,.4,.72,2.0);bb(g,.06,.72,.55,0x2a2a33,-.22,FLR,2.0);bb(g,.06,.72,.55,0x2a2a33,1.02,FLR,2.0);const s=new THREE.Mesh(G(1.3,.03,.03),new THREE.MeshBasicMaterial({color:0x00e5ff}));s.position.set(.4,.7,2.34);g.add(s);PRM_RA.push(t=>s.material.color.setHSL((t*.4+.3)%1,1,.6));B(g,.36,.26,.04,TVM,.4,1.0,1.8,1);bb(g,.3,.05,.12,0x111116,.4,.75,2.1);bb(g,.28,.45,.4,0x1a1a22,.95,.75,1.9);const l=new THREE.Mesh(G(.02,.3,.02),new THREE.MeshBasicMaterial({color:0xff2bd6}));l.position.set(.82,.98,1.7);g.add(l);PRM_RA.push(t=>l.material.color.setHSL((t*.5)%1,1,.6))}},
 f_bed:{r:'tidur',f:(g)=>{const gd=0xd8b04a;bb(g,2.3,1.5,.14,gd,.3,FLR,-2.38);bb(g,2.3,.35,2.5,0x6b4a2a,.3,FLR,-1.2);bb(g,2.1,.3,2.3,0x8a1a2a,.3,.38,-1.15);bb(g,2.1,.05,1.1,gd,.3,.66,-.7);for(const[x,z]of[[-.8,-2.3],[1.4,-2.3],[-.8,-.1],[1.4,-.1]])bb(g,.08,2.2,.08,gd,x,FLR,z);bb(g,2.4,.06,2.6,0xf4e6c0,.3,2.2,-1.2);bb(g,.7,.18,.4,0xffe9a0,-.1,.68,-2.0);bb(g,.7,.18,.4,0xffe9a0,.7,.68,-2.0)}},
 f_sofa:{r:'tamu',f:(g)=>{const gd=0xd8b04a;bb(g,2.9,.55,1.1,0x8a1a2a,.2,FLR,1.0);bb(g,2.9,.8,.3,0x8a1a2a,.2,.5,1.5);bb(g,.3,.5,1.1,0x7a1424,-1.3,.5,1.0);bb(g,.3,.5,1.1,0x7a1424,1.7,.5,1.0);bb(g,2.95,.06,1.15,gd,.2,.42,1.0);bb(g,3.0,.06,.34,gd,.2,1.28,1.5);for(const x of[-.7,.2,1.1])bb(g,.7,.12,.7,0xffe9a0,x,.58,1.0);for(const x of[-1.35,1.75])bb(g,.12,.1,.12,gd,x,FLR,1.5)}},
 f_aquarium:{r:'tamu',f:(g)=>{bb(g,.8,.5,1.6,0x2a2f36,2.25,FLR,-.8);const tk=B(g,.7,.9,1.5,0x5ab8e8,2.25,.95,-.8,1);tk.material=new THREE.MeshLambertMaterial({color:0x7fd0ff,transparent:true,opacity:.45,emissive:0x2a7fb0,emissiveIntensity:.3});bb(g,.8,.06,1.6,0x2a2f36,2.25,1.4,-.8);bb(g,.7,.06,1.5,0xe8d8a8,2.25,.5,-.8);const fs=[];for(let i=0;i<5;i++){const f=new THREE.Mesh(G(.14,.08,.05),new THREE.MeshBasicMaterial({color:[0xff7a1a,0xffd21a,0x2f9aff,0xff4a8a,0x5aff9a][i]}));g.add(f);fs.push(f)}PRM_RA.push(t=>fs.forEach((f,i)=>{const x=Math.sin(t*.8+i*1.3);f.position.set(2.25+Math.sin(t*1.1+i)*.2,.8+i*.12,-.8+x*.55);f.rotation.y=Math.cos(t*.8+i*1.3)>0?0:Math.PI}))}}};
function prmRoom(g,k,H){PRM_RA.length=0;let key=null;try{const b=S.bs.find(q=>q.t=='rumah'&&q.x==H.x&&q.y==H.y);key=b&&b.o}catch(_){}if(!key)return;const d=RG[key];if(!d||!d.fu)return;d.fu.forEach(id=>{const f=PRM_FUR[id];if(f&&f.r==k){try{f.f(g)}catch(e){console.error(e)}}})}
/* pengatur waktu animasi rumah & ruangan */
setInterval(()=>{try{const t=performance.now()/1000;if(typeof S!='undefined'&&S&&S.bs)for(const b of S.bs)if(b.rgA&&b.rgA.length)b.rgA.forEach(f=>f(t));if(typeof HR!='undefined'&&HR&&PRM_RA.length)PRM_RA.forEach(f=>f(t))}catch(_){}},70);
setInterval(()=>{try{rgTerap()}catch(_){}},2500);
/* ---------- tampilan Toko Premium, inventaris, panel admin ---------- */
const PS={tab:'skin',q:'',tier:'',g:'',view:'shop',open:false};
(()=>{const st=document.createElement('style');st.textContent=`
#ps{position:absolute;inset:0;z-index:70;display:none;flex-direction:column;background:linear-gradient(180deg,#cfeaff 0%,#eef8ff 38%,#fff 100%);color:#10304f;font-family:inherit;overflow:hidden}
#ps.open{display:flex;animation:psIn .28s ease}
@keyframes psIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
#ps .ps-h{display:flex;align-items:center;justify-content:space-between;padding:12px 14px 8px;background:linear-gradient(135deg,#2f8fe8,#6cc4ff);color:#fff;border-bottom:3px solid #e8b923}
#ps .ps-t{font-size:15px;letter-spacing:.5px;font-weight:600}#ps .ps-t b{display:block;font-size:19px;letter-spacing:1px;color:#fff3b8;text-shadow:0 1px 2px #0003}
#ps .ps-x{width:38px;height:38px;border-radius:50%;border:0;background:#ffffff33;color:#fff;font-size:18px}
#ps .ps-bal{display:flex;gap:8px;align-items:center;padding:8px 12px;flex-wrap:wrap}
#ps .ps-dm{background:#fff;border:2px solid #e8b923;border-radius:20px;padding:6px 14px;font-size:16px;box-shadow:0 2px 6px #0001}
#ps .ps-vip{background:#fff7d6;border:2px solid #e8b923;border-radius:20px;padding:5px 12px;font-size:12px;color:#7a5a00}
#ps button{font-family:inherit}
#ps .ps-bal button,#ps .ps-nav button,#ps .ps-tabs button,#ps .ps-ch button{border:0;border-radius:18px;padding:7px 13px;font-size:13px;background:#e3f2ff;color:#1b5fa8;transition:.2s}
#ps .ps-bal>button{background:#e8b923;color:#4a3500;font-weight:700}
#ps .ps-nav{display:flex;gap:6px;padding:0 12px 6px}#ps .ps-nav button{flex:1;padding:9px 6px}
#ps .ps-nav button.on,#ps .ps-tabs button.on,#ps .ps-ch button.on{background:#2f8fe8;color:#fff;box-shadow:0 2px 8px #2f8fe855}
#ps .ps-tools{padding:0 12px 6px}#ps .ps-tools input{width:100%;box-sizing:border-box;border:2px solid #bcdcf7;border-radius:14px;padding:10px 14px;font-size:14px;background:#fff;color:#10304f}
#ps .ps-ch,#ps .ps-tabs{display:flex;gap:6px;padding:4px 12px;overflow-x:auto;scrollbar-width:none;flex-shrink:0}#ps .ps-ch button,#ps .ps-tabs button{white-space:nowrap;flex-shrink:0}
#ps .ps-grid{flex:1;overflow-y:auto;padding:10px 12px 90px;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;align-content:start;-webkit-overflow-scrolling:touch}
#ps .pc{position:relative;display:flex;flex-direction:column;gap:5px;background:#fff;border-radius:16px;padding:8px;border:2px solid var(--tc,#bcdcf7);box-shadow:0 3px 10px #1b5fa820;animation:psIn .3s ease;transition:transform .2s,box-shadow .2s}
#ps .pc:active{transform:scale(.98)}#ps .pc.own{background:#f2fff4}
#ps .pc .pv{position:relative;height:118px;border-radius:12px;display:flex;align-items:flex-end;justify-content:center;overflow:hidden;background:linear-gradient(180deg,#e9f5ff,color-mix(in srgb,var(--tc) 22%,#fff));box-shadow:inset 0 -3px 0 var(--tc)}
#ps .pc .pv img{height:100%;width:auto;max-width:100%;object-fit:contain;object-position:bottom}
#ps .pc .pv .pe{font-size:58px;align-self:center;filter:drop-shadow(0 3px 4px #0003)}
#ps .pc .ptier{position:absolute;top:5px;left:5px;font-size:10px;color:#fff;padding:2px 8px;border-radius:10px;background:var(--tc);font-weight:700}
#ps .pc .pown{position:absolute;top:5px;right:5px;font-size:10px;background:#2f9a4a;color:#fff;border-radius:10px;padding:2px 7px}
#ps .pc .pn{font-size:13px;line-height:1.2;min-height:2.4em;display:flex;align-items:center}
#ps .pc .pd{font-size:11px;color:#5a7690;line-height:1.25;min-height:2.5em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#ps .pc .pp{font-size:14px;font-weight:800;color:#1b5fa8}
#ps .pc .pa{display:grid;grid-template-columns:1fr;gap:4px;margin-top:auto}#ps .pc .pa.two{grid-template-columns:1fr 1fr}
#ps .pc .pa button{border:0;border-radius:12px;padding:9px 6px;font-size:12px;background:#2f8fe8;color:#fff;font-weight:700}
#ps .pc .pa button.alt{background:#e3f2ff;color:#1b5fa8}#ps .pc .pa button.on{background:#2f9a4a}#ps .pc .pa button:disabled{opacity:.55}
#ps .pc.t-mythic::before{content:"";position:absolute;inset:-2px;border-radius:17px;padding:2px;background:linear-gradient(120deg,#ff5fa8,#ffd36a,#6ad0ff,#ff5fa8);background-size:300% 300%;animation:psMy 5s linear infinite;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}
#ps .pc.t-legend{box-shadow:0 3px 14px #e8a02a55}
@keyframes psMy{0%{background-position:0 50%}100%{background-position:300% 50%}}
#ps .ps-empty{grid-column:1/-1;text-align:center;color:#6a86a0;padding:30px 10px;font-size:14px}
#ps .ps-box{grid-column:1/-1;background:#fff;border-radius:16px;padding:12px;border:2px solid #bcdcf7;font-size:13px}
#ps .ps-box h4{margin:0 0 6px;font-size:14px;color:#1b5fa8}#ps .ps-box small{color:#5a7690;display:block;margin:3px 0}
#ps .ps-row{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:6px 0}#ps .ps-row input,#ps .ps-row select{width:100%;box-sizing:border-box;border:2px solid #bcdcf7;border-radius:10px;padding:7px;font-size:13px;background:#fff;color:#10304f}
#ps .ps-box>button,#ps .ps-box .bt{border:0;border-radius:12px;padding:9px 12px;font-size:13px;background:#2f8fe8;color:#fff;font-weight:700;margin:4px 4px 0 0}
#psd{position:absolute;inset:0;z-index:80;display:none;align-items:flex-end;justify-content:center;background:#0a1e3a88}#psd.open{display:flex;animation:psIn .22s ease}
#psd .dd{width:100%;max-width:520px;background:#fff;border-radius:22px 22px 0 0;padding:14px 16px 20px;max-height:88%;overflow:auto;color:#10304f;border-top:4px solid var(--tc,#e8b923)}
#psd .dv{height:200px;border-radius:16px;display:flex;align-items:flex-end;justify-content:center;overflow:hidden;background:linear-gradient(180deg,#e9f5ff,color-mix(in srgb,var(--tc) 25%,#fff));box-shadow:inset 0 -4px 0 var(--tc)}
#psd .dv img{height:100%;width:auto;max-width:100%;object-fit:contain}#psd .dv .pe{font-size:96px;align-self:center}
#psd h3{margin:10px 0 2px;font-size:18px}#psd .tr{display:inline-block;font-size:11px;color:#fff;background:var(--tc);padding:2px 10px;border-radius:10px;font-weight:700}
#psd p{font-size:13px;color:#4a6680;margin:6px 0}#psd .db{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
#psd .db button{border:0;border-radius:14px;padding:12px;font-size:14px;font-weight:700;background:#2f8fe8;color:#fff}#psd .db button.alt{background:#e3f2ff;color:#1b5fa8}#psd .db button.on{background:#2f9a4a}
`;document.head.appendChild(st)})();
const prmTc=t=>(RAR[t]||RAR.common)[1],prmTn=t=>(RAR[t]||RAR.common)[0];
const prmEsc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function prmShell(){let e=$('ps');if(e)return e;e=document.createElement('div');e.id='ps';(typeof fr!='undefined'&&fr?fr:document.body).appendChild(e);
 e.innerHTML='<div class="ps-h"><div class="ps-t">TOKO PREMIUM<b>PULAU LANGIT</b></div><button class="ps-x" onclick="prmClose()">✕</button></div><div class="ps-bal" id="psb"></div><div class="ps-nav" id="psn"></div><div class="ps-tools" id="pst"></div><div class="ps-ch" id="psc"></div><div class="ps-tabs" id="psa"></div><div class="ps-grid" id="psg"></div>';
 const d=document.createElement('div');d.id='psd';d.onclick=ev=>{if(ev.target===d)prmDetailTutup()};(typeof fr!='undefined'&&fr?fr:document.body).appendChild(d);return e}
function prmOpen(tab,view){if(!ME){try{kartu(1)}catch(_){}toast('Buat 🪪 kartu warga dulu untuk berbelanja');return}try{hm(0)}catch(_){}prmShell();PS.open=true;if(tab)PS.tab=tab;PS.view=view||'shop';$('ps').classList.add('open');prmRender(true)}
function prmClose(){PS.open=false;const e=$('ps');if(e)e.classList.remove('open');prmDetailTutup()}
function prmTopup(){prmClose();hmDiamond()}
function prmRender(full){if(!PS.open)return;prmTop();if(PS.view=='shop')prmGrid();else if(PS.view=='inv')prmInv();else if(PS.view=='admin')prmAdmin()}
function prmTop(){const b=$('psb'),n=$('psn'),t=$('pst'),c=$('psc'),a=$('psa'),shop=PS.view!='admin';
 b.innerHTML=`<span class="ps-dm">💎 <b>${ME.dm|0}</b></span><button onclick="prmTopup()">＋ Top up</button>`+(prmVip()?`<span class="ps-vip">⭐ VIP · ${prmVipHari()} hari lagi</span>`:`<span class="ps-vip">VIP tidak aktif</span>`);
 n.innerHTML=`<button class="${PS.view=='shop'?'on':''}" onclick="PS.view='shop';prmRender()">🛍️ Toko</button><button class="${PS.view=='inv'?'on':''}" onclick="PS.view='inv';prmRender()">🎒 Inventaris</button>`+(OWNER?`<button class="${PS.view=='admin'?'on':''}" onclick="PS.view='admin';prmRender()">🛠️ Admin</button>`:'');
 t.innerHTML=PS.view=='shop'?`<input id="psq" type="search" placeholder="🔍 Cari produk…" value="${prmEsc(PS.q)}" oninput="PS.q=this.value;prmGrid()">`:'';
 c.innerHTML=PS.view=='shop'?['','common','rare','epic','legend','mythic'].map(k=>`<button class="${PS.tier==k?'on':''}" onclick="PS.tier='${k}';prmRender()">${k?prmTn(k):'Semua tier'}</button>`).join(''):'';
 a.innerHTML=PS.view=='admin'?'':PRM_TABS.map(x=>`<button class="${PS.tab==x[0]?'on':''}" onclick="PS.tab='${x[0]}';prmRender()">${x[1]} ${x[2]}</button>`).join('')}
/* produk skin diperlakukan sebagai bagian toko yang sama – harga & tier tetap dari SKN/RAR lama */
function prmSkinItems(){return SKN.map(s=>({id:s.id,skin:1,tab:'skin',g:s.g,n:s.n,p:s.p,t:s.id=='donatur'?'mythic':s.r,e:'👤',d:s.id=='donatur'?'Skin eksklusif: hanya satu pemain di seluruh game.':'Skin karakter 3D lengkap dengan aksesori & aura.',img:skSrc(skId(s,'f'),0),imgId:skId(s,'f')})).filter(s=>true)}
const prmItems=()=>prmSkinItems().concat(prmAll().filter(i=>i.a!==false));
function prmSkinOwn(id){return ME&&(ME.bp||[]).includes(id)}
function prmBtns(i,big){const bt=(cls,txt,fn,dis)=>`<button class="${cls||''}" ${dis?'disabled':''} onclick="event.stopPropagation();${fn}">${txt}</button>`;
 if(i.skin){const own=prmSkinOwn(i.id),on=ME.sk==i.id;if(i.id=='donatur')return own?`<div class="pa two" style="${big?'display:contents':''}">${bt(on&&ME.sv=='f'?'on':'','♀ '+(on&&ME.sv=='f'?'Dipakai':'Pakai'),"skinPakai('donatur','f')")}${bt(on&&ME.sv=='m'?'on':'','♂ '+(on&&ME.sv=='m'?'Dipakai':'Pakai'),"skinPakai('donatur','m')")}</div>`:`<div class="pa two">${bt('','Beli ♀',"donaturKlaim('f')")}${bt('','Beli ♂',"donaturKlaim('m')")}</div>`;
  return`<div class="pa">${own?(on?bt('on','✔ Dipakai',"skinPakai('')"):bt('','Pakai',`skinPakai('${i.id}')`)):bt('',`Beli`,`skinBeli('${i.id}')`)}</div>`}
 const own=prmOwn(i.id),act=prmAktif(i.id),vip=i.id=='vip30',canTry=PRM_TRYSL.includes(i.slot);
 if(i.st!=null&&!own&&!vip&&false)return'';
 let b='';if(vip)b=bt('',prmVip()?'Perpanjang 30 hari':'Beli',`prmBeli('${i.id}')`);else if(!own)b=bt('','Beli',`prmBeli('${i.id}')`)+(canTry?bt('alt','Coba',`prmCoba('${i.id}')`):'');else b=act?bt('on','✔ Dipakai',`prmLepas('${i.id}')`):bt('',PRM_MULTI[i.slot]?'Pasang':'Pakai',`prmPakai('${i.id}')`);
 return`<div class="pa ${(!own&&canTry&&!vip)?'two':''}">${b}</div>`}
function prmCard(i){const own=i.skin?prmSkinOwn(i.id):(i.id=='vip30'?prmVip():prmOwn(i.id)),tc=prmTc(i.t);
 const img=i.img?`<img src="${i.img}" ${i.skin?`data-id="${i.imgId}" data-i="0" onerror="skinErr(this)"`:''} alt="" loading="lazy">`:`<span class="pe">${i.e}</span>`;
 return`<div class="pc t-${i.t}${own?' own':''}" style="--tc:${tc}" onclick="prmDetail('${i.id}')"><div class="pv" data-em="${i.e}">${img}<span class="ptier">${prmTn(i.t)}</span>${own?'<span class="pown">'+(i.id=='vip30'?'AKTIF':'✔ Milik')+'</span>':''}</div><b class="pn">${prmEsc(i.n)}</b><small class="pd">${prmEsc(i.d)}</small><div class="pp">💎 ${i.p}${i.st!=null?` <small>· stok ${i.st}</small>`:''}</div>${prmBtns(i)}</div>`}
const prmTabOf=i=>i.tab;
function prmGrid(){const g=$('psg'),q=PS.q.trim().toLowerCase();let L=prmItems().filter(i=>(q?true:prmTabOf(i)==PS.tab)&&(!PS.tier||i.t==PS.tier)&&(!q||(i.n+' '+i.d).toLowerCase().includes(q)));
 let extra='';if(PS.tab=='skin'&&!q)extra=`<div class="ps-ch" style="grid-column:1/-1;padding:0">${[['','Semua'],['f','👧 Cewe'],['m','👦 Cowo']].map(x=>`<button class="${PS.g==x[0]?'on':''}" onclick="PS.g='${x[0]}';prmGrid()">${x[1]}</button>`).join('')}</div>`;
 if(PS.tab=='skin'&&!q&&PS.g)L=L.filter(i=>i.g==PS.g||i.id=='donatur');
 if(PS.tab=='vip'&&!q)extra+=`<div class="ps-box"><h4>⭐ Membership VIP</h4>${prmVip()?`Aktif sampai <b>${new Date(ME.vip).toLocaleDateString('id-ID')}</b> (${prmVipHari()} hari lagi).`:'Belum aktif. Beli VIP 30 Hari untuk mengaktifkan badge, aura, dan efek kedatangan premium.'}<small>Masa aktif tersimpan di akunmu dan dicatat di database.</small></div>`;
 g.innerHTML=extra+(L.length?L.map(prmCard).join(''):'<div class="ps-empty">Produk tidak ditemukan.</div>')}
function prmDetail(id){const i=prmItems().find(q=>q.id==id);if(!i)return;const d=$('psd'),tc=prmTc(i.t),own=i.skin?prmSkinOwn(i.id):(i.id=='vip30'?prmVip():prmOwn(i.id));
 const img=i.img?`<img src="${i.img}" ${i.skin?`data-id="${i.imgId}" data-i="0" onerror="skinErr(this)"`:''} alt="">`:`<span class="pe">${i.e}</span>`;
 const slotTxt={rumah:'Gaya rumah',tema:'Tema rumah',papan:'Papan nama rumah',ride:'Kendaraan',pet:'Pet pendamping',gerak:'Efek gerakan',nama:'Efek nama',partikel:'Partikel karakter',aura:'Aura',tongkat:'Aksesori tangan',gelar:'Gelar',badge:'Lencana',datang:'Efek kedatangan',furn:'Furnitur interior',dekor:'Dekorasi halaman',vip:'Membership',koleksi:'Item koleksi'}[i.slot]||'Skin karakter';
 d.style.setProperty('--tc',tc);d.innerHTML=`<div class="dd"><div class="dv" style="--tc:${tc}">${img}</div><span class="tr" style="--tc:${tc}">${prmTn(i.t)}</span> <small>${slotTxt}</small><h3>${prmEsc(i.n)}</h3><p>${prmEsc(i.d)}</p><div class="pp" style="font-size:18px;font-weight:800;color:#1b5fa8">💎 ${i.p}${i.st!=null?` · stok ${i.st}`:''} ${own?'· <span style="color:#2f9a4a">✔ dimiliki</span>':''}</div><div class="db">${prmBtns(i,true)}<button class="alt" onclick="prmDetailTutup()">Tutup</button></div></div>`;d.classList.add('open')}
function prmDetailTutup(){const d=$('psd');if(d)d.classList.remove('open')}
let PRM_TT=0;
function prmCoba(id){const it=prmItem(id);if(!it||!PRM_TRYSL.includes(it.slot)||!ME||!ME.v||!S.vil.includes(ME.v)){toast('Pratinjau langsung tidak tersedia untuk item ini');return}
 PRM_TRY={id,slot:it.slot};prmApply(ME.v);prmClose();try{lihatKu()}catch(_){}toast('👀 Pratinjau '+it.n+' selama 10 detik');clearTimeout(PRM_TT);PRM_TT=setTimeout(()=>{PRM_TRY=null;try{prmApply(ME.v)}catch(_){}prmOpen(PS.tab);prmDetail(id)},10000)}
/* ---------- inventaris ---------- */
function prmInv(){const g=$('psg'),own=[];
 prmAll().forEach(i=>{if(prmOwn(i.id)&&i.tab==PS.tab)own.push(i)});
 let h='';
 if(PS.tab=='skin'){const L=(ME.bp||[]).map(id=>SKN_BY[id]).filter(Boolean);h+=L.length?L.map(s=>prmCard({id:s.id,skin:1,tab:'skin',g:s.g,n:s.n,p:s.p,t:s.id=='donatur'?'mythic':s.r,e:'👤',d:ME.sk==s.id?'Sedang dipakai':'Dimiliki',img:skSrc(skId(s,ME.sv||'f'),0),imgId:skId(s,ME.sv||'f')})).join(''):'<div class="ps-empty">Belum punya skin. Beli di tab Toko.</div>'}
 else if(PS.tab=='vip'){h+=`<div class="ps-box"><h4>⭐ Status VIP</h4>${prmVip()?`<b>Aktif</b> sampai ${new Date(ME.vip).toLocaleDateString('id-ID')} (${prmVipHari()} hari lagi)`:'<b>Tidak aktif</b>. Beli VIP 30 Hari di Toko.'}</div>`+(own.length?own.map(prmCard).join(''):'')}
 else h+=own.length?own.map(prmCard).join(''):'<div class="ps-empty">Belum ada item di kategori ini.</div>';
 const act=Object.entries(prmEqMe()).map(([s,id])=>{const it=PRM_BASE[id]||prmItem(id);return it?`${it.e} ${prmEsc(it.n)}`:''}).filter(Boolean);
 const fur=((ME.pq&&ME.pq.furn)||[]).concat((ME.pq&&ME.pq.dekor)||[]).map(id=>{const it=PRM_BASE[id];return it?`${it.e} ${it.n}`:''}).filter(Boolean);
 g.innerHTML=`<div class="ps-box"><h4>✅ Sedang aktif</h4>${(act.concat(fur)).join(' · ')||'<small>Belum ada item premium yang dipakai.</small>'}${ME.sk?`<small>Skin: ${prmEsc((SKN_BY[ME.sk]||{}).n||'')}</small>`:''}</div>`+h}
/* ---------- panel admin (hanya Pak Bani, dibuktikan dengan kunci OWNER_PUBKEY) ---------- */
function prmAdmin(){const g=$('psg');if(!OWNER){g.innerHTML='<div class="ps-empty">🔒 Khusus admin.</div>';return}
 const k=prmKat()||{o:{},nw:[]},L=prmAll();
 g.innerHTML=`<div class="ps-box"><h4>🛠️ Panel Admin</h4><small>Perubahan ditandatangani kunci Pak Bani (OWNER_PUBKEY) lalu disiarkan ke semua pemain. Harga skin tidak bisa diubah dari sini.</small></div>`+
 `<div class="ps-box"><h4>➕ Produk baru (item koleksi)</h4><div class="ps-row"><input id="anN" placeholder="Nama"><input id="anP" type="number" placeholder="Harga 💎"></div><div class="ps-row"><select id="anT">${Object.keys(RAR).filter(x=>x!='donatur').map(x=>`<option value="${x}">${prmTn(x)}</option>`).join('')}</select><select id="anK">${PRM_TABS.filter(x=>x[0]!='skin').map(x=>`<option value="${x[0]}">${x[2]}</option>`).join('')}</select></div><div class="ps-row"><input id="anE" placeholder="Ikon emoji" maxlength="4"><input id="anD" placeholder="Deskripsi"></div><input type="file" id="anI" accept="image/*"><button onclick="prmAdminBaru()">Tambah produk</button></div>`+
 L.map(i=>{const x=(k.o&&k.o[i.id])||{};return`<div class="ps-box"><h4>${i.e} ${prmEsc(i.n)} <small>(${i.id})</small></h4><div class="ps-row"><input id="an_${i.id}" value="${prmEsc(i.n)}"><input id="ap_${i.id}" type="number" value="${i.p}"></div><div class="ps-row"><select id="at_${i.id}">${Object.keys(RAR).filter(z=>z!='donatur').map(z=>`<option value="${z}" ${z==i.t?'selected':''}>${prmTn(z)}</option>`).join('')}</select><input id="as_${i.id}" type="number" placeholder="Stok (kosong = tanpa batas)" value="${i.st!=null?i.st:''}"></div><label><input type="checkbox" id="aa_${i.id}" ${i.a===false?'':'checked'}> Aktif dijual</label><br><input type="file" id="ai_${i.id}" accept="image/*"><button onclick="prmAdminSimpan('${i.id}')">Simpan</button></div>`}).join('')+
 `<div class="ps-box"><h4>🧾 Riwayat transaksi</h4><button onclick="prmRiwayat()">Muat riwayat dari database</button><div id="arw"></div></div>`}
function prmGambar(file){return new Promise(res=>{if(!file)return res('');const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),s=Math.min(im.width,im.height);x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,96,96);res(c.toDataURL('image/jpeg',.6))};im.onerror=()=>res('');im.src=rd.result};rd.onerror=()=>res('');rd.readAsDataURL(file)})}
async function prmKatKirim(){if(!(await ownerSah())){toast('🔒 Ditolak: kunci verifikasi Pak Bani tidak ditemukan di perangkat ini');return false}
 const k=S.kat;k.ts=Date.now();const body=JSON.stringify({o:k.o,nw:k.nw});if(body.length>28000){toast('⚠️ Data katalog terlalu besar (kurangi gambar)');return false}try{save();ghKick()}catch(_){}const ok=await perintahKirim('katalog',{o:k.o,nw:k.nw});toast(ok?'✅ Katalog disimpan & disiarkan':'✅ Katalog disimpan (siaran online tidak aktif)');return true}
async function prmAdminSimpan(id){if(!OWNER)return;if(!(await ownerSah())){toast('🔒 Ditolak: butuh kunci verifikasi Pak Bani');return}
 S.kat=S.kat||{ts:0,o:{},nw:[]};const o=S.kat.o,val=z=>{const e=$(z+'_'+id);return e?e:null},p=parseInt(val('ap').value,10),stv=val('as').value.trim(),img=await prmGambar(val('ai').files&&val('ai').files[0]);
 if(!(p>0&&p<=1e6)){toast('Harga harus 1 – 1.000.000');return}const old=o[id]||{};o[id]={n:val('an').value.trim().slice(0,40)||undefined,p,t:val('at').value,a:val('aa').checked,st:stv===''?null:Math.max(0,parseInt(stv,10)||0),img:img||old.img||''};
 if(!o[id].img)delete o[id].img;if(await prmKatKirim())prmRender()}
async function prmAdminBaru(){if(!OWNER)return;if(!(await ownerSah())){toast('🔒 Ditolak: butuh kunci verifikasi Pak Bani');return}
 const n=$('anN').value.trim(),p=parseInt($('anP').value,10);if(!n||!(p>0&&p<=1e6)){toast('Isi nama dan harga (1 – 1.000.000)');return}const img=await prmGambar($('anI').files&&$('anI').files[0]);
 S.kat=S.kat||{ts:0,o:{},nw:[]};S.kat.nw.push({id:'x'+Date.now().toString(36),tab:$('anK').value,n:n.slice(0,40),p,t:$('anT').value,e:($('anE').value||'🎁').slice(0,4),d:($('anD').value||'Item koleksi premium.').slice(0,120),img});if(await prmKatKirim())prmRender()}
async function prmRiwayat(){const e=$('arw');e.innerHTML='Memuat…';const d=await dbGet('/beli.json');if(!d||typeof d!='object'){e.innerHTML='<small>Belum ada transaksi atau database tidak terjangkau.</small>';return}
 const rows=[],per={};for(const u of Object.keys(d)){const l=d[u]||{};for(const k of Object.keys(l)){const r=l[k];if(r&&r.i){const it=PRM_BASE[r.i]||prmItem(r.i);rows.push({u:u.replace(/,/g,'.'),n:it?it.n:r.i,p:r.p|0,t:+r.t||0});per[u]=(per[u]||0)+1}}}
 rows.sort((a,b)=>b.t-a.t);const tot=rows.reduce((a,r)=>a+r.p,0);
 e.innerHTML=`<small>${rows.length} transaksi • total 💎 ${tot} • ${Object.keys(per).length} pemain</small>`+rows.slice(0,60).map(r=>`<small>${new Date(r.t).toLocaleString('id-ID')} · @${prmEsc(r.u)} · ${prmEsc(r.n)} · 💎${r.p}</small>`).join('')+`<small><b>Pembelian per pemain:</b> ${Object.entries(per).sort((a,b)=>b[1]-a[1]).slice(0,30).map(([u,n])=>'@'+prmEsc(u.replace(/,/g,'.'))+' ×'+n).join(', ')}</small>`}
/* ---------- penjaga: terapkan efek ke karakter yang baru/berganti, bersihkan yang hilang ---------- */
const PRM_LIVE=new Set();
setInterval(()=>{try{if(typeof S=='undefined'||!S||!S.vil)return;
 for(const v of S.vil){if(!v.g)continue;if(v.me||v.rem){const key=v.me?prmPe():(v.pes||'');if(v.prmG!==v.g||v.prmK!==key){v.prmG=v.g;v.prmK=key;prmApply(v);PRM_LIVE.add(v)}}else if(v.prmClean){v.prmClean();PRM_LIVE.delete(v)}}
 for(const v of Array.from(PRM_LIVE))if(!S.vil.includes(v)){try{v.prmClean&&v.prmClean()}catch(_){}PRM_LIVE.delete(v)}}catch(e){console.error(e)}},700);
setInterval(()=>{try{if(ME&&DBU()){prmPulih();rgTarik()}}catch(_){}},60000);
setTimeout(()=>{try{if(ME&&DBU()){prmPulih();rgTarik(true)}}catch(_){}},6000);

function prmInvOpen(){prmOpen(null,'inv')}
function prmKatBersih(x,ts){const o={},nw=[];const src=(x&&x.o)||{};for(const id of Object.keys(src).slice(0,200)){const e=src[id];if(!e||typeof e!='object')continue;const r={};if(e.n)r.n=String(e.n).slice(0,40);if(e.p>0&&e.p<=1e6)r.p=e.p|0;if(RAR[e.t])r.t=e.t;if(e.a===false)r.a=false;if(e.st!=null)r.st=Math.max(0,e.st|0);if(typeof e.img=='string'&&e.img.startsWith('data:image/')&&e.img.length<12000)r.img=e.img;o[String(id).slice(0,30)]=r}
 for(const n of((x&&x.nw)||[]).slice(0,60)){if(!n||!n.id)continue;nw.push({id:String(n.id).slice(0,20),tab:PRM_TABS.some(t=>t[0]==n.tab)?n.tab:'aksesori',n:String(n.n||'Item').slice(0,40),p:Math.min(1e6,Math.max(1,n.p|0)),t:RAR[n.t]?n.t:'common',e:String(n.e||'🎁').slice(0,4),d:String(n.d||'').slice(0,120),img:typeof n.img=='string'&&n.img.startsWith('data:image/')&&n.img.length<12000?n.img:''})}
 return{ts,o,nw}}
