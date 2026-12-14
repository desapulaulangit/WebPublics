/* ====================== WARGA PULAU LANGIT v3 ======================
   Peta besar 96x96 • warga membangun kota sendiri (pathfinding A*, tidak menembus objek)
   v3.8: profil, HUD pemain, saldo SWP, rumah modern & interior • v3: pekerjaan warga (gaji 1 kas) • warga mencari sumber daya sendiri • minimal 100 warga • waktu real-time
       free camera • rekam layar • semua fitur di menu ☰ • tombol simpan • jalan tanpa server (bisa di Acode) */
const fr=document.getElementById('fr'),$=id=>document.getElementById(id);
const MAKS_WARGA=100;   // jumlah warga maksimal yang digambar (naikkan kalau HP/PC kuat)
/* ---------- mode pemilik (Pak Bani) ----------
   Pemain lain hanya menonton (menu & tambah warga/sumber daya terkunci). Pemilik masuk dengan PIN:
   ketuk pojok kiri atas 5x cepat, atau buka alamat game dengan #pemilik. Di komputer/HP sendiri (localhost, file://, Acode) langsung jadi pemilik. */
const PIN_BAWAAN='05939ed3aadd51cf797a48c676c5ad9ba567db8a79d35e0fea582891b9fb00c0';   // PIN bawaan: pakbani (ganti lewat alat-pemilik/buat-pin.html lalu isi config.js)
function PINHASH(){return typeof OWNER_PIN_SHA256!='undefined'?OWNER_PIN_SHA256:PIN_BAWAAN}
const LOCAL=location.protocol=='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
let OWNER=LOCAL||window.WPL_OPEN===true;try{if(!OWNER)OWNER=localStorage.getItem('wpl_owner')===PINHASH()}catch(_){}
const MIN_WARGA=1;      // jumlah warga awal = hanya Pak Bani; warga lain ditambah sendiri lewat menu ☰ (isi mis. 100 kalau mau kota selalu ramai)
const GAJI=1,CARRY=5,GDUR=4,PDUR=10;   // gaji (kas) per siklus kerja • muatan per perjalanan • detik mengumpulkan • detik 1 siklus kerja di bangunan
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const RK=['kayu','batu','makanan','besi','bahan'],RI={kayu:'🪵',batu:'🪨',makanan:'🌾',besi:'⚙️',bahan:'🧱'};
/* w,h = ukuran lahan (petak); p = warga minimal; c = biaya */
const DEF={rumah:{n:'Rumah',c:{kayu:8,bahan:4,kas:10},p:1,w:2,h:2},
sumur:{n:'Sumur',c:{batu:6,kas:8},p:3,w:1,h:1},
ladang:{n:'Ladang',c:{kayu:4,makanan:6,kas:5},p:2,w:2,h:2},
lumbung:{n:'Lumbung',c:{kayu:12,makanan:8,kas:15},p:4,w:2,h:2},
pasar:{n:'Pasar',c:{kayu:15,batu:8,kas:25},p:6,w:2,h:2},
taman:{n:'Taman',c:{kayu:10,bahan:5,kas:20},p:8,w:2,h:2},
kincir:{n:'Kincir Angin',c:{kayu:20,bahan:8,kas:30},p:8,w:1,h:1},
puskesmas:{n:'Puskesmas',c:{kayu:20,batu:15,bahan:10,kas:40},p:10,w:2,h:2},
menara:{n:'Menara Jaga',c:{batu:25,besi:8,kas:50},p:12,w:1,h:1},
sekolah:{n:'Sekolah',c:{kayu:25,batu:10,bahan:15,kas:50},p:14,w:2,h:2},
balaikota:{n:'Balai Kota',c:{kayu:20,batu:20,bahan:15,kas:30},p:5,w:2,h:2}};
const SC={ladang:2,lumbung:2,pasar:2,taman:2,puskesmas:2,sekolah:2,balaikota:2,rumah:2},BT={};
const PROG=['ladang','sumur','lumbung','pasar','kincir','ladang','puskesmas','taman','sekolah','menara','ladang','pasar','kincir','menara'];
const LOOP=['ladang','pasar','taman','menara','kincir','lumbung','puskesmas','sekolah','sumur'];
const CAP={rumah:p=>Math.ceil(p/2)+2,ladang:p=>2+(p/3|0),lumbung:p=>1+(p/10|0),pasar:p=>1+(p/12|0),taman:p=>1+(p/15|0),kincir:p=>1+(p/12|0),puskesmas:p=>1+(p/30|0),menara:p=>2+(p/10|0),sekolah:p=>1+(p/40|0),sumur:p=>1+(p/8|0)};
const KEY={kebun:'ladang',ladang:'ladang',sawah:'ladang',lumbung:'lumbung',pasar:'pasar',kincir:'kincir',menara:'menara',puskesmas:'puskesmas',klinik:'puskesmas',sehat:'puskesmas',rs:'puskesmas',sekolah:'sekolah',taman:'taman',sumur:'sumur',air:'sumur',balai:'balaikota',balaikota:'balaikota'};
const STG=[['🏕️ PEMUKIMAN',10,'DESA'],['🏘️ DESA',30,'KOTA'],['🏙️ KOTA',70,'KOTA BESAR'],['🌆 KOTA BESAR',0,'']];
const ACT={ladang:'farm',pasar:'shop',puskesmas:'visit',sekolah:'visit',taman:'rest',sumur:'look',lumbung:'look'};
const SPD=1.7;

/* ---------- three.js dasar ---------- */
const N0=96,N=136,OFS=(N-N0)/2,H2=N/2,CX=(N-1)/2,wx=v=>v-H2+.5,cellOf=v=>Math.floor(v+H2);   // v6: peta 136x136 (±2x luas lama 96x96); data lama digeser OFS petak supaya tetap di tempat semula
const inPlaza=(x,y)=>Math.max(Math.abs(x-CX),Math.abs(y-CX))<=5.5,inPlazaZone=(x,y)=>Math.max(Math.abs(x-CX),Math.abs(y-CX))<=6.5;   // alun-alun 12x12 + jalan keliling
const ren=new THREE.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,1.75));ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;fr.prepend(ren.domElement);
const sc=new THREE.Scene();sc.fog=new THREE.Fog(0xcdeeff,170,520);
const cam=new THREE.PerspectiveCamera(50,9/16,.1,1000);
const hemi=new THREE.HemisphereLight(0xffffff,0x8aa070,.6),sun=new THREE.DirectionalLight(0xfff2d0,.8),moon=new THREE.DirectionalLight(0x6f86ff,0);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,near:1,far:110});sc.add(hemi,sun,sun.target,moon);
const MC={},M=c=>{let m=MC[c];if(!m){m=MC[c]=new THREE.MeshLambertMaterial({color:c});m.userData.pl=1}return m},GC={},G=(w,h,d)=>GC[[w,h,d]]||(GC[[w,h,d]]=new THREE.BoxGeometry(w,h,d));
const WM=new THREE.MeshLambertMaterial({color:0xbfe6ff,emissive:0xffc860,emissiveIntensity:0}),CRY=new THREE.MeshLambertMaterial({color:0x6fd8ff,emissive:0x2aa0ff,emissiveIntensity:.5});
function B(g,w,h,d,c,x,y,z,ns){const m=new THREE.Mesh(G(w,h,d),c&&c.isMaterial?c:M(c));m.position.set(x,y,z);m.castShadow=!ns;m.receiveShadow=true;g.add(m);return m}
function Rf(g,r,h,c,x,y,z){const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,4),M(c));m.rotation.y=Math.PI/4;m.position.set(x,y+h/2,z);m.castShadow=true;g.add(m)}
/* gabungkan puluhan kotak kecil dalam satu bagian menjadi beberapa mesh saja (jauh lebih ringan di HP) */
const VCM=new THREE.MeshLambertMaterial({vertexColors:true});
function merge(p){const bk=new Map();
for(const m of p.children.slice()){if(!m.isMesh||m.isInstancedMesh||!m.geometry.index||!m.geometry.attributes.normal)continue;const mt=m.material;if(Array.isArray(mt)||mt.map)continue;
 const k=mt.userData.pl?'vc':mt.uuid;let e=bk.get(k);if(!e){e={mt,vc:!!mt.userData.pl,ms:[]};bk.set(k,e)}e.ms.push(m)}
for(const e of bk.values()){const P=[],Nn=[],C=[],I=[];let off=0,cs=false,rs=false;
 for(const m of e.ms){m.updateMatrix();const g=m.geometry.clone().applyMatrix4(m.matrix),a=g.attributes.position.array,b=g.attributes.normal.array,ix=g.index.array,c=m.material.color;
  for(let i=0;i<a.length;i++){P.push(a[i]);Nn.push(b[i])}
  if(e.vc)for(let i=0;i<a.length/3;i++)C.push(c.r,c.g,c.b);
  for(let i=0;i<ix.length;i++)I.push(ix[i]+off);off+=a.length/3;cs=cs||m.castShadow;rs=rs||m.receiveShadow;p.remove(m)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));if(e.vc)g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);
 const o=new THREE.Mesh(g,e.vc?VCM:e.mt);o.castShadow=cs;o.receiveShadow=rs;p.add(o)}}
/* langit */
const DU={top:{value:new THREE.Color()},bot:{value:new THREE.Color()}};
const dome=new THREE.Mesh(new THREE.SphereGeometry(620,24,16),new THREE.ShaderMaterial({uniforms:DU,side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 top,bot;varying float h;void main(){gl_FragColor=vec4(mix(bot,top,smoothstep(-.1,.6,h)),1.);}'}));dome.renderOrder=-3;sc.add(dome);
const sp=[];for(let i=0;i<450;i++){const a=Math.random()*6.28,y=Math.random()*.95+.05,r=Math.sqrt(1-y*y)*560;sp.push(Math.cos(a)*r,y*380,Math.sin(a)*r)}
const stGeo=new THREE.BufferGeometry();stGeo.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
const stars=new THREE.Points(stGeo,new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));stars.renderOrder=-2;sc.add(stars);
const sunBall=new THREE.Mesh(new THREE.SphereGeometry(16,16,12),new THREE.MeshBasicMaterial({color:0xfff0b0,fog:false})),moonBall=new THREE.Mesh(new THREE.SphereGeometry(11,16,12),new THREE.MeshBasicMaterial({color:0xdfe8ff,fog:false}));sc.add(sunBall,moonBall);
const isl=new THREE.Group();sc.add(isl);let dyn=new THREE.Group();isl.add(dyn);

/* ---------- peta 96x96 ---------- */
let r0=7;const R=()=>(r0=(r0*9301+49297)%233280)/233280;
const LAKE={x:CX-30,y:CX+26,rx:8,ry:6};                                   // danau (barat daya, posisi relatif pusat sama seperti dulu)
const inLake=(x,y)=>((x-LAKE.x)/LAKE.rx)**2+((y-LAKE.y)/LAKE.ry)**2<=1;
const inForest=(x,y)=>x<CX-24&&y<CX-20,inQuarry=(x,y)=>x>CX+24&&y<CX-20,inFarm=(x,y)=>x>CX+23&&y>CX+23&&x<N-3&&y<N-3;   // hutan (barat laut), tambang batu (timur laut), area pertanian (tenggara)
const FX0=Math.ceil(CX+24),FY0=FX0;                                       // pola ladang: 2 petak lahan + 1 petak jalan setapak
/* jenis petak: 0 rumput, 1 alun-alun, 2 jalan, 3 air, 4 batu, 5 trotoar */
const RINGS=[6.5,9.5,21.5,32.5,44.5,56.5];   // jalan keliling bertingkat; jalan raya silang melewati seluruh pulau
function ty(x,y){const dx=Math.abs(x-CX),dy=Math.abs(y-CX),m=Math.max(dx,dy);if(inLake(x,y))return 3;if(m<=5.5)return 1;
 if(dx<2||dy<2)return 2;   // jalan raya 4 petak
 const ok=R=>!(R>30&&inFarm(x,y));for(const R of RINGS)if((m==R||m==R+1)&&ok(R))return 2;   // jalan keliling 2 petak
 if(dx<3||dy<3)return 5;   // trotoar di tepi jalan raya
 for(const R of RINGS){if(!ok(R))continue;if(m==R+2||(R>6.5&&m==R-1))return 5}   // trotoar di tepi jalan keliling
 if(inQuarry(x,y))return 4;return 0}
const kind=[],blk0=[],blk=[];for(let x=0;x<N;x++){kind.push(new Uint8Array(N));blk0.push(new Uint8Array(N));blk.push(new Uint8Array(N))}
const isRoad=(a,b)=>a>=0&&b>=0&&a<N&&b<N&&(kind[a][b]==1||kind[a][b]==2||kind[a][b]==5);
const nearRoad=(x,y)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(isRoad(x+i,y+j))return 1;return 0};
const gm=new THREE.InstancedMesh(G(1,.5,1),M(0xffffff),N*N),dm=new THREE.Object3D(),cc=new THREE.Color(),TC=[[0x5fb84a,0x56ab42],[0xb9a98a,0xab9b7c],[0x6f737d,0x676b75],[0x3f9be0,0x3a92d6],[0x8e8e8c,0x838381],[0xc4c2bc,0xb8b6b0]];
const setI=(m,i,x,y,z,s=1,ry=0)=>{dm.position.set(x,y,z);dm.scale.setScalar(s);dm.rotation.set(0,ry,0);dm.updateMatrix();m.setMatrixAt(i,dm.matrix)};
for(let x=0;x<N;x++)for(let y=0;y<N;y++){const k=ty(x,y);kind[x][y]=k;if(k==3)blk0[x][y]=1;setI(gm,x*N+y,wx(x),-.25,wx(y));gm.setColorAt(x*N+y,cc.setHex(TC[k][(x+y)%2]).multiplyScalar(.93+R()*.14))}
gm.receiveShadow=true;gm.frustumCulled=false;isl.add(gm);
blk0[Math.round(CX-1.5)][Math.round(CX+24.5)]=blk0[Math.round(CX+1.5)][Math.round(CX+24.5)]=1;   // tiang gerbang
/* pohon (hutan lebat di barat laut), batu (tambang di timur laut) */
const TL=[];for(let x=0;x<N;x++)for(let y=0;y<N;y++){if(kind[x][y]!=0||blk0[x][y]||nearRoad(x,y)||inFarm(x,y))continue;if(y>=CX+20&&Math.abs(x-CX)<5)continue;
const m=Math.max(Math.abs(x-CX),Math.abs(y-CX)),p=inForest(x,y)?.55:m<=12?.01:m<=22?.04:m<=50?.1:.14;if(R()<p){blk0[x][y]=1;TL.push([x,y,.8+R()*.6,R()<(inForest(x,y)?.65:.3)?1:0])}}
const RK2=[];for(let x=0;x<N;x++)for(let y=0;y<N;y++){const k=kind[x][y];if((k!=0&&k!=4)||blk0[x][y]||nearRoad(x,y)||inFarm(x,y))continue;if(R()<(k==4?.3:.025)){blk0[x][y]=1;RK2.push([x,y,.6+R()*(k==4?1.1:.7),R()*3])}}
const DT=[];for(let x=0;x<N;x++)for(let y=0;y<N;y++)if(kind[x][y]==0&&!blk0[x][y]&&!inFarm(x,y)&&R()<.3)DT.push([x+R(),y+R(),[0x3f9a35,0x4cae3d,0xff6b8a,0xffd23f,0xffffff,0xb78cff][R()*6|0]]);
const mkI=(g,m,n)=>{const i=new THREE.InstancedMesh(g,m,Math.max(1,n));i.castShadow=true;i.frustumCulled=false;isl.add(i);return i};
const RT=TL.filter(t=>!t[3]),PN=TL.filter(t=>t[3]);
const T1=mkI(G(.2,.5,.2),M(0x7a4a26),RT.length),T2=mkI(G(.65,.55,.65),M(0x2f8f3a),RT.length),T3=mkI(G(.4,.4,.4),M(0x3aa84a),RT.length),
P1=mkI(G(.18,.5,.18),M(0x6a4326),PN.length),P2=mkI(new THREE.ConeGeometry(.5,.8,6),M(0x1f7a42),PN.length),P3=mkI(new THREE.ConeGeometry(.38,.65,6),M(0x2a9150),PN.length),P4=mkI(new THREE.ConeGeometry(.22,.5,6),M(0x37a860),PN.length);
RT.forEach((t,i)=>{[[T1,.25],[T2,.75],[T3,1.15]].forEach(([m,h])=>setI(m,i,wx(t[0]),h*t[2],wx(t[1]),t[2]))});
PN.forEach((t,i)=>{[[P1,.25],[P2,.85],[P3,1.3],[P4,1.7]].forEach(([m,h])=>setI(m,i,wx(t[0]),h*t[2],wx(t[1]),t[2]))});
const rkm=mkI(G(.4,.28,.34),M(0x9a9ea8),RK2.length);
const TREEIDX=new Map();RT.forEach((t,i)=>TREEIDX.set(t[0]*N+t[1],['r',i]));PN.forEach((t,i)=>TREEIDX.set(t[0]*N+t[1],['p',i]));RK2.forEach((t,i)=>TREEIDX.set(t[0]*N+t[1],['k',i]));
function clearTrees(x,y,w,h){for(let i=0;i<w;i++)for(let j=0;j<h;j++){const a=x+i,b=y+j,e=TREEIDX.get(a*N+b);if(!e)continue;TREEIDX.delete(a*N+b);blk0[a][b]=0;blk[a][b]=0;(e[0]=='r'?[T1,T2,T3]:e[0]=='p'?[P1,P2,P3,P4]:[rkm]).forEach(m=>{setI(m,e[1],0,-90,0,.001);m.instanceMatrix.needsUpdate=true})}}
/* titik sumber daya yang dicari warga: [x,y,0=berdiri di sebelahnya | 1=berdiri di petak itu] */
const NODE={kayu:[],batu:[],besi:[],makanan:[],bahan:[]};
RK2.forEach((r,i)=>{const q=kind[r[0]][r[1]]==4,fe=q&&i%3==0;setI(rkm,i,wx(r[0]),.1*r[2],wx(r[1]),r[2],r[3]);rkm.setColorAt(i,cc.setHex(fe?0xd89a7a:0xffffff));if(q)(fe?NODE.besi:NODE.batu).push([r[0],r[1],0])});
TL.forEach(t=>{if(inForest(t[0],t[1]))NODE.kayu.push([t[0],t[1],0])});if(NODE.kayu.length<8)TL.forEach(t=>NODE.kayu.push([t[0],t[1],0]));
{const dd=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],shore=[];for(let x=1;x<N-1;x++)for(let y=1;y<N-1;y++){if(blk0[x][y]||kind[x][y]==3)continue;if(dd.some(([a,b])=>kind[x+a][y+b]==3))shore.push([x,y,1])}shore.forEach((q,i)=>NODE[i%2?'bahan':'makanan'].push(q))}
const dtm=new THREE.InstancedMesh(G(.07,.16,.07),M(0xffffff),Math.max(1,DT.length));dtm.frustumCulled=false;DT.forEach((d,i)=>{setI(dtm,i,d[0]-H2,.08,d[1]-H2);dtm.setColorAt(i,cc.setHex(d[2]))});isl.add(dtm);
/* marka jalan */
const dsh=[];for(let y=0;y<N;y++)if(Math.abs(y-CX)>7.5)dsh.push([0,wx(y),0]);for(let x=0;x<N;x++)if(Math.abs(x-CX)>7.5)dsh.push([wx(x),0,Math.PI/2]);
const dsm=new THREE.InstancedMesh(G(.1,.02,.42),M(0xf4f1e6),dsh.length);dsm.frustumCulled=false;dsh.forEach((d,i)=>setI(dsm,i,d[0],.012,d[1],1,d[2]));isl.add(dsm);
const lake=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.04,40),new THREE.MeshLambertMaterial({color:0x4aa8ff,emissive:0x1a60b0,emissiveIntensity:.2,transparent:true,opacity:.85}));lake.scale.set(LAKE.rx+.3,1,LAKE.ry+.3);lake.position.set(wx(LAKE.x),.03,wx(LAKE.y));isl.add(lake);
/* lampu jalan */
function lamp(x,z){const g=new THREE.Group();B(g,.08,1.1,.08,0x2b2b33,0,.55,0,1);B(g,.22,.2,.22,WM,0,1.2,0,1);g.position.set(x,0,z);isl.add(g)}
for(let k=12;k<=66;k+=6)[1,-1].forEach(s=>[2.5,-2.5].forEach(o=>{lamp(o,s*k);lamp(s*k,o)}));
/* label teks (dipakai gerbang & nama warga) */
function drawLabel(s,t){const c=s.userData.c,x=c.getContext('2d');x.clearRect(0,0,384,64);let f=40;x.font='bold '+f+'px sans-serif';while(x.measureText(t).width>360&&f>14){f-=2;x.font='bold '+f+'px sans-serif'}
x.textAlign='center';x.lineWidth=7;x.strokeStyle='#0a1432';x.strokeText(t,192,46);x.fillStyle=s.userData.col||'#fff';x.fillText(t,192,46);s.material.map.needsUpdate=true}
function label(t,col,sw){const c=document.createElement('canvas');c.width=384;c.height=64;
const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,transparent:true}));s.userData.c=c;s.userData.col=col;drawLabel(s,t);s.scale.set(sw||2.4,(sw||2.4)/6,1);s.renderOrder=10;return s}
/* gerbang selamat datang (jalan masuk warga baru, selatan) */
{const g=new THREE.Group(),ST0=0xb9bec6,GY0=0x9097a3;[-1.5,1.5].forEach(x=>{B(g,.45,2.6,.45,ST0,x,1.3,0);B(g,.55,.2,.55,GY0,x,2.7,0)});B(g,3.9,.35,.5,0x6b4226,0,2.65,0);B(g,3.9,.1,.55,0xe8b923,0,2.88,0,1);
const s=label('PULAU LANGIT','#ffe14d',3.6);s.position.set(0,3.4,0);g.add(s);g.position.set(0,0,wx(Math.round(CX+24.5)));isl.add(g)}
/* dasar pulau: batuan, stalaktit, kristal */
[0x8a5a36,0x7a4d2d,0x6b4226,0x5c381f,0x4d2f1a,0x402815,0x38230f,0x2f1d0d].forEach((c,i)=>B(isl,N*(1-i*.125),2.2,N*(1-i*.125),c,0,-1.6-i*2.2,0,1));
for(let i=0;i<90;i++){const a=R()*6.28,r=Math.sqrt(R())*N*.33,h=3+R()*14,m=new THREE.Mesh(new THREE.ConeGeometry(.8+R()*2.2,h,5),M(i%2?0x4d2f1a:0x5c381f));m.rotation.x=Math.PI;m.position.set(Math.cos(a)*r,-4-h/2-R()*4,Math.sin(a)*r);isl.add(m)}
for(let i=0;i<20;i++){const a=R()*6.28,r=5+R()*N*.25,m=new THREE.Mesh(new THREE.OctahedronGeometry(.8,0),CRY);m.scale.y=2;m.rotation.z=R()-.5;m.position.set(Math.cos(a)*r,-4-R()*10,Math.sin(a)*r);isl.add(m)}
/* pulau kecil melayang & awan */
const islets=[];for(let i=0;i<10;i++){const g=new THREE.Group(),s=2+R()*3;B(g,s,.5,s,0x66c84f,0,-.25,0,1);B(g,s*.8,.9,s*.8,0x7a4d2d,0,-.95,0,1);B(g,s*.4,.9,s*.4,0x5c381f,0,-1.85,0,1);B(g,.2,.5,.2,0x7a4a26,0,.25,0,1);B(g,.7,.6,.7,0x2f8f3a,0,.8,0,1);const a=i*.63+R(),r=N*.72+R()*18;g.position.set(Math.cos(a)*r,-4+R()*14,Math.sin(a)*r);g.userData.p=R()*6;sc.add(g);islets.push(g)}
const clouds=[],CM=new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x333333});for(let i=0;i<28;i++){const g=new THREE.Group();for(let j=0;j<5;j++){const m=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),CM);m.scale.set(1.6+Math.random()*1.6,1+Math.random()*.6,1.3+Math.random());m.position.set(j*1.8-3.6,Math.random()*.5,Math.random()-.5);g.add(m)}const a=Math.random()*6.28,r=N*.98+Math.random()*N*.7,y=-3+Math.random()*21;g.userData.a=a;g.userData.r=r;g.userData.y=y;g.position.set(Math.cos(a)*r,y,Math.sin(a)*r);sc.add(g);clouds.push(g)}

/* ---------- model bangunan (digambar 1x1, lalu diperbesar sesuai lahan) ---------- */
const RD=0xd0432e,BR=0x6b4226,ST=0xb9bec6,GY=0x9097a3,BL=0x3f6fd0,GD=0xe8b923,WLS=[0xf5e6c8,0xf2d3a5,0xe4ecf2,0xf4c6b0,0xd6e8c0],RFS=[0xd0432e,0x3f6fd0,0x8a52b0,0xe0902e,0x2f9a8a];
const MK={rumah:(g,i)=>{B(g,.7,.9,.7,WLS[i],0,.45,0);Rf(g,.66,.6,RFS[i],0,.9,0);B(g,.12,.35,.12,0x8a5a45,.2,1.25,-.15);B(g,.2,.4,.02,BR,0,.2,.361);B(g,.3,.05,.12,ST,0,.025,.42,1);B(g,.16,.16,.02,WM,-.22,.58,.361,1);B(g,.16,.16,.02,WM,.22,.58,.361,1)},
ladang:g=>{B(g,.92,.1,.92,0x7a4a26,0,.05,0);for(let i=0;i<4;i++)B(g,.12,.28,.7,i%2?0x62b834:0xd9b84a,-.3+i*.2,.24,0,1);B(g,.2,.2,.2,0xe0c060,.3,.2,-.38,1)},
lumbung:g=>{B(g,.8,1.1,.8,RD,0,.55,0);Rf(g,.82,.7,BR,0,1.1,0);B(g,.34,.5,.02,0xf5e6c8,0,.25,.41);B(g,.04,.62,.03,RD,0,.25,.425,1).rotation.z=.6;B(g,.04,.62,.03,RD,0,.25,.425,1).rotation.z=-.6;B(g,.2,.2,.02,0x3a2410,0,.95,.41,1)},
pasar:g=>{B(g,.8,.4,.5,0xb0804a,0,.2,.1);[[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]].forEach(p=>B(g,.04,.8,.04,0xdddddd,p[0],.4,p[1],1));for(let i=0;i<5;i++)B(g,.18,.06,.9,i%2?0xffffff:0xe84a5f,-.36+i*.18,.85,0,1);[[-.25,0xe84a5f],[0,0xf0a02e],[.25,0x62b834]].forEach(c=>B(g,.15,.12,.15,c[1],c[0],.46,.1,1))},
puskesmas:g=>{const W=0xf4f6f8,TL_=0x2f9a8a,RC=0xe0313a;B(g,.9,.6,.7,W,0,.3,0);B(g,.96,.06,.76,TL_,0,.63,0);B(g,.5,.3,.4,W,0,.81,-.08);B(g,.54,.05,.44,TL_,0,.985,-.08);
B(g,.22,.06,.02,RC,0,.52,.361,1);B(g,.06,.22,.02,RC,0,.52,.361,1);B(g,.2,.3,.02,0x6ab7d8,0,.15,.351,1);[-.3,.3].forEach(x=>B(g,.14,.14,.02,WM,x,.38,.351,1));[-.15,.15].forEach(x=>B(g,.1,.1,.02,WM,x,.84,.121,1));B(g,.3,.05,.14,ST,0,.025,.42,1)},
sekolah:g=>{const Y=0xf2d36a,RR=0xc23b2e;B(g,.95,.5,.6,Y,0,.25,0);B(g,1,.08,.65,RR,0,.54,0);B(g,.3,.35,.4,Y,0,.72,-.05);Rf(g,.32,.3,RR,0,.9,-.05);[-.33,-.11,.11,.33].forEach(x=>B(g,.12,.14,.02,WM,x,.3,.301,1));B(g,.16,.28,.02,BR,0,.14,.311,1);B(g,.08,.08,.02,GD,0,.72,.16,1);
B(g,.02,.9,.02,0xdddddd,.42,.45,.4,1);B(g,.18,.05,.01,RD,.51,.83,.4,1);B(g,.18,.05,.01,0xffffff,.51,.78,.4,1)},
taman:g=>{B(g,.96,.06,.96,0x4cbf4a,0,.03,0,1);B(g,.12,.065,.96,0xd8d0bd,0,.033,0,1);B(g,.96,.065,.12,0xd8d0bd,0,.033,0,1);B(g,.3,.09,.3,0x4aa8ff,0,.05,0,1);B(g,.05,.22,.05,0xdddddd,0,.17,0,1);B(g,.12,.04,.12,0xdddddd,0,.3,0,1);
[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]].forEach((p,i)=>{B(g,.06,.2,.06,0x7a4a26,p[0],.16,p[1],1);B(g,.26,.24,.26,i%2?0x2f8f3a:0x3aa84a,p[0],.4,p[1])});[[-.3,0],[.3,0]].forEach(p=>B(g,.07,.05,.2,BR,p[0],.1,p[1],1));[[0xff6b8a,-.15,.28],[0xffd23f,.15,-.28],[0xb78cff,.28,.15]].forEach(f=>B(g,.06,.06,.06,f[0],f[1],.1,f[2],1))},
sumur:g=>{B(g,.4,.3,.4,ST,0,.15,0);B(g,.28,.05,.28,0x2a60a0,0,.31,0,1);[-.17,.17].forEach(x=>B(g,.04,.5,.04,BR,x,.5,0,1));B(g,.4,.04,.08,BR,0,.75,0,1);Rf(g,.36,.25,RD,0,.76,0);B(g,.1,.1,.1,0xb8864a,0,.55,0,1)},
kincir:g=>{B(g,.5,1.6,.5,ST,0,.8,0);B(g,.7,.3,.7,GY,0,.15,0);Rf(g,.5,.4,BR,0,1.6,0);B(g,.16,.3,.02,BR,0,.25,.26,1);B(g,.12,.12,.02,WM,0,.95,.26,1);const b=new THREE.Group();b.position.set(0,1.3,.32);B(b,.1,1.2,.03,0xf5e6c8,0,0,0);B(b,1.2,.1,.03,0xf5e6c8,0,0,0);g.add(b);g.userData.bl=b},
menara:g=>{B(g,.8,.3,.8,GY,0,.15,0);B(g,.6,2.4,.6,GY,0,1.2,0);B(g,.78,.2,.78,ST,0,2.45,0);[[-.33,-.33],[0,-.33],[.33,-.33],[-.33,0],[.33,0],[-.33,.33],[0,.33],[.33,.33]].forEach(p=>B(g,.16,.18,.16,ST,p[0],2.65,p[1],1));Rf(g,.4,.8,BL,0,2.55,0);B(g,.1,.3,.02,WM,0,1.2,.31,1);B(g,.1,.3,.02,WM,0,1.9,.31,1)}};

/* ---------- karakter: Pak Bani & warga (setiap warga punya tampilan unik) ---------- */
const SK=0xf2b98e,SH=0xc99a58,PT=0xb58a45,BK=0x1a1a1f;
const lc=document.createElement('canvas');lc.width=lc.height=64;(x=>{x.fillStyle='#ffd24a';x.beginPath();x.arc(46,20,11,0,7);x.fill();x.fillStyle='#4a8fe0';x.beginPath();x.ellipse(32,50,26,10,0,0,7);x.fill();x.fillStyle='#e8c46a';x.beginPath();x.ellipse(30,44,16,6,0,0,7);x.fill();x.strokeStyle='#7a4a26';x.lineWidth=4;x.beginPath();x.moveTo(30,44);x.lineTo(28,22);x.stroke();x.fillStyle='#2f9a3a';for(let a=0;a<5;a++){x.beginPath();x.ellipse(28+Math.cos(a*1.3)*9,20+Math.sin(a*1.3)*5,9,3,a*1.3,0,7);x.fill()}})(lc.getContext('2d'));
const LOGO=new THREE.CanvasTexture(lc),OLM=new THREE.MeshBasicMaterial({color:0x101018,side:THREE.BackSide});
const GL=[new THREE.MeshLambertMaterial({color:0x7fd6ff,transparent:true,opacity:.5}),new THREE.MeshLambertMaterial({color:0x222233,transparent:true,opacity:.9})];
function OL(p,m){const o=new THREE.Mesh(m.geometry,OLM);o.position.copy(m.position);o.scale.setScalar(1.16);p.add(o)}
function bo(p,...a){const m=B(p,...a);OL(p,m);return m}
const SKINS=[0xffe0c4,0xf2b98e,0xe0a070,0xc68642,0x9b6a3c,0x6b4423,0xf7d1b5],
HAIRC=[0x1a1a1f,0x2b1b12,0x3b2314,0x6b3f1d,0xa0622d,0xd8b36a,0xc0392b,0x8a8a8a,0xeeeeee,0x2a4d9b,0x7a3fb0,0x2f9a8a,0xff7aa8],
SHIRTC=[0xd8322f,0x3f6fd0,0x2f9a4a,0xf0a02e,0x8a52b0,0x2f9a8a,0xe84a5f,0xf4f1e6,0x34495e,0xe8b923,0x7fd6ff,0xff8fb1,0x9bd14a,0x6d4c41,0xff6f3c,0x4db6ac],
PANTC=[0x2b3a67,0x3a3a44,0x6b4a2a,0x1f5f4a,0x7a2e2e,0x555b66,0x8a7a5a,0x2c2c2c,0x3d5a80,0x5a3d6e],SHOEC=[0x1a1a1f,0x4a2f1a,0xffffff,0xd8322f,0x2f4f9a],
HATS=[-1,-1,-1,-1,-1,1,1,2,3,4,4,5,6],WORN=['kacamata','kacamata hitam','syal','ransel','kalung','bunga','headphone','kumis','jenggot'],HELD=['cangkul','bendera','keranjang','tongkat'];
const hash=s=>{let h=2166136261;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function mkLook(key,salt){const r=rng(hash(key)^Math.imul(salt+1,2654435761)),pk=a=>a[r()*a.length|0];
const hair={s:r()*9|0,c:pk(HAIRC)},ht=pk(HATS),hat=ht<0?null:{t:ht,c:pk(SHIRTC)},hand=r()<.45?pk(HELD):null,worn=[];for(let i=r()*3|0;i>0;i--){const a=pk(WORN);if(!worn.includes(a))worn.push(a)}
return{skin:pk(SKINS),hair,hat,shirt:pk(SHIRTC),style:r()*6|0,pants:pk(PANTC),shoe:pk(SHOEC),shorts:r()<.22,skirt:r()<.12,long:r()<.3,hand,worn,ac:pk(SHIRTC),sc:.8+r()*.1,face:r()*3|0}}
const sig=l=>[l.skin,l.hat?l.hat.t+'/'+l.hat.c:'-',l.hat&&l.hat.t==4?'':l.hair.s+'/'+l.hair.c,l.shirt,l.style,l.pants,l.shoe,l.shorts|0,l.skirt|0,l.long|0,l.hand,l.worn.join(),l.ac,l.face].join('|');
function newLook(key){let l,i=0;do{l=mkLook(key,i++)}while(S.looks.has(sig(l))&&i<80);S.looks.add(sig(l));return l}
const BANI={bani:1,skin:SK,shirt:SH,pants:PT,shoe:BK,hair:{s:-1,c:BK},hat:null,style:-1,worn:[],hand:null,face:0,sc:1};
function hairHat(g,l){const hc=l.hair.c,hs=l.hair.s,ht=l.hat?l.hat.t:-1,hcol=l.hat?l.hat.c:0,top=ht<0||ht==3;
if(ht==4){B(g,.36,.1,.32,hcol,0,.7,0,1);B(g,.05,.32,.3,hcol,-.175,.55,0,1);B(g,.05,.32,.3,hcol,.175,.55,0,1);B(g,.36,.34,.07,hcol,0,.54,-.15,1);B(g,.36,.07,.2,hcol,0,.42,.02,1);return}
if(hs>=0&&hs!=6){const base=[0,1,2,3,7].includes(hs);
 if(base){if(top)B(g,.32,.09,.28,hc,0,.7,0,1);B(g,.32,.2,.07,hc,0,.58,-.13,1);for(const s of[-1,1])B(g,.03,.1,.1,hc,s*.155,.6,.04,1)}
 if(hs==1)B(g,.32,.07,.04,hc,0,.64,.14,1);
 if(hs==2){B(g,.32,.3,.07,hc,0,.45,-.13,1);for(const s of[-1,1])B(g,.04,.28,.1,hc,s*.165,.5,-.02,1)}
 if(hs==3&&top)B(g,.12,.12,.12,hc,0,.8,-.06,1);
 if(hs==4&&top){B(g,.3,.05,.27,hc,0,.69,0,1);for(let i=-2;i<=2;i++)B(g,.06,.1+(i&1?.06:0),.06,hc,i*.065,.76,0,1)}
 if(hs==5&&top)B(g,.42,.2,.38,hc,0,.72,-.01,1);
 if(hs==7)B(g,.08,.22,.08,hc,0,.5,-.2,1);
 if(hs==8&&top)B(g,.07,.12,.28,hc,0,.74,0,1)}
if(ht==1){B(g,.33,.08,.29,hcol,0,.72,0,1);B(g,.3,.025,.13,hcol,0,.69,.2,1)}
if(ht==2){B(g,.33,.15,.3,hcol,0,.74,0,1);B(g,.08,.08,.08,0xffffff,0,.84,0,1)}
if(ht==3){B(g,.32,.04,.28,hcol,0,.65,0,1);B(g,.06,.06,.04,hcol,.13,.65,-.15,1)}
if(ht==5){B(g,.62,.025,.62,0xe0c060,0,.7,0,1);B(g,.3,.1,.3,0xe0c060,0,.76,0,1)}
if(ht==6){B(g,.34,.12,.3,0xffd23f,0,.73,0,1);B(g,.36,.03,.34,0xffd23f,0,.68,0,1)}}
function mkChar(l){const g=new THREE.Group(),u=g.userData;u.L=[];u.A=[];const sk=l.skin,sh=l.shirt,sl=l.long||l.bani?sh:sk,bn=l.bani;
for(const s of[-1,1]){const lg=new THREE.Group();lg.position.set(s*.065,.2,0);
 if(l.skirt)bo(lg,.085,.14,.085,sk,0,-.07,0,1);else if(l.shorts){bo(lg,.1,.07,.1,l.pants,0,-.035,0,1);bo(lg,.085,.08,.085,sk,0,-.11,0,1)}else bo(lg,.1,.14,.1,l.pants,0,-.07,0,1);
 bo(lg,.11,.07,.15,l.shoe,0,-.165,.02,1);g.add(lg);u.L.push(lg);
 const a=new THREE.Group();a.position.set(s*.165,.395,0);bo(a,.08,.09,.09,sh,0,-.04,0,1);bo(a,.07,.11,.08,sl,0,-.145,0,1);g.add(a);u.A.push(a);
 B(g,.07,.085,.01,0xffffff,s*.075,.55,.131,1);B(g,.05,.07,.01,0x1b1214,s*.075,.55,.137,1);B(g,.02,.02,.01,0xffffff,s*.075+.012,.572,.143,1);
 B(g,.09,.022,.01,bn?BK:l.hair.c,s*.075,.62,.134,1).rotation.z=s*.35;B(g,.04,.07,.06,sk,s*.17,.56,0,1);
 if(bn){B(g,.06,.06,.01,0xb88c4a,s*.065,.32,.078,1);B(g,.02,.02,.01,GD,s*.065,.33,.085,1);B(g,.09,.018,.07,GD,s*.12,.405,0,1);B(g,.03,.1,.1,BK,s*.15,.58,.04,1)}}
bo(g,.27,.2,.15,sh,0,.3,0);B(g,.28,.035,.16,bn?BK:0x2a2a30,0,.215,0,1);
if(l.skirt)B(g,.3,.1,.19,l.pants,0,.17,0,1);
if(bn){B(g,.06,.035,.01,GD,0,.215,.081,1);B(g,.07,.02,.01,BK,.06,.375,.078,1)}
const st=l.style;
if(st==1){B(g,.28,.03,.16,l.ac,0,.35,0,1);B(g,.28,.03,.16,l.ac,0,.27,0,1)}
else if(st==2){for(const s of[-1,1])B(g,.09,.17,.16,l.ac,s*.09,.3,0,1)}
else if(st==3){B(g,.15,.15,.02,l.pants,0,.29,.078,1);for(const s of[-1,1])B(g,.025,.1,.02,l.pants,s*.05,.385,.078,1)}
else if(st==4){[[-.06,.34],[.05,.3],[-.02,.26],[.08,.36],[-.08,.27]].forEach(p=>B(g,.04,.04,.01,l.ac,p[0],p[1],.078,1))}
else if(st==5)B(g,.16,.04,.16,0xffffff,0,.395,0,1);
bo(g,.3,.26,.26,sk,0,.56,0);B(g,l.face==1?.08:.05,.012,.01,0xa0604a,0,.49,.132,1);if(l.face==2)B(g,.03,.02,.01,0x7a2a2a,0,.485,.133,1);
if(bn){bo(g,.31,.19,.28,BK,0,.78,0);const lg=new THREE.Mesh(new THREE.PlaneGeometry(.13,.13),new THREE.MeshBasicMaterial({map:LOGO,transparent:true}));lg.position.set(0,.78,.1415);g.add(lg);B(g,.31,.05,.03,BK,0,.62,.12,1);B(g,.32,.2,.08,BK,0,.58,-.11,1)}
else hairHat(g,l);
const W=l.worn,has=k=>W.includes(k);
if(has('kacamata')||has('kacamata hitam')){const m=has('kacamata')?GL[0]:GL[1];for(const s of[-1,1]){const q=new THREE.Mesh(G(.11,.1,.012),m);q.position.set(s*.075,.55,.15);g.add(q)}B(g,.04,.015,.012,0x222222,0,.56,.15,1)}
if(has('syal')){B(g,.31,.06,.2,l.ac,0,.455,0,1);B(g,.06,.15,.02,l.ac,.07,.37,.1,1)}
if(has('ransel'))B(g,.2,.22,.09,l.ac,0,.3,-.12,1);
if(has('kalung')){B(g,.16,.02,.01,GD,0,.4,.08,1);B(g,.04,.05,.01,GD,0,.36,.085,1)}
if(has('bunga')){B(g,.07,.07,.02,0xff7aa8,.12,.64,.145,1);B(g,.03,.03,.02,0xffe14d,.12,.64,.157,1)}
if(has('headphone')&&!l.hat){B(g,.36,.03,.05,0x333344,0,.71,0,1);for(const s of[-1,1]){B(g,.03,.14,.04,0x333344,s*.175,.64,0,1);B(g,.05,.1,.1,0x333344,s*.19,.56,0,1)}}
if(has('jenggot'))B(g,.2,.09,.04,l.hair.c,0,.47,.12,1);else if(has('kumis'))B(g,.1,.025,.02,l.hair.c,0,.51,.134,1);
const a1=u.A[1];
if(l.hand=='cangkul'){B(a1,.03,.45,.03,BR,0,-.2,.07,1);B(a1,.13,.05,.025,GY,.05,-.43,.07,1)}
if(l.hand=='bendera'){B(a1,.02,.6,.02,0xdddddd,0,.1,.07,1);B(a1,.2,.06,.01,RD,.11,.34,.07,1);B(a1,.2,.06,.01,0xffffff,.11,.28,.07,1)}
if(l.hand=='keranjang'){B(a1,.15,.1,.11,0xb8864a,0,-.2,.08,1);B(a1,.16,.02,.12,0x8a6030,0,-.15,.08,1)}
if(l.hand=='tongkat')B(a1,.025,.55,.025,BR,0,-.15,.08,1);
[g,...u.L,...u.A].forEach(merge);return g}
/* efek percikan */
const PTC=[];function burst(p,c){for(let i=0;i<14;i++){const m=new THREE.Mesh(G(.1,.1,.1),new THREE.MeshBasicMaterial({color:c,transparent:true}));m.position.copy(p);m.position.y+=.6;m.userData.v=new THREE.Vector3((Math.random()-.5)*2.5,2+Math.random()*2.5,(Math.random()-.5)*2.5);m.userData.life=1.2;dyn.add(m);PTC.push(m)}}
/* siang-malam */
let tm=.22,todMode=0;
const CD=[0x3f9bf0,0x070b24,0xcdeeff,0x1a2255,0xff9a5a].map(c=>new THREE.Color(c)),tT=new THREE.Color(),tB=new THREE.Color();
function realTm(){const d=new Date();return((d.getHours()*3600+d.getMinutes()*60+d.getSeconds()+d.getMilliseconds()/1000)/86400-.25+1)%1}   // 06:00 = matahari terbit, 12:00 = siang, 18:00 = terbenam, 00:00 = tengah malam
function env(dt,t){tm=todMode==0?realTm():todMode==1?.25:.75;
const a=Math.PI*2*tm,h=Math.sin(a),d=Math.min(1,Math.max(0,(h+.12)/.42)),k=Math.max(0,1-Math.abs(h)/.3)*.65;
tT.copy(CD[1]).lerp(CD[0],d);tB.copy(CD[3]).lerp(CD[2],d).lerp(CD[4],k);DU.top.value.copy(tT);DU.bot.value.copy(tB);sc.fog.color.copy(tB);
hemi.intensity=.22+.38*d;sun.intensity=.8*d;sun.color.setHex(0xfff2d0).lerp(CD[4],k);moon.intensity=.4*(1-d);
sun.position.set(fcus.x+Math.cos(a)*22+6,fcus.y+Math.max(h,.1)*20+2,fcus.z+8);sun.target.position.copy(fcus);moon.position.set(fcus.x-12,fcus.y+16,fcus.z-8);
WM.emissiveIntensity=(1-d)*1.6;CRY.emissiveIntensity=.5+(1-d)*1.3;stars.material.opacity=1-d;
sunBall.position.set(Math.cos(a),h,.3).normalize().multiplyScalar(500).add(cam.position);sunBall.visible=h>-.05;
moonBall.position.set(-Math.cos(a),-h,-.3).normalize().multiplyScalar(500).add(cam.position);moonBall.visible=h<.05;
dome.position.copy(cam.position);stars.position.copy(cam.position);lake.material.emissiveIntensity=.2+.12*Math.sin(t*2);
islets.forEach(g=>g.position.y+=Math.sin(t*.8+g.userData.p)*dt*.3);
for(let i=PTC.length-1;i>=0;i--){const m=PTC[i],v=m.userData.v;m.userData.life-=dt;v.y-=9*dt;m.position.addScaledVector(v,dt);m.material.opacity=Math.max(0,m.userData.life);if(m.userData.life<=0){m.parent&&m.parent.remove(m);m.material.dispose();PTC.splice(i,1)}}}

/* ---------- pencari jalan A* (warga tidak menembus rumah, pohon, batu, air) ---------- */
const NN=N*N,gS=new Float32Array(NN),par=new Int32Array(NN),seen=new Int32Array(NN),clo=new Int32Array(NN);let stamp=0;
function hpush(h,f,i){let k=h.length;h.push(null);while(k>0){const q=(k-1)>>1;if(h[q][0]<=f)break;h[k]=h[q];k=q}h[k]=[f,i]}
function hpop(h){const top=h[0],last=h.pop();if(h.length){let k=0;const n=h.length;for(;;){let c=2*k+1;if(c>=n)break;if(c+1<n&&h[c+1][0]<h[c][0])c++;if(h[c][0]>=last[0])break;h[k]=h[c];k=c}h[k]=last}return top}
const DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function astar(sx,sy,gx,gy){if(sx==gx&&sy==gy)return[];if(blk[gx][gy])return null;stamp++;const h=[],s=sx*N+sy,g=gx*N+gy;seen[s]=stamp;gS[s]=0;par[s]=-1;hpush(h,0,s);let it=0,ok=false;
while(h.length&&it++<7000){const i=hpop(h)[1];if(clo[i]==stamp)continue;clo[i]=stamp;if(i==g){ok=true;break}const x=(i/N)|0,y=i%N;
 for(const[dx,dy]of DIRS){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=N||ny>=N||blk[nx][ny])continue;if(dx&&dy&&(blk[x+dx][y]||blk[x][y+dy]))continue;
  const j=nx*N+ny,c=gS[i]+(dx&&dy?1.414:1)*(kind[nx][ny]==1||kind[nx][ny]==2||kind[nx][ny]==5?1:1.25);if(seen[j]!=stamp||c<gS[j]){seen[j]=stamp;gS[j]=c;par[j]=i;const hx=Math.abs(nx-gx),hy=Math.abs(ny-gy);hpush(h,c+hx+hy-.586*Math.min(hx,hy),j)}}}
if(!ok)return null;const out=[];for(let i=g;i!=s;i=par[i])out.push([wx((i/N)|0),wx(i%N)]);return out.reverse()}

/* ---------- state ---------- */
let S,auto=true,demoT=null;
const cnt=t=>S.bs.filter(b=>b.t==t).length,cntD=t=>S.bs.filter(b=>b.t==t&&b.st=='done').length;
function face(x,y,w,h){const sd=[[0,0,1],[Math.PI/2,1,0],[Math.PI,0,-1],[-Math.PI/2,-1,0]];
for(const[r,dx,dz]of sd)for(let i=0;i<(dx?h:w);i++){const a=dx?(dx>0?x+w:x-1):x+i,b=dx?y+i:(dz>0?y+h:y-1);if(isRoad(a,b))return r}
return Math.round(Math.atan2(CX-(x+(w-1)/2),CX-(y+(h-1)/2))/(Math.PI/2))*Math.PI/2}
function addB(t,x,y,done){const d=DEF[t],s=SC[t]||1,g=new THREE.Group();const vr=HVR>=0?HVR:Math.random()*5|0;MK[t](g,vr);merge(g);g.scale.set(s,done?s:.01,s);g.position.set(x+d.w/2-H2,0,y+d.h/2-H2);g.rotation.y=face(x,y,d.w,d.h);if(t=='pusat'||t=='tugu'||t=='monumen')g.rotation.y=0;
if(!d.nb)for(let i=0;i<d.w;i++)for(let j=0;j<d.h;j++)blk[x+i][y+j]=1;dyn.add(g);
S.vil.forEach(v=>{const a=cl(cellOf(v.g.position.x),0,N-1),c=cl(cellOf(v.g.position.z),0,N-1);if(blk[a][c]){unstuck(v,a,c);v.path=[];v.wait=.3}});
const b={t,vr,x,y,w:d.w,h:d.h,sc:s,g,st:done?'done':'plan',age:0,pt:0,ws:[],T:BT[t]||2+d.w*d.h*.6};
if(!done)b.mk=B(dyn,d.w-.1,.05,d.h-.1,0xb89a6a,g.position.x,.03,g.position.z,1);S.bs.push(b);if(t=='pusat')pusatBlok(x,y);if(t=='tanahpribadi')plotRes(x,y,1);return b}
/* mencari lokasi pembangunan: kota tumbuh dari tengah, rumah di tepi jalan, ladang di area pertanian */
const RES=new Uint8Array(N*N);   // petak yang dicadangkan (tanah pribadi pemain) – tidak boleh dipakai bangunan lain
const kOK=(a,b)=>a>=0&&b>=0&&a<N&&b<N&&!blk[a][b]&&!RES[a*N+b]&&(kind[a][b]==0||kind[a][b]==4);
function bebas(w,h){let best=null,bd=1e9;for(let x=0;x<=N-w;x++)for(let y=0;y<=N-h;y++){if(!fits(x,y,w,h)||inFarm(x,y))continue;const dc=Math.hypot(x+w/2-CX-.5,y+h/2-CX-.5);if(dc<bd){bd=dc;best=[x,y]}}return best}
function fits(x,y,w,h){for(let i=0;i<w;i++)for(let j=0;j<h;j++)if(!kOK(x+i,y+j))return 0;return 1}
function vilIn(x,y,w,h){return S.vil.some(v=>{const a=cellOf(v.g.position.x),b=cellOf(v.g.position.z);return a>=x&&a<x+w&&b>=y&&b<y+h})}
function roadAdj(x,y,w,h){for(let i=0;i<w;i++)if(isRoad(x+i,y-1)||isRoad(x+i,y+h))return 1;for(let j=0;j<h;j++)if(isRoad(x-1,y+j)||isRoad(x+w,y+j))return 1;return 0}
function slot0(t){const d=DEF[t],w=d.w,h=d.h;let best=null,bd=1e9;const tw=S.bs.filter(b=>b.t=='menara');
for(let x=0;x<=N-w;x++)for(let y=0;y<=N-h;y++){if(!fits(x,y,w,h)||vilIn(x,y,w,h))continue;const mx=x+(w-1)/2,my=y+(h-1)/2,dc=Math.hypot(mx-CX,my-CX);let s;
 if(t=='ladang'||t=='lumbung'){if(!inFarm(x,y)||!inFarm(x+w-1,y+h-1)||(x-FX0)%3||(y-FY0)%3)continue;s=Math.hypot(mx-FX0-2,my-FY0-2)+Math.random()*1.5}
 else if(t=='kincir'){if(!inFarm(x,y)||(x-FX0)%3!=2||(y-FY0)%3!=2)continue;s=Math.hypot(mx-FX0-2,my-FY0-2)+Math.random()*2}
 else if(t=='menara'){if(dc<27||dc>50||inForest(x,y)||inQuarry(x,y)||inFarm(x,y))continue;s=Math.abs(dc-38)+Math.random()*4-.6*Math.min(20,...tw.map(q=>Math.hypot(q.x-x,q.y-y)),20)}
 else{if(inForest(x,y)||inQuarry(x,y)||inFarm(x,y)||dc>62||inPlazaZone(x,y))continue;if(t!='taman'&&t!='sumur'&&!roadAdj(x,y,w,h))continue;
  s=t=='taman'?Math.abs(dc-13)+Math.random()*5:t=='sumur'?Math.abs(dc-7)+Math.random()*4:dc+Math.random()*.8}
 if(s<bd){bd=s;best=[x,y]}}
return best}
/* ---------- warga ---------- */
const clean=s=>String(s||'').replace(/^@+/,'').replace(/[^\w.\-\u00C0-\u024F\u0400-\u04FF]/g,'').slice(0,20);
function nearestFree(x,y){for(let r=0;r<12;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){if(Math.max(Math.abs(i),Math.abs(j))!=r)continue;const a=x+i,b=y+j;if(a>=0&&b>=0&&a<N&&b<N&&!blk[a][b])return[a,b]}return[x,y]}
function addVil(bani,name,key,restore,quiet){const look=bani?BANI:newLook(key||name),g=mkChar(look);g.scale.setScalar(bani?1:look.sc);const cr=new THREE.Mesh(G(.16,.14,.14),M(0x8a5a2a));cr.position.set(0,.33,-.17);cr.visible=false;g.add(cr);g.userData.cr=cr;
let c;if(bani)c=nearestFree(Math.round(CX-2),Math.round(CX+8));else if(restore)c=nearestFree(Math.round(CX-6)+(Math.random()*12|0),Math.round(CX-6)+(Math.random()*12|0));else c=[Math.round(CX-.5)+(Math.random()<.5?0:1),Math.round(CX+27.5)+(Math.random()*3|0)];
g.position.set(wx(c[0]),0,wx(c[1]));const lb=label(name,bani?'#ffe14d':'#fff',bani?2.4:2);lb.position.set(0,bani?1.2:1.3,0);g.add(lb);dyn.add(g);
const v={g,bani,name,key:key||name,ph:Math.random()*6,path:[],wait:Math.random()*2,job:null,atJob:false,act:null,face:null,goal:null,lb,named:0,look,occ:null,w:null,earn:0,auto:0};S.vil.push(v);
if(!bani&&!restore){if(!quiet)burst(g.position,0x9ff59a);const q=nearestFree(Math.round(CX-3)+(Math.random()*6|0),Math.round(CX-3)+(Math.random()*6|0));goTo(v,q[0],q[1])}return v}
function removeVil(v){const i=S.vil.indexOf(v);if(i<1)return;S.vil.splice(i,1);dyn.remove(v.g);S.looks.delete(sig(v.look));S.names.delete(String(v.name).toLowerCase());v.lb.material.map.dispose();v.lb.material.dispose()}
function goTo(v,gx,gy){const p=v.g.position,sx=cl(cellOf(p.x),0,N-1),sy=cl(cellOf(p.z),0,N-1);v.goal=[gx,gy];const r=astar(sx,sy,gx,gy);v.path=r||[];return !!r}
function perim(b,from){let best=null,bd=1e9;for(let i=-1;i<=b.w;i++)for(let j=-1;j<=b.h;j++){if((i<0||i>=b.w)&&(j<0||j>=b.h))continue;if(i>=0&&i<b.w&&j>=0&&j<b.h)continue;const a=b.x+i,c=b.y+j;if(a<0||c<0||a>=N||c>=N||blk[a][c])continue;const d=Math.hypot(a-from[0],c-from[1])+Math.random()*3;if(d<bd){bd=d;best=[a,c]}}return best}
function faceB(v,b){if(!b)return;v.g.rotation.y=Math.atan2(b.g.position.x-v.g.position.x,b.g.position.z-v.g.position.z)}
function dest(v){const p=v.g.position,c=[cl(cellOf(p.x),0,N-1),cl(cellOf(p.z),0,N-1)],done=S.bs.filter(b=>b.st=='done');let act=null,ok=false;v.face=null;
if(v.bani){const bk=done.find(b=>b.t=='balaikota');if(bk&&Math.random()<.6){const q=perim(bk,c);if(q&&goTo(v,q[0],q[1])){ok=true;act='look';v.face=bk}}}
if(!ok&&!v.job&&Math.random()<(tm>.2&&tm<.9?.4:.06)&&benchPilih(v)){ok=true;act='bench'}
const hsn=done.filter(b=>b.t=='rumah');if(!ok&&!v.bani&&hsn.length&&Math.random()<(tm>.52?.55:.1)){const b=hsn[Math.random()*hsn.length|0],q=perim(b,c);if(q&&goTo(v,q[0],q[1])){ok=true;act='enter';v.face=b}}
if(!ok&&done.length&&Math.random()<(v.bani?.6:.5)){const b=done[Math.random()*done.length|0],q=perim(b,c);if(q&&goTo(v,q[0],q[1])){ok=true;act=ACT[b.t]||'look';v.face=b}}
for(let i=0;i<12&&!ok;i++){const R2=v.bani?9:14,ox=v.bani?CX:c[0],oy=v.bani?CX:c[1],x=cl(Math.round(ox+(Math.random()*2-1)*R2),0,N-1),y=cl(Math.round(oy+(Math.random()*2-1)*R2),0,N-1);if(!blk[x][y])ok=goTo(v,x,y)}
v.act=ok?act:null;if(!ok||act!='bench'){if(v.bench!=null&&BENCH_OCC[v.bench]===v)BENCH_OCC[v.bench]=null;v.bench=null}v.wait=2+Math.random()*5}
function assign(b){const pool=S.vil.filter(v=>!v.bani&&!v.job&&!v.me&&!v.sit&&!v.play&&v.act!='bench'&&v.act!='main').map(v=>[Math.hypot(cellOf(v.g.position.x)-b.x,cellOf(v.g.position.z)-b.y)+(v.occ?25:0)+(v.w&&v.w.c?60:0),v]).sort((a,c)=>a[0]-c[0]).slice(0,b.w*b.h>=4?3:2);
b.ws=pool.map(q=>q[1]);b.ws.forEach(v=>{if(v.inside)keluarRumah(v);v.job=b;v.atJob=false;v.act=null;v.face=null;if(v.w){v.w.st='idle';v.w.c=0;v.w.t=0}v.g.userData.cr.visible=false;const q=perim(b,[cellOf(v.g.position.x),cellOf(v.g.position.z)]);if(!q||!goTo(v,q[0],q[1]))v.atJob=true})}
function finish(b){scaffoldOff(b);b.st='done';b.g.scale.set(b.sc,b.sc,b.sc);if(b.mk){dyn.remove(b.mk);b.mk=null}b.ws.forEach(v=>{v.job=null;v.atJob=false;v.wait=1+Math.random()*2;payWage(v)});b.ws=[];burst(b.g.position,0xffe14d);log(`✅ ${DEF[b.t].n} selesai dibangun`,'#fff')}
function unstuck(v,x,y){const q=nearestFree(x,y);v.g.position.x=wx(q[0]);v.g.position.z=wx(q[1])}
/* ---------- pekerjaan warga: tiap siklus kerja digaji 1 kas • warga mencari sumber daya sendiri ---------- */
const JOBS={penebang:{n:'Penebang Kayu',ic:'🪓',r:'kayu',an:'chop'},penambang:{n:'Penambang Batu',ic:'⛏️',r:'batu',an:'chop'},pandai:{n:'Penambang Besi',ic:'⚒️',r:'besi',an:'chop'},nelayan:{n:'Nelayan',ic:'🎣',r:'makanan',an:'fish'},pengrajin:{n:'Pengrajin Bata',ic:'🧱',r:'bahan',an:'dig'},
petani:{n:'Petani',ic:'🌾',at:'ladang',s:2,an:'dig',o:['makanan',1]},pedagang:{n:'Pedagang',ic:'🛒',at:'pasar',s:2,an:'wave'},guru:{n:'Guru',ic:'📚',at:'sekolah',s:2,an:'wave',o:['bahan',1]},perawat:{n:'Perawat',ic:'🩺',at:'puskesmas',s:2,an:'wave'},penjaga:{n:'Penjaga Menara',ic:'🛡️',at:'menara',s:1,an:'stand'},tukangkebun:{n:'Tukang Kebun',ic:'🌳',at:'taman',s:1,an:'dig'},
pegawai:{n:'Pegawai Balai Kota',ic:'🏛️',at:'balaikota',s:2,an:'wave'},petugaslumbung:{n:'Petugas Lumbung',ic:'🌽',at:'lumbung',s:1,an:'dig'},operatorkincir:{n:'Operator Kincir',ic:'💨',at:'kincir',s:1,an:'wave'}};
const R2J={kayu:'penebang',batu:'penambang',besi:'pandai',makanan:'nelayan',bahan:'pengrajin'},CRC={kayu:0x8a5a2a,batu:0x9a9ea8,besi:0x6b4a4a,makanan:0xe0c060,bahan:0xc2603a},DEP=[Math.round(CX+8),Math.round(CX+8)];
const NA=['sari','budi','dewi','rian','nina','agus','putri','dimas','citra','bayu','wulan','fajar','lina','hendra','maya','andi','rina','eko','tika','yoga','intan','rizky','ayu','dani','nadia','fikri','mega','joko','siti','rafi','laras','ilham','tari','galih','vina','reza','salsa','arif','dinda','bagas','fitri','gilang','indah','haikal','kiki','lutfi','mawar','naufal','olivia','panji'],
NB=['putra','ayu','kusuma','wijaya','saputra','lestari','pratama','santoso','hidayat','nugraha','rahma','permata','utami','setiawan','maulana','ramadhan','anggraini','kurniawan','fauzi','salma','gaming','official','story','daily','vlog'];
function genName(){const pk=a=>a[Math.random()*a.length|0];for(let i=0;i<60;i++){const a=pk(NA),b=pk(NB),n=Math.random()*100|0,k=Math.random()*6|0,nm=k==0?a+n:k==1?a+'_'+b:k==2?a+'.'+b:k==3?a+b+n:k==4?'its'+a+n:a+'_'+b+(n%10);if(!S.names.has(nm.toLowerCase()))return nm}return 'warga'+Math.random().toString(36).slice(2,7)}
function fillTick(){if(S.vil.length>=Math.min(MAKS_WARGA,S.pop))return;const nm=genName();S.names.add(nm.toLowerCase());const v=addVil(false,nm,nm.toLowerCase(),false,true);v.auto=1}
function payWage(v){if(v.me&&ME){ME.gaji=(ME.gaji|0)+GAJI;ME.sw=(ME.sw|0)+PASIF;ME.tot=(ME.tot|0)+PASIF;meSave();return}S.gaji=(S.gaji|0)+GAJI;v.earn=(v.earn|0)+GAJI}
function relabel(v){drawLabel(v.lb,(v.me?(ME&&ME.ok?'⭐ ':'🕒 '):'')+(v.occ?JOBS[v.occ].ic+' ':'')+((v.me&&ME&&ME.nm)?ME.nm:v.name))}
function employ(v,k){if(v.inside)keluarRumah(v);v.occ=k;v.w={st:'idle',n:null,s:null,c:0,t:0,f:0};v.act=null;v.face=null;relabel(v)}
function unemploy(v){v.occ=null;v.w=null;v.g.userData.cr.visible=false;v.wait=1;relabel(v)}
function pickNode(r){const L=NODE[r];if(!L||!L.length)return null;let best=null,bd=1e9;for(let i=0;i<8;i++){const n=L[Math.random()*L.length|0],d=Math.hypot(n[0]-DEP[0],n[1]-DEP[1])+Math.random()*6;if(d<bd){bd=d;best=n}}return best}
function stand(n,cx,cy){if(n[2])return blk[n[0]][n[1]]?null:[n[0],n[1]];let best=null,bd=1e9;for(const[dx,dy]of DIRS){const a=n[0]+dx,b=n[1]+dy;if(a<0||b<0||a>=N||b>=N||blk[a][b])continue;const d=Math.hypot(a-cx,b-cy)+Math.random()*.5;if(d<bd){bd=d;best=[a,b]}}return best}
function depot(){return nearestFree(DEP[0]+(Math.random()*5|0)-2,DEP[1]+(Math.random()*5|0)-2)}
function freeW(b){let best=null,bd=1e9;for(const v of S.vil){if(v.bani||v.occ||v.job||v.me)continue;const d=b?Math.hypot(cellOf(v.g.position.x)-b.x,cellOf(v.g.position.z)-b.y):Math.random();if(d<bd){bd=d;best=v}}return best}
/* kebutuhan sumber daya: bangunan berikutnya + 2 bangunan sesudahnya -> warga mencari yang paling kurang */
function needW(){const w={kayu:3,batu:2,makanan:1,besi:1,bahan:2},T=target(),q=[];if(T)q.push(T[0]);S.pri.slice(1,3).forEach(k=>q.length<3&&!q.includes(k)&&q.push(k));for(let i=S.pi+(T&&T[1]=='p'?1:0);q.length<3&&i<PROG.length;i++)q.push(PROG[i]);
q.forEach((tp,i)=>{for(const[k,c]of Object.entries(DEF[tp].c)){if(k=='kas')continue;const sh=c-S.res[k];if(sh>0)w[k]+=Math.min(12,sh/2)*(i?.4:1)}});return w}
function balance(){const W=S.vil.filter(v=>!v.bani&&!v.me);let ch=0;
for(const k in JOBS){const J=JOBS[k];if(!J.at)continue;const bs=S.bs.filter(b=>b.t==J.at&&b.st=='done'),cap=bs.length*J.s,cur=W.filter(v=>v.occ==k);
 for(let i=cur.length;i<cap&&ch<8;i++){const v=freeW(bs[i%bs.length]);if(!v)break;employ(v,k);ch++}}
const posts=W.filter(v=>v.occ&&!JOBS[v.occ].r).length,gt=Math.max(0,Math.ceil(W.length*.6)-posts),wt=needW(),tot=Object.values(wt).reduce((a,c)=>a+c,0),want={},cur={};
RK.forEach(r=>{want[r]=Math.round(gt*wt[r]/tot);cur[r]=W.filter(v=>v.occ==R2J[r])});
RK.forEach(r=>{let ex=cur[r].length-want[r]-1;for(const v of cur[r]){if(ex<=0||ch>=8)break;if(v.w.st=='idle'&&!v.w.c){unemploy(v);ex--;ch++}}});
RK.forEach(r=>{let n=want[r]-cur[r].filter(v=>v.occ).length;while(n-->0&&ch<8){const v=freeW();if(!v)break;employ(v,R2J[r]);ch++}})}
function workStep(v,dt,t,u){const J=JOBS[v.occ],w=v.w,p=v.g.position,cx=cl(cellOf(p.x),0,N-1),cy=cl(cellOf(p.z),0,N-1),A0=u.A[0],A1=u.A[1];
if(w.st=='idle'){A0.rotation.x=A1.rotation.x=0;if(w.t>0){w.t-=dt;return}
 let ok=false;
 if(J.r){for(let i=0;i<3&&!ok;i++){const n=pickNode(J.r),q=n&&stand(n,cx,cy);if(q&&goTo(v,q[0],q[1])){w.n=n;w.s=q;ok=true}}}
 else{const bs=S.bs.filter(b=>b.t==J.at&&b.st=='done');if(bs.length){const b=bs[Math.random()*bs.length|0],q=perim(b,[cx,cy]);if(q&&goTo(v,q[0],q[1])){w.n=b;w.s=q;v.face=b;ok=true}}}
 if(ok){w.st='go';w.f=0}else{w.t=1.5+Math.random()*2;if(++w.f>6)unemploy(v)}return}
if(w.st=='go'||w.st=='back'){
 if(Math.hypot(w.s[0]-cx,w.s[1]-cy)>1.5){if(!goTo(v,w.s[0],w.s[1])){w.st='idle';w.t=1}return}
 if(w.st=='go'){w.st='work';w.t=0;if(J.r){const n=w.n,fx=n[2]?wx(LAKE.x):wx(n[0]),fz=n[2]?wx(LAKE.y):wx(n[1]);v.g.rotation.y=Math.atan2(fx-p.x,fz-p.z)}else faceB(v,w.n)}
 else{S.res[J.r]+=w.c;payWage(v);w.c=0;u.cr.visible=false;w.st='idle';w.t=.4+Math.random()}
 return}
w.t+=dt;const an=J.an;
if(an=='chop'){A0.rotation.x=-.4;A1.rotation.x=-1.2+Math.sin(t*10+v.ph)*.9}
else if(an=='fish'){A0.rotation.x=-.3;A1.rotation.x=-1.5+Math.sin(t*2+v.ph)*.15}
else if(an=='dig'){A0.rotation.x=-.9+Math.sin(t*3+v.ph)*.5;A1.rotation.x=-.9-Math.sin(t*3+v.ph)*.5}
else if(an=='wave'){A1.rotation.x=-2.7;A1.rotation.z=Math.sin(t*6+v.ph)*.4;A0.rotation.x=0}
else A0.rotation.x=A1.rotation.x=0;
if(w.t>=(J.r?GDUR:PDUR)){A1.rotation.z=0;
 if(J.r){w.c=CARRY;u.cr.material=M(CRC[J.r]);u.cr.visible=true;const d=depot();if(d&&goTo(v,d[0],d[1])){w.s=d;w.st='back'}else{S.res[J.r]+=w.c;payWage(v);w.c=0;u.cr.visible=false;w.st='idle';w.t=1}}
 else{payWage(v);if(J.o)S.res[J.o[0]]+=J.o[1];w.t=0;if(Math.random()<.2){w.st='idle';w.t=.5}}}}
function stepV(v,dt,t){const g=v.g,p=g.position,u=g.userData;if(v.inside){g.visible=false;if(v.insideT!=null&&v.insideT!==Infinity){v.insideT-=dt;if(v.insideT<=0)keluarRumah(v)}return}if(v.rem){const dx=v.rx-p.x,dz=v.rz-p.z,d=Math.hypot(dx,dz);if(Date.now()-v.rt>25000)v.rem=0;else{let mr=0;if(d>6){p.x=v.rx;p.z=v.rz}else if(d>.03){const st=Math.min(d,2*dt);p.x+=dx/d*st;p.z+=dz/d*st;g.rotation.y=Math.atan2(dx,dz);mr=1}p.y=u.lift?u.lift+Math.sin(t*2.2)*.03:0;const ww=mr?Math.sin(t*9+v.ph)*.6:0;u.L[0].rotation.x=ww;u.L[1].rotation.x=-ww;u.A[0].rotation.x=-ww;u.A[1].rotation.x=ww;u.A[0].rotation.z=u.A[1].rotation.z=0;if(u.fx)for(const f of u.fx)f(t,mr,ww);return}}if(v.play&&typeof kPlay=='function'){kPlay(v,dt,t,u,g,p);return}
if(v.ctl&&typeof ctlStep=='function'){ctlStep(v,dt,t,u,g,p);return}
if(v.sit){const s=v.sit,b=benchWorld(v.bench),T=.9;s.t+=dt;if(v.job&&s.ph<2){s.ph=2;s.t=0}
 const lerpP=k=>{p.x=s.from[0]+(b[0]-s.from[0])*k;p.z=s.from[1]+(b[1]-s.from[1])*k;p.y=.22*k+Math.sin(k*Math.PI)*.18};
 if(s.ph==0){const k=Math.min(1,s.t/T);lerpP(k);g.rotation.y=benchRot(v.bench);u.L[0].rotation.x=u.L[1].rotation.x=-1.45*k;u.A[0].rotation.x=u.A[1].rotation.x=-.45*k;if(k>=1){s.ph=1;s.t=0;s.rest=8+Math.random()*18}}
 else if(s.ph==1){p.x=b[0];p.z=b[1];p.y=.22;g.rotation.y=benchRot(v.bench);u.L[0].rotation.x=u.L[1].rotation.x=-1.45;u.A[0].rotation.x=-.45+Math.sin(t*1.3+v.ph)*.08;u.A[1].rotation.x=-.45;u.A[0].rotation.z=.05;u.A[1].rotation.z=-.05;if(s.t>s.rest){s.ph=2;s.t=0}}
 else{const k=Math.min(1,s.t/T);lerpP(1-k);u.L[0].rotation.x=u.L[1].rotation.x=-1.45*(1-k);u.A[0].rotation.x=u.A[1].rotation.x=-.45*(1-k);if(k>=1){v.sit=null;if(BENCH_OCC[v.bench]===v)BENCH_OCC[v.bench]=null;v.bench=null;v.act=null;v.wait=1+Math.random()*2;p.y=0;u.A[0].rotation.z=u.A[1].rotation.z=0;p.x=s.from[0];p.z=s.from[1];if(v.job){const c0=[cellOf(p.x),cellOf(p.z)],q=perim(v.job,c0);if(!q||!goTo(v,q[0],q[1]))v.atJob=true}}}
 if(u.fx)for(const f of u.fx)f(t,false,0);return}
let cx=cl(cellOf(p.x),0,N-1),cy=cl(cellOf(p.z),0,N-1);
if(blk[cx][cy]){unstuck(v,cx,cy);v.path=[];v.wait=.3}
if(v.path.length&&blk[cellOf(v.path[0][0])][cellOf(v.path[0][1])]){const gl=v.goal;v.path=[];if(gl&&!blk[gl[0]][gl[1]])goTo(v,gl[0],gl[1])}
let mv=false,w=0;
if(v.path.length){const q=v.path[0],dx=q[0]-p.x,dz=q[1]-p.z,d=Math.hypot(dx,dz),stp=SPD*dt*(u.spd||1);mv=true;
 if(d>.001){const k=Math.min(d,stp)/d;p.x+=dx*k;p.z+=dz*k;g.rotation.y=Math.atan2(dx,dz)}
 if(d<=stp+.001){v.path.shift();if(!v.path.length){if(v.job)v.atJob=true;faceB(v,v.job||v.face)}}
 w=Math.sin(t*9+v.ph)*.6;u.L[0].rotation.x=w;u.L[1].rotation.x=-w;u.A[0].rotation.x=-w;u.A[1].rotation.x=w;u.A[0].rotation.z=u.A[1].rotation.z=0}
else{u.L[0].rotation.x=u.L[1].rotation.x=0;u.A[0].rotation.z=u.A[1].rotation.z=0;
 if(v.enterB){const eb=v.enterB;v.enterB=null;masukRumah(v,eb);return}
 if(v.job){if(!v.atJob)v.atJob=true;if(v.job.st=='build'){u.A[0].rotation.x=-.4;u.A[1].rotation.x=-1.2+Math.sin(t*10+v.ph)*.9}else u.A[0].rotation.x=u.A[1].rotation.x=0}
 else if(v.occ)workStep(v,dt,t,u);
 else{const a=v.act;if(a=='bench'&&v.bench!=null&&!v.sit&&!v.job){v.sit={ph:0,t:0,from:[p.x,p.z],rest:10};return}if(a=='enter'&&!v.inside){v.inside=true;v.insideT=6+Math.random()*18;g.visible=false;return}if(a=='farm'){u.A[0].rotation.x=-.9+Math.sin(t*3+v.ph)*.5;u.A[1].rotation.x=-.9-Math.sin(t*3+v.ph)*.5}
  else if(a=='shop'||a=='visit'){u.A[1].rotation.x=-2.7;u.A[1].rotation.z=Math.sin(t*6+v.ph)*.4;u.A[0].rotation.x=0}
  else u.A[0].rotation.x=u.A[1].rotation.x=0;
  v.wait-=dt;if(v.wait<=0)dest(v)}}
if(u.fx)for(const f of u.fx)f(t,mv,w);p.y=(mv?Math.abs(w)*.04:0)+(u.lift?u.lift+Math.sin(t*2.2)*.03:0);
const d=Math.hypot(cam.position.x-p.x,cam.position.y-p.y,cam.position.z-p.z),o=v.bani?cl(1-(d-70)/40,0,1):cl(1-(d-32)/28,0,1);v.lb.material.opacity=o;v.lb.visible=o>.03}
/* ---------- aturan kota ---------- */
function log(t,c){S.log.push({t,c:c||'#fff'});if(S.log.length>40)S.log.shift()}
function fl(t,c){const d=document.createElement('div');d.className='fl';d.textContent=t;d.style.color=c;d.style.left=(25+Math.random()*50)+'%';d.style.top=(28+Math.random()*22)+'%';$('hud').appendChild(d);setTimeout(()=>d.remove(),1800)}
function init(skipStart){isl.remove(dyn);dyn=new THREE.Group();isl.add(dyn);for(let x=0;x<N;x++)blk[x].set(blk0[x]);RES.fill(0);
S={verif:[],pop:MIN_WARGA,res:{kayu:16,batu:8,makanan:8,besi:0,bahan:8},kas:20,gaji:0,bs:[],pri:[],pi:0,li:0,log:[{t:'🌤️ Pulau Langit sepi… hanya ada Pak Bani. Tambah warga lewat menu ☰',c:'#fff'}],vil:[],names:new Set(),looks:new Set(['bani']),prod:{a:0,b:0}};
if(skipStart)return;const p=slot('rumah');addB('rumah',p[0],p[1],true);addVil(true,'Pak Bani')}
function ev(k,n,names){if(!OWNER)return;ghKick();if(k=='f'){let add=0,last=null;for(let i=0;i<n;i++){const nm=names&&names[i]?clean(names[i]):'';if(nm&&S.names.has(nm.toLowerCase())){log(`ℹ️ @${nm} sudah jadi warga`,'#aaa');continue}if(nm)S.names.add(nm.toLowerCase());
 S.pop++;add++;last=nm;if(S.vil.length>=MAKS_WARGA){const a=S.vil.find(q=>q.auto&&!q.job&&!(q.w&&q.w.c));if(a)removeVil(a)}
 if(S.vil.length<MAKS_WARGA){const v=addVil(false,nm||('Warga '+S.pop),nm?nm.toLowerCase():'anon'+S.pop+'-'+Math.random().toString(36).slice(2,7));v.named=nm?1:0;NEWV=v;if(CINE&&!SHOT)startShot(v,false)}}
 if(add==1&&last)log(`👋 @${last} pindah ke pulau`,'#9ff59a');else if(add)log(`👥 +${add} warga baru pindah ke pulau`,'#9ff59a');if(add)fl(`+${add} Warga`,'#9ff59a')}
if(k=='l'){const g={kayu:2,batu:1,makanan:2,besi:1,bahan:1};RK.forEach(r=>S.res[r]+=g[r]*n);log(`👍 ${n} like → sumber daya bertambah`,'#ffd36a');fl(`+${n} Like`,'#ffd36a')}
if(k=='s'){S.kas+=5*n;log(`🔁 ${n} share → kas +${5*n}`,'#7fd6ff');fl(`+${5*n} Kas`,'#7fd6ff')}}
function addUser(){if(!OWNER)return;const i=$('un'),ns=i.value.split(/[\s,;]+/).map(clean).filter(Boolean);i.value='';if(ns.length)ev('f',ns.length,ns);else ev('f',1)}
function cmt(txt,who){if(!OWNER)return;const i=$('cm');txt=txt||i.value;if(!txt)return;i.value='';log(`💬 ${who||'@kamu'}: ${txt}`,'#ffb3f0');for(const k of txt.toLowerCase().split(/\W+/))if(KEY[k]){const v=KEY[k];if(!S.pri.includes(v)&&!(v=='balaikota'&&cnt(v)))S.pri.push(v);break}}
function target(){const h=cnt('rumah');if(S.pri.length)return[S.pri[0],'pri'];if(!cnt('balaikota')&&!S.noBalai&&S.pop>=DEF.balaikota.p)return['balaikota','b'];const ft=facTarget();if(ft)return[ft,'f'];if(S.pi<PROG.length)return[PROG[S.pi],'p'];
for(let k=0;k<LOOP.length;k++){const t=LOOP[(S.li+k)%LOOP.length];if(cnt(t)<CAP[t](S.pop))return[t,'l',k]}return null}
const val=k=>k=='kas'?S.kas:S.res[k];
function aff(d){return S.pop>=d.p&&(!d.kom||((S.kom&&S.kom[d.id])|0)>=d.kom)&&Object.entries(d.c).every(([k,v])=>val(k)>=v)}
function tick(){const act=S.bs.filter(b=>b.st!='done').length;if(act>=Math.min(3,1+(S.pop/20|0)))return;
const T=target();if(!T)return;const tp=T[0],src=T[1],d=DEF[tp];if(!aff(d))return;const pos=slot(tp),adv=()=>{if(src=='pri')S.pri.shift();else if(src=='p')S.pi++;else if(src=='l')S.li+=T[2]+1};
if(!pos){if(src=='b')S.noBalai=1;if(src=='f')S['no_'+tp]=1;adv();return}
Object.entries(d.c).forEach(([k,v])=>k=='kas'?S.kas-=v:S.res[k]-=v);const b=addB(tp,pos[0],pos[1],false);assign(b);adv();log(`🏗️ Warga mulai membangun ${d.n}`);fl(`🏗️ ${d.n}`,'#fff')}
function produce(d){const P=S.prod;P.a+=d;P.b+=d;if(P.a>=6){P.a=0;const f=cntD('ladang'),k=cntD('kincir');if(f)S.res.makanan+=f+Math.ceil(f*k*.15)}
if(P.b>=10){P.b=0;S.res.bahan+=cntD('sekolah')}}
const sehat=()=>Math.round(50+50*Math.min(1,(cntD('puskesmas')*30+cntD('sumur')*6+cntD('taman')*8)/Math.max(1,S.pop)));
function demo(){if(!OWNER)return;const b=$('dm');if(demoT){clearInterval(demoT);demoT=null;b.textContent='▶ Mode Demo';return}b.textContent='⏸ Stop Demo';
const ids=['rumah ya','bikin pasar dong','menara jaga','kincir angin','balai kota!','kebun sayur','lumbung besar','butuh puskesmas','sekolah dong','taman kota'],us=['@sari','@budi','@dewi','@rian','@nina'],nm=['sari','budi','dewi','rian','nina','agus','putri','dimas','citra','bayu','wulan','fajar','lina','hendra','maya'];
demoT=setInterval(()=>{if(Math.random()<.5){const n=1+(Math.random()*2|0);ev('f',n,Array.from({length:n},()=>nm[Math.random()*nm.length|0]+(Math.random()*99|0)))}if(Math.random()<.8)ev('l',3+(Math.random()*14|0));if(Math.random()<.4)ev('s',1+(Math.random()*2|0));if(Math.random()<.12)cmt(ids[Math.random()*ids.length|0],us[Math.random()*us.length|0])},900)}
function hud(){const nb=S.bs.filter(b=>b.st=='done').length,si=nb>=70?3:nb>=30?2:nb>=10?1:0,st=STG[si];$('stg').textContent=st[0];hudX();
$('bar').style.width=(st[1]?Math.min(100,nb/st[1]*100):100)+'%';$('prg').textContent=st[1]?`${nb}/${st[1]} bangunan menuju ${st[2]}`:'Kota terbesar kita! 🌆';
$('pop').textContent='👥 Warga: '+S.pop;$('hlt').textContent='❤️ Sehat: '+sehat()+'%';$('kas').textContent='💰 Kas: '+S.kas;$('res').innerHTML=RK.map(r=>`<span>${RI[r]} ${S.res[r]}</span>`).join('');
const T=target();if(!T){$('nxt').innerHTML='<b>⏳ Kota sudah sesuai jumlah warga</b><br><small>Tambah warga atau tulis komentar (mis. "sekolah") untuk membangun lagi</small>';$('feed').innerHTML=S.log.slice(-4).map(l=>`<div style="color:${l.c}">${l.t}</div>`).join('');return}
const tp=T[0],d=DEF[tp],pr=S.pri[0]==tp;
$('nxt').innerHTML=`<b>${pr?'💬 Pilihan penonton':'🏗️ Berikutnya'}: ${d.n}</b><br>`+[`<span class="${S.pop>=d.p?'ok':'no'}">👥${d.p}</span>`,...Object.entries(d.c).map(([k,v])=>`<span class="${val(k)>=v?'ok':'no'}">${k=='kas'?'💰':RI[k]}${v}</span>`)].join(' · ')+(S.pri.length>1?`<br><small>Antrean: ${S.pri.slice(1).map(k=>DEF[k].n).join(', ')}</small>`:'');
$('feed').innerHTML=S.log.slice(-4).map(l=>`<div style="color:${l.c}">${l.t}</div>`).join('')}
/* ---------- simpan otomatis (aman kalau halaman dimuat ulang) ---------- */
const SAVEK='wpl2';
let SVT=0,svBad=0,LOCALTS=0;
function snapData(){return{ts:Date.now(),v:4,kat:S.kat||null,gov:S.gov||null,verif:S.verif||[],pop:S.pop,res:S.res,kas:S.kas,gaji:S.gaji|0,pi:S.pi,li:S.li,pri:S.pri,bs:S.bs.map(b=>[b.t,b.x,b.y,b.o||0,(b.t=='rumah'?b.lv:b.rn)|0,b.vr|0]),vil:S.vil.filter(v=>!v.bani).map(v=>[v.name,v.key,v.named,v.occ,v.auto,v.earn|0]),log:S.log.slice(-10),pj:S.pj||{},kom:S.kom||{},fam:S.fam||[],gen:S.gen||[],his:S.his||[],land:S.land||{},lr:S.lr||{},cal:S.cal||[],mon:S.mon||{}}}
function save(){if(!OWNER)return false;try{localStorage.setItem(SAVEK,JSON.stringify(snapData()));SVT=Date.now();svBad=0;return true}catch(_){svBad=1;return false}}
function loadData(d){if(!d||!d.bs)return false;init(true);S.verif=Array.isArray(d.verif)?d.verif:[];S.pop=Math.max(MIN_WARGA,(d.pop|0)-(d.vil||[]).filter(q=>q[4]).length);Object.assign(S.res,d.res);S.kas=d.kas|0;S.gaji=d.gaji|0;S.pi=d.pi|0;S.li=d.li|0;S.pri=(d.pri||[]).filter(k=>DEF[k]);
const DV=d.v|0;
if(DV<4){try{if(OWNER&&!localStorage.getItem(SAVEK+'_v3bak'))localStorage.setItem(SAVEK+'_v3bak',JSON.stringify(d))}catch(_){}   // cadangan data lama sebelum peta diperluas
 d.bs=d.bs.map(q=>{q=q.slice();q[1]+=OFS;q[2]+=OFS;return q});const nl={};for(const k of Object.keys(d.land||{})){const p=k.split('_');nl[(+p[0]+OFS)+'_'+(+p[1]+OFS)]=d.land[k]}d.land=nl;d.v=4}
const L2=DV<2,SKP={pusat:1,tugu:1,monumen:1};
const okCell=(x,y,w,h)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++){const a=x+i,c=y+j;if(a<0||c<0||a>=N||c>=N||(kind[a][c]!=0&&kind[a][c]!=4)||RES[a*N+c]||(blk[a][c]&&!TREEIDX.has(a*N+c)))return 0}return 1};
const putB=(t,x,y,o,lv,vr)=>{clearTrees(x,y,DEF[t].w,DEF[t].h);HLV=t=='rumah'?(lv||1):1;HVR=(typeof vr=='number'&&d.v>=3)?vr:(o?hash(o)%5:-1);const nb=addB(t,x,y,true);HLV=1;HVR=-1;if(o)nb.o=o;if(t=='rumah')nb.lv=lv||1;else if(lv)nb.rn=lv;return nb};
const arr=(L2?d.bs.filter(q=>q[0]!='rumah').concat(d.bs.filter(q=>q[0]=='rumah')):d.bs).filter(q=>DEF[q[0]]&&!SKP[q[0]]),later=[];
arr.forEach(q=>{const dd=DEF[q[0]];if(okCell(q[1],q[2],dd.w,dd.h))putB(q[0],q[1],q[2],q[3],q[4],q[5]);else later.push(q)});
let moved=0;later.forEach(([t,x,y,o,lv,vr])=>{const dd=DEF[t],p=slot(t)||bebas(dd.w,dd.h);if(!p)return;if(t=='kavling'&&d.land&&d.land[x+'_'+y]){d.land[p[0]+'_'+p[1]]=d.land[x+'_'+y];delete d.land[x+'_'+y]}putB(t,p[0],p[1],o,lv,vr);moved++});S._relo=moved;
addVil(true,'Pak Bani');(d.vil||[]).filter(q=>!q[4]).slice(0,MAKS_WARGA-1).forEach(([n,k,nd,oc,au,er])=>{S.names.add(String(n).toLowerCase());const v=addVil(false,n,k,true);v.named=nd;v.auto=au?1:0;v.earn=er|0;if(oc&&JOBS[oc])employ(v,oc)});
S.log=(d.log||[]).slice(-10);S.pj=d.pj||{};S.kom=d.kom||{};log('💾 Kota dipulihkan dari simpanan','#9ff59a');if(S._relo)log('🧭 '+S._relo+' bangunan dipindahkan dari area alun-alun / jalan baru (tidak ada yang hilang)','#ffd36a');S.fam=d.fam||[];S.gen=d.gen||[];S.his=d.his||[];S.land=d.land||{};S.lr=d.lr||{};S.cal=d.cal||[];S.mon=d.mon||{};S.kat=d.kat||null;S.gov=d.gov||null;try{offlineCatch(d.ts)}catch(e){console.error(e)}try{genTick();hisCek();landInit();pusatPastikan();plotInit();landTerap()}catch(e){console.error(e)}return true}
function loadGame(){let raw=null;try{raw=localStorage.getItem(SAVEK);const d=JSON.parse(raw);LOCALTS=d&&d.ts||0;return loadData(d)}catch(e){console.error('load gagal',e);try{if(raw)localStorage.setItem(SAVEK+'_bak',raw)}catch(_){}return false}}
/* ---------- penyimpanan permanen di akun (aktif hanya di halaman Claude yang punya window.claude) ---------- */
const CLOUD={doc:null,ok:false,sync:false,busy:false,last:'',at:0,err:0};
async function cloudInit(){try{if(!OWNER)return;if(!window.claude||!claude.use)return;const[db,us]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!us)return;const id=await us.id();if(!id)return;
CLOUD.doc=db.doc('data/users/'+id+'/save');const snap=await CLOUD.doc.get();let d=null;if(snap.exists){try{d=JSON.parse(snap.data().data)}catch(_){d=null}}
if(d&&d.bs&&(d.ts||0)>LOCALTS){try{if(loadData(d)){save();toast('☁️ Data dipulihkan dari penyimpanan akun')}}catch(e){console.error('cloud load gagal',e);init();CLOUD.err=1;return}}
CLOUD.ok=true;CLOUD.sync=true;cloudPush(true)}catch(e){console.error('cloud',e);CLOUD.err=1}}
let cChain=Promise.resolve();
function cloudPush(force){if(!CLOUD.sync||!CLOUD.doc||(!force&&CLOUD.busy))return Promise.resolve(false);const r=cChain.then(()=>cloudDo(force));cChain=r.catch(()=>{});return r}
async function cloudDo(force){const o=snapData(),js=JSON.stringify(Object.assign({},o,{ts:0}));if(!force&&js===CLOUD.last)return true;CLOUD.busy=true;
try{await CLOUD.doc.set({v:3,ts:o.ts,data:JSON.stringify(o)});CLOUD.last=js;CLOUD.at=Date.now();CLOUD.err=0;return true}catch(e){CLOUD.err=1;return false}finally{CLOUD.busy=false}}
function svtText(){const f=t=>{const z=new Date(t),p=n=>String(n).padStart(2,'0');return`${p(z.getHours())}:${p(z.getMinutes())}:${p(z.getSeconds())}`};
const a=svBad?'⚠️ Perangkat tidak bisa menyimpan':SVT?'✅ Perangkat: '+f(SVT):'Belum tersimpan',b=CLOUD.err?'⚠️ Akun: gagal menyimpan':CLOUD.ok&&CLOUD.at?'☁️ Akun: '+f(CLOUD.at):(window.claude&&!CLOUD.ok?'⏳ Menyambung ke akun…':'');return b?a+' • '+b:a}
let rw=0;const RWT='🧹 Reset Warga (sisakan Pak Bani)';
function resetWargaAsk(b){if(!OWNER)return;if(!rw){b.textContent='⚠️ Yakin? Ketuk lagi';rw=setTimeout(()=>{rw=0;b.textContent=RWT},3000);return}clearTimeout(rw);rw=0;b.textContent=RWT;resetWarga()}
function resetWarga(){if(!OWNER)return;ghKick();S.vil.slice(1).forEach(removeVil);S.pop=1;S.names=new Set();S.looks=new Set(['bani']);S.bs.forEach(b=>{b.ws=[]});log('🧹 Warga direset: tinggal Pak Bani','#9ff59a');save();toast('🧹 Warga direset: tinggal Pak Bani')}
let rq=0;function resetAsk(b){if(!OWNER)return;ghKick();if(!rq){b.textContent='⚠️ Yakin? Ketuk lagi';rq=setTimeout(()=>{rq=0;b.textContent='↺ Reset Kota'},3000);return}clearTimeout(rq);rq=0;b.textContent='↺ Reset Kota';try{localStorage.removeItem(SAVEK)}catch(_){}init()}
/* ---------- HUD tambahan: jam real-time, indikator rekam, daftar pekerjaan ---------- */
function hudX(){const ar=$('arr');if(SHOT&&SHOT.t<7){const nm=SHOT.v.name;ar.style.display='block';if(ar.dataset.n!==nm){ar.dataset.n=nm;ar.innerHTML='🎉 WARGA BARU DATANG!<b>@'+String(nm).replace(/[<>&"']/g,'')+'</b>'}}else{ar.style.display='none';ar.dataset.n=''}const d=new Date(),pd=n=>String(n).padStart(2,'0');$('hclk').textContent=todMode==0?`🕒 ${pd(d.getHours())}:${pd(d.getMinutes())}`:todMode==1?'☀️ Siang (manual)':'🌙 Malam (manual)';
const r=$('recb');if(RC){r.style.display='block';const q=(performance.now()-RC.t0)/1000|0;r.textContent=`⏺ ${pd(q/60|0)}:${pd(q%60)}  ⏹`}else r.style.display='none';
meTick();hmLive();try{genMove()}catch(_){}if($('mnu').classList.contains('open')){jobsHud();$('svt').textContent=svtText();ghStatus()}}
function jobsHud(){const c={},W=S.vil.filter(v=>!v.bani);let tk=0,mg=0;W.forEach(v=>{if(v.job)tk++;else if(v.occ)c[v.occ]=(c[v.occ]|0)+1;else mg++});
$('jobs').innerHTML=Object.entries(JOBS).map(([k,J])=>`<div><span>${J.ic} ${J.n}</span><b>${c[k]||0}</b></div>`).join('')+`<div><span>🔨 Tukang Bangunan</span><b>${tk}</b></div><div><span>🚶 Belum bekerja</span><b>${mg}</b></div><div class="tot"><span>💼 Total gaji dibayar</span><b>${S.gaji|0} kas</b></div>`}
let tt=0;function toast(m){const e=$('toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600)}
async function saveNow(){const a=save(),c=CLOUD.sync?await cloudPush(true):false;toast(c?'☁️ Tersimpan permanen di akun Anda':a?'💾 Tersimpan di perangkat ini'+(window.claude?' (akun belum tersambung)':''):'⚠️ Gagal menyimpan')}

/* ---------- rekam layar (merekam tampilan game + info kota, tanpa menu) ---------- */
let RC=null;
function recOK(){return !!(window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream)}
function recStart(){if(RC)return;if(!recOK()){toast('⚠️ Browser ini belum mendukung rekam. Pakai perekam layar bawaan HP.');return}
const cv=ren.domElement,c2=document.createElement('canvas');c2.width=cv.width;c2.height=cv.height;const x=c2.getContext('2d'),ch=[];
const mt=['video/mp4;codecs=avc1','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(m=>MediaRecorder.isTypeSupported(m))||'';
let mr;try{mr=new MediaRecorder(c2.captureStream(30),mt?{mimeType:mt,videoBitsPerSecond:5e6}:{videoBitsPerSecond:5e6})}catch(e){toast('⚠️ Gagal memulai rekam');return}
mr.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};mr.onstop=()=>recDone(ch,mr.mimeType||mt||'video/webm');
RC={mr,c2,x,t0:performance.now()};mr.start(1000);menu(0);toast('⏺ Merekam… ketuk tombol merah di kiri atas untuk berhenti');updMenu()}
function recStop(){if(!RC)return;const r=RC;RC=null;try{r.mr.stop()}catch(_){}updMenu()}
function recFrame(){const c=ren.domElement,x=RC.x,w=RC.c2.width,h=RC.c2.height;x.drawImage(c,0,0,w,h);recHud(x,w,h)}
function recHud(x,w,h){const u=w/100;x.textAlign='center';x.lineJoin='round';
const T=(s,px,py,sz,col)=>{x.font='800 '+sz+'px "Trebuchet MS",system-ui,sans-serif';x.lineWidth=sz*.2;x.strokeStyle='#0a1432';x.strokeText(s,px,py);x.fillStyle=col;x.fillText(s,px,py)};
T('WARGA PULAU LANGIT',50*u,9*u,6.2*u,'#ffe14d');T($('stg').textContent+'   '+$('hclk').textContent,50*u,16*u,3.8*u,'#fff');
T(`👥 ${S.pop}   ${$('hlt').textContent}   💰 ${S.kas}`,50*u,23*u,4.2*u,'#fff');T(RK.map(r=>RI[r]+' '+S.res[r]).join('   '),50*u,29*u,3.4*u,'#fff');
if(SHOT&&SHOT.t<7){T('🎉 WARGA BARU DATANG!',50*u,52*u,6*u,'#ffe14d');T('@'+SHOT.v.name,50*u,61*u,7.5*u,'#fff')}
const L=S.log.slice(-4);L.forEach((l,i)=>T(l.t,50*u,h-(L.length-i)*4.2*u-4*u,2.9*u,l.c))}
function recDone(ch,type){if(!ch.length){toast('⚠️ Rekaman kosong');return}const b=new Blob(ch,{type}),url=URL.createObjectURL(b),ext=/mp4/.test(type)?'mp4':'webm',nm='warga-pulau-langit-'+new Date().toISOString().replace(/[:.]/g,'-').slice(0,19)+'.'+ext;
const m=$('recm');m.innerHTML=`<div class="box"><b>🎬 Rekaman selesai</b><video src="${url}" controls playsinline></video><a class="btn" href="${url}" download="${nm}">⬇️ Unduh ${ext.toUpperCase()}</a><small>Kalau unduh tidak jalan, tekan lama videonya lalu pilih simpan.</small><button onclick="recClose()">Tutup</button></div>`;m.classList.add('open')}
function recClose(){const m=$('recm');m.classList.remove('open');m.innerHTML=''}

/* ---------- menu ---------- */
function menu(o){$('mnu').classList.toggle('open',!!o);if(o){updMenu();jobsHud();verifList()}}
function updMenu(){$('bCam').textContent=camMode?'🎥 Kamera: Bebas (Free Cam)':'🎥 Kamera: Orbit';$('ar').textContent=auto?'🔄 Auto-putar: Hidup':'🔄 Auto-putar: Mati';$('bFol').textContent=follow?'🎯 Ikuti Pak Bani: Hidup':'🎯 Ikuti Pak Bani: Mati';
$('bPad').textContent=padOn?'🕹️ Tombol arah: Tampil':'🕹️ Tombol arah: Sembunyi';$('bRec').textContent=RC?'⏹ Hentikan Rekaman':'⏺ Mulai Rekam Layar';
$('bTod').textContent=['🕒 Waktu: Real-time (jam perangkat)','☀️ Waktu: Siang (manual)','🌙 Waktu: Malam (manual)'][todMode];$('dm').textContent=demoT?'⏸ Stop Demo':'▶ Mode Demo';
$('bCine').textContent=CINE?'🎬 Sorot warga baru otomatis: Hidup':'🎬 Sorot warga baru otomatis: Mati';$('pad').classList.toggle('on',padOn);$('kzi').textContent=camMode?'⬆️':'🔍＋';$('kzo').textContent=camMode?'⬇️':'🔍－'}

/* ---------- kamera: orbit (bawaan) dan Free Cam (terbang bebas) ---------- */
const RADMAX=230;let followV=null,th=.6,ph=.95,rad=60,follow=false,camMode=0,padOn=false,fyaw=0,fpit=0,fspd=14;const tg=new THREE.Vector3(0,.5,0),fp=new THREE.Vector3(),fcus=new THREE.Vector3(0,.5,0),FW=new THREE.Vector3(),mv={};
function resetCam(){th=.6;ph=.95;rad=60;follow=false;camMode=0;tg.set(0,.5,0);updMenu()}
function fwd(o){return o.set(-Math.cos(fpit)*Math.sin(fyaw),Math.sin(fpit),-Math.cos(fpit)*Math.cos(fyaw))}
function setCam(m){if(m==camMode)return;if(m){fp.copy(cam.position);FW.subVectors(tg,cam.position).normalize();fpit=Math.asin(cl(FW.y,-1,1));fyaw=Math.atan2(-FW.x,-FW.z);camMode=1;auto=false;follow=false;padOn=true}else camMode=0;updMenu()}
/* ---------- sorotan warga baru datang (kamera sinematik + rekam otomatis) ---------- */
let SHOT=null,CINE=false,NEWV=null,camSave=null;
function startShot(v,rec){if(SHOT)return;camSave={th,ph,rad,tg:new THREE.Vector3().copy(tg),cm:camMode,fl:follow,au:auto};camMode=0;follow=false;auto=false;let r=false;
if(rec&&!RC){if(recOK()){recStart();r=!!RC}else toast('ℹ️ Browser tidak bisa merekam, pakai perekam layar bawaan HP')}
SHOT={v,t:0,d:11,rec:r};menu(0);updMenu()}
function endShot(){if(!SHOT)return;const s=SHOT;SHOT=null;th=camSave.th;ph=camSave.ph;rad=camSave.rad;tg.copy(camSave.tg);camMode=camSave.cm;follow=camSave.fl;auto=camSave.au;if(s.rec)recStop();updMenu()}
function videoWarga(){if(!OWNER||SHOT)return;const i=$('un'),raw=i.value.split(/[\s,;]+/).map(clean).filter(Boolean)[0],nm=raw||genName();NEWV=null;ev('f',1,[nm]);const v=NEWV;if(!v){toast('⚠️ Nama itu sudah jadi warga atau kota penuh, pakai nama lain');return}i.value='';startShot(v,true)}
const cv=ren.domElement,pts=new Map();
function pan(dx,dy){const k=rad*.0016,rx=Math.cos(th),rz=-Math.sin(th),fx=-Math.sin(th),fz=-Math.cos(th);follow=false;tg.x=cl(tg.x-rx*dx*k+fx*dy*k,-H2,H2);tg.z=cl(tg.z-rz*dx*k+fz*dy*k,-H2,H2)}
cv.addEventListener('pointerdown',e=>{if(SHOT)endShot();cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);auto=false;follow=false;$('hint').style.opacity=0});
cv.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY];
if(pts.size==1){const dx=n[0]-o[0],dy=n[1]-o[1];if(camMode){fyaw-=dx*.005;fpit=cl(fpit-dy*.004,-1.5,1.5)}else if(e.shiftKey||e.buttons==2)pan(dx,dy);else{th-=dx*.008;ph=cl(ph-dy*.006,.08,1.52)}}
else if(pts.size==2){const q=[...pts].find(([k])=>k!=e.pointerId)[1],d0=Math.hypot(o[0]-q[0],o[1]-q[1]),d1=Math.hypot(n[0]-q[0],n[1]-q[1]);if(camMode)fp.addScaledVector(fwd(FW),(d1-d0)*.12);else{if(d1>0)rad=cl(rad*d0/d1,4,RADMAX);pan((n[0]-o[0])/2,(n[1]-o[1])/2)}}
pts.set(e.pointerId,n)});
['pointerup','pointercancel'].forEach(k=>cv.addEventListener(k,e=>pts.delete(e.pointerId)));
cv.addEventListener('wheel',e=>{e.preventDefault();if(camMode)fp.addScaledVector(fwd(FW),-e.deltaY*.04);else rad=cl(rad*(1+e.deltaY*.001),4,RADMAX)},{passive:false});cv.addEventListener('contextmenu',e=>e.preventDefault());
function fit(){const w=fr.clientWidth,h=fr.clientHeight;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
new ResizeObserver(fit).observe(fr);fit();
/* ---------- loop ---------- */
const clk=new THREE.Clock();let acc=0,hacc=0,sacc=0,bacc=0,fa=0,cacc=0;
function loop(){const dt=Math.min(clk.getDelta(),.1),t=clk.elapsedTime;
isl.position.y=Math.sin(t*1.2)*.12;if(auto&&!camMode)th+=dt*.12;
S.bs.forEach(b=>{if(b.st=='plan'){b.pt+=dt;if(b.pt>14||!b.ws.length||b.ws.some(v=>v.atJob)){b.st='build';b.age=0}}
 else if(b.st=='build'){b.age+=dt;if(!b.sf)scaffoldOn(b);if((b.dc=(b.dc||0)+dt)>1.4){b.dc=0;try{burst(b.g.position,0xd8d0c0)}catch(_){}}const s=Math.min(1,b.age/b.T),e=1-Math.pow(1-s,3);b.g.scale.set(b.sc,Math.max(.01,e)*b.sc,b.sc);if(s>=1)finish(b)}
 if(b.g.userData.bl)b.g.userData.bl.rotation.z=t*2});
S.vil.forEach(v=>stepV(v,dt,t));if(typeof kjFrame=='function'){try{kjFrame(dt,t)}catch(e){console.error('kj',e)}}
const mx=(mv.r?1:0)-(mv.l?1:0),mz=(mv.u?1:0)-(mv.d?1:0),my=(mv.zi?1:0)-(mv.zo?1:0);
if(SHOT){SHOT.t+=dt;const p=SHOT.v.g.position,k=Math.min(1,dt*4);tg.x+=(p.x-tg.x)*k;tg.z+=(p.z-tg.z)*k;tg.y=.8;rad+=((SHOT.t<4?12:15)-rad)*Math.min(1,dt*1.5);ph+=(1.18-ph)*Math.min(1,dt*2);th+=dt*.3;if(SHOT.t>SHOT.d)endShot()}
else if(camMode){const f=fwd(FW),k=fspd*dt,c=Math.cos(fyaw),s=Math.sin(fyaw);fp.set(cl(fp.x+(f.x*mz+c*mx)*k,-H2-30,H2+30),cl(fp.y+(f.y*mz+my)*k,.5,260),cl(fp.z+(f.z*mz-s*mx)*k,-H2-30,H2+30))}
else{const sp=rad*.7*dt,fx=-Math.sin(th),fz=-Math.cos(th),rx=Math.cos(th),rz=-Math.sin(th);
 if(mx||mz){follow=false;tg.x=cl(tg.x+(rx*mx+fx*mz)*sp,-H2,H2);tg.z=cl(tg.z+(rz*mx+fz*mz)*sp,-H2,H2)}
 if(mv.zi)rad=cl(rad*(1-dt*1.2),4,RADMAX);if(mv.zo)rad=cl(rad*(1+dt*1.2),4,RADMAX);
 if(follow){const b=(followV&&S.vil.includes(followV)?followV:S.vil[0]).g.position;tg.x+=(b.x-tg.x)*dt*3;tg.z+=(b.z-tg.z)*dt*3}}
if(camMode){fwd(FW);cam.rotation.order='YXZ';cam.position.copy(fp);cam.rotation.set(fpit,fyaw,0);const k=FW.y<-.05?cl(-fp.y/FW.y,5,60):25;fcus.set(cl(fp.x+FW.x*k,-H2,H2),.5,cl(fp.z+FW.z*k,-H2,H2))}
else{cam.position.set(tg.x+rad*Math.sin(ph)*Math.sin(th),tg.y+rad*Math.cos(ph),tg.z+rad*Math.sin(ph)*Math.cos(th));cam.lookAt(tg);fcus.copy(tg)}
env(dt,t);
clouds.forEach(c=>{const u=c.userData;u.a+=dt*.5/u.r;c.position.set(Math.cos(u.a)*u.r,u.y,Math.sin(u.a)*u.r)});
acc+=dt;hacc+=dt;sacc+=dt;bacc+=dt;fa+=dt;cacc+=dt;if(acc>.4){produce(acc);acc=0;tick()}if(hacc>.2){hacc=0;hud()}if(sacc>2){sacc=0;save()}if(cacc>10){cacc=0;cloudPush();ghTick()}if(bacc>2){bacc=0;balance()}if(fa>.2){fa=0;fillTick()}
if(!HR)ren.render(sc,cam);if(RC)recFrame();requestAnimationFrame(loop)}
document.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k;b.style.touchAction='none';b.onpointerdown=()=>{mv[k]=1;auto=false};['pointerup','pointerleave','pointercancel'].forEach(e=>b['on'+e]=()=>mv[k]=0)});
const KM={w:'u',arrowup:'u',s:'d',arrowdown:'d',a:'l',arrowleft:'l',d:'r',arrowright:'r',e:'zi',q:'zo'};
addEventListener('keydown',e=>{const k=KM[e.key.toLowerCase()];if(k&&e.target.tagName!='INPUT'){mv[k]=1;auto=false}});addEventListener('keyup',e=>{const k=KM[e.key.toLowerCase()];if(k)mv[k]=0});
$('un').addEventListener('keydown',e=>{if(e.key=='Enter')addUser()});
$('spd').addEventListener('input',e=>{fspd=+e.target.value;$('spdv').textContent=fspd});
const flush=()=>{save();cloudPush(true)};addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
/* ---------- kartu warga: daftar lewat DM Instagram + kode, dicek ke daftar yang disetujui Pak Bani ---------- */
function sha256s(str){const msg=new TextEncoder().encode(str),P=[];for(let n=2;P.length<64;n++){let ok=true;for(let d=2;d*d<=n;d++)if(n%d==0){ok=false;break}if(ok)P.push(n)}
const fr=x=>Math.floor((x-Math.floor(x))*4294967296),K=P.map(p=>fr(Math.cbrt(p)));let H=P.slice(0,8).map(p=>fr(Math.sqrt(p)));
const l=msg.length,pl=((l+9+63)>>6)<<6,b=new Uint8Array(pl);b.set(msg);b[l]=0x80;const dv=new DataView(b.buffer);dv.setUint32(pl-4,(l*8)>>>0);dv.setUint32(pl-8,Math.floor(l*8/4294967296));const w=new Uint32Array(64);
for(let i=0;i<pl;i+=64){for(let j=0;j<16;j++)w[j]=dv.getUint32(i+j*4);for(let j=16;j<64;j++){const a=w[j-15],c=w[j-2],s0=(a>>>7|a<<25)^(a>>>18|a<<14)^(a>>>3),s1=(c>>>17|c<<15)^(c>>>19|c<<13)^(c>>>10);w[j]=(w[j-16]+s0+w[j-7]+s1)>>>0}
let[a,b2,c2,d,e,f,g,h]=H;for(let j=0;j<64;j++){const S1=(e>>>6|e<<26)^(e>>>11|e<<21)^(e>>>25|e<<7),ch=(e&f)^(~e&g),t1=(h+S1+ch+K[j]+w[j])>>>0,S0=(a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10),mj=(a&b2)^(a&c2)^(b2&c2),t2=(S0+mj)>>>0;h=g;g=f;f=e;e=(d+t1)>>>0;d=c2;c2=b2;b2=a;a=(t1+t2)>>>0}
H=[a,b2,c2,d,e,f,g,h].map((v,i)=>(H[i]+v)>>>0)}return H.map(v=>v.toString(16).padStart(8,'0')).join('')}
const IGOWN=typeof OWNER_IG!='undefined'?String(OWNER_IG).replace(/^@/,'').trim():'';
let ME=null;try{ME=JSON.parse(localStorage.getItem('wpl_me')||'null')}catch(_){}
try{const s0=JSON.parse(localStorage.getItem('wpl_skin')||'null');if(ME&&s0&&s0.u==ME.u){if((s0.bp||[]).length>(ME.bp||[]).length)ME.bp=s0.bp;if(!ME.sk&&s0.sk&&(ME.bp||[]).includes(s0.sk))ME.sk=s0.sk;if(!ME.sv&&s0.sv)ME.sv=s0.sv;if((s0.pi||[]).length>(ME.pi||[]).length)ME.pi=s0.pi;if((+s0.vip||0)>(+ME.vip||0))ME.vip=s0.vip;if(!ME.pq&&s0.pq)ME.pq=s0.pq}}catch(_){}   // skin yang dibeli tidak boleh hilang walau wpl_me tertimpa
const cleanIG=t=>String(t||'').trim().replace(/^@/,'').toLowerCase(),validIG=u=>/^[a-z0-9._]{1,30}$/.test(u),normCode=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,''),vhash=(u,c)=>sha256s('wpl-ig|'+u+'|'+normCode(c));
const meNo=u=>'WPL-'+sha256s('wpl-no|'+u).slice(0,6).toUpperCase();
function meSave(){try{ME?(localStorage.setItem('wpl_me',JSON.stringify({u:ME.u,code:ME.code,t:ME.t,k:ME.k,t2:ME.t2,gaji:ME.gaji|0,xp:ME.xp|0,jb:ME.jb||'',nm:ME.nm||'',sw:ME.sw|0,tot:ME.tot|0,cut:ME.cut||'',inv:ME.inv||{},tx:(ME.tx||[]).slice(-40),ms:ME.ms||null,off:ME.off?1:0,hx:ME.hx,hy:ME.hy,fo:ME.fo?1:0,se:ME.se|0,hl:ME.hl|0,cl:ME.cl||null,edu:ME.edu|0,cd:ME.cd||null,kb:ME.kb||null,bk:ME.bk|0,lq:ME.lq||null,lg:ME.lg||null,ag:ME.ag||'',dm:ME.dm|0,bp:ME.bp||null,sk:ME.sk||'',dg:ME.dg||null,sv:ME.sv||'',en:ME.en==null?100:ME.en,pk:ME.pk||'',pkd:ME.pkd||0,kt:ME.kt|0,rp:ME.rp|0,kd:ME.kd||null,dq:ME.dq||[],pi:ME.pi||[],pq:ME.pq||{},vip:ME.vip||0,ptx:ME.ptx||[],pqq:ME.pqq||[]})),localStorage.setItem('wpl_skin',JSON.stringify({u:ME.u,bp:ME.bp||[],sk:ME.sk||'',sv:ME.sv||'',pi:ME.pi||[],pq:ME.pq||{},vip:ME.vip||0}))):localStorage.removeItem('wpl_me')}catch(_){}}
/* tanda tangan digital Pak Bani (ECDSA P-256): kunci privat hanya ada di perangkat Pak Bani, kunci publik ada di config.js */
const B64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const UB64=t=>Uint8Array.from(atob(String(t).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const ECA={name:'ECDSA',namedCurve:'P-256'},ESG={name:'ECDSA',hash:'SHA-256'},TE=new TextEncoder();
const PUBK=()=>typeof OWNER_PUBKEY!='undefined'?OWNER_PUBKEY:'',BLOK=()=>typeof OWNER_BLOKIR!='undefined'?OWNER_BLOKIR.map(x=>String(x).toLowerCase()):[],sgMsg=(u,c)=>'wpl2|'+u+'|'+normCode(c);
async function verifyMsg(m,sg){const k=await crypto.subtle.importKey('raw',UB64(PUBK()),ECA,false,['verify']);return crypto.subtle.verify(ESG,k,UB64(sg),TE.encode(m))}
function newCode(){const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',b=new Uint8Array(8);if(typeof crypto!='undefined'&&crypto.getRandomValues)crypto.getRandomValues(b);else for(let i=0;i<8;i++)b[i]=Math.random()*256;let t='';for(const x of b)t+=A[x%A.length];return'WPL-'+t.slice(0,4)+'-'+t.slice(4)}
async function checkMe(){if(!ME||!validIG(ME.u)||BLOK().includes(ME.u))return false;let ok=false;
const h=vhash(ME.u,ME.code),e=(S.verif||[]).find(q=>q.u==ME.u&&q.h==h);
if(e){ok=true;ME.t2=ME.t2||e.t||ME.t}else if(ME.k&&PUBK()){try{ok=await verifyMsg(sgMsg(ME.u,ME.code),ME.k)}catch(_){ok=false}}
ME.no=meNo(ME.u);if(!ok){ME.ok=false;if(!ME.v||!S.vil.includes(ME.v))spawnMe(ME.u);if(ME.v)relabel(ME.v);return false}
ME.ok=true;ME.no='WPL-'+sha256s('wpl-no|'+ME.u).slice(0,6).toUpperCase();ME.t2=ME.t2||ME.t;if(!ME.v||!S.vil.includes(ME.v))spawnMe(ME.u);if(ME.v)relabel(ME.v);return true}
function spawnMe(u){const key=u.toLowerCase();let v=S.vil.find(q=>String(q.name).toLowerCase()==key);if(!v){S.names.add(key);v=addVil(false,u,key);v.named=1}v.me=1;v.lb.userData.col='#ffe14d';relabel(v);ME.v=v;kusTerap();if(ME.jb&&JOBS[ME.jb])employ(v,ME.jb);return v}
function lihatKu(){kartu(0);if(ME&&ME.v&&S.vil.includes(ME.v)){followV=ME.v;follow=true;auto=false;rad=14;ph=1.1}else toast('Karakter Anda belum muncul')}
function kartu(o){const m=$('kkm');if(!o){m.classList.remove('open');return}m.classList.add('open');kkRender()}
function kkDaftar(){const u=cleanIG($('kku').value);if(!validIG(u)){toast('⚠️ Username Instagram tidak valid');return}if(BLOK().includes(u)){toast('⛔ Akun ini diblokir');return}ME={u,code:newCode(),t:Date.now(),no:meNo(u),gaji:0,xp:0,jb:''};meFix();ME.cut=dayKey();meSave();spawnMe(u);ME._wd=1;if(DBU())dbPut('/warga/'+keyU(u),{lv:1,t:Date.now()});else rumahMilik();kkRender();toast('🎉 Selamat datang! Karaktermu sudah muncul')}
function kkGanti(){if(ME&&ME.v&&S.vil.includes(ME.v))removeVil(ME.v);ME=null;FOTO=null;PORTURL=null;try{localStorage.removeItem('wpl_foto')}catch(_){}followV=null;follow=false;meSave();hm(0);kkRender()}
function kkSalin(){try{navigator.clipboard.writeText(ME.code).then(()=>toast('📋 Kode disalin'),()=>toast('Salin manual kodenya ya'))}catch(_){toast('Salin manual kodenya ya')}}
async function kkKunci(){const sg=String($('kkk')?$('kkk').value:'').replace(/\s/g,'').replace(/^WPL\./i,'');if(!ME||!sg){toast('Tempel kunci aktivasi dari Pak Bani dulu');return}
if(!PUBK()){toast('Pendaftaran belum siap: Pak Bani belum memasang kunci publik');return}
let ok=false;try{ok=await verifyMsg(sgMsg(ME.u,ME.code),sg)}catch(_){}
if(!ok){toast('❌ Kunci aktivasi salah atau bukan untuk akun ini');return}
ME.k=sg;ME.t2=Date.now();meSave();await checkMe();toast('✅ Terverifikasi! Selamat datang, warga');kkRender()}
async function kkCek(){toast('🔄 Memeriksa…');try{const d=await ambilKota();if(d&&Array.isArray(d.verif))S.verif=d.verif}catch(_){}
if(await checkMe())toast('✅ Terverifikasi! Selamat datang, warga');else toast('Belum disetujui. Pastikan DM sudah terkirim, lalu coba lagi nanti');kkRender()}
function potret(look){return new Promise(res=>{try{const c=document.createElement('canvas');c.width=c.height=320;const r=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(320,320,false);const sc2=new THREE.Scene();
sc2.add(new THREE.HemisphereLight(0xffffff,0x9fb4d0,1.05));const dl=new THREE.DirectionalLight(0xffffff,.8);dl.position.set(2,4,5);sc2.add(dl);const g=mkChar(look);g.scale.setScalar(look.sc||1);sc2.add(g);
const cm=new THREE.PerspectiveCamera(32,1,.1,50);cm.position.set(0,.6,1.4);cm.lookAt(0,.6,0);r.render(sc2,cm);const url=c.toDataURL('image/png');r.dispose();if(r.forceContextLoss)r.forceContextLoss();res(url)}catch(e){console.error('potret',e);res(null)}})}
/* ---------- Kerja: pemain memainkan pekerjaan untuk gaji pribadi (tampil di kartu); karakternya ikut bekerja di kota ---------- */
const WK={penebang:{n:'Penebang Kayu',ic:'🪓',g:'tap',tx:'Ketuk pohon sebanyak mungkin dalam 10 detik!',tg:30},
penambang:{n:'Penambang Batu',ic:'⛏️',g:'tikus',tx:'Ketuk batu 🪨 yang muncul sebelum hilang. 12 detik!',tg:10},
nelayan:{n:'Nelayan',ic:'🎣',g:'waktu',tx:'Ketuk Tarik saat penanda ada di zona hijau. 5 kali!',tg:5},
petani:{n:'Petani',ic:'🌾',g:'tani',tx:'Ketuk 🟫 untuk menanam, tunggu 🌾, lalu ketuk untuk panen. 15 detik!',tg:8},
pedagang:{n:'Pedagang',ic:'🛒',g:'hitung',tx:'Jawab 5 hitungan dengan benar!',tg:5},
pengrajin:{n:'Pengrajin Bata',ic:'🧱',g:'tap',em:'🧱',lv:5,pm:1.2,tx:'Ketuk cetakan bata sebanyak mungkin dalam 10 detik!',tg:30},
pandai:{n:'Penambang Besi',ic:'⚒️',g:'tikus',em:'⚙️',lv:10,pm:1.4,tx:'Ketuk bijih besi ⚙️ yang muncul sebelum hilang. 12 detik!',tg:10},
tukangkebun:{n:'Tukang Kebun',ic:'🌳',g:'tani',lv:10,pm:1.3,tx:'Tanam 🟫, tunggu tumbuh, lalu panen. 15 detik!',tg:8},
guru:{n:'Guru',ic:'📚',g:'hitung',op:'x',lv:20,pm:1.8,tx:'Periksa 5 soal perkalian muridmu!',tg:5},
perawat:{n:'Perawat',ic:'🩺',g:'waktu',bt:'💉 Suntik!',lv:20,pm:1.8,tx:'Ketuk Suntik saat penanda ada di zona hijau. 5 pasien!',tg:5},
penjaga:{n:'Penjaga Menara',ic:'🛡️',g:'tikus',em:'🦹',lv:30,pm:2,tx:'Ketuk pencuri 🦹 yang muncul sebelum kabur. 12 detik!',tg:10},
pegawai:{n:'Pegawai Balai Kota',ic:'🏛️',g:'hitung',op:'m',lv:30,pm:2.2,tx:'Hitung anggaran desa: 5 soal campuran!',tg:5}};
const lvl=()=>lvOf(ME?(ME.xp|0):0);
let W2=null;
function wkReward(k,sc){const tg=WK[k].tg,r=Math.min(1,sc/tg),L=lvl();return{pay:Math.max(500,Math.round((1000+r*3000)*(1+(L-1)*.03)*(WK[k].pm||1)*(1+(ME.edu|0)*.004)/100)*100),xp:Math.round((sc*2+5)*(1+(L-1)*.05)),it:1+Math.floor(r*4)}}
function wkStop(){w3Close();if(W2){clearInterval(W2.iv);W2=null}}
function wkBox(h){$('wkm').innerHTML='<div class="box"><div id="w3"></div>'+h+'</div>';w3Attach()}
function kerja(o){const m=$('wkm');if(!o){wkStop();m.classList.remove('open');return}if(!ME){toast('Daftar dulu lewat kartu');return}kartu(0);m.classList.add('open');wkMenu()}
function wkMenu(){wkStop();const L=lvl(),j=jabOf(L);wkBox(`<b>💼 Kerja</b><div class="stat"><span>💰 Saldo <b>${rp(ME.sw)}</b></span><span>⭐ Level <b>${L}</b> • ${j[2]} ${j[1]}</span></div><small>Pilih pekerjaan, mainkan, dapatkan gaji (SWP), EXP, dan barang. Gaji makin besar saat levelmu naik. Ingat: saldo dipotong ${rp(POT)} tiap hari.</small>`+Object.entries(WK).map(([k,j])=>L<(j.lv||1)?`<button class="gr" disabled>🔒 ${j.ic} ${j.n} (level ${j.lv})</button>`:`<button onclick="wkStart('${k}')">${j.ic} ${j.n}${j.pm>1?' • gaji ×'+j.pm:''}${ME.jb==k?' ✔':''}</button>`).join('')+`<button class="gr" onclick="kerja(0);hudOpen()">← Kembali ke menu</button>`)}
function wkSc(){const e=$('wk2');if(e)e.textContent='Skor '+W2.sc}
function wkStart(k){wkStop();if(lvl()<(WK[k].lv||1)){toast('🔒 Butuh level '+WK[k].lv);return}const j=WK[k];w3Open(k);if(NEWG[j.g]){W2={k,sc:0,ro:0,left:0,iv:0};return NEWG[j.g](k,j)}W2={k,sc:0,ro:0,left:0,iv:0};const hd=t=>`<b>${j.ic} ${j.n}</b><small>${j.tx}</small><div class="hud2"><span id="wk1">${t}</span><span id="wk2">Skor 0</span></div>`;
if(j.g=='tap'){W2.left=10;wkBox(hd('⏱ 10')+`<button class="tree" onpointerdown="wkTap(0)">${j.em||'🌳'}</button>`);W2.iv=setInterval(()=>{W2.left-=.1;$('wk1').textContent='⏱ '+Math.max(0,Math.ceil(W2.left));if(W2.left<=0)wkEnd()},100)}
else if(j.g=='tikus'){W2.left=12;W2.sp=0;W2.cur=-1;wkBox(hd('⏱ 12')+`<div class="g9">`+[0,1,2,3,4,5,6,7,8].map(i=>`<button id="c${i}" onpointerdown="wkTap(${i})"></button>`).join('')+`</div>`);
 W2.iv=setInterval(()=>{W2.left-=.1;W2.sp-=.1;$('wk1').textContent='⏱ '+Math.max(0,Math.ceil(W2.left));if(W2.sp<=0){W2.sp=.8;if(W2.cur>=0)$('c'+W2.cur).textContent='';let n;do{n=Math.random()*9|0}while(n==W2.cur);W2.cur=n;$('c'+n).textContent=j.em||'🪨'}if(W2.left<=0)wkEnd()},100)}
else if(j.g=='waktu'){W2.p=0;W2.d=1;W2.zs=.15+Math.random()*.5;wkBox(hd('Ronde 1/5')+`<div class="bar2"><i id="zn"></i><b id="mk"></b></div><button class="btn" onpointerdown="wkTap(0)">${j.bt||'🎣 Tarik!'}</button>`);wkZone();
 W2.iv=setInterval(()=>{const sp=.012+W2.ro*.004;W2.p+=W2.d*sp;if(W2.p>=1){W2.p=1;W2.d=-1}if(W2.p<=0){W2.p=0;W2.d=1}$('mk').style.left=(W2.p*96)+'%'},16)}
else if(j.g=='tani'){W2.left=15;W2.st=[0,0,0,0,0,0];W2.tm=[0,0,0,0,0,0];wkBox(hd('⏱ 15')+`<div class="g6">`+[0,1,2,3,4,5].map(i=>`<button id="c${i}" onpointerdown="wkTap(${i})">🟫</button>`).join('')+`</div>`);
 W2.iv=setInterval(()=>{W2.left-=.1;$('wk1').textContent='⏱ '+Math.max(0,Math.ceil(W2.left));for(let i=0;i<6;i++)if(W2.st[i]==1){W2.tm[i]-=.1;if(W2.tm[i]<=0){W2.st[i]=2;$('c'+i).textContent='🌾'}}if(W2.left<=0)wkEnd()},100)}
else{W2.a=0;W2.o=[];wkBox(hd('Soal 1/5')+`<div class="soal" id="sq"></div><div class="g3" id="so"></div>`);wkSoal()}}
function wkZone(){W2.zs=.1+Math.random()*.55;const z=$('zn');if(z){z.style.left=(W2.zs*96)+'%';z.style.width='28%'}$('wk1').textContent='Ronde '+(W2.ro+1)+'/5'}
function wkSoal(){const op=WK[W2.k].op||'+',o2=op=='m'?['+','-','x'][Math.random()*3|0]:op;let a=2+Math.random()*10|0,b=2+Math.random()*10|0;if(o2=='x'){a=2+Math.random()*9|0;b=2+Math.random()*9|0}if(o2=='-'&&b>a){const z=a;a=b;b=z}
const ans=o2=='+'?a+b:o2=='-'?a-b:a*b,set=new Set([ans]);while(set.size<3){const d=(Math.random()*7|0)-3;if(d)set.add(Math.max(0,ans+d))}W2.a=ans;const o=[...set].sort(()=>Math.random()-.5);
$('sq').textContent=a+' '+(o2=='x'?'×':o2=='-'?'−':'+')+' '+b+' = ?';$('so').innerHTML=o.map(v=>`<button onpointerdown="wkTap(${v})">${v}</button>`).join('');$('wk1').textContent='Soal '+(W2.ro+1)+'/5'}
function wkTap(i){if(!W2)return;const g=WK[W2.k].g;
if(g=='tap'){W2.sc++;wkSc()}
else if(g=='tikus'){if(i==W2.cur){W2.sc++;W2.cur=-1;$('c'+i).textContent='💥';wkSc()}}
else if(g=='waktu'){if(W2.p>=W2.zs&&W2.p<=W2.zs+28/96){W2.sc++;wkSc()}W2.ro++;if(W2.ro>=5)wkEnd();else wkZone()}
else if(g=='tani'){const st=W2.st[i];if(st==0){W2.st[i]=1;W2.tm[i]=1.2+Math.random()*1.2;$('c'+i).textContent='🌱'}else if(st==2){W2.st[i]=0;W2.sc++;$('c'+i).textContent='🟫';wkSc()}}
else{if(i==W2.a)W2.sc++;W2.ro++;wkSc();if(W2.ro>=5)wkEnd();else wkSoal()}}
function wkEnd(){if(!W2)return;const k=W2.k,sc=W2.sc;wkStop();meFix();const lv0=lvl(),r=wkReward(k,sc),j=WK[k],it=ITM[k];swAdd(r.pay,'Gaji '+j.n);if(it)ME.inv[it]=(ME.inv[it]|0)+r.it;ME.jb=k;msAdd('kerja');msAdd('jenis',k);xpAdd(r.xp,true);meSave();if(ME.v&&S.vil.includes(ME.v)&&JOBS[k])employ(ME.v,k);
const lv1=lvl(),a=jabOf(lv0),b=jabOf(lv1);wkBox(`<b>${j.ic} Selesai bekerja!</b><div class="stat"><span>Skor <b>${sc}/${j.tg}</b></span><span>Gaji <b>+${rp(r.pay)}</b></span><span>EXP <b>+${r.xp}</b></span>${it?`<span>${ITL[it][0]} <b>+${r.it}</b></span>`:''}</div>${lv1>lv0?'<div class="warn">🎉 Naik level! Sekarang Level '+lv1+(a[1]!=b[1]?'. Jabatan baru: '+b[2]+' '+b[1]:'')+', gaji lebih besar.</div>':''}<small>Saldo sekarang: ${rp(ME.sw)}. Karaktermu kini bekerja sebagai ${j.n} di kota.</small><button class="btn" onclick="wkStart('${k}')">🔁 Kerja lagi</button><button onclick="wkMenu()">Pilih pekerjaan lain</button><button class="gr" onclick="kerja(0);hudOpen()">Menu pemain</button><button class="gr" onclick="kerja(0)">Tutup</button>`)}
/* ---------- pemilik: setujui warga yang sudah DM kode ---------- */
function showText(t,txt,note){const m=$('recm');m.innerHTML=`<div class="box"><b>${t}</b><textarea id="stx" readonly></textarea><button onclick="copyTxt()">📋 Salin</button><small>${note}</small><button onclick="recClose()">Tutup</button></div>`;$('stx').value=txt;m.classList.add('open')}
function copyTxt(){const e=$('stx');try{navigator.clipboard.writeText(e.value).then(()=>toast('📋 Disalin'),()=>{e.select();document.execCommand('copy')})}catch(_){e.select()}}
function pubFromJwk(j){return B64(new Uint8Array([4,...UB64(j.x),...UB64(j.y)]))}
async function ownerKeys(){if(!OWNER)return;try{let p=localStorage.getItem('wpl_priv');if(!p){const k=await crypto.subtle.generateKey(ECA,true,['sign','verify']);p=JSON.stringify(await crypto.subtle.exportKey('jwk',k.privateKey));localStorage.setItem('wpl_priv',p)}
showText('🔑 Kunci verifikasi',"const OWNER_PUBKEY='"+pubFromJwk(JSON.parse(p))+"';",'Salin baris ini ke config.js (ganti baris OWNER_PUBKEY), lalu upload ulang config.js. Simpan juga cadangan kunci privat.')}catch(e){toast('⚠️ Browser tidak mendukung pembuatan kunci')}}
function ownerBackup(){if(!OWNER)return;const p=localStorage.getItem('wpl_priv');if(!p){toast('Belum ada kunci. Buat dulu.');return}showText('💾 Cadangan kunci privat',p,'RAHASIA, jangan dibagikan. Dipakai memindahkan kunci ke perangkat lain (Impor Kunci Privat). Kalau hilang tanpa cadangan, semua pemain harus daftar ulang.')}
function ownerImport(){if(!OWNER)return;try{const j=JSON.parse($('kimp').value.trim());if(j.kty!='EC'||!j.d)throw 0;localStorage.setItem('wpl_priv',JSON.stringify(j));$('kimp').value='';toast('✅ Kunci privat diimpor')}catch(_){toast('⚠️ Format kunci tidak valid')}}
function verifSetuju(){if(!OWNER)return;const u=cleanIG($('vu').value),code=normCode($('vc').value);if(!validIG(u)||code.length!=11||code.slice(0,3)!='WPL'){toast('⚠️ Isi username dan kode (WPL-XXXX-XXXX) dengan benar');return}
const h=vhash(u,code);S.verif=(S.verif||[]).filter(e=>e.u!=u);S.verif.push({u,h,t:Date.now()});if(!S.names.has(u))ev('f',1,[u]);$('vu').value='';$('vc').value='';save();ghKick();verifList();
toast(GH.tok?'✅ @'+u+' disetujui. Kartunya aktif otomatis dalam 1–3 menit.':'✅ @'+u+' disetujui. Aktifkan Sinkron Otomatis supaya kartunya aktif sendiri.')}
function verifHapus(u){if(!OWNER)return;S.verif=(S.verif||[]).filter(e=>e.u!=u);save();ghKick();verifList()}
function verifList(){const l=$('vlist');if(!l)return;l.innerHTML=(S.verif||[]).map(e=>`<div><span>@${e.u}</span><button class="x" onclick="verifHapus('${e.u}')">✖</button></div>`).join('')||'<small>Belum ada warga terverifikasi.</small>'}
/* ---------- sinkron otomatis ke web: Pak Bani mengirim kota.json ke cabang "data" di GitHub; penonton mengambilnya ---------- */
const SYNCREPO=typeof SYNC_REPO!='undefined'?String(SYNC_REPO).trim():'';
const GH={tok:'',busy:false,last:0,kick:0,sig:'',msg:'',ok:0,LOADED:0,pub:false,pubMsg:''};
try{GH.tok=localStorage.getItem('wpl_gh')||''}catch(_){}
const ghH=()=>({Authorization:'Bearer '+GH.tok,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}),ghJ=()=>Object.assign({'Content-Type':'application/json'},ghH());
function bufB64(b){let x='';for(let i=0;i<b.length;i+=8192)x+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(x)}
function bytesB64(t){return bufB64(new TextEncoder().encode(t))}
async function ghPush(force){if(!OWNER||!GH.tok||!SYNCREPO||GH.busy)return false;GH.busy=true;
try{const o=snapData(),js=JSON.stringify(o),sg=JSON.stringify(Object.assign({},o,{ts:0}));if(!force&&sg===GH.sig){GH.last=Date.now();GH.kick=0;return true}
const api='https://api.github.com/repos/'+SYNCREPO;let r=await fetch(api+'/branches/data',{headers:ghH()});
if(r.status==404){const m=await fetch(api+'/git/ref/heads/main',{headers:ghH()});if(!m.ok)throw new Error('main:'+m.status);const sha=(await m.json()).object.sha;const c=await fetch(api+'/git/refs',{method:'POST',headers:ghJ(),body:JSON.stringify({ref:'refs/heads/data',sha})});if(!c.ok)throw new Error('cabang:'+c.status)}
else if(!r.ok)throw new Error('cek:'+r.status);
r=await fetch(api+'/contents/kota.json?ref=data',{headers:ghH(),cache:'no-store'});let sha;if(r.ok)sha=(await r.json()).sha;else if(r.status!=404)throw new Error('baca:'+r.status);
const p=await fetch(api+'/contents/kota.json',{method:'PUT',headers:ghJ(),body:JSON.stringify({message:'sinkron kota',content:bytesB64(js),branch:'data',sha})});if(!p.ok)throw new Error('tulis:'+p.status);
GH.sig=sg;GH.last=Date.now();GH.ok=GH.last;GH.msg='';GH.kick=0;return true}
catch(e){const m=String(e.message||e);GH.msg=/:(401|403)$/.test(m)?'Token ditolak (salah, kedaluwarsa, atau izin kurang)':/:404$/.test(m)?'Repository tidak ditemukan atau token tidak punya akses':'Gagal terhubung ke GitHub ('+m+')';GH.kick=0;return false}
finally{GH.busy=false;ghStatus()}}
function ghKick(){if(OWNER&&GH.tok&&!GH.kick)GH.kick=Date.now()+15000}
function ghTick(){if(!OWNER||!GH.tok||GH.busy)return;const n=Date.now();if(GH.kick&&n>=GH.kick)ghPush(false);else if(n-GH.last>300000)ghPush(false)}
async function ghOn(){if(!OWNER)return;const t=String($('ght').value).trim();if(!t){toast('Tempel token GitHub dulu');return}if(!SYNCREPO){toast('⚠️ SYNC_REPO belum diisi di config.js');return}
GH.tok=t;try{localStorage.setItem('wpl_gh',t)}catch(_){}$('ght').value='';toast('🔄 Menghubungkan…');const ok=await ghPush(true);toast(ok?'✅ Tersinkron ke web':'⚠️ '+GH.msg)}
async function ghNow(){if(!OWNER)return;if(!GH.tok){toast('Pasang token dulu');return}toast('🔄 Mengirim…');const ok=await ghPush(true);toast(ok?'✅ Tersinkron ke web':'⚠️ '+GH.msg)}
function ghOff(){if(!OWNER)return;GH.tok='';GH.msg='';GH.ok=0;try{localStorage.removeItem('wpl_gh')}catch(_){}ghStatus();toast('⛔ Sinkron dimatikan, token dihapus dari perangkat ini')}
function ghStatus(){const e=$('ghs');if(!e)return;const f=t=>{const z=new Date(t),p=n=>String(n).padStart(2,'0');return`${p(z.getHours())}:${p(z.getMinutes())}:${p(z.getSeconds())}`};
e.textContent=!GH.tok?'Belum aktif':GH.msg?'⚠️ '+GH.msg:GH.ok?'✅ Terakhir tersinkron '+f(GH.ok):'⏳ Menunggu sinkron pertama…';const q=$('pbs');if(q)q.textContent=GH.pubMsg||'';const ba=$('bAuto');if(ba)ba.textContent=autoPubOn()?'🔁 Auto-terbitkan dari Acode: Hidup':'🔁 Auto-terbitkan dari Acode: Mati'}
const WEBFILES=['index.html','style.css','game.js','config.js','sw.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-192.png','icons/maskable-512.png'];
let ERRN=0;addEventListener('error',()=>{ERRN++});
const autoPubOn=()=>{try{return localStorage.getItem('wpl_autopub')!=='0'}catch(_){return true}};
function pubAuto(){if(!OWNER)return;try{localStorage.setItem('wpl_autopub',autoPubOn()?'0':'1')}catch(_){}ghStatus()}
/* menerbitkan file game yang sedang dijalankan (mis. dari Acode) ke repository: hanya file yang berubah yang dikirim */
async function pubWeb(auto){if(!OWNER||GH.pub)return 0;if(!GH.tok||!SYNCREPO){if(!auto)toast('Pasang token GitHub dulu');return 0}GH.pub=true;let n=0;const out=[];
try{for(const f of WEBFILES){let buf;try{const r=await fetch(f,{cache:'no-store'});if(!r.ok)continue;buf=new Uint8Array(await r.arrayBuffer())}catch(_){continue}
const b64=bufB64(buf),api='https://api.github.com/repos/'+SYNCREPO+'/contents/'+f,g=await fetch(api+'?ref=main',{headers:ghH(),cache:'no-store'});let sha;
if(g.ok){const j=await g.json();sha=j.sha;if(String(j.content||'').replace(/\s/g,'')===b64)continue}else if(g.status!=404)throw new Error('baca '+f+':'+g.status);
const p=await fetch(api,{method:'PUT',headers:ghJ(),body:JSON.stringify({message:'terbitkan '+f,content:b64,branch:'main',sha})});if(!p.ok)throw new Error('tulis '+f+':'+p.status);n++;out.push(f)}
GH.pubMsg=n?'✅ '+n+' file diterbitkan: '+out.join(', ')+'. Web diperbarui dalam 1–3 menit.':'✅ Web sudah sama dengan versi di sini'}
catch(e){GH.pubMsg='⚠️ Gagal menerbitkan ('+(e.message||e)+')'}
finally{GH.pub=false;ghStatus();if(!auto)toast(GH.pubMsg)}return n}
function pubAutoStart(){if(OWNER&&LOCAL&&GH.tok&&autoPubOn())setTimeout(()=>{if(ERRN==0)pubWeb(true)},20000)}
async function ambilKota(){const urls=[];if(SYNCREPO)urls.push('https://raw.githubusercontent.com/'+SYNCREPO+'/data/kota.json?t='+(Date.now()/60000|0));urls.push('kota.json');
const L=await Promise.all(urls.map(async u=>{try{const r=await fetch(u,{cache:'no-store'});if(!r.ok)return null;const d=await r.json();return d&&d.bs?d:null}catch(_){return null}}));
return L.filter(Boolean).sort((a,b)=>(b.ts||0)-(a.ts||0))[0]||null}
async function viewRefresh(){if(OWNER||document.hidden)return;const d=await ambilKota();if(d&&(d.ts||0)>GH.LOADED){const old=GH.LOADED;GH.LOADED=d.ts;try{const was=!!(ME&&ME.ok);loadData(d);if(ME){const ok=await checkMe();if(ok&&!was)toast('✅ Kartu Anda sudah terverifikasi!')}}catch(e){console.error('refresh',e);GH.LOADED=old;init()}}}
/* ---------- login pemilik, ekspor kota, mulai game ---------- */
async function sha(t){return sha256s(t)}
async function ownerLogin(){if(OWNER){toast('✅ Anda sudah masuk sebagai Pak Bani');return}const p=prompt('PIN Pak Bani:');if(!p)return;
try{if(await sha('wpl|'+p)===PINHASH()){localStorage.setItem('wpl_owner',PINHASH());location.reload()}else toast('❌ PIN salah')}catch(_){toast('⚠️ Browser ini tidak mendukung login pemilik')}}
function ownerLogout(){try{localStorage.removeItem('wpl_owner')}catch(_){}location.reload()}
function kotaJSON(){return JSON.stringify(snapData())}
function exportKota(){if(!OWNER)return;const j=kotaJSON(),url=URL.createObjectURL(new Blob([j],{type:'application/json'})),m=$('recm');
m.innerHTML=`<div class="box"><b>📤 Kota siap dipublikasikan</b><a class="btn" href="${url}" download="kota.json">⬇️ Unduh kota.json</a><button onclick="copyKota()">📋 Salin teks</button><small>Upload kota.json ke folder yang sama dengan index.html (ganti file lama). Pemain lain akan melihat kota ini.</small><button onclick="recClose()">Tutup</button></div>`;m.classList.add('open')}
function copyKota(){try{navigator.clipboard.writeText(kotaJSON()).then(()=>toast('📋 Disalin'),()=>toast('⚠️ Gagal menyalin'))}catch(_){toast('⚠️ Gagal menyalin')}}
let tapN=0,tapT=0;$('own').addEventListener('click',()=>{const n=performance.now();tapN=n-tapT<1500?tapN+1:1;tapT=n;if(tapN>=5){tapN=0;ownerLogin()}});
if(!OWNER&&/pemilik/.test(location.hash+location.search))setTimeout(ownerLogin,400);
/* ====================== v3.8 • PROFIL, HUD PEMAIN, SALDO SWP, RUMAH MODERN ======================
   Semua angka yang boleh diubah ada di baris const di bawah ini. */
const SW0=25000,POT=5000,PASIF=30,LVMAX=100,KAS_RP=1000;   // saldo awal (SWP) • potongan harian • gaji pasif per siklus kerja karakter di kota • level maksimum
const HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const JAB=[[1,'Pendatang Baru','🧳','#9fb4d0'],[10,'Magang','📘','#7fd6ff'],[20,'Warga Lokal','🏡','#9ff59a'],[30,'Manager','💼','#ffd36a'],[50,'Orang Kaya','💎','#ff9ad5'],[60,'Donatur','🎗️','#ffe14d']];
const jabOf=L=>{let j=JAB[0];for(const q of JAB)if(L>=q[0])j=q;return j};
const XPL=L=>Math.round(12*Math.pow(Math.max(0,L-1),1.8));   // total EXP yang dibutuhkan untuk mencapai level L
function lvOf(xp){let L=1;while(L<LVMAX&&xp>=XPL(L+1))L++;return L}
const rp=n=>(n<0?'-':'')+'Rp'+String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const esc=s=>String(s==null?'':s).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
const p2=n=>String(n).padStart(2,'0');
const dayKey=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const dayDiff=(a,b)=>Math.round((Date.parse(b+'T00:00:00')-Date.parse(a+'T00:00:00'))/864e5);
const ITM={penebang:'kayu',penambang:'batu',nelayan:'ikan',petani:'panen',pedagang:'barang',pandai:'besi',pengrajin:'bahan',tukangkebun:'panen'};
const ITL={kayu:['🪵','Kayu',200],batu:['🪨','Batu',250],ikan:['🐟','Ikan',300],panen:['🌾','Hasil panen',250],barang:['📦','Barang dagangan',350],besi:['⚙️','Besi',400],bahan:['🧱','Bata',300]};
const MS_DEF=[{k:'kerja',t:'Kerja 3 kali',n:3,rp:5000,xp:40,ic:'💼'},{k:'jenis',t:'Coba 2 jenis pekerjaan',n:2,rp:4000,xp:30,ic:'🧰'},{k:'rumah',t:'Masuk ke rumahmu',n:1,rp:2000,xp:20,ic:'🏠'},{k:'jual',t:'Jual hasil kerja di Toko',n:1,rp:3000,xp:25,ic:'🛒'}];
let FOTO=null,PORTURL=null,PORTSIG='';try{FOTO=localStorage.getItem('wpl_foto')}catch(_){}
const nmShow=()=>ME?(ME.nm||'@'+ME.u):'Nama Pemain';
const onl=()=>(typeof navigator.onLine=='boolean'?navigator.onLine:true)&&!(ME&&ME.off),stTxt=()=>onl()?'Online':'Offline';
const lookMe=()=>{const l=(ME&&ME.v&&ME.v.look)||mkLook(((ME&&ME.u)||'warga').toLowerCase(),0);return(ME&&ME.cl&&!(ME.v&&ME.v.look))?ovr(l,ME.cl):l};
/* data pemain: lengkapi field baru (aman untuk akun lama) */
function meFix(){if(!ME)return;if(ME.sw==null)ME.sw=SW0+(ME.gaji|0)*1000;ME.sw=Math.max(0,ME.sw|0);ME.tot=ME.tot|0;ME.xp=ME.xp|0;if(!ME.inv||typeof ME.inv!='object')ME.inv={};for(const k in ITL)ME.inv[k]=ME.inv[k]|0;if(!Array.isArray(ME.tx))ME.tx=[];if(!ME.cut)ME.cut=dayKey();msFix()}
function swAdd(n,label){if(!ME)return;n=Math.round(n);ME.sw=Math.max(0,(ME.sw|0)+n);if(n>0)ME.tot=(ME.tot|0)+n;ME.tx.push([Date.now(),n,label]);if(ME.tx.length>40)ME.tx.shift();meSave()}
function xpAdd(n,quiet){if(!ME)return;const l0=lvl();ME.xp=Math.min(XPL(LVMAX),(ME.xp|0)+Math.round(n));const l1=lvl();meSave();if(l1>l0&&!quiet){const a=jabOf(l0),b=jabOf(l1);toast(a[1]!=b[1]?`🎉 Naik level ${l1}! Jabatan baru: ${b[2]} ${b[1]}`:`⭐ Naik ke level ${l1}`)}return l1>l0}
/* potongan harian: setiap pergantian hari (jam perangkat) saldo dipotong POT; kalau aplikasi tidak dibuka beberapa hari, dihitung maksimal 7 hari */
function potongHarian(){if(!ME)return;const t=dayKey();if(!ME.cut){ME.cut=t;meSave();return}if(ME.cut==t)return;let n=dayDiff(ME.cut,t);if(!(n>0)){ME.cut=t;meSave();return}n=Math.min(7,n);let tot=0;for(let i=0;i<n;i++){const c=Math.min(POT,ME.sw|0);ME.sw=(ME.sw|0)-c;tot+=c}ME.cut=t;try{bankBunga(n);sewaHarian(n)}catch(_){}
 let kk=0;if(tot>0){ME.tx.push([Date.now(),-tot,(n>1?`Potongan harian SWP ×${n} hari`:'Potongan harian SWP')+' → Kas Desa']);if(ME.tx.length>40)ME.tx.shift();
  kk=Math.round(tot/KAS_RP);if(kk>0){if(!OWNER&&PJ_DB())pjAntri(t,ME.u,kk);else if(typeof S!='undefined'&&S){S.kas+=kk;log(`🏦 Pajak harian @${ME.u}: Kas Desa +${kk}`,'#ffd36a');if(OWNER){save();ghKick()}}}}meSave();
 toast((tot>=POT*n?`💸 Potongan harian ${rp(tot)}`:`💸 Potongan harian ${rp(tot)} (saldo tidak cukup)`)+(kk?` → Kas Desa +${kk}`:'')+` • Saldo ${rp(ME.sw)}`)}
let meT=0;
let pjS=0,meSv=0,gtT=-1e9;
function meTick(){const n=performance.now();if(n-meT<1000)return;meT=n;if(OWNER){pjTarik();wargaTarik()}else if(n-pjS>30000){pjS=n;pjKirim()}komTarik();if(DBU()){hadirKirim();hadirTarik()}if(OWNER)landTarik();if(n-gtT>30000){gtT=n;try{genTick();hisCek();landInit();pusatPastikan();plotInit();calAlert()}catch(e){console.error(e)}}if(!ME)return;if(DBU()&&n-ldT>30000){ldT=n;ledgerTarik();landRes();diamondTarik()}ME.se=Date.now();if(typeof S!='undefined'&&S){if(!ME._wd&&DBU()){ME._wd=1;dbPut('/warga/'+keyU(ME.u),{lv:ME.hl||1,t:Date.now()})}const hb=houseOf(ME.u);if(hb&&hb.lv>(ME.hl|0))ME.hl=hb.lv}if(n-meSv>30000){meSv=n;meSave()}potongHarian();if(ME.ms&&ME.ms.d!=dayKey())msFix()}
/* misi harian */
function msFix(){if(!ME)return;const d=dayKey();if(!ME.ms||ME.ms.d!=d)ME.ms={d,p:{kerja:0,jenis:[],rumah:0,jual:0},c:{}};if(!ME.ms.p)ME.ms.p={kerja:0,jenis:[],rumah:0,jual:0};if(!ME.ms.c)ME.ms.c={}}
function msAdd(k,v){if(!ME)return;msFix();const p=ME.ms.p;if(k=='kerja')p.kerja++;else if(k=='jenis'){if(!p.jenis.includes(v))p.jenis.push(v)}else p[k]=1;meSave()}
const msProg=k=>{const p=ME.ms.p;return k=='jenis'?p.jenis.length:(p[k]|0)};
function msKlaim(k){msFix();const d=MS_DEF.find(q=>q.k==k);if(!d||ME.ms.c[k]||msProg(k)<d.n)return;ME.ms.c[k]=1;swAdd(d.rp,'Hadiah misi: '+d.t);xpAdd(d.xp);toast(`🎁 +${rp(d.rp)} • +${d.xp} EXP`);hmMisi()}
function jual(k){if(!ME)return;let tot=0,n=0;for(const i of(k=='*'?Object.keys(ITL):[k])){const q=ME.inv[i]|0;if(!q)continue;tot+=q*ITL[i][2];n+=q;ME.inv[i]=0}
 if(!n){toast('Tidak ada barang untuk dijual');return}swAdd(tot,'Jual hasil kerja ('+n+' barang)');msAdd('jual');toast('💰 Terjual '+n+' barang: +'+rp(tot));hmToko()}
/* foto profil (dari galeri) atau foto karakter 3D */
function fotoPilih(inp){const f=inp.files&&inp.files[0];if(!f||!ME)return;const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),s=Math.min(im.width,im.height);x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,256,256);
 try{FOTO=c.toDataURL('image/jpeg',.82);localStorage.setItem('wpl_foto',FOTO);ME.fo=1;meSave();toast('📷 Foto profil diperbarui')}catch(_){FOTO=null;toast('⚠️ Foto gagal disimpan')}uiRefresh()};im.onerror=()=>toast('⚠️ File itu bukan gambar');im.src=rd.result};rd.readAsDataURL(f)}
function fotoHapus(){FOTO=null;try{localStorage.removeItem('wpl_foto')}catch(_){}if(ME){ME.fo=0;meSave()}toast('🧑 Memakai foto karakter 3D');uiRefresh()}
function uiRefresh(){if($('hm').classList.contains('open')&&HM.scr=='set')hmSet();else if($('hm').classList.contains('open'))hmHome();else if($('kkm').classList.contains('open'))kkRender()}
function setNama(){if(!ME)return;const v=String($('setnm').value||'').replace(/[^\w .\-\u00C0-\u024F]/g,'').trim().slice(0,20);ME.nm=v;meSave();if(ME.v&&S.vil.includes(ME.v))relabel(ME.v);toast(v?'✏️ Nama penduduk: '+v:'✏️ Nama kembali ke @'+ME.u)}
function togOff(){if(!ME)return;ME.off=!ME.off;meSave();toast(ME.off?'⚫ Status kamu tampil Offline':'🟢 Status kamu Online');hmSet()}
async function avatarUrl(){if(FOTO)return FOTO;const lk=lookMe(),s=sig(lk);if(PORTURL&&PORTSIG==s)return PORTURL;PORTSIG=s;PORTURL=await potret(lk);return PORTURL}
const xpBar=()=>{const L=lvl(),x=ME.xp|0;if(L>=LVMAX)return[x-XPL(LVMAX),0,100];const a=XPL(L),b=XPL(L+1);return[x-a,b-a,Math.round((x-a)/(b-a)*100)]};
const waktuDesa=()=>{const d=new Date(),h=d.getHours();return{t:p2(h)+':'+p2(d.getMinutes()),d:HARI[d.getDay()],p:h>=5&&h<11?'🌅 Pagi':h>=11&&h<15?'☀️ Siang':h>=15&&h<18?'🌇 Sore':'🌙 Malam'}};

/* ---------- Kas Desa dari semua pemain lewat server gratis (Firebase Realtime Database, REST) ----------
   Pemain menulis 1 catatan per hari: pajak/TANGGAL/username = {k:kas}. Perangkat Pak Bani membaca catatan itu tiap menit
   dan menambahkannya ke Kas Desa (tiap catatan hanya dihitung sekali). Aktif kalau PAJAK_DB di config.js diisi. */
const PJ_DB=()=>typeof PAJAK_DB!='undefined'?String(PAJAK_DB||'').trim().replace(/\/+$/,''):'';
function pjAntri(tgl,u,k){let q=[];try{q=JSON.parse(localStorage.getItem('wpl_pj')||'[]')}catch(_){}if(!q.some(x=>x[0]==tgl&&x[1]==u))q.push([tgl,u,k]);try{localStorage.setItem('wpl_pj',JSON.stringify(q.slice(-30)))}catch(_){}pjKirim()}
let pjBusy=0,pjT=-1e9;
async function pjKirim(){const db=PJ_DB();if(!db||pjBusy||typeof fetch!='function')return;let q=[];try{q=JSON.parse(localStorage.getItem('wpl_pj')||'[]')}catch(_){}if(!q.length)return;pjBusy=1;
 try{const rest=[];for(const it of q){try{const r=await fetch(db+'/pajak/'+it[0]+'/'+encodeURIComponent(String(it[1]).replace(/[.$#\[\]\/]/g,','))+'.json',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({k:it[2],t:Date.now()})});if(!(r.ok||r.status==401||r.status==403))rest.push(it)}catch(_){rest.push(it)}}localStorage.setItem('wpl_pj',JSON.stringify(rest))}catch(_){}pjBusy=0}
async function pjTarik(){if(!OWNER||typeof S=='undefined'||!S)return;const db=PJ_DB();if(!db||typeof fetch!='function')return;const n=performance.now();if(n-pjT<60000)return;pjT=n;
 try{const d0=new Date(Date.now()-10*864e5),from=d0.getFullYear()+'-'+p2(d0.getMonth()+1)+'-'+p2(d0.getDate());
 const r=await fetch(db+'/pajak.json?orderBy=%22%24key%22&startAt=%22'+from+'%22');if(!r.ok)return;const d=await r.json();if(!d||typeof d!='object')return;
 S.pj=S.pj||{};let kas=0,jml=0;for(const tgl in d)for(const u in d[tgl]){const key=tgl+'/'+u;if(S.pj[key])continue;const k=+(d[tgl][u]&&d[tgl][u].k);S.pj[key]=1;if(k>0&&k<=35){kas+=k;jml++}}
 for(const key in S.pj)if(key.slice(0,10)<from)delete S.pj[key];
 if(jml){S.kas+=kas;log(`🏦 Pajak harian ${jml} warga: Kas Desa +${kas}`,'#ffd36a');fl('🏦 +'+kas+' Kas','#ffd36a');save();ghKick()}}catch(_){}}
/* ---------- HUD utama pemain ---------- */
const HM={scr:'home'};
const hm=o=>{const m=$('hm');m.classList.toggle('open',!!o);if(!o){m.innerHTML='';HM.scr=''}};
const hmBox=h=>{$('hm').innerHTML='<div class="box">'+h+'</div>'};
const hmSub=(t,h,sc)=>{HM.scr=sc||'sub';hmBox(`<div class="hh"><b>${t}</b></div>${h}<button class="gr" onclick="hmHome()">← Kembali ke menu</button>`)};
function hudOpen(){if(!ME){if(OWNER){kartu(0);hmPresiden();$('hm').classList.add('open')}else kartu(1);return}meFix();potongHarian();kartu(0);kerja(0);hmHome();$('hm').classList.add('open')}
function hmHome(){if(!ME){if(OWNER)hmPresiden();return}HM.scr='home';const L=lvl(),j=jabOf(L),xb=xpBar();
 const MN=[['🏠','Rumah','rumahSaya()'],['🎒','Inventaris','hmInv()'],['🛒','Toko','hmToko()'],['👥','Sosial','hmSosial()'],['💼','Pekerjaan','hmKerja()'],['🗺️','Peta','hmPeta()'],['📋','Misi','hmMisi()'],['⚙️','Pengaturan','hmSet()'],['💬','Chat','hmChat()'],['🎨','Karakter','hmKarakter()'],['🏗️','Proyek','hmProyek()'],['🏛️','Bangunan','hmBangunan()'],['📅','Kalender','hmKalender()'],['📜','Sejarah','hmSejarah()'],['👨‍👩‍👧','Keluarga','hmKeluarga()'],['🟩','Tanah','hmTanah()'],['🏡','Tanah Pribadi','hmPlot()'],['🎮','Kerja 3D','kjMenu()'],['🏙️','Rencana Kota','kotaMenu()'],['😴','Istirahat','kjIstirahat()'],['🛍️','Toko Premium','prmOpen()'],['🎁','Inventaris Premium','prmInvOpen()'],['💎','Diamond','hmDiamond()'],['🎒','Skin','hmSkin()']];
 hmBox(`<div class="hh"><b>PULAU LANGIT</b><span id="hst" class="stb ${onl()?'on':''}">${stTxt()}</span></div>
<div class="hp"><img id="hav" class="av" alt="" onclick="hm(0);kartu(1)"><div class="hn" onclick="hm(0);kartu(1)"><b>${esc(nmShow())}</b><small>Level ${L} · ${j[2]} ${j[1]}</small><div class="xpb"><i style="width:${xb[2]}%"></i></div></div><div class="hsl" onclick="swRiwayat()"><b id="hsal">${rp(ME.sw)}</b><small>SWP ›</small></div></div>
<div class="hg">${MN.map(m=>`<button onclick="${m[2]}"><span>${m[0]}</span>${m[1]}</button>`).join('')}</div>
<div class="hf"><span>Waktu desa<br><small id="hwd2"></small></span><b id="hwd"></b></div><button class="gr" onclick="hm(0)">Tutup</button>`);
 hmLive();avatarUrl().then(u=>{const e=$('hav');if(e&&u)e.src=u})}
function hmLive(){if(!ME||!$('hm').classList.contains('open'))return;const w=waktuDesa(),a=$('hwd'),b=$('hwd2'),s=$('hsal'),t=$('hst');if(a)a.textContent=w.t+' · '+w.d;if(b)b.textContent=w.p;if(s)s.textContent=rp(ME.sw);if(t){t.textContent=stTxt();t.className='stb'+(onl()?' on':'')}}
addEventListener('online',hmLive);addEventListener('offline',hmLive);
function hmKerja(){hm(0);kerja(1)}
function rumahSaya(){hm(0);const b=rumahMilik();if(!b){if(ME&&plotOf(keyU(ME.u))){hmPlot();return}toast('🏡 Tanah pribadi & rumahmu dibagikan setelah KTW diverifikasi.');return}rumahMasuk(b)}
function hmInv(){let v=0;const r=Object.entries(ITL).map(([k,i])=>{const q=ME.inv[k]|0;v+=q*i[2];return`<div class="rw"><span>${i[0]} ${i[1]}</span><b>${q}</b></div>`}).join('');
 hmSub('🎒 Inventaris',r+`<div class="rw tot"><span>Nilai jual</span><b>${rp(v)}</b></div><small>Barang didapat dari bekerja (kayu, batu, ikan, hasil panen, dagangan). Jual di Toko.</small><button class="btn" onclick="hmToko()">🛒 Ke Toko</button>`)}
function hmToko(){let v=0;const r=Object.entries(ITL).map(([k,i])=>{const q=ME.inv[k]|0;v+=q*i[2];return`<div class="rw"><span>${i[0]} ${i[1]}<small>${rp(i[2])}/buah</small></span><b>${q}</b><button ${q?'':'disabled'} onclick="jual('${k}')">Jual</button></div>`}).join('');
 hmSub('🛒 Toko Desa',r+`<button class="btn" ${v?'':'disabled'} onclick="jual('*')">💰 Jual semua (${rp(v)})</button><small>Saldo kamu: ${rp(ME.sw)}</small>`)}
function swRiwayat(){const l=ME.tx.slice().reverse().slice(0,20).map(t=>{const d=new Date(t[0]);return`<div class="rw"><span>${esc(t[2])}<small>${p2(d.getDate())}/${p2(d.getMonth()+1)} ${p2(d.getHours())}:${p2(d.getMinutes())}</small></span><b class="${t[1]<0?'mn':'pl'}">${t[1]<0?'−':'+'}${rp(Math.abs(t[1]))}</b></div>`}).join('')||'<small>Belum ada transaksi.</small>';
 hmSub('💰 Saldo Warga Pulau (SWP)',`<div class="big">${rp(ME.sw)}</div><div class="rw"><span>Total penghasilan</span><b>${rp(ME.tot)}</b></div><div class="rw"><span>Potongan harian</span><b>−${rp(POT)}</b></div><small>Setiap hari saldo dipotong ${rp(POT)} SWP dan masuk ke Kas Desa (${rp(KAS_RP)} SWP = 1 kas). Saldo tidak bisa di bawah Rp0. Tambah saldo dengan bekerja, menyelesaikan misi, dan menjual hasil kerja.</small><b>Riwayat transaksi</b>${l}`)}
function hmSosial(){const me=ME.v,L=S.vil.filter(v=>!v.bani&&v!==me).slice(0,60),row=(v,t)=>`<div class="rw"><span>${v.occ?JOBS[v.occ].ic:'🚶'} ${esc(v.name)}<small>${t||(v.occ?JOBS[v.occ].n:'Belum bekerja')}</small></span><button onclick="lihatWarga(${S.vil.indexOf(v)})">Lihat</button></div>`;
 hmSub('👥 Sosial',`<div class="rw tot"><span>Warga di pulau</span><b>${S.pop}</b></div>${OWNER?`<div class="rw tot"><span>🏦 Kas Desa</span><b>${S.kas}</b></div>`:''}`+(me&&S.vil.includes(me)?row(me,'Kamu'):'')+row(S.vil[0],'Pemilik desa')+L.map(v=>row(v)).join('')+'<small>Status online/offline lintas perangkat butuh server; saat ini status hanya untuk akunmu sendiri.</small>')}
function lihatWarga(i){const v=S.vil[i];if(!v)return;hm(0);if(camMode)setCam(0);followV=v;follow=true;auto=false;rad=14;ph=1.1}
function hmMisi(){msFix();const r=MS_DEF.map(d=>{const p=Math.min(d.n,msProg(d.k)),c=ME.ms.c[d.k],ok=p>=d.n;return`<div class="ms"><div><b>${d.ic} ${d.t}</b><small>Hadiah ${rp(d.rp)} + ${d.xp} EXP</small><div class="xpb"><i style="width:${p/d.n*100}%"></i></div></div>${c?'<span class="dn">✓</span>':ok?`<button class="btn" onclick="msKlaim('${d.k}')">Klaim</button>`:`<span class="pg">${p}/${d.n}</span>`}</div>`}).join('');
 hmSub('📋 Misi Harian',r+'<small>Misi direset setiap hari.</small>')}
function hmSet(){hmSub('⚙️ Pengaturan',`<button onclick="togOff()">${ME.off?'⚫ Status: Tampil Offline (ketuk untuk Online)':'🟢 Status: Online (ketuk untuk tampil Offline)'}</button>
<input id="setnm" maxlength="20" placeholder="Nama penduduk" value="${esc(ME.nm||'')}"><button onclick="setNama()">✏️ Simpan nama penduduk</button>
<input id="fotoin" type="file" accept="image/*" style="display:none" onchange="fotoPilih(this)"><button onclick="$('fotoin').click()">📷 Ganti foto profil</button>${FOTO?'<button onclick="fotoHapus()">🧑 Pakai foto karakter 3D</button>':''}
<b>🙏 Agama (untuk tempat ibadah)</b><div class="g2">${Object.entries(AGAMA).map(([k,a])=>`<button class="${ME.ag==k?'btn':''}" onclick="agamaSet('${k}')">${a[0]}</button>`).join('')}</div><button onclick="hm(0);kartu(1)">🪪 Profil &amp; kartu warga</button><button class="gr" onclick="hm(0);kkGanti()">Keluar / ganti akun</button>`,'set')}
/* peta */
const BC={rumah:'#f4f1e8',ladang:'#d9b84a',lumbung:'#c23b2e',pasar:'#e84a5f',taman:'#2f8f3a',kincir:'#8a5a2a',puskesmas:'#2f9a8a',menara:'#6b6b72',sekolah:'#f2d36a',sumur:'#2a60a0',kavling:'#e8a02a',tanahpribadi:'#7ccf5a',pusat:'#b9a98a',tugu:'#ffd36a',monumen:'#d8b04a'};
function hmPeta(){hmSub('🗺️ Peta Pulau',`<canvas id="pmap" width="288" height="288" onclick="petaTap(event)"></canvas><small>⭐ kamu • 🟠 Pak Bani • ⚪ warga. Ketuk peta untuk memindahkan kamera.</small>`,'peta');setTimeout(drawPeta,0)}
function drawPeta(){const c=$('pmap');if(!c)return;const x=c.getContext('2d'),P=c.width/N,TCS=['#5fb84a','#b9a98a','#6f737d','#3f9be0','#8e8e8c','#c4c2bc'];
 for(let a=0;a<N;a++)for(let b=0;b<N;b++){let k=kind[a][b],col=TCS[k];if(k==0){if(inForest(a,b))col='#3e9a3a';else if(inFarm(a,b))col='#b8d86a'}x.fillStyle=col;x.fillRect(a*P,b*P,P+.6,P+.6)}
 S.bs.forEach(b=>{x.fillStyle=BC[b.t]||'#d8322f';x.fillRect(b.x*P,b.y*P,b.w*P,b.h*P);x.strokeStyle='#0007';x.lineWidth=1;x.strokeRect(b.x*P,b.y*P,b.w*P,b.h*P)});
 S.vil.forEach(v=>{if(v.inside)return;const a=(v.g.position.x+H2)*P,b=(v.g.position.z+H2)*P;x.beginPath();x.fillStyle=v.me?'#ffe14d':v.bani?'#ff9a2e':'#fff';x.strokeStyle='#000';x.lineWidth=v.me?2:1;x.arc(a,b,v.me?5:v.bani?4:2.2,0,7);x.fill();if(v.me||v.bani)x.stroke()});
 x.strokeStyle='#fff';x.lineWidth=1.5;const ca=(tg.x+H2)*P,cb=(tg.z+H2)*P;x.strokeRect(ca-7,cb-7,14,14)}
function petaTap(e){const r=e.target.getBoundingClientRect();tg.x=cl((e.clientX-r.left)/r.width*N-H2,-H2,H2);tg.z=cl((e.clientY-r.top)/r.height*N-H2,-H2,H2);follow=false;auto=false;if(camMode)setCam(0);hm(0);toast('📍 Kamera dipindahkan')}
/* ---------- profil / kartu warga ---------- */
function kartuGambar(o){return new Promise(res=>{const c=document.createElement('canvas');c.width=720;c.height=450;const x=c.getContext('2d'),F='"Trebuchet MS",system-ui,sans-serif';
 const draw=img=>{const g=x.createLinearGradient(0,0,720,450);g.addColorStop(0,'#0e1424');g.addColorStop(1,'#27345a');x.fillStyle=g;x.fillRect(0,0,720,450);
 x.fillStyle='#ffe14d';x.fillRect(0,0,720,72);x.fillStyle='#0a1432';x.textAlign='center';x.font='800 30px '+F;x.fillText('KARTU TANDA WARGA',360,34);x.font='700 18px '+F;x.fillText('PULAU LANGIT',360,58);
 x.textAlign='right';x.font='800 24px '+F;x.fillText('LV '+o.lv,700,44);
 x.fillStyle='#8fd3ff';x.fillRect(40,110,230,290);x.strokeStyle='#ffe14d';x.lineWidth=4;x.strokeRect(40,110,230,290);if(img)x.drawImage(img,40,150,230,230);else{x.font='120px sans-serif';x.fillStyle='#0a1432';x.textAlign='center';x.fillText('🙂',155,300)}
 x.textAlign='left';const row=(k,v,y,big)=>{x.fillStyle='#9fb4d0';x.font='700 14px '+F;x.fillText(k,310,y);x.fillStyle='#fff';x.font=(big?'800 34px ':'700 22px ')+F;x.fillText(v,310,y+(big?38:26))};
 row('NAMA PENDUDUK',o.nm,126,true);row('NO. WARGA',o.no,196);row('JABATAN DESA',o.jab,250);row('PEKERJAAN',o.jb,304);row('SALDO SWP',o.sw,358);
 x.font='800 17px '+F;x.fillStyle=o.ok?'#7cf06a':'#ffb14d';x.fillText(o.ok?'✔ TERVERIFIKASI INSTAGRAM':'⏳ MENUNGGU VERIFIKASI DM',310,432);x.fillStyle='#9fb4d0';x.font='600 13px '+F;x.textAlign='right';x.fillText('Terdaftar '+o.tgl,690,432);res(c.toDataURL('image/png'))};
 if(!o.url){draw(null);return}const im=new Image();im.onload=()=>draw(im);im.onerror=()=>draw(null);im.src=o.url})}
let kkTok=0;
async function kkRender(){const m=$('kkm'),tok=++kkTok;let h='';const hello=IGOWN?`<b>@${IGOWN}</b>`:'akun Instagram Pak Bani';
if(!ME)h=`<b>🪪 Daftar jadi warga</b><small>Masukkan username Instagram Anda. Karakter dan kartu Anda langsung jadi. Kirim kode yang muncul lewat DM Instagram ke ${hello} supaya kartu terverifikasi.</small><input id="kku" placeholder="username Instagram (tanpa @)" maxlength="30" autocomplete="off"><button onclick="kkDaftar()">Daftar sekarang</button><button class="gr" onclick="kartu(0)">Tutup</button>`;
else{meFix();const L=lvl(),j=jabOf(L),xb=xpBar(),jb=ME.jb&&WK[ME.jb]?WK[ME.jb].ic+' '+WK[ME.jb].n:'Belum bekerja',dm=IGOWN?`<a class="btn" href="https://ig.me/m/${IGOWN}" target="_blank" rel="noopener">💬 Kirim DM ke @${IGOWN}</a>`:'';
h=`<b>👤 Profil Warga</b><div class="pf"><img id="pfimg" class="av big" alt=""><div class="pi"><b>${esc(nmShow())}</b><small>@${esc(ME.u)} · ${ME.no||meNo(ME.u)}</small><span class="stb ${onl()?'on':''}">${stTxt()}</span></div></div>
<div class="lvr"><span>⭐ Level ${L}</span><span style="color:${j[3]}">${j[2]} ${j[1]}</span></div><div class="xpb"><i style="width:${xb[2]}%"></i></div><small>${L>=LVMAX?'Level maksimum':xb[0]+' / '+xb[1]+' EXP menuju level '+(L+1)}</small>
<div class="kv"><div><span>Pekerjaan</span><b>${jb}</b></div><div><span>Jabatan desa</span><b>${j[2]} ${j[1]}</b></div><div><span>Saldo SWP</span><b>${rp(ME.sw)}</b></div><div><span>Pendidikan</span><b>${ME.edu|0}/100</b></div></div>`
+(ME.ok?'':`<div class="warn">⏳ Belum terverifikasi. Kirim kode ini lewat DM Instagram ke ${hello} <b>dari akun @${ME.u}</b>. Setelah Pak Bani menyetujui, kartu Anda aktif otomatis.</div><div class="kode">${ME.code}</div><button onclick="kkSalin()">📋 Salin kode</button>${dm}<button class="gr" onclick="kkCek()">🔄 Cek verifikasi</button>`)
+`<img id="kkimg" alt="Kartu warga" style="width:100%;border-radius:8px;background:#0003;min-height:120px"><button class="btn" onclick="kartu(0);hudOpen()">☰ Menu pemain</button><button class="btn" onclick="kerja(1)">💼 Kerja &amp; cari gaji</button><a class="btn2" id="kkdl" href="#" download="kartu-warga-${esc(ME.u)}.png">⬇️ Simpan kartu</a><button onclick="lihatKu()">👀 Lihat karakterku</button>`
+(ME.ok?'':`<details><summary>Punya kunci aktivasi dari Pak Bani?</summary><input id="kkk" placeholder="Tempel kunci aktivasi" autocomplete="off"><button onclick="kkKunci()">✅ Verifikasi dengan kunci</button></details>`)
+`<small>Kalau unduh tidak jalan, tekan lama gambar lalu simpan.</small><button class="gr" onclick="kkGanti()">Keluar / ganti akun</button><button class="gr" onclick="kartu(0)">Tutup</button>`}
m.innerHTML=`<div class="box">${h}</div>`;
if(ME){const url=await avatarUrl();if(tok!==kkTok)return;const pi=$('pfimg');if(pi&&url)pi.src=url;const L=lvl(),j=jabOf(L),png=await kartuGambar({nm:nmShow(),no:ME.no||meNo(ME.u),tgl:new Date(ME.t2||ME.t||Date.now()).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}),url,ok:ME.ok,jb:ME.jb&&WK[ME.jb]?WK[ME.jb].ic+' '+WK[ME.jb].n:'Belum bekerja',sw:rp(ME.sw),lv:L,jab:j[2]+' '+j[1]});
 if(tok!==kkTok)return;const im=$('kkimg'),dl=$('kkdl');if(im)im.src=png;if(dl)dl.href=png}}
/* ---------- rumah modern (tampak luar) ---------- */
const MODW=[0xf3f1ec,0xe8e6e1,0xdfe5e8,0xf0e9df,0xe3e7ea],MODA=[0x4a5560,0x5d6b78,0x3d4a55,0x6a7380,0x4b4f58];
MK.rumah=(g,i)=>{const w=MODW[i%5],a=MODA[i%5];
 B(g,.8,.42,.54,w,0,.21,-.06);                       // lantai bawah
 B(g,.86,.03,.6,0xc9c9c4,0,.435,-.03);               // plat beton
 B(g,.6,.34,.56,a,-.08,.62,.06);                     // lantai atas menjorok ke depan (kantilever)
 B(g,.66,.03,.62,0xeeeeee,-.08,.805,.06);            // atap datar
 B(g,.2,.02,.14,0x1f3a5f,-.2,.83,.02,1);B(g,.2,.02,.14,0x1f3a5f,.02,.83,.02,1);   // panel surya
 B(g,.36,.24,.02,WM,-.12,.2,.215,1);B(g,.38,.02,.03,0x2a2a2e,-.12,.33,.22,1);       // jendela kaca besar
 B(g,.46,.2,.02,WM,-.08,.62,.345,1);B(g,.02,.2,.03,0x2a2a2e,-.08,.62,.35,1);        // jendela lantai atas
 B(g,.15,.3,.02,0x2a2f38,.24,.15,.215,1);B(g,.02,.06,.03,0xd8c070,.29,.16,.225,1);  // pintu
 B(g,.03,.42,.03,0x2a2a2e,.3,.21,.32,1);                                             // tiang teras
 B(g,.24,.02,.2,0xb9b9b4,.18,.01,.3,1);                                              // dek kayu
 B(g,.3,.07,.06,0x2f8f3a,-.24,.035,.4,1);B(g,.14,.01,.1,0xd8d0bd,.2,.005,.44,1);    // tanaman & jalan setapak
 B(g,.05,.12,.05,0x4a4f57,.38,.06,.42,1);B(g,.16,.16,.16,0x3aa84a,.38,.2,.42,1);    // pohon kecil
 B(g,.02,.2,.4,WM,.402,.62,.06,1);houseLv(g,a,w)};                                                  // jendela samping
/* ---------- Balai Kota (tempat Pak Bani) ---------- */
MK.balaikota=g=>{const S1=0xeeeae0,CL=0xf8f6ef,RF=0x4a5a6a;
 B(g,.98,.06,.8,0xbdbdb6,0,.03,0);B(g,.9,.05,.74,0xd0cfc8,0,.085,.02,1);          // alas & tangga
 B(g,.84,.46,.5,S1,0,.36,-.06);B(g,.9,.05,.56,RF,0,.62,-.06);                       // badan & atap datar
 [-.3,-.1,.1,.3].forEach(x=>B(g,.07,.44,.07,CL,x,.33,.27));                         // tiang depan
 B(g,.86,.06,.16,CL,0,.58,.27);B(g,.5,.07,.16,CL,0,.65,.27);B(g,.26,.07,.16,CL,0,.72,.27); // serambi bertingkat
 [-.35,.35].forEach(x=>B(g,.1,.16,.02,WM,x,.4,.195,1));[-.2,.2].forEach(x=>B(g,.1,.16,.02,WM,x,.4,.195,1));
 B(g,.16,.26,.02,0x24304a,0,.21,.195,1);B(g,.3,.05,.02,0xd8b04a,0,.52,.2,1);          // pintu & papan nama emas
 B(g,.24,.34,.24,S1,0,.84,-.06);B(g,.14,.14,.02,0xffffff,0,.87,.07,1);B(g,.02,.06,.02,0x222222,0,.89,.082,1);B(g,.05,.02,.02,0x222222,.02,.87,.082,1); // menara jam
 Rf(g,.2,.28,RF,0,1.01,-.06);B(g,.015,.28,.015,0xdddddd,0,1.42,-.06,1);B(g,.14,.07,.01,0xd8322f,.075,1.5,-.06,1);B(g,.14,.07,.01,0xffffff,.075,1.43,-.06,1); // atap menara & bendera
 B(g,.7,.1,.03,0xd0cfc8,0,.07,.4,1)};
/* ---------- masuk & keluar rumah ---------- */
function masukRumah(v,b){v.inside=true;v.insideT=Infinity;v.g.visible=false;v.path=[];v.act=null;v.enterB=null;v.face=b;rumahBuka(b,true)}
function keluarRumah(v){if(!v||!v.inside)return;v.inside=false;v.insideT=null;v.g.visible=true;const b=v.face&&v.face.t=='rumah'?v.face:null;
 if(b){const q=perim(b,[b.x,b.y+b.h]);if(q){v.g.position.x=wx(q[0]);v.g.position.z=wx(q[1])}}
 v.act=null;v.face=null;v.wait=1+Math.random()*3;v.path=[];if(v.occ&&v.w){v.w.st='idle';v.w.c=0;v.w.t=0;v.g.userData.cr.visible=false}}
function rumahMasuk(b){if(HR||HOUSE)return;const v=ME&&ME.v&&S.vil.includes(ME.v)?ME.v:null;if(!v){rumahBuka(b,true);return}
 if(v.inside){masukRumah(v,b);return}
 const c=[cl(cellOf(v.g.position.x),0,N-1),cl(cellOf(v.g.position.z),0,N-1)],q=perim(b,c);if(!q){masukRumah(v,b);return}
 if(Math.hypot(q[0]-c[0],q[1]-c[1])>14){v.g.position.x=wx(q[0]);v.g.position.z=wx(q[1]);masukRumah(v,b);return}
 if(goTo(v,q[0],q[1])){v.enterB=b;v.act=null;v.face=b;v.wait=99;if(camMode)setCam(0);followV=v;follow=true;auto=false;rad=14;ph=1.1;toast('🚶 Menuju rumahmu…')}else masukRumah(v,b)}
async function rumahTap(b){const mb=ME?rumahMilik():null;if(mb&&mb.x==b.x&&mb.y==b.y)rumahMasuk(b);else if(await tamuOk(b))rumahBuka(b,false)}
const RAY=new THREE.Raycaster(),V2=new THREE.Vector2();let TAP=null;
cv.addEventListener('pointerdown',e=>{TAP=pts.size==1?{x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId}:{bad:1}});
cv.addEventListener('pointerup',e=>{const q=TAP;if(!q||q.bad||q.id!=e.pointerId||HR||HOUSE||SHOT)return;if(Math.hypot(e.clientX-q.x,e.clientY-q.y)>10||performance.now()-q.t>400)return;
 const r=cv.getBoundingClientRect(),hs=S.bs.filter(b=>b.st=='done');if(!hs.length)return;V2.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);RAY.setFromCamera(V2,cam);
 const hit=RAY.intersectObjects(hs.map(b=>b.g),true)[0];if(!hit)return;const b=hs.find(q2=>{for(let n=hit.object;n;n=n.parent)if(n===q2.g)return true;return false});if(b)bangunanTap(b)});
/* ---------- interior rumah (3D isometrik, 4 ruangan) ---------- */
const ROOMS={tidur:{n:'Kamar tidur',ic:'🛏️',tx:'Kamar tidur dengan ranjang besar dan lemari. Geser untuk memutar sudut pandang.'},tamu:{n:'Ruang tamu',ic:'🛋️',tx:'Ruang tamu dengan sofa, TV, dan rak buku.'},dapur:{n:'Dapur',ic:'🍳',tx:'Dapur modern dengan kompor, kulkas, dan meja makan.'},mandi:{n:'Kamar mandi',ic:'🛁',tx:'Kamar mandi dengan bak, toilet, dan wastafel.'}};
let HR=null,HOUSE=null;
const IW=new THREE.MeshLambertMaterial({color:0xbfe6ff,emissive:0xcfe8ff,emissiveIntensity:.2}),ILM=new THREE.MeshLambertMaterial({color:0xfff2c8,emissive:0xffd27a,emissiveIntensity:.9}),TVM=new THREE.MeshLambertMaterial({color:0x1b2a3a,emissive:0x3a6ea5,emissiveIntensity:.55}),WTR=new THREE.MeshLambertMaterial({color:0x7fc8ee,emissive:0x2a7fb0,emissiveIntensity:.25});
const FLR=.04,bb=(g,w,h,d,c,x,y0,z)=>B(g,w,h,d,c,x,y0+h/2,z,1);
function shell(g,floor,wall,acc,check){bb(g,5.4,.3,5.4,0x3a3f48,0,-.3,0);
 for(let i=0;i<5;i++)for(let j=0;j<(check?5:1);j++){if(check)bb(g,1,FLR,1,(i+j)%2?floor[0]:floor[1],-2+i,0,-2+j);else bb(g,1,FLR,5,i%2?floor[0]:floor[1],-2+i,0,0)}
 bb(g,5.4,3,.2,acc||wall,0,0,-2.6);bb(g,.2,3,5.4,wall,-2.6,0,0);bb(g,5,.14,.05,0xd6dade,0,FLR,-2.47);bb(g,.05,.14,5,0xd6dade,-2.47,FLR,0);
 bb(g,5.4,.1,.3,0xcfd3d8,0,3,-2.6);bb(g,.3,.1,5.4,0xcfd3d8,-2.6,3,0)}
function win(g,x,y,z,w,h,rot,cur){const m=new THREE.Group();B(m,w+.2,h+.2,.06,0xdadde1,0,0,0,1);B(m,w,h,.08,IW,0,0,0,1);B(m,.05,h,.1,0xdadde1,0,0,0,1);B(m,w,.05,.1,0xdadde1,0,0,0,1);
 if(cur){B(m,.22,h+.1,.12,cur,-w/2-.05,0,.05,1);B(m,.22,h+.1,.12,cur,w/2+.05,0,.05,1)}
 m.position.set(x,y,z);if(rot)m.rotation.y=Math.PI/2;g.add(m)}
function plant(g,x,z,s){bb(g,.34*s,.3*s,.34*s,0xe9e4da,x,FLR,z);const l=[0x2f8f3a,0x3aa84a,0x4cbf4a];for(let i=0;i<5;i++){const m=B(g,.12*s,(.45+(i%2)*.15)*s,.12*s,l[i%3],x+(i-2)*.07*s,(.55+FLR)*s+.1,z+((i*37)%5-2)*.04*s,1);m.rotation.z=(i-2)*.22}}
function lampuRuang(g,x,y0,z){bb(g,.1,.3,.1,0x333333,x,y0,z);B(g,.3,.24,.3,ILM,x,y0+.42,z,1)}
function art(g,x,y,z,w,h,c,rot){const m=B(g,w,h,.04,c,x,y,z,1);if(rot)m.rotation.y=Math.PI/2;B(g,w+.08,h+.08,.03,0x222222,x,y,z-.005,1).rotation.y=rot?Math.PI/2:0}
const ROOMB={
tidur(g){shell(g,[0x7f8896,0x757e8c],0xd6d2ca,0x7f8a99);
 win(g,-2.47,1.8,-1.2,1.4,1.1,1,0xd2d6db);
 bb(g,2.1,.35,2.4,0x3b4048,.3,FLR,-1.25);bb(g,1.95,.26,2.25,0xd6dade,.3,.39,-1.2);bb(g,2.3,1.2,.14,0x2f343b,.3,FLR,-2.42);
 bb(g,.75,.16,.4,0xd6dade,-.1,.65,-2.0);bb(g,.75,.16,.4,0xd6dade,.7,.65,-2.0);bb(g,1.95,.08,1.3,0x6f7f95,.3,.65,-.75);bb(g,1.95,.05,.3,0xb4bac3,.3,.73,-.2);
 bb(g,.55,.5,.5,0xb4bac3,-1.25,FLR,-2.2);bb(g,.55,.5,.5,0xb4bac3,1.85,FLR,-2.2);lampuRuang(g,-1.25,.54,-2.2);lampuRuang(g,1.85,.54,-2.2);
 bb(g,.65,2.5,1.7,0xcfcac2,-2.15,FLR,.7);bb(g,.04,2.2,.03,0x999999,-1.82,.2,.2);bb(g,.04,2.2,.03,0x999999,-1.82,.2,1.2);
 bb(g,2.8,.03,1.9,0xc9ced6,.3,FLR,.2);
 bb(g,1.5,.07,.65,0xb4bac3,-1.7,.75,2.1);bb(g,.07,.75,.65,0xb4bac3,-2.4,FLR,2.1);bb(g,.07,.75,.65,0xb4bac3,-1.0,FLR,2.1);bb(g,.45,.05,.4,0x222222,-1.7,.82,2.1);bb(g,.4,.32,.06,0x1a1a1f,-1.7,.87,2.0);
 bb(g,.5,.08,.5,0x333333,-1.2,.45,2.0);bb(g,.5,.45,.08,0x333333,-1.2,.45,2.28);
 plant(g,2.1,2.0,1.1);art(g,.3,1.9,-2.44,.9,.6,0xb8c0c8);art(g,1.3,1.8,-2.44,.5,.5,0xaab2bb)},
tamu(g){shell(g,[0x838b98,0x79818e],0xd9d6cf,0x939aa6);
 for(let i=0;i<9;i++)bb(g,.12,2.6,.06,i%2?0x6d7480:0x7a818c,-1.5+i*.4,.2,-2.46);
 win(g,-2.47,1.8,1.0,1.4,1.1,1,0xb4bac3);
 bb(g,2.4,.5,.55,0x3a3f46,.2,FLR,-2.2);B(g,1.7,.95,.06,TVM,.2,1.5,-2.42,1);bb(g,1.8,.04,.06,0x111111,.2,1.0,-2.43);
 bb(g,3.2,.12,.35,0xb4bac3,.2,2.5,-2.3);bb(g,.3,.4,.2,0xaab2bb,-.9,2.62,-2.3);bb(g,.3,.3,.2,0x7d8896,-.4,2.62,-2.3);
 bb(g,3.2,.04,2.2,0xb9b2a4,.2,FLR,.0);
 bb(g,2.8,.45,1.0,0x5d6b80,.2,FLR,1.0);bb(g,2.8,.6,.3,0x5d6b80,.2,.45,1.5);bb(g,.3,.35,1.0,0x4f5c70,-1.35,.45,1.0);bb(g,.3,.35,1.0,0x4f5c70,1.75,.45,1.0);
 bb(g,.5,.4,.12,0xc9ced6,-.5,.5,1.2);bb(g,.5,.4,.12,0xb8c0c8,.9,.5,1.2);
 bb(g,1.3,.12,.75,0x30343a,.2,.28,-.35);bb(g,1.3,.04,.75,0x555b63,.2,FLR,-.35);bb(g,.3,.06,.3,0xd6dade,.0,.4,-.35);
 bb(g,.4,2.1,1.7,0x4a4f57,-2.25,FLR,-1.2);const bc=[0x8d98a6,0x6f7f95,0xaab2bb,0x5f6b7c,0xc2c8d0];for(let i=0;i<4;i++)for(let j=0;j<5;j++)bb(g,.05,.3,.22,bc[(i+j)%5],-2.0,.3+i*.5,-1.9+j*.33);
 lampuRuang(g,-1.9,FLR,2.1);bb(g,.04,1.1,.04,0x333333,-1.9,.3,2.1);plant(g,2.1,-1.9,1.2);art(g,-2.46,1.8,-.2,.9,.7,0x9aa3ae,1)},
dapur(g){shell(g,[0x9aa1ab,0x8b929d],0xdcd9d2,0xc8d0d6,1);
 win(g,-2.47,1.8,.3,1.5,1.1,1,0xd6dade);
 bb(g,4.3,.9,.65,0x2f3a45,-.1,FLR,-2.15);bb(g,4.4,.06,.72,0xd6dade,-.1,.9,-2.12);bb(g,4.3,.55,.04,0xc9d1d7,-.1,.96,-2.47);
 bb(g,.7,.04,.5,0xbfc4c8,.9,.96,-2.1);B(g,.04,.3,.04,0x999999,.9,1.2,-2.35,1);bb(g,.04,.04,.25,0x999999,.9,1.46,-2.28);
 bb(g,.8,.03,.55,0x1a1a1f,-.9,.96,-2.1);for(const[a,b]of[[-1.05,-2.25],[-.75,-2.25],[-1.05,-1.95],[-.75,-1.95]])bb(g,.14,.02,.14,0x555555,a,.99,b);
 bb(g,1.0,.5,.55,0xc9ced3,-.9,2.0,-2.2);bb(g,.9,.45,.3,0xc9ced3,-.9,2.6,-2.3);bb(g,2.2,.8,.4,0xc4cad1,1.0,1.8,-2.3);bb(g,.04,.7,.02,0x444,.3,1.85,-2.09);bb(g,.04,.7,.02,0x444,1.0,1.85,-2.09);
 bb(g,.9,2.1,.8,0xc9ced3,-2.0,FLR,-2.0);bb(g,.04,1.2,.04,0x555,-1.52,.7,-1.7);
 bb(g,2.2,.92,.9,0x59616b,.5,FLR,.6);bb(g,2.3,.06,1.0,0xd6dade,.5,.92,.6);
 for(const x of[-.2,1.2]){bb(g,.4,.05,.4,0x333,x,.62,1.45);bb(g,.06,.6,.06,0x888,x,FLR,1.45)}
 for(const x of[-.1,1.1]){bb(g,.04,.9,.04,0x222,x,2.2,.6);B(g,.35,.2,.35,ILM,x,2.15,.6,1)}
 plant(g,2.1,-1.7,.9);bb(g,.5,.06,.4,0xb4bac3,.0,.98,.6)},
mandi(g){shell(g,[0xa9b5bc,0x7f96a2],0xbccfd8,0xa9c0cb,1);
 win(g,-.6,2.0,-2.47,1.0,.7,0,0xd6dade);
 bb(g,1.05,.55,2.3,0xd6dade,1.65,FLR,-1.3);bb(g,.85,.04,2.1,0x7fc8ee,1.65,.52,-1.3);B(g,.85,.06,2.1,WTR,1.65,.54,-1.3,1);
 bb(g,.06,.9,.06,0x999,2.3,.55,-2.3);bb(g,.06,.06,.5,0x999,2.3,1.4,-2.1);B(g,.25,.06,.25,0xcccccc,2.3,1.38,-1.85,1);
 bb(g,.5,.4,.7,0xd6dade,-1.6,FLR,-2.0);bb(g,.5,.5,.22,0xd6dade,-1.6,.4,-2.4);
 bb(g,.6,.85,1.3,0xd6dade,-2.15,FLR,.5);bb(g,.5,.05,.7,0xb9ccd5,-2.15,.88,.5);B(g,.04,.2,.04,0x999,-2.4,1.08,.5,1);art(g,-2.46,1.75,.5,1.0,.9,0xbfe6ff,1);
 bb(g,.5,.5,.5,0xb8c0c8,-.9,FLR,-2.2);bb(g,.04,.8,.5,0xcccccc,-1.0,1.3,-2.4);bb(g,.5,.35,.12,0x6f7f95,-1.0,1.4,-2.35);bb(g,.5,.35,.12,0xd6dade,-.4,1.4,-2.35);
 bb(g,1.2,.03,.7,0xb5c4cc,.2,FLR,.4);plant(g,2.1,1.9,1.0)}};
function rumahBuka(b,own){if(HR||HOUSE)return;PIN='h:'+b.x+'_'+b.y;HOUSE={x:b.x,y:b.y,own:!!own,lv:b.lv||1,room:'tidur',v:own&&ME&&ME.v&&S.vil.includes(ME.v)?ME.v:null};if(own&&ME)msAdd('rumah');
 const m=$('hs');m.classList.add('open');
 m.innerHTML=`<div class="box"><div class="hh"><b>🏠 ${own?'Rumah Saya':'Rumah Warga'}</b><button class="x" onclick="rumahTutup()">✕</button></div><div id="hcv"></div><div class="hrg">${Object.entries(ROOMS).filter(([k])=>HROOMS.includes(k)).map(([k,r])=>`<button id="hr_${k}" onclick="rumahRuang('${k}')"><span>${r.ic}</span>${r.n}</button>`).join('')}</div><small id="hsi"></small><div id="hup"></div><button class="gr" onclick="rumahTutup()">🚪 Keluar rumah</button></div>`;
 setTimeout(rumahInit,40);rumahInfo()}
function rumahInit(){const el=$('hcv');if(!el||!HOUSE)return;let r;try{r=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){el.innerHTML='<div class="hfail">⚠️ Perangkat ini tidak bisa menampilkan interior 3D</div>';return}
 r.setPixelRatio(Math.min(devicePixelRatio,2));el.appendChild(r.domElement);const w=el.clientWidth||320,h=el.clientHeight||220;r.setSize(w,h,false);
 const s=new THREE.Scene();s.add(new THREE.HemisphereLight(0xffffff,0x9a9fc8,.62));const d=new THREE.DirectionalLight(0xfff0d8,.5);d.position.set(6,10,5);s.add(d);const pl=new THREE.PointLight(0xffe2b0,.18,16);pl.position.set(0,3.4,0);s.add(pl);
 HR={r,s,c:new THREE.PerspectiveCamera(30,w/h,.1,100),el,g:null,ch:null,clk:new THREE.Clock(),th:Math.PI/4,tt:Math.PI/4,on:true,raf:0,t0:0,dn:null};
 const cvs=r.domElement;cvs.style.touchAction='none';
 cvs.addEventListener('pointerdown',e=>{HR.dn={x:e.clientX,t:HR.tt};cvs.setPointerCapture(e.pointerId)});
 cvs.addEventListener('pointermove',e=>{if(HR&&HR.dn)HR.tt=cl(HR.dn.t-(e.clientX-HR.dn.x)*.01,Math.PI/4-.8,Math.PI/4+.8)});
 ['pointerup','pointercancel'].forEach(k=>cvs.addEventListener(k,()=>{if(HR)HR.dn=null}));
 rumahRuang(HOUSE.room);HR.raf=requestAnimationFrame(rumahLoop)}
function rumahRuang(k){if(!HR||!ROOMB[k])return;HOUSE.room=k;if(HR.g){HR.s.remove(HR.g)}if(HR.ch){HR.s.remove(HR.ch);HR.ch=null}
 const g=new THREE.Group();ROOMB[k](g);if(!HOUSE.bt)ROOMX(g,k,HOUSE.lv||1);try{if(typeof prmRoom=='function')prmRoom(g,k,HOUSE)}catch(e){console.error(e)}if(HR.tm){for(const q in HR.tm)HR.s.remove(HR.tm[q]);HR.tm={}}g.scale.setScalar(.2);HR.g=g;HR.s.add(g);HR.t0=HR.clk.elapsedTime;
 let lk=null;if(HOUSE.own||ME)lk=lookMe();if(lk){const ch=charBuild(lk);ch.scale.setScalar(2.1*(lk.sc||1));const P={tidur:[1.9,.7],tamu:[-.9,2.0],dapur:[1.7,-.9],mandi:[-.3,1.0],masjid:[1.5,1.6],gereja:[1.3,1.5]}[k]||[0,1.5];ch.position.set(P[0],FLR,P[1]);ch.rotation.y=Math.PI/4;HR.ch=ch;HR.s.add(ch)}
 Object.keys(ROOMS).forEach(q=>{const bt=$('hr_'+q);if(bt)bt.classList.toggle('on',q==k)});const t=$('hsi');if(t)t.textContent=ROOMS[k].tx;rumahTamuRef()}
function rumahLoop(){if(!HR||!HR.on)return;const dt=Math.min(HR.clk.getDelta(),.1),t=HR.clk.elapsedTime,e=Math.min(1,(t-HR.t0)/.45),k=1-Math.pow(1-e,3);
 if(HR.g)HR.g.scale.setScalar(.2+.8*k);HR.th+=(HR.tt-HR.th)*Math.min(1,dt*8);const th=HR.th+(HR.dn?0:Math.sin(t*.4)*.05),R=15,el=.62;
 HR.c.position.set(Math.sin(th)*R*Math.cos(el),R*Math.sin(el)+1,Math.cos(th)*R*Math.cos(el));HR.c.lookAt(0,1.05,0);
 if(HR.ch){HR.ch.position.y=FLR+Math.abs(Math.sin(t*2))*.015;const u=HR.ch.userData;if(u.A){u.A[0].rotation.x=Math.sin(t*1.5)*.08;u.A[1].rotation.x=-Math.sin(t*1.5)*.08}HR.ch.scale.y=2.1*(lookMe().sc||1)*(1+Math.sin(t*2)*.008)}
 HR.r.render(HR.s,HR.c);HR.raf=requestAnimationFrame(rumahLoop)}
function rumahTutup(){const h=HR,hs=HOUSE;if(h){h.on=false;cancelAnimationFrame(h.raf);try{h.r.dispose();if(h.r.forceContextLoss)h.r.forceContextLoss()}catch(_){}h.r.domElement.remove()}HR=null;HOUSE=null;$('hs').classList.remove('open');$('hs').innerHTML='';PIN='';hadirKirim(true);
 if(hs&&hs.v)keluarRumah(hs.v)}
/* ====================== v4.0 • RUMAH PEMAIN + UPGRADE, CHAT GLOBAL, KUSTOM KARAKTER ======================
   Rumah tidak lagi dibangun otomatis oleh warga: setiap pemain yang mendaftar KTW otomatis mendapat 1 rumah.
   Level rumah 1-5; harga upgrade (SWP): Lv2 Rp500 • Lv3 Rp2.000.000 • Lv4 Rp5.000.000 • Lv5 (maks) Rp10.000.000. */
const HUP=[0,0,500,2000000,5000000,10000000],HNAME=['','Rumah Sederhana','Rumah Nyaman','Rumah Mewah','Villa','Mansion'];
let HVR=-1,HLV=1;
const DBU=()=>PJ_DB(),keyU=u=>String(u).toLowerCase().replace(/[.$#\[\]\/]/g,',');
async function dbPut(path,obj){const db=DBU();if(!db||typeof fetch!='function')return false;try{const r=await fetch(db+path+'.json',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(obj)});return r.ok}catch(_){return false}}
async function dbGet(q){const db=DBU();if(!db||typeof fetch!='function')return null;try{const r=await fetch(db+q);return r.ok?await r.json():null}catch(_){return null}}
const houseOf=u=>S.bs.find(b=>b.t=='rumah'&&b.o==keyU(u));
function houseLv(g,a,w){const L=HLV||1;
 if(L>=2){B(g,.5,.03,.16,0xe8e8e8,.1,.46,.33,1);B(g,.3,.06,.05,0x4a5560,-.26,.07,.34,1);B(g,.3,.06,.05,0x4a5560,-.26,.07,.46,1)}                       // kanopi teras & pagar
 if(L>=3){B(g,.42,.2,.38,w,-.1,.93,.06);B(g,.5,.03,.44,0xeeeeee,-.1,1.045,.06);B(g,.3,.12,.02,WM,-.1,.93,.255,1)}                                      // lantai 3
 if(L>=4){B(g,.34,.02,.2,0x4aa8e0,-.22,.012,.42,1);B(g,.38,.03,.24,0xe0e0dc,-.22,.005,.42,1);B(g,.03,.22,.03,0x2a2a2e,.44,.11,.1,1);B(g,.03,.22,.03,0x2a2a2e,.44,.11,-.2,1)} // kolam renang & tiang
 if(L>=5){[-.36,-.18,0,.18,.36].forEach(x=>B(g,.04,.4,.04,0xd8b04a,x,.22,.42,1));B(g,.8,.03,.08,0xd8b04a,0,.43,.42,1);B(g,.1,.1,.1,0xd8b04a,-.1,1.12,.06,1);B(g,.015,.2,.015,0xdddddd,-.1,1.25,.06,1);B(g,.1,.06,.01,0xd8322f,-.05,1.3,.06,1)}} // pilar emas, mahkota atap & bendera
function buatRumah(u,lv){const k=keyU(u);if(houseOf(u))return houseOf(u);const p=slot('rumah');if(!p)return null;HLV=lv||1;HVR=hash(k)%5;const b=addB('rumah',p[0],p[1],true);HLV=1;HVR=-1;b.o=k;b.lv=lv||1;return b}
function renovasiRumah(b,lv){const g=new THREE.Group();HLV=lv;MK.rumah(g,b.vr|0);HLV=1;merge(g);g.scale.set(b.sc,b.sc,b.sc);g.position.copy(b.g.position);g.rotation.y=b.g.rotation.y;dyn.remove(b.g);dyn.add(g);b.g=g;b.lv=lv;try{burst(g.position,0xffe14d)}catch(_){}}
function rumahMilik(){if(!ME)return null;let b=houseOf(ME.u);if(!b&&(OWNER||!DBU())&&!plotOf(keyU(ME.u))&&!(ME.ok&&OWNER))b=buatRumah(ME.u,ME.hl||1);return b||null}
/* Pak Bani / bot: baca daftar warga dari server, bangunkan rumah untuk tiap warga dan samakan level */
let wtT=-1e9;
async function wargaTarik(){if(!OWNER||typeof S=='undefined'||!S||!DBU())return;const n=performance.now();if(n-wtT<60000)return;wtT=n;const d=await dbGet('/warga.json');if(!d||typeof d!='object')return;let baru=0;
 for(const k of Object.keys(d).slice(0,200)){const lv=Math.max(1,Math.min(5,(d[k]&&+d[k].lv)||1)),b=S.bs.find(q=>q.t=='rumah'&&q.o==k);
  if(b&&lv>(b.lv|0))renovasiRumah(b,lv);const nm=k.replace(/,/g,'.');try{if(!S.names.has(clean(nm).toLowerCase()))ev('f',1,[nm])}catch(e){console.error(e)}}
 if(baru){try{save()}catch(_){}}}
async function rumahUp(){if(!ME||!HOUSE||!HOUSE.own)return;const b=S.bs.find(q=>q.x==HOUSE.x&&q.y==HOUSE.y),cur=(b&&b.lv)||ME.hl||1;if(cur>=5){toast('Rumah sudah level maksimum');return}
 const nx=cur+1,pr=HUP[nx];if((ME.sw|0)<pr){toast('Saldo kurang. Butuh '+rp(pr));return}
 swAdd(-pr,'Upgrade rumah ke Lv '+nx);ME.hl=nx;meSave();if(b)renovasiRumah(b,nx);if(DBU())dbPut('/warga/'+keyU(ME.u),{lv:nx,t:Date.now()});HOUSE.lv=nx;toast('🏠 Rumah naik ke Lv '+nx+': '+HNAME[nx]);rumahRuang(HOUSE.room);rumahInfo()}
function rumahInfo(){const el=$('hup');if(!el||!HOUSE)return;if(HOUSE.bt){el.innerHTML=`<div class="rw"><span>Kapasitas<small>Pendidikan: ${ME?ME.edu|0:0}/100</small></span><b>${HOUSE.cap||60}</b></div>`;return}const b=S.bs.find(q=>q.x==HOUSE.x&&q.y==HOUSE.y),lv=(b&&b.lv)||HOUSE.lv||1,pemilik=b&&b.o?' • milik @'+String(b.o).replace(/,/g,'.'):'';
 el.innerHTML=`<div class="rw"><span>Level rumah<small>${HNAME[lv]}${HOUSE.own?'':pemilik}</small></span><b>${lv}/5</b></div>`+(HOUSE.own?(lv<5?`<button class="btn" onclick="rumahUp()">⬆️ Upgrade ke Lv ${lv+1} (${rp(HUP[lv+1])})</button><small>Saldo: ${rp(ME.sw)}</small>`:'<small>🏆 Rumah level maksimum.</small>'):'')}
function ROOMX(g,k,lv){if(lv>=2){plant(g,-2.0,2.2,1.0);art(g,.9,2.0,-2.44,.7,.5,0xaab2bb)}
 if(lv>=3){bb(g,1.6,.03,1.2,0x7d8896,1.2,FLR,1.6);lampuRuang(g,2.2,FLR,1.0)}
 if(lv>=4){B(g,.9,.12,.9,ILM,0,2.85,0,1);B(g,.06,.5,.06,0x555555,0,2.6,0,1)}
 if(lv>=5){bb(g,.3,2.8,.3,0xd8b04a,2.2,FLR,2.2);bb(g,.3,2.8,.3,0xd8b04a,-2.2,FLR,2.2);B(g,1.3,.1,.9,0xd8b04a,0,2.95,-1.0,1)}}
/* ---------- Chat global (Firebase) ---------- */
const CH={msgs:[],iv:0,last:0},hhmm=t=>{const d=new Date(t||0);return p2(d.getHours())+':'+p2(d.getMinutes())};
function hmChat(){HM.scr='chat';if(!DBU()){hmSub('💬 Chat Global','<small>Chat butuh database Firebase. Isi PAJAK_DB di config.js (lihat LANGKAH-SERVER.md).</small>');return}
 hmBox(`<div class="hh"><b>💬 Chat Global</b><button class="x" onclick="hmHome()">←</button></div><div id="chl" class="chl"><small>Memuat…</small></div><div class="chi"><input id="chm" maxlength="150" placeholder="Tulis pesan…" onkeydown="if(event.key=='Enter')chKirim()"><button class="btn" onclick="chKirim()">Kirim</button></div><small>Pesan terlihat oleh semua pemain. Jaga kesopanan.</small>`);
 chTarik();clearInterval(CH.iv);CH.iv=setInterval(()=>{if(HM.scr=='chat')chTarik();else clearInterval(CH.iv)},4000)}
async function chTarik(){const d=await dbGet('/chat.json?orderBy=%22%24key%22&limitToLast=40');if(!d||typeof d!='object')return;CH.msgs=Object.keys(d).sort().map(k=>d[k]);chDraw()}
function chDraw(){const el=$('chl');if(!el)return;const end=el.scrollTop+el.clientHeight>=el.scrollHeight-30;el.innerHTML=CH.msgs.map(m=>`<div class="cm${ME&&m.u==ME.u?' me':''}"><b>${esc(m.n||m.u)}</b> <small>${hhmm(m.t)}</small><br>${esc(m.m)}</div>`).join('')||'<small>Belum ada pesan. Jadilah yang pertama!</small>';if(end)el.scrollTop=el.scrollHeight}
async function chKirim(){const i=$('chm'),db=DBU();if(!i||!ME||!db)return;const m=String(i.value).trim().slice(0,150),n=Date.now();if(!m)return;if(n-CH.last<2000){toast('Tunggu sebentar…');return}CH.last=n;i.value='';
 CH.msgs.push({u:ME.u,n:ME.nm||ME.u,m,t:n});chDraw();try{const r=await fetch(db+'/chat.json',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({u:ME.u,n:ME.nm||ME.u,m,t:n})});if(!r.ok)toast('⚠️ Pesan gagal terkirim')}catch(_){toast('⚠️ Tidak ada koneksi')}}
/* ---------- Kustom karakter ---------- */
const hx=c=>'#'+c.toString(16).padStart(6,'0');
function ovr(l,c){const n=Object.assign({},l,{hair:Object.assign({},l.hair)});['skin','shirt','pants','shoe','style','face'].forEach(k=>{if(c[k]!=null)n[k]=c[k]});if(c.hs!=null)n.hair.s=c.hs;if(c.hc!=null)n.hair.c=c.hc;return n}
function kusTerap(force){if(!ME||!(ME.cl||ME.sk||force))return;if((!ME.v||!S.vil.includes(ME.v))&&typeof S!='undefined'&&S&&S.vil&&validIG(ME.u)){try{spawnMe(ME.u)}catch(e){console.error(e)}return}if(!ME.v||!S.vil.includes(ME.v))return;const v=ME.v,old=v.g,nl=ovr(v.look,Object.assign({},ME._uni||{},ME.cl||{})),g=charBuild(nl);g.scale.setScalar(nl.sc);g.position.copy(old.position);g.rotation.y=old.rotation.y;
 const cr=old.userData.cr;g.userData.cr=cr;g.add(cr);g.add(v.lb);g.visible=old.visible;dyn.remove(old);dyn.add(g);v.g=g;v.look=nl}
function kusSet(k,val){if(!ME)return;ME.cl=ME.cl||{};ME.cl[k]=val;meSave();kusTerap();clearTimeout(kusSet.t);kusSet.t=setTimeout(async()=>{const u=await avatarUrl(),e=$('kpv');if(e&&u)e.src=u},350);hmKarakter(1)}
function kusReset(){if(!ME)return;ME.cl=null;meSave();toast('Penampilan dikembalikan. Muat ulang game untuk melihatnya di kota.');hmKarakter()}
function hmKarakter(keep){const bx=$('hm').firstChild,sc0=keep&&bx?bx.scrollTop:0;HM.scr='kar';const cl=ME.cl||{},L=lookMe(),sw=(k,arr,cur)=>`<div class="swr">${arr.map(c=>`<i class="${c===cur?'on':''}" style="background:${hx(c)}" onclick="kusSet('${k}',${c})"></i>`).join('')}</div>`,nb=(k,n,cur)=>`<div class="swr">${Array.from({length:n},(_,i)=>`<b class="nb${i===cur?' on':''}" onclick="kusSet('${k}',${i})">${i+1}</b>`).join('')}</div>`;
 hmSub('🎨 Karakterku',`<img id="kpv" class="av big" alt="" style="align-self:center"><small>Warna kulit</small>${sw('skin',SKINS,L.skin)}<small>Gaya rambut</small>${nb('hs',9,L.hair.s)}<small>Warna rambut</small>${sw('hc',HAIRC,L.hair.c)}<small>Baju</small>${sw('shirt',SHIRTC,L.shirt)}<small>Gaya baju</small>${nb('style',6,L.style)}<small>Celana</small>${sw('pants',PANTC,L.pants)}<small>Sepatu</small>${sw('shoe',SHOEC,L.shoe)}<small>Wajah</small>${nb('face',3,L.face)}<button onclick="kusReset()">↩️ Kembalikan penampilan awal</button>`,'kar');
 if(sc0&&$('hm').firstChild)$('hm').firstChild.scrollTop=sc0;avatarUrl().then(u=>{const e=$('kpv');if(e&&u)e.src=u})}
/* ====================== v4.1 • TAHAP 2: FASILITAS DESA ======================
   21 bangunan baru dibangun warga dari sumber daya (rumah tidak termasuk). Bangunan besar butuh sumbangan komunitas (SWP).
   Semua bangunan bisa dibuka (ketuk bangunan): info, kapasitas, fungsi, dan aksi. Pak Bani bisa renovasi / bongkar. */
Object.assign(DEF,{
warung:{n:'Warung',c:{kayu:10,bahan:6},p:4,w:1,h:1},
balaidesa:{n:'Balai Desa',c:{kayu:20,batu:15,bahan:10},p:3,w:2,h:2},
gudang:{n:'Gudang Logistik',c:{kayu:25,batu:10,bahan:12},p:6,w:2,h:2},
tugu:{n:'Tugu Pulau Langit',c:{batu:30,besi:5},p:0,w:2,h:2},
pasartrad:{n:'Pasar Tradisional',c:{kayu:25,bahan:15,makanan:10},p:8,w:2,h:2},
kantordesa:{n:'Kantor Pemerintahan Desa',c:{kayu:20,batu:25,bahan:20},p:6,w:2,h:2},
masjid:{n:'Masjid Besar',c:{kayu:40,batu:80,bahan:60},p:8,w:3,h:3,kom:2000000},
gereja:{n:'Gereja Besar',c:{kayu:40,batu:80,bahan:60},p:8,w:3,h:3,kom:2000000},
lapangan:{n:'Lapangan Olahraga',c:{kayu:10,batu:20,bahan:15},p:9,w:3,h:3},
polisi:{n:'Kantor Polisi',c:{batu:25,besi:8,bahan:15},p:10,w:2,h:2},
damkar:{n:'Pemadam Kebakaran',c:{batu:25,besi:10,bahan:15},p:10,w:2,h:2},
supermarket:{n:'Supermarket',c:{kayu:30,batu:25,besi:8,bahan:25},p:12,w:2,h:2},
perpus:{n:'Perpustakaan',c:{kayu:30,batu:20,bahan:20},p:12,w:2,h:2},
alunalun:{n:'Alun-alun',c:{batu:50,bahan:25},p:15,w:3,h:3},
pabrik:{n:'Pabrik',c:{kayu:30,batu:50,besi:25,bahan:35},p:25,w:3,h:3,kom:3000000},
stasiun:{n:'Stasiun',c:{batu:45,besi:30,bahan:30},p:30,w:3,h:2,kom:5000000},
mall:{n:'Mall',c:{kayu:40,batu:60,besi:30,bahan:50},p:30,w:3,h:3,kom:8000000},
univ:{n:'Universitas',c:{kayu:40,batu:70,besi:20,bahan:60},p:35,w:3,h:3,kom:10000000},
stadion:{n:'Stadion',c:{kayu:40,batu:80,besi:30,bahan:60},p:40,w:3,h:3,kom:15000000},
pelabuhan:{n:'Pelabuhan',c:{kayu:60,batu:60,besi:40,bahan:50},p:45,w:4,h:2,kom:20000000},
bandara:{n:'Bandara',c:{kayu:50,batu:100,besi:60,bahan:80},p:60,w:4,h:3,kom:30000000}});
for(const k in DEF)DEF[k].id=k;
Object.assign(SC,{warung:1,balaidesa:2,gudang:2,tugu:2,pasartrad:2,kantordesa:2,masjid:3,gereja:3,lapangan:3,polisi:2,damkar:2,supermarket:2,perpus:2,alunalun:3,pabrik:3,stasiun:3,mall:3,univ:3,stadion:3,pelabuhan:4,bandara:4});
/* info, fungsi, kapasitas pengunjung */
const FNX={warung:['🏪','Warung makan & minuman. Tempat pemain bekerja.',8,'kerja'],balaidesa:['🏛️','Pusat musyawarah warga.',40,'info'],gudang:['📦','Menyimpan sumber daya desa.',10,'info'],tugu:['🗿','Landmark unik desa. Simbol kebersamaan warga.',30,'info'],
pasartrad:['🧺','Pasar tradisional. Tempat pemain bekerja.',40,'kerja'],kantordesa:['🏢','Pemerintahan desa. Lihat Kas Desa dan anggaran.',25,'kantor'],masjid:['🕌','Tempat ibadah. Pemain bisa menunaikan ibadah.',60,'ibadah'],gereja:['⛪','Tempat ibadah. Pemain bisa menunaikan ibadah.',60,'ibadah'],
lapangan:['⚽','Lapangan olahraga untuk warga.',50,'olahraga'],polisi:['🚓','Menjaga keamanan desa.',15,'info'],damkar:['🚒','Pemadam kebakaran desa.',15,'info'],supermarket:['🛒','Pusat belanja. Tempat pemain bekerja.',60,'kerja'],
perpus:['📚','Perpustakaan. Belajar untuk menaikkan Pendidikan.',35,'belajar'],alunalun:['⛲','Ruang terbuka pusat desa.',120,'olahraga'],pabrik:['🏭','Pabrik pengolahan. Tempat pemain bekerja.',50,'kerja'],stasiun:['🚉','Stasiun kereta. Jalur menuju dunia bawah segera hadir.',80,'segera'],
mall:['🏬','Pusat perbelanjaan besar. Tempat pemain bekerja.',200,'kerja'],univ:['🎓','Universitas. Belajar tingkat lanjut (butuh Pendidikan 30).',120,'univ'],stadion:['🏟️','Stadion untuk pertandingan dan event desa.',400,'olahraga'],pelabuhan:['⚓','Pelabuhan. Jalur menuju dunia bawah segera hadir.',100,'segera'],bandara:['✈️','Bandara. Jalur menuju dunia bawah segera hadir.',150,'segera'],
sekolah:['🏫','Sekolah. Belajar untuk menaikkan Pendidikan.',60,'belajar'],puskesmas:['🏥','Pelayanan kesehatan warga.',25,'info'],pasar:['🏪','Pasar desa.',40,'info'],balaikota:['🏛️','Tempat Pak Bani. Pusat pemerintahan kota.',40,'kantor'],taman:['🌳','Taman kota untuk bersantai.',50,'olahraga'],sumur:['⛲','Sumber air desa.',6,'info'],lumbung:['🌾','Lumbung pangan desa.',8,'info'],ladang:['🌱','Ladang pertanian.',6,'info'],kincir:['💨','Kincir angin.',4,'info'],menara:['🗼','Menara jaga.',4,'info'],rumah:['🏠','Rumah warga.',6,'info']};
const MOD5=(a,i)=>a[i%a.length];
const domeX=(g,r,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,10,0,Math.PI*2,0,Math.PI/2),M(c));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
const cylX=(g,r,h,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),M(c));m.position.set(x,y+h/2,z);m.castShadow=true;g.add(m);return m};
const flagX=(g,x,y,z,c)=>{B(g,.015,.3,.015,0xdddddd,x,y+.15,z,1);B(g,.12,.07,.01,c,x+.065,y+.27,z,1)};
const winX=(g,xs,y,z,w,h)=>xs.forEach(x=>B(g,w,h,.02,WM,x,y,z,1));
Object.assign(MK,{
warung:(g,i)=>{const w=MOD5([0xf1e3c8,0xe8d5b0,0xf4ebd6,0xdfc9a0,0xeedcbc],i),a=MOD5([0xd8322f,0x2f7fd0,0x2f9a4a,0xe8a02a,0x8a4ad0],i);B(g,.8,.04,.7,0xbdb6a6,0,.02,0);B(g,.7,.4,.5,w,0,.24,-.08);B(g,.78,.05,.58,0x7a5a3a,0,.46,-.06);for(let k=0;k<6;k++)B(g,.13,.03,.24,k%2?0xffffff:a,-.325+k*.13,.4,.3,1);B(g,.7,.03,.02,0x7a5a3a,0,.2,.2,1);B(g,.14,.2,.02,0x4a3220,.22,.12,.172,1);B(g,.3,.14,.02,WM,-.12,.26,.172,1);B(g,.36,.08,.02,0xffe14d,0,.5,.26,1)},
balaidesa:(g,i)=>{const w=MOD5([0xf1e9d8,0xeadfc8,0xf4efe3,0xe8dcc0,0xf0e4cf],i),r=MOD5([0x9c3d2e,0x7a4a2a,0x8a3a30,0x6d4a3a,0xa0452f],i);B(g,.92,.06,.92,0xbdb6a6,0,.03,0);for(const x of[-.38,0,.38])for(const z of[-.38,.38])B(g,.07,.44,.07,0x7a5a3a,x,.28,z);B(g,.8,.34,.46,w,0,.23,-.14);B(g,.94,.04,.94,0x7a5a3a,0,.5,0);Rf(g,.66,.42,r,0,.52,0);B(g,.14,.24,.02,0x4a3220,0,.17,.1,1);B(g,.3,.08,.02,0xd8b04a,0,.42,.43,1);flagX(g,.4,.5,.42,0xd8322f)},
gudang:(g,i)=>{const w=MOD5([0xb9b2a4,0xc4b89c,0xa8b0b8,0xc9a888,0xb0b8a4],i),r=MOD5([0x5d6b78,0x6b4a3a,0x4a5560,0x7a5a3a,0x55606b],i);B(g,.9,.46,.7,w,0,.25,0);B(g,.96,.05,.76,r,0,.51,0);B(g,.9,.06,.4,r,0,.58,0);B(g,.9,.05,.2,r,0,.64,0);for(const x of[-.22,.22])B(g,.3,.32,.02,0x7a5a3a,x,.2,.36,1);B(g,.16,.14,.16,0xc9a15f,.4,.07,.5,1);B(g,.16,.14,.16,0xb08a50,.4,.21,.5,1);B(g,.16,.14,.16,0xc9a15f,-.4,.07,.5,1)},
tugu:(g,i)=>{const w=MOD5([0xeeeae0,0xdcd8cc,0xe6dfd0,0xd8d4e0,0xe0e6e0],i);B(g,.7,.06,.7,0xbdb6a6,0,.03,0);B(g,.5,.1,.5,0xcfc8b8,0,.11,0);B(g,.3,.12,.3,0xbdb6a6,0,.22,0);B(g,.18,.8,.18,w,0,.68,0);Rf(g,.16,.3,0xd8b04a,0,1.08,0);B(g,.14,.14,.14,WM,0,1.0,0,1);B(g,.3,.05,.02,0xd8b04a,0,.3,.16,1)},
pasartrad:(g,i)=>{const c=[[0xd8322f,0xffffff],[0x2f7fd0,0xffffff],[0xe8a02a,0xffffff],[0x2f9a4a,0xffffff],[0x8a4ad0,0xffffff]][i%5];B(g,.96,.04,.96,0xbdb6a6,0,.02,0);for(const x of[-.3,.3])for(const z of[-.3,.3]){B(g,.05,.34,.05,0x7a5a3a,x,.21,z);B(g,.4,.04,.4,0x9aa3ab,x,.4,z);Rf(g,.3,.12,(x+z>0)?c[0]:c[1],x,.4,z);B(g,.26,.1,.14,0xc9a15f,x,.09,z+.12*Math.sign(z||1),1);B(g,.08,.05,.08,[0xd8322f,0x2f9a4a,0xe8a02a,0x8a4ad0][(x>0?1:0)+(z>0?2:0)],x,.16,z+.12*Math.sign(z||1),1)}},
kantordesa:(g,i)=>{const w=MOD5([0xf1ecdc,0xe8e2d0,0xdfe4e8,0xeee0cc,0xe6ebe0],i);B(g,.9,.05,.8,0xbdb6a6,0,.025,0);B(g,.8,.5,.5,w,0,.3,-.06);B(g,.86,.04,.56,0x4a5a6a,0,.57,-.06);winX(g,[-.28,0,.28],.4,.2,.14,.16);winX(g,[-.28,0,.28],.2,.2,.14,.14);B(g,.16,.26,.02,0x24304a,.28,.15,.2,1);B(g,.34,.07,.02,0x2f6fd0,-.15,.5,.2,1);flagX(g,.36,.58,-.06,0xd8322f);flagX(g,.3,.58,-.06,0xffffff)},
masjid:(g,i)=>{const w=MOD5([0xf6f6f0,0xefeee6,0xf2f0e8,0xe8ece4,0xf4f1e6],i),d=MOD5([0x2f9a6a,0x2f7a9a,0xd8b04a,0x4a8a5a,0x6a8ad0],i);B(g,.92,.05,.92,0xbdb6a6,0,.025,0);B(g,.6,.4,.6,w,-.1,.25,.05);domeX(g,.28,d,-.1,.45,.05);B(g,.03,.14,.03,0xd8b04a,-.1,.86,.05,1);B(g,.16,.9,.16,w,.34,.5,-.3);B(g,.2,.05,.2,d,.34,.97,-.3);Rf(g,.12,.2,d,.34,1.0,-.3);B(g,.14,.24,.02,0x3a3a4a,-.1,.15,.355,1);winX(g,[-.28,.08],.3,.355,.1,.14)},
gereja:(g,i)=>{const w=MOD5([0xf3efe6,0xe8e2d6,0xeee8dc,0xe0dcd0,0xf0ebdd],i),r=MOD5([0x5a4a4a,0x4a5560,0x6a4a3a,0x3f4a55,0x55484a],i);B(g,.9,.05,.9,0xbdb6a6,0,.025,0);B(g,.5,.4,.72,w,.12,.25,0);B(g,.54,.05,.76,r,.12,.47,0);B(g,.5,.1,.5,r,.12,.54,0);B(g,.24,.7,.24,w,-.2,.4,.2);Rf(g,.2,.34,r,-.2,.75,.2);B(g,.03,.2,.03,0xd8b04a,-.2,1.19,.2,1);B(g,.12,.03,.03,0xd8b04a,-.2,1.24,.2,1);B(g,.12,.2,.02,0x3a3a4a,-.2,.17,.33,1);winX(g,[.0,.22],.34,.365,.08,.2)},
lapangan:(g,i)=>{const f=MOD5([0x4aa84a,0x3f9a4a,0x56b04a,0x4a9a5a,0x44a040],i);B(g,.98,.03,.98,0x9aa3ab,0,.015,0);B(g,.88,.02,.7,f,0,.035,0,1);B(g,.01,.005,.7,0xffffff,0,.05,0,1);B(g,.88,.005,.01,0xffffff,0,.05,0,1);B(g,.88,.005,.01,0xffffff,0,.05,.34,1);B(g,.88,.005,.01,0xffffff,0,.05,-.34,1);for(const x of[-.44,.44]){B(g,.02,.16,.18,0xffffff,x,.1,0,1);B(g,.02,.02,.2,0xffffff,x,.18,0,1)}for(const[x,z]of[[-.46,-.44],[.46,-.44],[-.46,.44],[.46,.44]]){B(g,.03,.5,.03,0x555555,x,.25,z,1);B(g,.1,.06,.1,WM,x,.52,z,1)}},
polisi:(g,i)=>{const w=MOD5([0xe6ecf4,0xdce4ee,0xe0e8f0,0xd8e0ea,0xe4eaf2],i);B(g,.9,.05,.8,0xbdb6a6,0,.025,0);B(g,.78,.46,.52,w,0,.28,-.06);B(g,.84,.04,.58,0x2f4a8a,0,.53,-.06);B(g,.84,.06,.02,0x2f4a8a,0,.36,.21,1);winX(g,[-.26,0,.26],.4,.205,.14,.14);B(g,.16,.26,.02,0x24304a,.26,.15,.205,1);B(g,.12,.08,.12,0xd8322f,-.2,.6,-.06,1);B(g,.12,.08,.12,0x2f6fd0,.2,.6,-.06,1);B(g,.3,.1,.02,0x2f4a8a,0,.5,.21,1)},
damkar:(g,i)=>{const w=MOD5([0xd8322f,0xc92a2a,0xe03a30,0xbf2f2f,0xd23a3a],i);B(g,.92,.05,.8,0xbdb6a6,0,.025,0);B(g,.84,.5,.5,w,0,.3,-.06);B(g,.9,.04,.56,0x555b63,0,.57,-.06);for(const x of[-.22,.22])B(g,.3,.34,.02,0xeeeeee,x,.22,.2,1);B(g,.18,.7,.18,w,.36,.4,-.3);B(g,.2,.04,.2,0x555b63,.36,.76,-.3);B(g,.1,.08,.1,0xffe14d,.36,.82,-.3,1);B(g,.3,.06,.02,0xffffff,0,.5,.2,1)},
supermarket:(g,i)=>{const w=MOD5([0xe8ecef,0xe4e8d8,0xe8e4dc,0xdde6ea,0xe6e2ec],i),a=MOD5([0xd8322f,0x2f7fd0,0x2f9a4a,0xe8a02a,0x8a4ad0],i);B(g,.96,.04,.84,0xbdb6a6,0,.02,0);B(g,.88,.44,.6,w,0,.26,-.08);B(g,.92,.05,.64,0x555b63,0,.51,-.08);B(g,.7,.26,.02,WM,0,.24,.225,1);B(g,.8,.1,.1,a,0,.58,.2,1);B(g,.5,.06,.02,0xffffff,0,.58,.255,1);B(g,.14,.1,.1,0xc9ced3,.36,.05,.4,1);B(g,.14,.1,.1,0xc9ced3,.2,.05,.4,1)},
perpus:(g,i)=>{const w=MOD5([0xf1ead8,0xe8e0cc,0xeee4d0,0xe4dcc8,0xf0e8d8],i);B(g,.92,.05,.82,0xbdb6a6,0,.025,0);B(g,.8,.46,.5,w,0,.28,-.1);B(g,.86,.05,.56,0x7a5a3a,0,.54,-.1);for(const x of[-.3,-.1,.1,.3])B(g,.06,.44,.06,0xf8f6ef,x,.27,.22);B(g,.8,.06,.14,0xf8f6ef,0,.52,.22);domeX(g,.2,0x4a8a9a,0,.57,-.1);winX(g,[-.28,.28],.3,.16,.12,.18);B(g,.14,.24,.02,0x4a3220,0,.15,.16,1)},
alunalun:(g,i)=>{B(g,.98,.03,.98,MOD5([0xd8d0bd,0xcfc8b4,0xd8cdb4,0xd0ccc0,0xd4d0b8],i),0,.015,0);B(g,.42,.1,.42,0xbdb6a6,0,.08,0);cylX(g,.15,.22,0x9aa3ab,0,.13,0);B(g,.3,.02,.3,0x6ab8e8,0,.34,0,1);B(g,.04,.2,.04,0x9aa3ab,0,.45,0,1);for(const[x,z]of[[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]]){B(g,.04,.4,.04,0x555555,x,.2,z,1);B(g,.1,.06,.1,WM,x,.42,z,1);B(g,.16,.16,.16,0x3aa84a,x*.9,.28,z*.65,1)}B(g,.3,.05,.1,0x7a5a3a,0,.04,.4,1)},
pabrik:(g,i)=>{const w=MOD5([0xb9b2a4,0xa8b0b8,0xc4b89c,0xaab0a0,0xb4aeb8],i);B(g,.96,.04,.9,0x9aa3ab,0,.02,0);B(g,.9,.36,.62,w,0,.22,.08);for(let k=0;k<4;k++){B(g,.22,.14,.62,0x6b7480,-.34+k*.23,.47,.08);B(g,.22,.06,.02,WM,-.34+k*.23,.43,.4,1)}cylX(g,.07,.7,0x8a5a4a,-.36,.04,-.34);cylX(g,.07,.55,0x8a5a4a,-.16,.04,-.34);B(g,.1,.04,.1,0xd8322f,-.36,.76,-.34,1);B(g,.3,.2,.2,0xc9ced3,.3,.1,-.34)},
stasiun:(g,i)=>{const w=MOD5([0xece6d6,0xe2dccc,0xe8e0cc,0xdcdccc,0xeae4d8],i);B(g,.98,.03,.98,0xbdb6a6,0,.015,0);B(g,.9,.42,.4,w,0,.24,-.26);B(g,.96,.05,.46,0x2f4a6a,0,.48,-.26);B(g,.96,.04,.34,0x6b7480,0,.4,.2);for(const x of[-.4,0,.4])B(g,.04,.36,.04,0x555555,x,.2,.34);B(g,.96,.03,.06,0x6b5a40,0,.06,.1,1);B(g,.96,.03,.06,0x6b5a40,0,.06,.28,1);B(g,.5,.14,.12,0x2f7fd0,-.2,.14,.19,1);B(g,.16,.12,.12,0xd8322f,.12,.14,.19,1);winX(g,[-.3,0,.3],.3,-.055,.14,.16);B(g,.2,.12,.02,0xffffff,0,.5,-.04,1)},
mall:(g,i)=>{const w=MOD5([0xe8e6e2,0xe2e4e8,0xece6dc,0xdde2e6,0xe6e2ea],i),a=MOD5([0xd8322f,0x2f7fd0,0x2f9a4a,0xe8a02a,0x8a4ad0],i);B(g,.98,.04,.92,0x9aa3ab,0,.02,0);B(g,.9,.6,.62,w,0,.34,-.1);B(g,.94,.05,.66,0x555b63,0,.67,-.1);B(g,.74,.36,.02,WM,0,.3,.215,1);B(g,.74,.06,.04,0x555b63,0,.5,.22,1);B(g,.6,.12,.08,a,0,.74,.2,1);B(g,.4,.06,.02,0xffffff,0,.74,.245,1);B(g,.2,.3,.34,0x9aa3ab,.34,.82,-.1);winX(g,[-.3,0,.3],.58,.215,.18,.1)},
univ:(g,i)=>{const w=MOD5([0xb5614a,0xa85a46,0xbd6b50,0xa0654a,0xb0604a],i);B(g,.98,.04,.9,0xbdb6a6,0,.02,0);B(g,.9,.36,.4,w,0,.22,-.24);B(g,.34,.5,.4,w,0,.29,.12);B(g,.38,.05,.44,0x4a5a6a,0,.56,.12);B(g,.94,.05,.44,0x4a5a6a,0,.42,-.24);for(const x of[-.12,0,.12])B(g,.05,.4,.05,0xf8f6ef,x,.24,.36);B(g,.16,.5,.16,w,0,.8,.12);Rf(g,.14,.22,0x4a5a6a,0,1.04,.12);B(g,.1,.1,.02,0xffffff,0,.85,.2,1);winX(g,[-.34,-.17,.17,.34],.3,-.04,.12,.14)},
stadion:(g,i)=>{const w=MOD5([0xd8d6d0,0xcfd4d8,0xdcd2c4,0xd0d8d0,0xd6d0dc],i),f=0x4aa84a;B(g,.98,.03,.98,0x9aa3ab,0,.015,0);B(g,.62,.02,.42,f,0,.04,0,1);B(g,.96,.3,.12,w,0,.19,.42);B(g,.96,.3,.12,w,0,.19,-.42);B(g,.12,.3,.72,w,.42,.19,0);B(g,.12,.3,.72,w,-.42,.19,0);B(g,.96,.05,.2,0x6b7480,0,.4,.42);B(g,.96,.05,.2,0x6b7480,0,.4,-.42);B(g,.2,.05,.76,0x6b7480,.44,.4,0);B(g,.2,.05,.76,0x6b7480,-.44,.4,0);for(const[x,z]of[[-.46,-.46],[.46,-.46],[-.46,.46],[.46,.46]]){B(g,.03,.7,.03,0x555555,x,.35,z,1);B(g,.12,.06,.12,WM,x,.72,z,1)}},
pelabuhan:(g,i)=>{const w=MOD5([0xc9a15f,0xb8925a,0xc4a878,0xb09468,0xbfa070],i);B(g,.98,.03,.98,0x6a8aa0,0,.015,0,1);B(g,.9,.05,.34,w,0,.06,.28);for(let k=0;k<6;k++)B(g,.03,.1,.03,0x6b5a40,-.4+k*.16,.02,.46,1);B(g,.5,.16,.2,0x2f4a6a,-.2,.12,-.14);B(g,.34,.1,.2,0x2f4a6a,.2,.1,-.14);B(g,.2,.1,.14,0xffffff,-.22,.26,-.14);B(g,.05,.5,.05,0xd8322f,.36,.3,.3);B(g,.32,.04,.05,0xd8322f,.22,.54,.3);B(g,.16,.1,.1,[0xd8322f,0x2f7fd0,0xe8a02a,0x2f9a4a][i%4],-.36,.16,.3,1);B(g,.16,.1,.1,0x2f7fd0,-.18,.16,.3,1)},
bandara:(g,i)=>{const w=MOD5([0xe6eaee,0xe0e4ea,0xe8e6e0,0xdce2e6,0xe4e8ec],i);B(g,.98,.02,.98,0x555b63,0,.01,0,1);B(g,.98,.005,.12,0xeeeeee,0,.025,.38,1);for(let k=0;k<6;k++)B(g,.08,.005,.03,0xffe14d,-.42+k*.17,.027,.38,1);B(g,.7,.22,.3,w,-.1,.13,-.3);B(g,.74,.04,.34,0x555b63,-.1,.26,-.3);B(g,.6,.12,.02,WM,-.1,.14,-.145,1);B(g,.12,.5,.12,w,.34,.27,-.3);B(g,.18,.08,.18,WM,.34,.55,-.3,1);B(g,.36,.07,.07,0xffffff,0,.07,.1,1);B(g,.07,.05,.3,0xffffff,0,.065,.1,1);B(g,.1,.1,.07,0xd8322f,-.16,.1,.1,1)}});
/* ---------- target pembangunan fasilitas ---------- */
const FACS=['warung','balaidesa','gudang','tugu','pasartrad','kantordesa','masjid','gereja','lapangan','polisi','damkar','supermarket','perpus','alunalun','pabrik','stasiun','mall','univ','stadion','pelabuhan','bandara'];
function facTarget(){if(S.pi<4)return null;for(const t of FACS){const d=DEF[t];if(cnt(t)||S['no_'+t]||S.pop<d.p)continue;if(aff(d))return t}return null}
const nearWater=(x,y,w,h,r)=>{for(let a=x-r;a<x+w+r;a++)for(let b=y-r;b<y+h+r;b++)if(a>=0&&b>=0&&a<N&&b<N&&kind[a][b]==3)return true;return false};
function slotSp(t){const d=DEF[t];let best=null,bd=1e9;for(let x=0;x<=N-d.w;x++)for(let y=0;y<=N-d.h;y++){if(!fits(x,y,d.w,d.h)||vilIn(x,y,d.w,d.h)||!nearWater(x,y,d.w,d.h,3))continue;const s=Math.hypot(x-CX,y-CX);if(s<bd){bd=s;best=[x,y]}}return best||slot0(t)}
function slot(t){const pp=(typeof planSlot=='function')?planSlot(t):null;if(pp)return pp;return t=='pelabuhan'?slotSp(t):slot0(t)}
/* ---------- animasi konstruksi: perancah + debu ---------- */
function scaffoldOn(b){try{const g=new THREE.Group(),w=Math.max(.8,b.w-.3),h=Math.max(.8,b.h-.3),H=Math.max(1.2,Math.min(2.6,.9*Math.max(b.w,b.h))),c=0x9a8460,y=H*.55;
 for(const x of[-1,1])for(const z of[-1,1])B(g,.05,H,.05,c,x*w/2,H/2,z*h/2,1);for(const z of[-1,1])B(g,w,.04,.04,c,0,y,z*h/2,1);for(const x of[-1,1])B(g,.04,.04,h,c,x*w/2,y,0,1);B(g,w,.03,h,0x6b5a40,0,y,0,1);
 g.position.set(b.g.position.x,0,b.g.position.z);dyn.add(g);b.sf=g}catch(_){b.sf=b.sf||{}}}
function scaffoldOff(b){if(b.sf){try{dyn.remove(b.sf)}catch(_){}b.sf=null}}
/* ---------- sumbangan komunitas untuk bangunan besar ---------- */
function komSumbang(t,amt){if(!ME)return;const d=DEF[t];if(!d||!d.kom)return;if((ME.sw|0)<amt){toast('Saldo kurang. Butuh '+rp(amt));return}S.kom=S.kom||{};
 swAdd(-amt,'Sumbangan proyek '+d.n);ME.kb=ME.kb||{};ME.kb[t]=(ME.kb[t]|0)+amt;meSave();S.kom[t]=(S.kom[t]|0)+amt;if(DBU()){dbPut('/kontribusi/'+t+'/'+keyU(ME.u),ME.kb[t]);ktT=-1e9}toast('🏗️ Terima kasih! Menyumbang '+rp(amt)+' untuk '+d.n);hmProyek()}
let ktT=-1e9;
async function komTarik(){if(typeof S=='undefined'||!S||!DBU())return;const n=performance.now();if(n-ktT<(OWNER?60000:45000))return;ktT=n;const d=await dbGet('/kontribusi.json');if(!d||typeof d!='object')return;S.kom=S.kom||{};
 for(const t of Object.keys(d)){if(!DEF[t]||!DEF[t].kom)continue;let sum=0;for(const u in d[t])sum+=+d[t][u]||0;if(sum>(S.kom[t]|0))S.kom[t]=Math.min(sum,DEF[t].kom*10)}}
function hmProyek(){HM.scr='proyek';const r=FACS.filter(t=>DEF[t].kom).map(t=>{const d=DEF[t],h=(S.kom&&S.kom[t])|0,pct=Math.min(100,Math.round(h/d.kom*100)),dn=cntD(t);
 return`<div class="ms"><div><b>${FNX[t][0]} ${d.n}</b><small>${dn?'✅ Sudah dibangun':rp(h)+' / '+rp(d.kom)+' • warga min. '+d.p}</small><div class="xpb"><i style="width:${dn?100:pct}%"></i></div></div>${dn?'':`<div style="display:flex;flex-direction:column;gap:4px"><button class="btn" onclick="komSumbang('${t}',100000)">+100rb</button><button onclick="komSumbang('${t}',1000000)">+1jt</button><button onclick="komSumbang('${t}',5000000)">+5jt</button></div>`}</div>`}).join('');
 hmSub('🏗️ Proyek Desa',r+'<small>Bangunan besar dibangun warga setelah dana komunitas terkumpul dan sumber daya cukup. Sumbangan diambil dari saldo SWP-mu.</small>','proyek')}
/* ---------- daftar bangunan & panel bangunan ---------- */
function hmBangunan(){const r=Object.keys(FNX).filter(t=>DEF[t]&&t!='rumah').map(t=>{const n=cntD(t),d=DEF[t];return`<div class="rw"><span>${FNX[t][0]} ${d.n}<small>${n?'Sudah ada':('warga min. '+d.p+(d.kom?' • dana '+rp(d.kom):''))}</small></span><b>${n?'✅':'—'}</b></div>`}).join('');hmSub('🏛️ Bangunan Desa',r+'<small>Ketuk bangunan di kota untuk melihat fungsinya.</small>')}
const CDN={ibadah:[1800,'Beribadah',10,0],belajar:[600,'Belajar',0,2],olahraga:[1200,'Berolahraga',6,0],univ:[900,'Kuliah',0,4]};
function bgAksi(k){if(!ME){toast('Daftar KTW dulu');return}if(k=='ibadah'&&!ibadahOk())return;ME.cd=ME.cd||{};const c=CDN[k],n=Date.now();if(n-(ME.cd[k]|0)<c[0]*1000){toast('⏳ Tunggu '+fmtDur(Math.ceil((c[0]*1000-(n-ME.cd[k]))/1000))+' lagi');return}
 if(k=='univ'&&(ME.edu|0)<30){toast('🎓 Butuh Pendidikan minimal 30. Belajar dulu di sekolah atau perpustakaan.');return}
 ME.cd[k]=n;if(c[3])ME.edu=Math.min(100,(ME.edu|0)+c[3]);if(c[2])xpAdd(c[2],true);meSave();toast(AKSI_MSG(k,c));bangunanTap.cur&&bgPanel(bangunanTap.cur)}
function bangunanTap(b){if(b.t=='rumah')rumahTap(b);else bgPanel(b)}
function bgPanel(b){bangunanTap.cur=b;const d=DEF[b.t],f=FNX[b.t]||['🏗️','Bangunan desa.',10,'info'],cap=Math.round(f[2]*(1+(b.rn|0)*.25)),own=OWNER;let ac='';const fn=f[3];
 if(fn=='ibadah')ac='<button class="btn" onclick="hm(0);ruangBuka(bangunanTap.cur)">🚪 Masuk ke dalam (3D)</button><button class="btn" onclick="bgAksi(\'ibadah\')">🙏 Beribadah</button>';else if(fn=='belajar')ac='<button class="btn" onclick="bgAksi(\'belajar\')">📖 Belajar (+2 Pendidikan)</button>';else if(fn=='univ')ac='<button class="btn" onclick="bgAksi(\'univ\')">🎓 Kuliah (+4 Pendidikan)</button>';else if(fn=='olahraga')ac='<button class="btn" onclick="bgAksi(\'olahraga\')">💪 Berolahraga / bersantai</button>';
 else if(fn=='kerja')ac='<button class="btn" onclick="hm(0);kerja(1)">💼 Kerja di sini (pilih pekerjaan)</button>';else if(fn=='kantor')ac=OWNER?`<div class="rw tot"><span>🏦 Kas Desa</span><b>${S.kas|0}</b></div><small>Kas Desa hanya dikelola Pak Bani.</small>`:'<small>Kas Desa hanya dikelola Pak Bani untuk kebutuhan pulau.</small>';else if(fn=='bank')ac=bankHtml();else if(fn=='monumen')ac=monHtml();else if(fn=='pusat')ac=pusatHtml();else if(fn=='tanah')ac=landHtml(b);else if(fn=='plot')ac=plotHtml(b);if(typeof kjBtn=='function')ac+=kjBtn(b);else if(fn=='segera')ac='<small>🚧 Jalur menuju dunia bawah akan hadir di pembaruan besar nanti.</small>';
 const jb=Object.values(JOBS).filter(j=>j.at==b.t).map(j=>j.ic+' '+j.n).join(', ');
 hmBox(`<div class="hh"><b>${f[0]} ${d.n}</b><button class="x" onclick="hm(0)">✕</button></div><small>${f[1]}</small><div class="rw"><span>Kapasitas pengunjung</span><b>${cap}</b></div><div class="rw"><span>Level renovasi</span><b>${b.rn|0}</b></div>${jb?`<div class="rw"><span>Pekerja kota</span><b style="font-size:12px">${jb}</b></div>`:''}${ac}${ME?`<div class="rw"><span>Pendidikanmu</span><b>${ME.edu|0}/100</b></div>`:''}`+(own&&b.t!="tanahpribadi"?`<button onclick="bgRenov()">🔧 Renovasi (30% bahan, +25% kapasitas)</button><button class="gr" onclick="bgBongkar()">🗑️ Bongkar (kembali 50% bahan)</button>`:'')+'<button class="gr" onclick="hm(0)">Tutup</button>');HM.scr='bg';$('hm').classList.add('open')}
function bongkarCore(b){scaffoldOff(b);try{dyn.remove(b.g);if(b.mk)dyn.remove(b.mk);if(b.pl)b.g.remove(b.pl)}catch(_){}for(let i=0;i<b.w;i++)for(let j=0;j<b.h;j++)if(blk[b.x+i])blk[b.x+i][b.y+j]=0;S.vil.forEach(v=>{if(v.job===b){v.job=null;v.atJob=false}});S.bs.splice(S.bs.indexOf(b),1);S['no_'+b.t]=0}
async function bgBongkar(){const b=bangunanTap.cur;if(!OWNER||!b){toast('🔒 Hanya Pak Bani yang bisa membongkar');return}if(b.o||BONGKAR_NO.indexOf(b.t)>=0&&b.t!='kavling'){toast('Bangunan ini tidak bisa dibongkar');return}
 if(!(await ownerSah())){toast('🔒 Ditolak: kunci verifikasi Pak Bani tidak ditemukan di perangkat ini');return}
 if(b.t=='kavling'){const L=S.land&&S.land[b.x+'_'+b.y];if(L&&(L.o||L.rb)){toast('Kavling sudah dimiliki pemain');return}}
 if(!confirm('Bongkar '+DEF[b.t].n+'?'))return;if(b.t=='kavling'&&S.land)delete S.land[b.x+'_'+b.y];
 Object.entries(DEF[b.t].c).forEach(([k,v])=>{if(k!='kas')S.res[k]=(S.res[k]|0)+Math.floor(v/2)});const cmd={x:b.x,y:b.y,t:b.t};bongkarCore(b);log('🗑️ '+DEF[b.t].n+' dibongkar','#ff9a7a');save();try{ghKick()}catch(_){}perintahKirim('bongkar',cmd);hm(0)}
function bgRenov(){const b=bangunanTap.cur;if(!OWNER||!b||b.t=='kavling')return;if(b.o){toast('Upgrade rumah lewat pemiliknya');return}const c=Object.entries(DEF[b.t].c).filter(([k])=>k!='kas');if(!c.every(([k,v])=>val(k)>=Math.ceil(v*.3))){toast('Bahan belum cukup untuk renovasi');return}
 c.forEach(([k,v])=>S.res[k]-=Math.ceil(v*.3));b.rn=(b.rn|0)+1;b.vr=((b.vr|0)+1)%5;const g=new THREE.Group();MK[b.t](g,b.vr);merge(g);g.scale.set(b.sc,b.sc,b.sc);g.position.copy(b.g.position);g.rotation.y=b.g.rotation.y;dyn.remove(b.g);dyn.add(g);b.g=g;try{burst(g.position,0xffe14d)}catch(_){}log('🔧 '+DEF[b.t].n+' direnovasi (Lv '+b.rn+')','#ffd36a');save();bgPanel(b)}
/* ====================== v4.2 • TAHAP 3: pekerjaan interaktif, bank desa, kalender, monumen ====================== */
Object.assign(DEF,{bank:{n:'Bank Desa',c:{kayu:20,batu:30,besi:10,bahan:25},p:10,w:2,h:2,id:'bank'},monumen:{n:'Monumen Supporter',c:{batu:40,besi:10,bahan:20},p:12,w:2,h:2,id:'monumen'}});
Object.assign(SC,{bank:2,monumen:2});
FACS.splice(FACS.indexOf('kantordesa')+1,0,'bank');FACS.splice(FACS.indexOf('alunalun')+1,0,'monumen');
Object.assign(FNX,{bank:['🏦','Bank Desa: tabungan dengan bunga harian.',30,'bank'],monumen:['🏆','Monumen penghormatan para supporter desa.',60,'monumen']});
Object.assign(MK,{
bank:(g,i)=>{const w=MOD5([0xe9e4d6,0xdedacb,0xe6dfce,0xd8d8d0,0xe2e0d4],i);B(g,.92,.05,.82,0xbdb6a6,0,.025,0);B(g,.8,.46,.5,w,0,.28,-.1);B(g,.86,.05,.56,0x2f4a3a,0,.54,-.1);for(const x of[-.3,-.1,.1,.3])B(g,.06,.44,.06,0xf8f6ef,x,.27,.22);B(g,.8,.06,.14,0xf8f6ef,0,.5,.22);B(g,.5,.1,.14,0xf8f6ef,0,.58,.22);B(g,.2,.1,.02,0xd8b04a,0,.58,.3,1);B(g,.16,.24,.02,0x3a3a4a,0,.15,.16,1);winX(g,[-.28,.28],.3,.16,.12,.16)},
monumen:(g,i)=>{const w=MOD5([0xe6e0d2,0xdcd8cc,0xe0dcd0,0xd8d4c8,0xe4dccc],i);B(g,.92,.05,.92,0xbdb6a6,0,.025,0);B(g,.7,.1,.7,0xcfc8b8,0,.1,0);B(g,.5,.12,.5,0xbdb6a6,0,.21,0);B(g,.3,.3,.3,w,0,.42,0);B(g,.12,.5,.12,0xd8b04a,0,.82,0);for(let k=0;k<4;k++){B(g,.34,.05,.05,0xd8b04a,0,1.0,0,1).rotation.y=k*Math.PI/4}B(g,.3,.06,.02,0xd8b04a,0,.36,.155,1);for(const[x,z]of[[-.38,-.38],[.38,-.38],[-.38,.38],[.38,.38]]){B(g,.04,.3,.04,0x555555,x,.17,z,1);B(g,.09,.05,.09,WM,x,.34,z,1)}}});
/* ---------- pekerjaan interaktif (game di dalam game) ---------- */
Object.assign(WK,{
pelayan:{n:'Pelayan Warung',ic:'🍜',g:'pesan',lv:3,pm:1.5,tx:'Susun pesanan tiap pelanggan dengan benar sebelum waktu habis!',tg:5},
kasir:{n:'Kasir Supermarket',ic:'🧾',g:'kasir',lv:12,pm:1.9,tx:'Hitung total belanja, lalu pilih kembalian yang tepat!',tg:5},
buruh:{n:'Pekerja Pabrik',ic:'🏭',g:'rakit',lv:25,pm:2.4,tx:'Ikuti urutan lampu mesin perakitan. Maksimal 3 kali salah!',tg:5}});
Object.assign(JOBS,{pelayan:{n:'Pelayan Warung',ic:'🍜',at:'warung',s:1,an:'wave'},kasir:{n:'Kasir Supermarket',ic:'🧾',at:'supermarket',s:2,an:'wave'},buruh:{n:'Pekerja Pabrik',ic:'🏭',at:'pabrik',s:3,an:'dig'}});
const NEWG={},MENU6=['🍚','🍗','🥤','🍌','🥟','🍜'],BARANG=[['🍞 Roti',3500],['🥛 Susu',6000],['🍫 Cokelat',8500],['🧴 Sabun',12000],['🍚 Beras',14500],['🥚 Telur',24000],['🧃 Jus',5500],['🍜 Mie',3000]],RCOL=['#d8322f','#2f7fd0','#2f9a4a','#e8a02a'];
const shuf=a=>a.slice().sort(()=>Math.random()-.5),hdr=(j,t)=>`<b>${j.ic} ${j.n}</b><small>${t}</small><div class="hud2"><span>Skor ${W2.sc}/5</span></div>`;
NEWG.pesan=(k,j)=>{W2.ro=0;pesanRonde()};
function pesanRonde(){if(!W2)return;if(W2.ro>=5){wkEnd();return}W2.need=shuf(MENU6).slice(0,2+(W2.ro>2?1:0)+(W2.ro>3?1:0));W2.tray=[];W2.left=12;pesanDraw();clearInterval(W2.iv);W2.iv=setInterval(()=>{if(!W2)return;W2.left-=.2;const e=$('pt');if(e)e.style.width=Math.max(0,W2.left/12*100)+'%';if(W2.left<=0){W2.ro++;pesanRonde()}},200)}
function pesanDraw(){const j=WK[W2.k];wkBox(hdr(j,`Pelanggan ${W2.ro+1}/5 memesan:`)+`<div class="ord">${W2.need.join(' ')}</div><div class="bar2s"><i id="pt" style="width:${W2.left/12*100}%"></i></div><div class="menu">${MENU6.map(m=>`<button class="${W2.tray.includes(m)?'on':''}" onpointerdown="pesanTap('${m}')">${m}</button>`).join('')}</div><small>Nampan: ${W2.tray.join(' ')||'kosong'}</small><button class="btn" onpointerdown="pesanAntar()">✅ Antar pesanan</button>`)}
function pesanTap(m){if(!W2)return;const i=W2.tray.indexOf(m);if(i<0)W2.tray.push(m);else W2.tray.splice(i,1);pesanDraw()}
function pesanAntar(){if(!W2)return;const ok=W2.tray.length==W2.need.length&&W2.need.every(m=>W2.tray.includes(m));if(ok)W2.sc++;toast(ok?'✅ Pesanan benar!':'❌ Pesanan salah');W2.ro++;pesanRonde()}
NEWG.kasir=(k,j)=>{W2.ro=0;kasirRonde()};
function kasirRonde(){if(!W2)return;if(W2.ro>=5){wkEnd();return}const it=shuf(BARANG).slice(0,2+(W2.ro>2?1:0)),tot=it.reduce((a,x)=>a+x[1],0),bayar=[10000,20000,50000,100000].find(v=>v>=tot)||200000,kem=bayar-tot,op=new Set([kem]);while(op.size<3){const d=[500,1000,1500,2500,5000][Math.random()*5|0]*(Math.random()<.5?1:-1);if(kem+d>0)op.add(kem+d)}
 W2.a=kem;W2.left=20;const j=WK[W2.k];wkBox(hdr(j,`Pelanggan ${W2.ro+1}/5`)+`<div class="rcp">${it.map(x=>`<div class="rw"><span>${x[0]}</span><b>${rp(x[1])}</b></div>`).join('')}<div class="rw tot"><span>Pelanggan membayar</span><b>${rp(bayar)}</b></div></div><small>Berapa kembaliannya?</small><div class="bar2s"><i id="pt"></i></div>`+shuf([...op]).map(v=>`<button onpointerdown="kasirTap(${v})">${rp(v)}</button>`).join(''));
 clearInterval(W2.iv);W2.iv=setInterval(()=>{if(!W2)return;W2.left-=.2;const e=$('pt');if(e)e.style.width=Math.max(0,W2.left/20*100)+'%';if(W2.left<=0){W2.ro++;kasirRonde()}},200)}
function kasirTap(v){if(!W2)return;const ok=v==W2.a;if(ok)W2.sc++;toast(ok?'✅ Kembalian tepat!':'❌ Kembalian salah');W2.ro++;kasirRonde()}
NEWG.rakit=(k,j)=>{W2.len=3;W2.salah=0;rakitMain()};
function rakitMain(){if(!W2)return;if(W2.sc>=5||W2.salah>=3){wkEnd();return}W2.seq=Array.from({length:W2.len},()=>Math.random()*4|0);W2.pos=0;W2.show=true;rakitDraw(-1);let i=0;const st=()=>{if(!W2)return;if(i>=W2.seq.length){W2.show=false;rakitDraw(-1);return}rakitDraw(W2.seq[i]);setTimeout(()=>{if(!W2)return;rakitDraw(-1);i++;setTimeout(st,200)},450)};setTimeout(st,500)}
function rakitDraw(lit){if(W3)W3.lit=lit;const j=WK[W2.k];wkBox(hdr(j,W2.show?'Perhatikan urutan lampu…':'Ulangi urutannya!')+`<small>Salah ${W2.salah}/3 • panjang urutan ${W2.len}</small><div class="rk4">${RCOL.map((c,i)=>`<button class="${i==lit?'lit':''}" style="background:${c}" onpointerdown="rakitTap(${i})"></button>`).join('')}</div>`)}
function rakitTap(i){if(!W2||W2.show)return;if(W2.seq[W2.pos]==i){W2.pos++;if(W2.pos>=W2.seq.length){W2.sc++;W2.len=Math.min(8,W2.len+1);toast('⚙️ Urutan benar!');setTimeout(rakitMain,500)}}else{W2.salah++;toast('❌ Salah!');setTimeout(rakitMain,600)}}
/* ---------- bank desa ---------- */
const BANK_B=.005,BANK_MAX=50000;
function bankHtml(){if(!ME)return'<small>Daftar KTW dulu.</small>';return`<div class="rw tot"><span>🏦 Tabunganmu</span><b>${rp(ME.bk|0)}</b></div><div class="rw"><span>Saldo SWP</span><b>${rp(ME.sw)}</b></div><small>Bunga ${BANK_B*100}% per hari (maks ${rp(BANK_MAX)}/hari), ditambahkan ke tabungan saat hari berganti.</small><div class="g2"><button class="btn" onclick="bankSetor(10000)">Setor 10rb</button><button class="btn" onclick="bankSetor(100000)">Setor 100rb</button><button class="btn" onclick="bankSetor(0)">Setor semua</button><button onclick="bankTarik(10000)">Tarik 10rb</button><button onclick="bankTarik(100000)">Tarik 100rb</button><button onclick="bankTarik(0)">Tarik semua</button></div>`}
function bankSetor(n){if(!ME)return;if(n==0)n=ME.sw|0;n=Math.min(n,ME.sw|0);if(n<=0){toast('Saldo SWP kosong');return}swAdd(-n,'Setor tabungan bank desa');ME.bk=(ME.bk|0)+n;meSave();toast('🏦 Menabung '+rp(n));if(bangunanTap.cur)bgPanel(bangunanTap.cur)}
function bankTarik(n){if(!ME)return;if(n==0)n=ME.bk|0;n=Math.min(n,ME.bk|0);if(n<=0){toast('Tabungan kosong');return}ME.bk-=n;swAdd(n,'Tarik tabungan bank desa');toast('🏦 Menarik '+rp(n));if(bangunanTap.cur)bgPanel(bangunanTap.cur)}
function bankBunga(n){if(!ME||!(ME.bk>0)||typeof S=='undefined'||!S||!cntD('bank'))return;let t=0;for(let i=0;i<n;i++){const b=Math.min(BANK_MAX,Math.floor(ME.bk*BANK_B));ME.bk+=b;t+=b}if(t>0)setTimeout(()=>toast('🏦 Bunga tabungan +'+rp(t)),3000)}
/* ---------- kalender desa (hanya Pak Bani yang mengatur) ---------- */
const tglId=t=>{const d=new Date(t);return HARI[d.getDay()]+', '+d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear()+' '+p2(d.getHours())+':'+p2(d.getMinutes())};
function hmKalender(){const now=Date.now(),up=(S.cal||[]).filter(e=>e.t>=now-864e5).sort((a,b)=>a.t-b.t);
 const r=up.map(e=>`<div class="rw"><span>📅 ${esc(e.j)}<small>${tglId(e.t)}${e.d?' • '+esc(e.d):''}</small></span>${OWNER?`<button onclick="calHapus('${e.id}')">🗑️</button>`:''}</div>`).join('')||'<small>Belum ada event.</small>';
 const f=OWNER?`<b>➕ Tambah event (Pak Bani)</b><input id="calj" type="text" maxlength="40" placeholder="Judul event"><input id="calt" type="datetime-local"><input id="cald" type="text" maxlength="80" placeholder="Keterangan (opsional)"><button class="btn" onclick="calTambah()">Simpan event</button>`:'<small>Event kalender hanya bisa ditambah, diubah, dan dihapus oleh Pak Bani.</small>';hmSub('📅 Kalender Desa',r+f,'kal')}
function calTambah(){if(!OWNER)return;const j=$('calj').value.trim().slice(0,40),t=Date.parse($('calt').value),d=$('cald').value.trim().slice(0,80);if(!j||!(t>0)){toast('Isi judul dan tanggal event');return}S.cal=S.cal||[];S.cal.push({id:Date.now().toString(36),t,j,d});S.cal=S.cal.slice(-60);log('📅 Event baru: '+j,'#ffd36a');try{save();ghKick()}catch(_){}hmKalender()}
function calHapus(id){if(!OWNER)return;S.cal=(S.cal||[]).filter(e=>e.id!=id);try{save();ghKick()}catch(_){}hmKalender()}
function calAlert(){if(calAlert.d||!S.cal)return;const n=Date.now(),e=S.cal.find(q=>q.t>=n-3*3600e3&&q.t<=n+24*3600e3);if(e){calAlert.d=1;setTimeout(()=>toast('📅 Event: '+e.j+' ('+tglId(e.t)+')'),3500)}}
/* ---------- monumen supporter (hanya Pak Bani yang mengedit) ---------- */
function monHtml(){const m=S.mon||{},n=(m.n||[]).map(x=>`<div class="rw"><span>⭐ ${esc(x)}</span></div>`).join('')||'<small>Belum ada nama supporter.</small>';
 return`<b>${esc(m.t||'Terima kasih para supporter')}</b>${n}`+(OWNER?`<input id="mont" type="text" maxlength="60" placeholder="Judul monumen" value="${esc(m.t||'')}"><textarea id="monn" rows="6" placeholder="Satu nama per baris">${esc((m.n||[]).join('\n'))}</textarea><button class="btn" onclick="monSimpan()">💾 Simpan monumen</button><small>🔒 Menyimpan butuh kunci verifikasi Pak Bani (OWNER_PUBKEY).</small>`:'<small>🔒 Hanya Pak Bani yang bisa mengubah monumen ini.</small>')}
/* papan nama di badan monumen 3D */
function monPapan(){try{const b=S.bs.find(q=>q.t=='monumen');if(!b)return;const m=S.mon||{},c=document.createElement('canvas');c.width=256;c.height=320;const x=c.getContext('2d');x.fillStyle='#17171d';x.fillRect(0,0,256,320);x.fillStyle='#d8b04a';x.textAlign='center';x.font='bold 22px sans-serif';x.fillText(String(m.t||'SUPPORTER').slice(0,20),128,38);x.font='16px sans-serif';x.fillStyle='#f4efe0';(m.n||[]).slice(0,12).forEach((n,i)=>x.fillText(String(n).slice(0,22),128,72+i*21));
 if(b.pl)b.g.remove(b.pl);const p=new THREE.Mesh(new THREE.PlaneGeometry(.46,.58),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));p.position.set(0,.62,.067);b.g.add(p);b.pl=p}catch(e){console.error(e)}}
/* ---- bukti kepemilikan: kunci privat di perangkat ini HARUS cocok dengan OWNER_PUBKEY di config.js ---- */
let OWNPROOF={ok:false,t:0};
async function ownerSah(){if(!OWNER)return false;if(OWNPROOF.ok&&Date.now()-OWNPROOF.t<300000)return true;
 if(!PUBK())return LOCAL;   // tanpa OWNER_PUBKEY hanya mode lokal (komputer sendiri) yang diizinkan
 try{const j=localStorage.getItem('wpl_priv');if(!j)return false;if(pubFromJwk(JSON.parse(j))!==PUBK())return false;const m='wpl-own|'+Date.now()+'|'+Math.random(),s=await signOwner(m);if(!s||!(await verifyMsg(m,s)))return false;OWNPROOF={ok:true,t:Date.now()};return true}catch(_){return false}}
/* perintah bertanda tangan (monumen, bongkar): dikirim ke Firebase /perintah; semua pemain memeriksa tanda tangan dengan OWNER_PUBKEY sebelum menerapkannya */
async function perintahKirim(k,d){if(!DBU())return false;try{const ts=Date.now(),ds=JSON.stringify(d),sg=await signOwner('wpl-cmd|'+k+'|'+ts+'|'+ds);if(!sg)return false;const r=await fetch(DBU()+'/perintah.json',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({k,d:ds,t:ts,s:sg})});return r.ok}catch(_){return false}}
const CMD_SEEN=new Set();let cmdT=-1e9;
async function perintahTarik(){if(!DBU()||!PUBK()||typeof S=='undefined'||!S||!S.bs)return;const n=performance.now();if(n-cmdT<20000)return;cmdT=n;const d=await dbGet('/perintah.json?orderBy=%22%24key%22&limitToLast=40');if(!d||typeof d!='object')return;
 for(const id of Object.keys(d).sort()){if(CMD_SEEN.has(id))continue;CMD_SEEN.add(id);const c=d[id]||{};let ok=false;try{ok=await verifyMsg('wpl-cmd|'+c.k+'|'+c.t+'|'+c.d,c.s)}catch(_){}if(!ok)continue;let x;try{x=JSON.parse(c.d)}catch(_){continue}
  if(c.k=='monumen'){if(+c.t>(+(S.mon&&S.mon.ts)||0)){S.mon={t:String(x.t||'').slice(0,60),n:(Array.isArray(x.n)?x.n:[]).map(s=>String(s).slice(0,30)).slice(0,200),ts:+c.t};monPapan()}}
  else if(c.k=='katalog'){if(typeof prmKatBersih=='function'&&+c.t>(+(S.kat&&S.kat.ts)||0))S.kat=prmKatBersih(x,+c.t)}
  else if(c.k=='bongkar'&&!OWNER&&+c.t>(GH.LOADED||0)){const b=S.bs.find(q=>q.x==x.x&&q.y==x.y&&q.t==x.t);if(b&&!b.o&&!BONGKAR_NO.includes(b.t))bongkarCore(b)}}}
const BONGKAR_NO=['pusat','tugu','monumen','tanahpribadi','rumah','kavling'];
async function monSimpan(){if(!OWNER)return;if(!(await ownerSah())){toast('🔒 Ditolak: kunci verifikasi Pak Bani tidak ditemukan di perangkat ini');return}
 S.mon={t:$('mont').value.trim().slice(0,60),n:$('monn').value.split('\n').map(s=>s.trim().slice(0,30)).filter(Boolean).slice(0,200),ts:Date.now()};try{save();ghKick()}catch(_){}monPapan();
 const ok=await perintahKirim('monumen',{t:S.mon.t,n:S.mon.n});toast(ok?'🏆 Monumen disimpan & disiarkan':'🏆 Monumen disimpan (siaran online gagal/tidak aktif)');if(HM.scr=='mon')hmMonumen();else if(bangunanTap.cur)bgPanel(bangunanTap.cur)}
/* ====================== v4.3 • TAHAP 4: sejarah desa, generasi warga, bursa tanah ====================== */
/* ---------- kenangan desa ---------- */
function hisAdd(key,ic,msg,ts){S.his=S.his||[];if(S.his.some(h=>h[3]==key))return;S.his.push([ts||Date.now(),ic,msg,key]);if(S.his.length>400)S.his.splice(1,S.his.length-400)}
function hisCek(){if(typeof S=='undefined'||!S||!S.bs)return;const now=Date.now();if(!(S.his&&S.his.length))hisAdd('mulai','🏝️','Desa Pulau Langit berdiri. Pak Bani memulai pembangunan.',now);
 for(const m of[1,5,10,25,50,100,250,500,1000])if(S.pop>=m)hisAdd('p:'+m,'👥',m==1?'Warga pertama pindah ke pulau':'Penduduk desa mencapai '+m+' warga',now);
 const seen={};S.bs.forEach(b=>{if(b.st=='done'&&!seen[b.t]){seen[b.t]=1;if(b.t!='kavling'&&b.t!='rumah'&&DEF[b.t])hisAdd('b:'+b.t,'🏗️',DEF[b.t].n+' pertama selesai dibangun',now)}});
 const hs=S.bs.filter(b=>b.t=='rumah'&&b.o);if(hs.length)hisAdd('h:1','🏠','Rumah pemain pertama berdiri',now);if(hs.some(b=>b.lv>=5))hisAdd('h:5','🏆','Rumah mewah pertama berdiri di desa',now);
 const nb=S.bs.filter(b=>b.st=='done').length,si=nb>=70?3:nb>=30?2:nb>=10?1:0;if(si>0)hisAdd('s:'+si,'📈','Pulau Langit naik tahap: '+STG[si][0],now)}
function hmSejarah(){const L=(S.his||[]).slice().sort((a,b)=>b[0]-a[0]).slice(0,80),nb=S.bs.filter(b=>b.st=='done').length,si=nb>=70?3:nb>=30?2:nb>=10?1:0;
 const tg=t=>{const d=new Date(t);return d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear()};
 hmSub('📜 Kenangan Desa',`<div class="rw tot"><span>Tahap desa</span><b>${STG[si][0]}</b></div>`+(L.map(h=>`<div class="rw"><span>${h[1]} ${esc(h[2])}<small>${tg(h[0])}</small></span></div>`).join('')||'<small>Belum ada catatan.</small>')+'<small>Sejarah desa dicatat otomatis sejak warga pertama datang.</small>','his')}
/* ---------- generasi warga ---------- */
const NAMA_A=['Adi','Budi','Citra','Dewi','Eka','Fajar','Gita','Hadi','Indah','Joko','Kiki','Lina','Maya','Nanda','Oka','Putri','Rangga','Sari','Tono','Umar','Vina','Wawan','Yuni','Zaki'],GEN_GAP=36*3600e3,GEN_THN=3,GEN_DEWASA=18,GEN_MAXK=4;
const ageOf=c=>Math.max(0,(Date.now()-c.b)/864e5*GEN_THN),stageOf=a=>a<3?'bayi':a<13?'anak':a<18?'remaja':'dewasa',GK={};
const kidFam=key=>String(key).startsWith('kid-')?String(key).slice(4).split('k')[0]:'';
function genTick(){if(typeof S=='undefined'||!S||!S.vil)return;S.fam=S.fam||[];S.gen=S.gen||[];const now=Date.now(),used=new Set();S.fam.forEach(f=>{used.add(f.a);used.add(f.b)});
 const free=S.vil.filter(v=>!v.bani&&!v.me&&!used.has(v.key));
 if(S.pop>=6&&S.fam.length<Math.floor(S.vil.length/3)){outer:for(let i=0;i<free.length;i++)for(let j=i+1;j<free.length;j++){const a=free[i],b=free[j];if(kidFam(a.key)&&kidFam(a.key)==kidFam(b.key))continue;S.fam.push({id:'f'+(S.fam.length+1),a:a.key,an:a.name,b:b.key,bn:b.name,lb:now,k:0});hisAdd('f:'+S.fam.length,'💍','Keluarga baru: '+a.name+' & '+b.name,now);break outer}}
 for(const f of S.fam){let g=0;while(now-f.lb>=GEN_GAP&&f.k<GEN_MAXK&&g<4){f.lb+=GEN_GAP;f.k++;g++;const id=f.id+'k'+f.k,nm=NAMA_A[hash(id)%NAMA_A.length];S.gen.push({id,n:nm,f:f.id,b:f.lb});hisAdd('k:'+id,'👶','Lahir '+nm+', anak keluarga '+f.an+' & '+f.bn,f.lb)}if(f.k>=GEN_MAXK)f.lb=now}
 for(const c of S.gen.slice()){if(ageOf(c)>=GEN_DEWASA&&S.vil.length<MAKS_WARGA){S.gen.splice(S.gen.indexOf(c),1);const v=addVil(false,c.n,'kid-'+c.id,true,true);v.auto=1;hisAdd('a:'+c.id,'🎓',c.n+' tumbuh dewasa dan menjadi warga desa',now)}}
 genSync()}
function genSync(){if(typeof S=='undefined'||!S||!S.gen)return;const ids=new Set(S.gen.map(c=>c.id));for(const id in GK)if(!ids.has(id)){try{dyn.remove(GK[id].g)}catch(_){}delete GK[id]}
 for(const c of S.gen){if(GK[c.id])continue;try{const g=mkChar(mkLook('kid'+c.id,0)),h=hash(c.id);g.position.set(wx((N>>1)+(h%9)-4),0,wx((N>>1)+((h>>4)%9)-4));dyn.add(g);GK[c.id]={g,c,cx:g.position.x,cz:g.position.z,tx:g.position.x,tz:g.position.z,w:0}}catch(e){console.error(e)}}}
function genMove(){for(const id in GK){const k=GK[id];k.g.scale.setScalar(.42+.03*Math.min(ageOf(k.c),18));k.w-=.2;if(k.w<=0){k.w=1+Math.random()*3;const nx=k.cx+(Math.random()-.5)*6,nz=k.cz+(Math.random()-.5)*6,a=Math.floor(nx+H2),b=Math.floor(nz+H2);if(a>=0&&b>=0&&a<N&&b<N&&!blk[a][b]&&kind[a][b]!=3){k.tx=nx;k.tz=nz}}
 const dx=k.tx-k.g.position.x,dz=k.tz-k.g.position.z,d=Math.hypot(dx,dz);if(d>.05){const st=Math.min(d,.14);k.g.position.x+=dx/d*st;k.g.position.z+=dz/d*st;k.g.rotation.y=Math.atan2(dx,dz)}}}
function hmKeluarga(){const F=S.fam||[],G=S.gen||[],r=F.map(f=>{const ks=G.filter(c=>c.f==f.id);return`<div class="ms"><div><b>👨‍👩‍👧 Keluarga ${esc(f.an)} & ${esc(f.bn)}</b><small>${ks.length?ks.map(c=>{const a=ageOf(c);return esc(c.n)+' ('+Math.floor(a)+' th, '+stageOf(a)+')'}).join(', '):'Belum punya anak di rumah'}</small></div></div>`}).join('')||'<small>Belum ada keluarga. Keluarga terbentuk saat warga bertambah (minimal 6 warga).</small>';
 hmSub('👨‍👩‍👧 Keluarga & Generasi',`<div class="rw tot"><span>Keluarga</span><b>${F.length}</b></div><div class="rw tot"><span>Anak-anak desa</span><b>${G.length}</b></div>`+r+'<small>1 hari nyata = 3 tahun usia desa. Anak tumbuh menjadi warga dewasa pada usia 18 tahun dan bisa berkeluarga.</small>','kel')}
/* ---------- bursa tanah ---------- */
Object.assign(DEF,{kavling:{n:'Kavling Tanah',c:{},p:99,w:3,h:3,id:'kavling'}});SC.kavling=3;FNX.kavling=['🟩','Kavling tanah: bisa dibeli, dijual, atau disewakan untuk pembangunan.',0,'tanah'];
let LSK='free',LBT='';
MK.kavling=(g,i)=>{const st=LSK,c={free:0x6ec24a,own:0xe8a02a,sewa:0x4aa8e0}[st]||0x6ec24a;B(g,.96,.02,.96,0xd8d0bd,0,.01,0,1);B(g,.9,.03,.9,c,0,.03,0,1);for(const[x,z]of[[-.45,-.45],[.45,-.45],[-.45,.45],[.45,.45]])B(g,.04,.12,.04,0xffffff,x,.08,z,1);
 B(g,.03,.3,.03,0x7a5a3a,.4,.17,.4,1);B(g,.22,.14,.02,st=='free'?0x2f9a4a:st=='own'?0xd8322f:0x2f7fd0,.4,.3,.4,1);
 if(LBT=='warung'){B(g,.46,.26,.34,0xf1e3c8,-.12,.16,-.12);B(g,.5,.04,.38,0x7a5a3a,-.12,.31,-.12);for(let k=0;k<5;k++)B(g,.1,.03,.16,k%2?0xffffff:0xd8322f,-.34+k*.1,.27,.1,1)}
 else if(LBT=='kos'){B(g,.5,.28,.36,0xe8e6e1,-.12,.17,-.12);B(g,.42,.26,.3,0x5d6b78,-.12,.44,-.12);B(g,.54,.03,.4,0xcfd3d8,-.12,.58,-.12,1);for(const x of[-.28,-.12,.04])B(g,.08,.1,.02,WM,x,.2,.07,1)}
 else if(LBT=='kopi'){B(g,.44,.26,.34,0xd9c4a0,-.12,.16,-.12);B(g,.48,.04,.38,0x5a3a22,-.12,.31,-.12);for(let k=0;k<4;k++)B(g,.11,.03,.16,k%2?0xffffff:0x5a3a22,-.3+k*.12,.27,.1,1);B(g,.14,.08,.02,0x5a3a22,-.12,.37,.06,1);B(g,.05,.05,.05,0xffffff,-.12,.37,.075,1);B(g,.08,.1,.02,WM,-.26,.2,.07,1);B(g,.12,.07,.12,0x7a5a3a,.28,.06,-.22,1)}
 else if(LBT=='toko'){B(g,.5,.28,.36,0xeef3f8,-.12,.17,-.12);B(g,.54,.05,.4,0x2f7fd0,-.12,.33,-.12);B(g,.32,.07,.02,0xffe14d,-.12,.4,.07,1);B(g,.36,.12,.02,WM,-.12,.2,.07,1);B(g,.1,.1,.08,0xd8322f,.3,.05,-.28,1)}
 else if(LBT=='laundry'){B(g,.5,.26,.34,0xdff0fa,-.12,.16,-.12);B(g,.54,.04,.38,0x4aa8e0,-.12,.3,-.12);for(const x of[-.28,-.12,.04]){B(g,.1,.1,.02,0xffffff,x,.18,.07,1);B(g,.07,.07,.02,CRY,x,.18,.08,1)}B(g,.3,.06,.02,0x2f7fd0,-.12,.36,.07,1)}
 else if(LBT=='bengkel'){B(g,.54,.26,.36,0x9aa3ab,-.12,.16,-.12);B(g,.58,.04,.4,0x4a5560,-.12,.3,-.12);B(g,.26,.2,.02,0xe8a02a,-.12,.14,.07,1);for(let k=0;k<3;k++)B(g,.1,.04,.1,0x222222,.28,.03+k*.04,-.2,1);B(g,.22,.06,.02,0xd8322f,-.12,.36,.07,1)}
 else if(LBT=='kafe'){B(g,.52,.3,.36,0xf4ebd6,-.12,.18,-.12);B(g,.56,.04,.4,0xd8322f,-.12,.34,-.12);for(let k=0;k<5;k++)B(g,.1,.03,.16,k%2?0xffffff:0xd8322f,-.34+k*.1,.3,.1,1);B(g,.36,.14,.02,WM,-.12,.2,.07,1);for(const[x,z]of[[.3,.1],[.3,-.2]]){B(g,.12,.03,.12,0x7a5a3a,x,.1,z,1);B(g,.02,.1,.02,0x555555,x,.05,z,1);Rf(g,.1,.06,0x2f9a4a,x,.14,z)}}};
Object.assign(DEF,{tanahpribadi:{n:'Tanah Pribadi',c:{},p:0,w:4,h:4,id:'tanahpribadi',nb:1}});SC.tanahpribadi=4;
FNX.tanahpribadi=['🏡','Tanah pribadi pemegang KTW. Hanya pemiliknya yang boleh membangun rumah di sini.',0,'plot'];
MK.tanahpribadi=(g,i)=>{B(g,.99,.02,.99,0xd8d0bd,0,.01,0,1);B(g,.92,.03,.92,0x7ccf5a,0,.03,0,1);for(let k=0;k<4;k++)B(g,.12,.006,.12,0xcfc8b8,-.06,.048,.5-.1-k*.14,1);
 const post=(x,z)=>B(g,.03,.1,.03,0xffffff,x,.09,z,1);for(let k=-3;k<=3;k++){post(k*.14,-.46);if(Math.abs(k)>0)post(k*.14,.46);post(-.46,k*.14);post(.46,k*.14)}
 B(g,.92,.02,.014,0xffffff,0,.12,-.46,1);B(g,.014,.02,.92,0xffffff,-.46,.12,0,1);B(g,.014,.02,.92,0xffffff,.46,.12,0,1);B(g,.38,.02,.014,0xffffff,-.27,.12,.46,1);B(g,.38,.02,.014,0xffffff,.27,.12,.46,1);
 B(g,.03,.26,.03,0x7a5a3a,.3,.17,.36,1);B(g,.2,.12,.02,0xe8a02a,.3,.3,.36,1);B(g,.16,.02,.025,0xffffff,.3,.31,.37,1);B(g,.16,.02,.025,0xffffff,.3,.27,.37,1)};
const PLOT_MIN=0;
function plotRes(x,y,v){for(let i=0;i<4;i++)for(let j=0;j<4;j++){const a=x+i,b=y+j;if(a>=0&&b>=0&&a<N&&b<N)RES[a*N+b]=v}}
const plotOf=k=>S.bs.find(b=>b.t=='tanahpribadi'&&b.o==k),houseK=k=>S.bs.find(b=>b.t=='rumah'&&b.o==k);
function plotInit(){if(!OWNER||typeof S=='undefined'||!S||!S.bs)return;const keys=new Set((S.verif||[]).map(q=>keyU(q.u)));if(ME&&ME.ok)keys.add(keyU(ME.u));let n=0;
 for(const k of keys){if(!k||n>=4)continue;if(plotOf(k)||houseK(k))continue;const p=slot('tanahpribadi');if(!p)break;const b=addB('tanahpribadi',p[0],p[1],true);b.o=k;n++}
 if(n){log('🏡 '+n+' tanah pribadi baru dibagikan ke pemegang KTW','#9ff59a');try{save()}catch(_){}}}
function plotProses(r){const u=String(r.u||''),p=plotOf(u);if(!u)return[false,'Pengguna tidak dikenal',[]];if(!p)return[false,'Kamu belum punya tanah pribadi (butuh KTW terverifikasi)',[]];if(houseK(u))return[false,'Rumah sudah berdiri di tanahmu',[]];
 HLV=1;HVR=hash(u)%5;const b=addB('rumah',p.x+1,p.y+1,true);HLV=1;HVR=-1;b.o=u;b.lv=1;b.g.rotation.y=p.g.rotation.y;try{burst(b.g.position,0xffe14d)}catch(_){}return[true,'Rumah berdiri di tanahmu!',[]]}
function plotHtml(b){const me=ME?keyU(ME.u):'',mine=b.o==me,h=houseK(b.o),nm=esc(String(b.o||'').replace(/,/g,'.'));
 let x=`<div class="rw"><span>Pemilik</span><b>@${nm}</b></div><div class="rw"><span>Status</span><b>${h?'🏠 Rumah level '+(h.lv||1):'🌱 Tanah kosong'}</b></div>`;
 if(!h&&mine)x+='<button class="btn" onclick="plotAksi()">🏗️ Bangun Rumah (gratis)</button>';else if(!h)x+=`<small>🔒 Hanya @${nm} yang boleh membangun di tanah ini.</small>`;else if(mine)x+='<button class="btn" onclick="hm(0);rumahSaya()">🚪 Masuk rumahku</button>';return x}
function plotAksi(){if(!ME){toast('Daftar KTW dulu');return}const r={a:'rumah',l:'plot',u:keyU(ME.u),p:0,x:'',t:Date.now()};
 if(OWNER||!DBU()){const res=plotProses(r);toast((res[0]?'✅ ':'❌ ')+res[1]);try{save()}catch(_){}hm(0);return}
 fetch(DBU()+'/tanah_req.json',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(r)}).then(x2=>x2.json()).then(j=>{if(j&&j.name){ME.lq=ME.lq||[];ME.lq.push({id:j.name,p:0,t:Date.now()});meSave()}}).catch(()=>toast('Gagal mengirim, coba lagi'));toast('📨 Permintaan dikirim. Diproses desa (maks. 10 menit).');hm(0)}
function hmPlot(){if(!ME){kartu(1);return}const k=keyU(ME.u),p=plotOf(k),h=houseK(k);let x;
 if(h)x=`<div class="rw tot"><span>🏠 Rumahmu</span><b>Level ${h.lv||1}</b></div><button class="btn" onclick="hm(0);rumahSaya()">🚪 Masuk rumah</button><button onclick="lihatLot(${h.x},${h.y})">📍 Lihat di peta</button>`;
 else if(p)x=`<div class="rw tot"><span>🌱 Tanah pribadimu</span><b>4×4 petak</b></div><button class="btn" onclick="plotAksi()">🏗️ Bangun Rumah (gratis)</button><button onclick="lihatLot(${p.x},${p.y})">📍 Lihat di peta</button><small>Hanya kamu yang boleh membangun di tanah ini.</small>`;
 else x=ME.ok?'<small>🏗️ Tanah pribadimu sedang disiapkan desa (maks. 10 menit). Buka lagi nanti.</small>':'<small>🪪 Tanah pribadi dibagikan setelah KTW kamu diverifikasi Pak Bani.</small>';
 hmSub('🏡 Tanah Pribadi',x,'plot')}
const lotId=b=>b.x+'_'+b.y,lotPrice=b=>{const d=Math.hypot(b.x-N/2,b.y-N/2);return Math.max(30000,Math.round(((75-d)*3500+30000)/1000)*1000)},BANG={warung:[100000,3000,'Warung Pribadi'],kopi:[150000,4500,'Kedai Kopi'],toko:[200000,5500,'Toko Kelontong'],laundry:[180000,5000,'Laundry Kilat'],kos:[250000,6000,'Rumah Kos'],bengkel:[300000,8000,'Bengkel Motor'],kafe:[400000,11000,'Kafe & Resto']};
const lotSt=L=>L.rb?'sewa':L.o?'own':'free';
function landSkin(b){const L=S.land&&S.land[lotId(b)];if(!L)return;LSK=lotSt(L);LBT=L.bt||'';const g=new THREE.Group();MK.kavling(g,0);LSK='free';LBT='';merge(g);g.scale.set(b.sc,b.sc,b.sc);g.position.copy(b.g.position);g.rotation.y=0;dyn.remove(b.g);dyn.add(g);b.g=g}
function landTerap(){S.bs.filter(b=>b.t=='kavling').forEach(b=>{const L=S.land&&S.land[lotId(b)];if(!L)return;const k=lotSt(L)+'|'+(L.bt||'');if(b.sk!==k){b.sk=k;try{landSkin(b)}catch(e){console.error(e)}}})}
function landInit(){if(!OWNER||typeof S=='undefined'||!S||!S.bs)return;S.land=S.land||{};const lots=S.bs.filter(b=>b.t=='kavling').length,want=Math.min(40,S.pop>=3?6+Math.floor(S.pop/3):0);if(lots>=want||S.noKav)return;let n=0;
 while(lots+n<want&&n<4){const p=slot('kavling');if(!p){S.noKav=1;break}const b=addB('kavling',p[0],p[1],true);b.sk='free|';S.land[p[0]+'_'+p[1]]={o:'',pr:0,rt:0,rb:'',ru:0,bt:''};n++}if(n){log('🟩 '+n+' kavling tanah baru dibuka','#9ff59a');try{save()}catch(_){}}}
function landProses(r){if(r.a=='rumah')return plotProses(r);const b=S.bs.find(x=>x.t=='kavling'&&lotId(x)==r.l),L=S.land&&S.land[r.l],u=r.u,now=Date.now(),cr=[];if(!b||!L)return[false,'Kavling tidak ditemukan',cr];const kas=n=>{S.kas+=Math.round(n/KAS_RP)},p=+r.p||0;
 if(r.a=='beli'){if(!L.o){const h=lotPrice(b);if(p<h)return[false,'Harga berubah, coba lagi',cr];L.o=u;L.pr=0;kas(h);return[true,'Kavling dibeli!',cr]}if(!(L.pr>0)||L.o==u)return[false,'Kavling tidak dijual',cr];if(p<L.pr)return[false,'Harga berubah',cr];cr.push({u:L.o,a:Math.floor(L.pr*.95),m:'Penjualan tanah'});kas(L.pr*.05);L.o=u;L.pr=0;L.rt=0;L.rb='';L.ru=0;return[true,'Kavling dibeli!',cr]}
 if(r.a=='jual'){if(L.o!=u)return[false,'Bukan kavlingmu',cr];L.pr=Math.max(0,Math.min(1e9,p));return[true,L.pr?'Kavling dijual':'Penjualan dibatalkan',cr]}
 if(r.a=='sewakan'){if(L.o!=u)return[false,'Bukan kavlingmu',cr];L.rt=Math.max(0,Math.min(1e7,p));return[true,L.rt?'Kavling disewakan':'Penyewaan dibatalkan',cr]}
 if(r.a=='sewa'){if(!(L.rt>0)||L.rb||L.o==u||!L.o)return[false,'Tidak bisa disewa',cr];if(p<L.rt*7)return[false,'Harga berubah',cr];L.rb=u;L.ru=now+7*864e5;cr.push({u:L.o,a:Math.floor(L.rt*7*.9),m:'Sewa tanah 7 hari'});kas(L.rt*7*.1);return[true,'Disewa 7 hari',cr]}
 if(r.a=='bangun'){const o=(L.rb||L.o)==u,d=BANG[r.x];if(!o||L.bt||!d)return[false,'Tidak bisa membangun',cr];if(p<d[0])return[false,'Biaya kurang',cr];L.bt=r.x;kas(d[0]);return[true,d[2]+' berdiri!',cr]}
 return[false,'Permintaan tidak dikenal',cr]}
function landKredit(list){for(const c of list||[]){if(ME&&keyU(ME.u)==c.u)swAdd(c.a,c.m);else if(DBU())fetch(DBU()+'/ledger/'+encodeURIComponent(c.u)+'.json',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({a:c.a,m:c.m,t:Date.now()})}).catch(()=>{})}}
function landExpire(){if(!S.land)return;const n=Date.now();for(const k in S.land){const L=S.land[k];if(L.rb&&n>L.ru){L.rb='';L.ru=0}}}
let ltT=-1e9;
async function landTarik(){if(!OWNER||typeof S=='undefined'||!S||!S.bs)return;landExpire();const db=DBU();if(db&&performance.now()-ltT>=60000){ltT=performance.now();const d=await dbGet('/tanah_req.json?orderBy=%22%24key%22&limitToLast=60');if(d&&typeof d=='object'){S.lr=S.lr||{};for(const id of Object.keys(d).sort()){if(S.lr[id])continue;S.lr[id]=Date.now();const r=d[id]||{};let res;try{res=landProses(r)}catch(e){res=[false,'Galat',[]]}landKredit(res[2]);dbPut('/tanah_res/'+id,{ok:res[0]?1:0,m:res[1],t:Date.now()})}const lim=Date.now()-3*864e5;for(const k in S.lr)if(S.lr[k]<lim)delete S.lr[k]}}landTerap()}
async function landRes(){if(!ME||!DBU()||!ME.lq||!ME.lq.length)return;const rest=[];for(const q of ME.lq){const r=await dbGet('/tanah_res/'+q.id+'.json');if(r&&typeof r=='object'){if(!r.ok&&q.p){swAdd(q.p,'Pengembalian: '+(r.m||'ditolak'))}toast((r.ok?'✅ ':'❌ ')+(r.m||''))}else if(Date.now()-q.t<2*864e5)rest.push(q)}ME.lq=rest;meSave()}
let ldT=-1e9;
async function ledgerTarik(){if(!ME||!DBU())return;const d=await dbGet('/ledger/'+encodeURIComponent(keyU(ME.u))+'.json');if(!d||typeof d!='object')return;ME.lg=ME.lg||[];let tot=0;for(const id of Object.keys(d)){if(ME.lg.includes(id))continue;const e=d[id],a=Math.round(+e.a||0);if(a>0&&a<=5e8){swAdd(a,e.m||'Pendapatan tanah');tot+=a}ME.lg.push(id)}if(ME.lg.length>80)ME.lg=ME.lg.slice(-80);meSave();if(tot)toast('💰 Pendapatan tanah +'+rp(tot))}
function sewaHarian(n){return}   // diganti pendapatan per jam (usahaAmbil)
function sewaHarianLama(n){if(!ME||typeof S=='undefined'||!S||!S.land)return;const u=keyU(ME.u);let t=0;for(const k in S.land){const L=S.land[k];if(L.bt&&(L.rb||L.o)==u)t+=BANG[L.bt][1]*n}if(t>0){swAdd(t,'Pendapatan usaha di kavling');setTimeout(()=>toast('🏪 Pendapatan usaha +'+rp(t)),3500)}}
/* pendapatan usaha: menumpuk tiap jam selama kavling beroperasi (maks. 24 jam), ketuk Ambil untuk memasukkan ke saldo SWP */
function usahaRate(){if(!ME||typeof S=='undefined'||!S||!S.land)return 0;const u=keyU(ME.u);let t=0;for(const k in S.land){const L=S.land[k];if(L.bt&&BANG[L.bt]&&(L.rb||L.o)==u)t+=BANG[L.bt][1]}return t}
function usahaTumpuk(){const r=usahaRate();if(!r)return 0;const now=Date.now();if(!ME.uc||ME.uc>now)ME.uc=now;return Math.round(r/24*Math.min(24,(now-ME.uc)/36e5))}
function usahaAmbil(){if(!ME)return;const a=usahaTumpuk();if(a<=0){toast('Belum ada pendapatan yang bisa diambil');return}swAdd(a,'Pendapatan usaha kavling');ME.uc=Date.now();meSave();toast('💰 Pendapatan usaha +'+rp(a));try{if(bangunanTap.cur&&HM.scr=='bg')bgPanel(bangunanTap.cur);else if(HM.scr=='tanah')hmTanah()}catch(_){}}
function landAksi(a,x){if(!ME){toast('Daftar KTW dulu');return}const b=bangunanTap.cur;if(!b||b.t!='kavling'||!S.land)return;const L=S.land[lotId(b)];if(!L)return;let p=0;
 if(a=='beli')p=L.o?L.pr:lotPrice(b);else if(a=='jual'||a=='sewakan')p=Math.max(0,Math.round(+($('lp')&&$('lp').value)||0));else if(a=='sewa')p=L.rt*7;else if(a=='bangun')p=(BANG[x]||[0])[0];
 const esk=(a=='beli'||a=='sewa'||a=='bangun');if(esk){if((ME.sw|0)<p){toast('Saldo kurang. Butuh '+rp(p));return}swAdd(-p,'Tanah: '+a)}
 const r={a,l:lotId(b),u:keyU(ME.u),p,x:x||'',t:Date.now()};
 if(OWNER||!DBU()){const res=landProses(r);if(!res[0]&&esk&&p)swAdd(p,'Pengembalian tanah');toast((res[0]?'✅ ':'❌ ')+res[1]);landKredit(res[2]);landTerap();try{save()}catch(_){}bgPanel(b);return}
 fetch(DBU()+'/tanah_req.json',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(r)}).then(x2=>x2.json()).then(j=>{if(j&&j.name){ME.lq=ME.lq||[];ME.lq.push({id:j.name,p:esk?p:0,t:Date.now()});meSave()}}).catch(()=>{if(esk&&p)swAdd(p,'Pengembalian tanah (gagal kirim)')});toast('📨 Permintaan dikirim. Diproses desa (maks. 10 menit).');bgPanel(b)}
function landHtml(b){const L=S.land&&S.land[lotId(b)];if(!L)return'<small>Data kavling belum tersedia.</small>';const me=ME?keyU(ME.u):'',mine=L.o==me,occ=(L.rb||L.o)==me;let h='';const st=L.rb?'🔵 Disewa @'+esc(L.rb.replace(/,/g,'.')):L.o?'🟠 Milik @'+esc(L.o.replace(/,/g,'.')):'🟢 Tersedia dari desa';
 h+=`<div class="rw"><span>Status</span><b style="font-size:12px">${st}</b></div>`;if(L.bt&&BANG[L.bt]){h+=`<div class="rw"><span>Usaha</span><b>${BANG[L.bt][2]} (+${rp(BANG[L.bt][1])}/hari)</b></div>`;if(occ){const tk=usahaTumpuk();h+=`<div class="rw tot"><span>Pendapatan menumpuk<small>bertambah tiap jam, maks 24 jam</small></span><b>${rp(tk)}</b></div><button class="btn" ${tk>0?'':'disabled'} onclick="usahaAmbil()">💰 Ambil pendapatan</button>`}}
 if(!L.o)h+=`<div class="rw tot"><span>Harga</span><b>${rp(lotPrice(b))}</b></div><button class="btn" onclick="landAksi('beli')">🛒 Beli kavling</button>`;
 else if(!mine&&L.pr>0)h+=`<div class="rw tot"><span>Dijual</span><b>${rp(L.pr)}</b></div><button class="btn" onclick="landAksi('beli')">🛒 Beli dari pemilik</button>`;
 if(L.o&&!mine&&L.rt>0&&!L.rb)h+=`<div class="rw tot"><span>Sewa 7 hari</span><b>${rp(L.rt*7)}</b></div><button class="btn" onclick="landAksi('sewa')">🔑 Sewa (${rp(L.rt)}/hari)</button>`;
 if(mine){h+=`<input id="lp" type="number" min="0" placeholder="Isi harga (Rp), 0 = batalkan"><div class="g2"><button onclick="landAksi('jual')">🏷️ Jual</button><button onclick="landAksi('sewakan')">🔑 Sewakan/hari</button></div><small>Dijual: ${rp(L.pr)} • Sewa: ${rp(L.rt)}/hari. Penjualan kena pajak desa 5%, sewa 10%.</small>`}
 if(occ&&!L.bt)h+=`<b>Bangun di kavling</b><div class="g2">${Object.entries(BANG).map(([k,d])=>`<button onclick="landAksi('bangun','${k}')">${d[2]}<br><small>${rp(d[0])} • +${rp(d[1])}/hari</small></button>`).join('')}</div>`;
 return h}
function hmTanah(){const me=ME?keyU(ME.u):'',ls=S.bs.filter(b=>b.t=='kavling').sort((a,b)=>Math.hypot(a.x-N/2,a.y-N/2)-Math.hypot(b.x-N/2,b.y-N/2)),mine=ls.filter(b=>{const L=S.land&&S.land[lotId(b)];return L&&(L.o==me||L.rb==me)}).length;
 const r=ls.map(b=>{const L=S.land&&S.land[lotId(b)]||{};const t=L.rb?'🔵 Disewa':L.o?(L.pr>0?'🟠 Dijual '+rp(L.pr):'🟠 Dimiliki'):'🟢 '+rp(lotPrice(b));return`<div class="rw"><span>${t}${L.bt?' • '+BANG[L.bt][2]:''}<small>Kavling ${b.x},${b.y}</small></span><button onclick="lihatLot(${b.x},${b.y})">Lihat</button></div>`}).join('')||'<small>Belum ada kavling. Kavling dibuka saat warga bertambah (minimal 3 warga).</small>';
 hmSub('🟩 Bursa Tanah',`<div class="rw tot"><span>Kavlingmu</span><b>${mine}</b></div>`+(usahaRate()?`<div class="rw"><span>Pendapatan usaha<small>${rp(usahaRate())}/hari dari semua usahamu</small></span><b>${rp(usahaTumpuk())}</b></div><button class="btn" onclick="usahaAmbil()">💰 Ambil pendapatan</button>`:'')+r+'<small>Ketuk kavling di kota untuk beli, jual, sewakan, atau membangun usaha.</small>','tanah')}
function lihatLot(x,y){hm(0);if(camMode)setCam(0);follow=false;auto=false;tg.x=wx(x+1);tg.z=wx(y+1)}
/* ====================== v4.4 • WARGA BERTEMU (kehadiran real-time), TAMU RUMAH, RUANG 3D MASJID & GEREJA ====================== */
const TAMU_MAX=5;let PIN='',PRES={},hdT=-1e9,hpT=-1e9;
const keyOf=v=>keyU(v.key||v.name);
async function hadirKirim(force){if(!ME||!DBU()||!ME.v||typeof S=='undefined'||!S||!S.vil.includes(ME.v))return;const n=performance.now();if(!force&&n-hdT<4000)return;hdT=n;const p=ME.v.g.position;
 dbPut('/hadir/'+keyU(ME.u),{x:+p.x.toFixed(2),z:+p.z.toFixed(2),r:+ME.v.g.rotation.y.toFixed(2),t:Date.now(),n:String(nmShow()).slice(0,24),in:PIN||'',j:ME.jb?1:0,sk:ME.sk||'',sv:ME.sv||'',pe:(typeof prmPe=='function'?prmPe():''),gr:(typeof kGrStr=='function'?kGrStr():'')})}
function hadirTerap(k,e){const nm=k.replace(/,/g,'.');let v=S.vil.find(q=>keyOf(q)==k);if(!v&&S.vil.length<MAKS_WARGA){try{v=addVil(false,e.n||nm,nm,true,true);v.named=1;S.names.add(nm.toLowerCase())}catch(_){}}if(!v||v.bani||v.me)return;
 try{if((e.sk||'')!==(v.skid||''))charSwapRemote(v,e.sk||'',e.sv||'')}catch(_){}
 v.pes=String(e.pe||'').slice(0,150);if(typeof kGrTerap=='function')kGrTerap(v,e);v.rem=1;v.rt=Date.now();v.rx=+e.x||0;v.rz=+e.z||0;if(e.in){v.inside=true;v.insideT=Infinity;v.g.visible=false}else if(v.inside&&v.insideT===Infinity){v.inside=false;v.g.visible=true}}
async function hadirTarik(force){if(!DBU()||typeof S=='undefined'||!S||!S.vil)return;const n=performance.now();if(!force&&n-hpT<4000)return;hpT=n;const d=await dbGet('/hadir.json');if(!d||typeof d!='object')return;const now=Date.now(),me=ME?keyU(ME.u):'';PRES={};
 for(const k of Object.keys(d)){const e=d[k];if(!e||k==me||now-(+e.t||0)>25000)continue;PRES[k]=e;try{hadirTerap(k,e)}catch(_){}}
 S.vil.forEach(v=>{if(v.rem&&!PRES[keyOf(v)]){v.rem=0;if(v.inside&&v.insideT===Infinity){v.inside=false;v.g.visible=true}}});if(HR&&HOUSE)rumahTamuRef()}
const tamuDi=(id,except)=>Object.keys(PRES).filter(k=>PRES[k].in==id&&k!=except);
async function tamuOk(b){if(DBU())await hadirTarik(true);const id='h:'+lotId(b),n=tamuDi(id,b.o).length;if(n>=TAMU_MAX){toast('🚪 Rumah penuh (maksimal '+TAMU_MAX+' tamu)');return false}return true}
function rumahTamuRef(){if(!HR||!HOUSE)return;const id=HOUSE.bid||('h:'+HOUSE.x+'_'+HOUSE.y),ls=tamuDi(id);HR.tm=HR.tm||{};
 ls.forEach((k,i)=>{if(!HR.tm[k]){try{const ch=mkChar(mkLook(k,0));ch.scale.setScalar(2.1);const a=i*1.3+.6;ch.position.set(-1.3+Math.cos(a)*1.3,FLR,.5+Math.sin(a)*1.2);ch.rotation.y=Math.PI/4;HR.s.add(ch);HR.tm[k]=ch}catch(_){}}});
 for(const k in HR.tm)if(!ls.includes(k)){HR.s.remove(HR.tm[k]);delete HR.tm[k]}
 const t=$('hsi');if(t)t.textContent=((ROOMS[HOUSE.room]||{}).tx||'')+(ls.length?'  Pemain di dalam: '+ls.map(k=>k.replace(/,/g,'.')).join(', '):'')}
/* ---------- ruang 3D masjid & gereja ---------- */
Object.assign(ROOMS,{masjid:{n:'Ruang Sholat',ic:'🕌',tx:'Ruang sholat masjid dengan mihrab, mimbar, dan shaf. Geser untuk memutar sudut pandang.'},gereja:{n:'Ruang Ibadah',ic:'⛪',tx:'Ruang ibadah gereja dengan altar, salib, dan bangku. Geser untuk memutar sudut pandang.'}});
ROOMB.masjid=g=>{shell(g,[0xd9d4c4,0xcfc9b8],0xe6e2d6,0xc9c4b2);
 bb(g,1.2,2.2,.12,0x2f7a5a,0,FLR,-2.44);bb(g,.9,1.9,.06,0x1f5a42,0,.14,-2.4);bb(g,1.3,.12,.14,0xd8b04a,0,2.3,-2.43);bb(g,.14,2.2,.14,0xd8b04a,-.65,FLR,-2.43);bb(g,.14,2.2,.14,0xd8b04a,.65,FLR,-2.43);
 bb(g,.7,.5,.9,0x6b5a40,-1.8,FLR,-2.0);bb(g,.7,.5,.5,0x6b5a40,-1.8,.5,-2.2);bb(g,.7,1.0,.1,0x6b5a40,-1.8,.5,-2.38);
 for(let r=0;r<5;r++)bb(g,3.6,.025,.3,r%2?0x2f7a5a:0x3f8f6a,.1,FLR,-1.2+r*.62);
 for(const x of[-1.9,1.9])for(const z of[-.6,1.4])bb(g,.28,2.8,.28,0xf1ede2,x,FLR,z);
 B(g,.8,.1,.8,ILM,0,2.7,.2,1);B(g,.06,.4,.06,0x555555,0,2.45,.2,1);
 win(g,-2.47,1.7,.2,1.2,1.3,1,0x2f7a5a);win(g,-2.47,1.7,-1.4,1.0,1.2,1,0x2f7a5a);
 bb(g,.4,1.5,1.2,0x6b5a40,-2.25,FLR,1.5);for(let i=0;i<4;i++)bb(g,.04,.3,.9,[0x2f7a5a,0xd8b04a,0x1f5a42,0xe6e2d6][i],-2.0,.2+i*.4,1.5);
 plant(g,2.1,2.0,1.1);bb(g,1.0,.02,.6,0xd8d2c0,0,FLR,2.2)};
ROOMB.gereja=g=>{shell(g,[0x9a8e80,0x8f8374],0xe3dfd4,0xd0cabc);
 bb(g,2.4,.25,1.0,0x7a6a5a,0,FLR,-2.0);bb(g,1.2,.9,.5,0xe6e2d6,0,.25,-2.2);bb(g,.14,1.5,.1,0xd8b04a,0,1.2,-2.44);bb(g,.7,.14,.1,0xd8b04a,0,2.0,-2.44);
 for(const x of[-.8,.8]){bb(g,.1,.4,.1,0xe6e2d6,x,.29,-1.9);B(g,.1,.14,.1,ILM,x,.78,-1.9,1)}
 bb(g,.7,.02,3.8,0x8a2f3a,0,FLR,.2);
 for(let r=0;r<4;r++)for(const x of[-1.5,1.5]){bb(g,1.3,.35,.4,0x6b5a40,x,FLR,-.9+r*.85);bb(g,1.3,.5,.08,0x6b5a40,x,.35,-1.08+r*.85)}
 for(const[z,c]of[[-1.4,0xd8322f],[.2,0x2f7fd0],[1.6,0xe8a02a]]){win(g,-2.47,1.8,z,.9,1.4,1,0xd6dade);B(g,.04,.5,.4,c,-2.42,1.8,z,1)}
 plant(g,2.1,-1.9,1.2);plant(g,-2.1,2.0,1.0);B(g,.8,.1,.8,ILM,0,2.7,.2,1);B(g,.06,.4,.06,0x555555,0,2.45,.2,1)};
async function ruangBuka(b){if(HR||HOUSE)return;if(DBU())await hadirTarik(true);const id='b:'+lotId(b),f=FNX[b.t]||[],cap=Math.round((f[2]||60)*(1+(b.rn|0)*.25));if(tamuDi(id).length>=cap){toast('🚪 '+DEF[b.t].n+' penuh (kapasitas '+cap+')');return}
 HOUSE={x:b.x,y:b.y,own:false,lv:1,room:b.t,bt:b.t,bid:id,cap,v:null};PIN=id;hadirKirim(true);const m=$('hs');m.classList.add('open');
 m.innerHTML=`<div class="box"><div class="hh"><b>${f[0]||'🏛️'} ${DEF[b.t].n}</b><button class="x" onclick="rumahTutup()">✕</button></div><div id="hcv"></div><small id="hsi"></small><div id="hup"></div><button class="btn" onclick="bgAksi('ibadah')">🙏 Beribadah</button><button class="gr" onclick="rumahTutup()">🚪 Keluar</button></div>`;setTimeout(rumahInit,40);rumahInfo()}
/* ---------- kota tetap berjalan saat Pak Bani / pemain offline (simulasi "menyusul") ----------
   Saat kota dibuka (oleh Pak Bani maupun penonton), game menghitung waktu sejak simpanan terakhir (maks OFF_MAX_JAM jam):
   pekerja menambah sumber daya & kas, ladang/pasar berproduksi, dan warga membangun bangunan berikutnya selama bahan cukup.
   Hasilnya sama untuk semua orang (acak dikunci dengan waktu simpanan). Pak Bani menyimpan hasilnya saat membuka game. */
const OFF_MAX_JAM=24,OFF_MIN=90,OFF_G=30,OFF_P=20,OFF_BUILD=90,OFF_EFF=.2,OFF_UANG_JAM=1000;   // maks jam • minimal detik • detik per siklus (pengumpul / pekerja bangunan) • detik per bangunan • efisiensi kerja saat offline (0.2 = 20% dari kecepatan saat game dibuka)
let OFF_LAST=0;
function seeded(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function offBuild(){if(S.bs.some(b=>b.st!='done'))return 0;const T=target();if(!T)return 0;const tp=T[0],src=T[1],d=DEF[tp];if(!aff(d))return 0;const pos=slot(tp);
 const adv=()=>{if(src=='pri')S.pri.shift();else if(src=='p')S.pi++;else if(src=='l')S.li+=T[2]+1};if(!pos){if(src=='b')S.noBalai=1;if(src=='f')S['no_'+tp]=1;adv();return 0}
 Object.entries(d.c).forEach(([k,v])=>k=='kas'?S.kas-=v:S.res[k]-=v);addB(tp,pos[0],pos[1],true);adv();return 1}
const fmtDur=s=>{const j=Math.floor(s/3600),m=Math.floor(s%3600/60);return j?j+' jam '+(m?m+' menit':''):m+' menit'};
function offlineCatch(ts){if(!ts||typeof S=='undefined'||!S)return;let sec=(Date.now()-ts)/1000;if(!(sec>=OFF_MIN))return;if(sec>OFF_MAX_JAM*3600)sec=OFF_MAX_JAM*3600;
 const rnd=Math.random,r0=Object.assign({},S.res),k0=S.kas;let built=0,lastB=-1e9;Math.random=seeded(ts%2147483647);
 try{const STEP=30;for(let t=0;t<sec;t+=STEP){if((t/STEP|0)%2==0)balance();const dt=Math.min(STEP,sec-t),dn=new Set(S.bs.filter(b=>b.st=='done').map(b=>b.t));
  S.vil.forEach(v=>{const J=v.occ&&JOBS[v.occ];if(!J)return;if(J.r){if(!(NODE[J.r]&&NODE[J.r].length))return;S.res[J.r]+=dt/OFF_G*OFF_EFF*CARRY}});
  for(let q=0;q<dt;q+=5)produce(Math.min(5,dt-q)*OFF_EFF);
  if(t-lastB>=OFF_BUILD){const n=offBuild();if(n){built+=n;lastB=t}}}
 }catch(e){console.error('offline',e)}finally{Math.random=rnd}
 for(const k in S.res)S.res[k]=Math.floor(S.res[k]);S.kas=Math.floor(S.kas);
 const gain=Object.keys(S.res).map(k=>[k,S.res[k]-(r0[k]|0)]).filter(x=>x[1]>0).map(x=>(RI[x[0]]||x[0])+' +'+x[1]).join('  '),dk=S.kas-k0;
 const msg=`🌙 Selama ditinggal ${fmtDur(sec)}: ${gain||'sumber daya tetap'}${dk>0?'  💰 +'+dk:''}${built?'  🏗️ '+built+' bangunan baru':''}`;
 log(msg,'#9ff59a');if(OFF_LAST!=ts){OFF_LAST=ts;setTimeout(()=>toast(msg),1500)}
 if(OWNER){try{save()}catch(_){}}}

/* ---------- pemain offline: gaji masuk ke saldo SWP pemain itu sendiri (bukan Kas Desa) ----------
   Kalau karakter pemain punya pekerjaan, selama pemain tidak membuka game (maks OFF_MAX_JAM jam) ia dibayar OFF_UANG_JAM Rupiah per jam,
   dikali bonus level dan pengali pekerjaan. Kas Desa hanya bertambah dari pajak harian. */
function meOffline(){if(!ME)return;const n=Date.now();if(!ME.se){ME.se=n;meSave();return}let sec=(n-ME.se)/1000;ME.se=n;if(!(sec>=OFF_MIN)){return}if(sec>OFF_MAX_JAM*3600)sec=OFF_MAX_JAM*3600;
 const j=ME.jb&&WK[ME.jb];if(!j)return;const L=lvl(),gain=Math.round(sec/3600*OFF_UANG_JAM*(1+(L-1)*.03)*(j.pm||1)/100)*100;if(gain<=0)return;
 swAdd(gain,'Gaji kerja saat offline ('+fmtDur(sec)+')');setTimeout(()=>toast('🌙 Kamu offline '+fmtDur(sec)+': gaji +'+rp(gain)+' masuk ke saldo SWP'),2500)}
addEventListener('pagehide',()=>{if(ME){ME.se=Date.now();meSave()}});try{document.addEventListener('visibilitychange',()=>{if(document.hidden&&ME){ME.se=Date.now();meSave()}})}catch(_){}
/* ====================== v5.0 • TAHAP A+B: perbaikan, alun-alun pusat, monumen, tugu, masjid & gereja besar, agama, menu Presiden ====================== */
const HROOMS=['tidur','tamu','dapur','mandi'];
const AGAMA={islam:['Islam','masjid'],kristen:['Kristen','gereja'],katolik:['Katolik','gereja'],hindu:['Hindu',''],buddha:['Buddha',''],konghucu:['Konghucu','']};
function agamaSet(k){if(!ME||!AGAMA[k])return;ME.ag=k;meSave();toast('🙏 Agama: '+AGAMA[k][0]);hmSet()}
function ibadahOk(){const b=bangunanTap.cur;if(!b||!ME)return true;const a=ME.ag;if(!a){toast('Pilih agamamu dulu di 🪪 → Pengaturan');return false}const tp=AGAMA[a][1];if(!tp){toast('Belum ada rumah ibadah untuk agama '+AGAMA[a][0]+' di desa ini');return false}if(tp!=b.t){toast('Ini '+DEF[b.t].n+'. Rumah ibadahmu: '+DEF[tp].n);return false}return true}
const AKSI_MSG=(k,c)=>({ibadah:'🙏 Ibadah selesai. +'+c[2]+' EXP',olahraga:'💪 Olahraga selesai. +'+c[2]+' EXP',duduk:'🪑 Duduk santai di alun-alun. +'+c[2]+' EXP',main:'🎠 Bermain di taman bermain. +'+c[2]+' EXP',univ:'🎓 Kuliah selesai. Pendidikan '+(ME.edu|0)+'/100'})[k]||'📖 Belajar selesai. Pendidikan '+(ME.edu|0)+'/100';
Object.assign(CDN,{duduk:[600,'Duduk',3,0],main:[600,'Bermain',6,0]});
/* ---------- alun-alun pusat (monumen supporter di tengah), tugu, taman bermain ---------- */
Object.assign(DEF,{pusat:{n:'Alun-alun Pulau Langit',c:{},p:0,w:12,h:12,id:'pusat',nb:1}});SC.pusat=12;
FNX.pusat=['⛲','Alun-alun pusat kota: duduk santai, bermain di taman bermain, dan lihat Monumen Supporter di dekat Tugu Pulau Langit.',300,'pusat'];
['alunalun','monumen','tugu'].forEach(t=>{const i=FACS.indexOf(t);if(i>=0)FACS.splice(i,1)});
/* isi alun-alun (koordinat petak lokal 0..11). Tugu 2x2 persis di tengah (5,5); Monumen Supporter 2x2 di (8,2); jalur silang di kolom/baris 5-6 dibiarkan kosong */
const PZ0=Math.round(CX-5.5),PZ={tree:[[1,1],[10,1],[1,10],[10,10],[2,3],[9,8]],bench:[[4,1,0],[7,1,0],[4,10,2],[7,10,2],[1,4,1],[1,7,1],[10,4,3],[10,7,3]],lamp:[[4,4],[7,4],[4,7],[7,7]],play:[[2,8],[3,8],[3,9]]};
const PZ_TUGU=[PZ0+5,PZ0+5],PZ_MON=[PZ0+8,PZ0+2];
function pusatBlok(x,y){for(const k of['tree','bench','lamp','play'])PZ[k].forEach(c=>{const a=x+c[0],b=y+c[1];if(a>=0&&b>=0&&a<N&&b<N)blk[a][b]=1})}   // lantai alun-alun bisa dilewati; hanya objek padat (pohon, bangku, lampu, mainan, tugu, monumen)
const BENCH_OCC=[];
const benchWorld=i=>{const c=PZ.bench[i];return[wx(PZ0+c[0]),wx(PZ0+c[1])]};
const benchRot=i=>[0,Math.PI/2,Math.PI,-Math.PI/2][PZ.bench[i][2]];
function benchAccess(i){const[cx,cy]=PZ.bench[i],d=[cx,11-cx,cy,11-cy],m=Math.min(...d),k=d.indexOf(m);return k==0?[PZ0-1,PZ0+cy]:k==1?[PZ0+12,PZ0+cy]:k==2?[PZ0+cx,PZ0-1]:[PZ0+cx,PZ0+12]}
function plazaPush(p){const cx=cellOf(p.x),cy=cellOf(p.z);if(!inPlaza(cx,cy))return;if(Math.abs(p.x)>=Math.abs(p.z))p.x=(p.x<0?-1:1)*6.6;else p.z=(p.z<0?-1:1)*6.6}
function benchPilih(v){if(v.g.userData.lift)return false;if(!S.bs.some(b=>b.t=='pusat'&&b.st=='done'))return false;const fr=[];PZ.bench.forEach((_,i)=>{const o=BENCH_OCC[i];if(!o||!S.vil.includes(o)||o.bench!==i)fr.push(i)});if(!fr.length)return false;const i=fr[Math.random()*fr.length|0],a=benchAccess(i);if(blk[a[0]]&&blk[a[0]][a[1]])return false;if(!goTo(v,a[0],a[1]))return false;BENCH_OCC[i]=v;v.bench=i;v.act='bench';return true}
MK.pusat=(g,i)=>{const U=c=>(c+.5)/12-.5,q=1/12;
 B(g,1,.012,1,0xc7b898,0,.006,0,1);
 for(let a=0;a<12;a++)for(let b=0;b<12;b++)if((a+b)%2)B(g,q,.004,q,0xb5a584,U(a),.014,U(b),1);
 B(g,.64,.006,.64,0x9a8f78,0,.018,0,1);B(g,.58,.006,.58,0xdccfae,0,.022,0,1);B(g,.4,.006,.4,0xb7a77f,0,.026,0,1);
 B(g,.92,.004,.045,0xd8b04a,0,.03,0,1);B(g,.045,.004,.92,0xd8b04a,0,.03,0,1);
 for(const s of[-1,1]){B(g,1,.02,.014,0x8a8472,0,.01,s*.493,1);B(g,.014,.02,1,0x8a8472,s*.493,.01,0,1)}
 PZ.tree.forEach(([a,b])=>{B(g,.1,.012,.1,0x6a5a42,U(a),.008,U(b),1);B(g,.02,.07,.02,0x6b4a2a,U(a),.04,U(b),1);B(g,.085,.085,.085,0x3aa84a,U(a),.12,U(b));B(g,.06,.06,.06,0x49b858,U(a),.185,U(b),1)});
 PZ.bench.forEach(([a,b,r])=>{const h=r%2==0,x=U(a),z=U(b),sg=r==0?-1:r==2?1:r==1?-1:1;if(h){B(g,.072,.012,.028,0x7a5a3a,x,.03,z,1);B(g,.072,.03,.008,0x6b4a2a,x,.05,z+sg*.012,1)}else{B(g,.028,.012,.072,0x7a5a3a,x,.03,z,1);B(g,.008,.03,.072,0x6b4a2a,x+sg*.012,.05,z,1)}B(g,.01,.026,.01,0x555555,x-(h?.03:0),.012,z-(h?0:.03),1);B(g,.01,.026,.01,0x555555,x+(h?.03:0),.012,z+(h?0:.03),1)});
 PZ.lamp.forEach(([a,b])=>{B(g,.008,.12,.008,0x2b2b33,U(a),.06,U(b),1);B(g,.024,.022,.024,WM,U(a),.13,U(b),1)});
 {const x2=U(2),x3=U(3),z8=U(8);B(g,.008,.09,.008,0x555555,x2-.02,.045,z8-.015,1);B(g,.008,.09,.008,0x555555,x2-.02,.045,z8+.015,1);B(g,.008,.09,.008,0x555555,x3+.02,.045,z8-.015,1);B(g,.008,.09,.008,0x555555,x3+.02,.045,z8+.015,1);B(g,(x3-x2)+.05,.008,.008,0xd8322f,(x2+x3)/2,.092,z8,1);
  B(g,.02,.004,.014,0xe8a02a,x2,.035,z8,1);B(g,.02,.004,.014,0x2f7fd0,x3,.035,z8,1);B(g,.003,.056,.003,0xaaaaaa,x2,.065,z8,1);B(g,.003,.056,.003,0xaaaaaa,x3,.065,z8,1);
  const sx=U(3),sz=U(9);B(g,.03,.07,.03,0xd8322f,sx,.035,sz-.02,1);B(g,.026,.004,.075,0x2f7fd0,sx,.045,sz+.02,1).rotation.x=.5}};
MK.tugu=(g,i)=>{const st=0xcfc8b8,dk=0xbdb6a6,gd=0xd8b04a;
 B(g,.98,.05,.98,dk,0,.025,0);B(g,.84,.06,.84,st,0,.08,0);B(g,.68,.07,.68,dk,0,.145,0);B(g,.52,.07,.52,st,0,.215,0);
 B(g,.32,.86,.32,0xe6e0d2,0,.69,0);B(g,.27,.5,.27,0xeee8da,0,1.37,0);B(g,.34,.05,.34,gd,0,.5,0,1);B(g,.3,.05,.3,gd,0,1.1,0,1);B(g,.24,.04,.24,gd,0,1.62,0,1);
 for(const s of[-1,1]){B(g,.18,.06,.02,gd,0,.3,s*.17,1);B(g,.02,.06,.18,gd,s*.17,.3,0,1)}
 const cone=new THREE.Mesh(new THREE.ConeGeometry(.27,.36,8),M(0x8a7a62));cone.rotation.x=Math.PI;cone.position.set(0,1.88,0);cone.castShadow=true;g.add(cone);
 B(g,.54,.06,.54,0x6bbf4a,0,2.07,0);B(g,.04,.1,.04,0x6b4a2a,.1,2.15,.08,1);B(g,.15,.13,.15,0x3aa84a,.1,2.26,.08,1);B(g,.1,.07,.1,0xe8e0d0,-.12,2.13,-.1,1);
 const cr=new THREE.Mesh(G(.11,.11,.11),CRY);cr.position.set(0,2.45,0);cr.rotation.set(.6,.7,0);g.add(cr);
 for(const[x,z]of[[-.43,-.43],[.43,-.43],[-.43,.43],[.43,.43]]){B(g,.04,.34,.04,0x555555,x,.2,z,1);B(g,.09,.06,.09,WM,x,.4,z,1)}};
MK.monumen=(g,i)=>{const gd=0xd8b04a;
 B(g,.96,.05,.96,0xbdb6a6,0,.025,0);B(g,.8,.08,.8,0xcfc8b8,0,.09,0);B(g,.6,.12,.5,0xbdb6a6,0,.19,0);
 B(g,.62,.74,.1,gd,0,.62,0,1);B(g,.54,.66,.12,0x23232b,0,.62,0);B(g,.4,.05,.14,gd,0,.98,0,1);
 B(g,.34,.02,.13,gd,0,.8,0,1);B(g,.34,.02,.13,gd,0,.56,0,1);B(g,.34,.02,.13,gd,0,.36,0,1);
 B(g,.12,.12,.12,gd,0,1.12,0,1).rotation.set(.8,.8,0);
 for(const s of[-1,1]){B(g,.12,.1,.12,0x555555,s*.38,.17,.3,1);const f=new THREE.Mesh(G(.06,.1,.06),CRY);f.position.set(s*.38,.28,.3);g.add(f)}};
function pusatHtml(){return`<div class="g2"><button class="btn" onclick="bgAksi('duduk')">🪑 Duduk santai</button><button class="btn" onclick="bgAksi('main')">🎠 Taman bermain</button></div><div class="hh" style="margin-top:6px"><b>🏆 Monumen Supporter</b></div>`+monHtml()}
function cariTempat(w,h,minD){let best=null,bd=1e9;for(let x=2;x<=N-w-2;x++)for(let y=2;y<=N-h-2;y++){const d=Math.hypot(x+w/2-N/2,y+h/2-N/2);if(d<minD||d>=bd)continue;let ok=true;for(let i=0;i<w&&ok;i++)for(let j=0;j<h;j++)if(blk[x+i][y+j]||kind[x+i][y+j]==3){ok=false;break}if(ok){bd=d;best=[x,y]}}return best}
function pusatPastikan(){if(typeof S=='undefined'||!S||!S.bs)return;let ch=false;
 const has=(t,x,y)=>S.bs.some(b=>b.t==t&&b.x==x&&b.y==y);
 S.bs.filter(b=>(b.t=='pusat'&&(b.x!=PZ0||b.y!=PZ0))||(b.t=='tugu'&&(b.x!=PZ_TUGU[0]||b.y!=PZ_TUGU[1]))||(b.t=='monumen'&&(b.x!=PZ_MON[0]||b.y!=PZ_MON[1]))).forEach(b=>{dyn.remove(b.g);for(let i=0;i<b.w;i++)for(let j=0;j<b.h;j++)if(DEF[b.t].nb!=1||b.t=='pusat')blk[b.x+i][b.y+j]=0;S.bs.splice(S.bs.indexOf(b),1)});
 if(!has('pusat',PZ0,PZ0)){addB('pusat',PZ0,PZ0,true);ch=true}
 if(!has('tugu',PZ_TUGU[0],PZ_TUGU[1])){addB('tugu',PZ_TUGU[0],PZ_TUGU[1],true);ch=true}
 if(!has('monumen',PZ_MON[0],PZ_MON[1])){addB('monumen',PZ_MON[0],PZ_MON[1],true);ch=true}
 if(ch){log('⛲ Alun-alun, Tugu Pulau Langit & Monumen Supporter berdiri di pusat kota','#ffd36a');try{save()}catch(_){}}try{monPapan()}catch(e){console.error(e)}}
/* ---------- menu Presiden (Pak Bani) ---------- */
function ownerPanel(fn){menu(0);kartu(0);try{fn()}catch(e){console.error(e)}$('hm').classList.add('open')}
function hmPresiden(){HM.scr='pres';const b=S.vil.find(v=>v.bani);
 hmBox(`<div class="hh"><b>🛠️ Admin Desa Pulau Langit</b><button class="x" onclick="hm(0)">✕</button></div><img id="pkart" alt="" style="width:100%;border-radius:8px;min-height:120px;background:#0003"><div class="rw tot"><span>🏦 Kas Desa</span><b>${S.kas|0}</b></div><div class="rw"><span>Warga</span><b>${S.pop}</b></div><button onclick="hmKalender()">📅 Editor Kalender Event</button><button onclick="hmMonumen()">🏆 Edit Monumen Supporter</button><button onclick="hmBelanja()">🛒 Belanja Kebutuhan Desa (Kas)</button><button onclick="hmKirimDiamond()">💎 Kirim Diamond ke Pemain</button><button class="gr" onclick="hm(0)">Tutup</button>`);
 (async()=>{try{const u=await potret(b.look),png=await kartuGambar({nm:'Pak Bani',no:'WPL-0001',tgl:'Pendiri desa',url:u,ok:true,jb:'Kepala Pemerintahan',sw:'Kas Desa '+(S.kas|0),lv:'∞',jab:'🛠️ Admin Desa'});const e=$('pkart');if(e)e.src=png}catch(_){}})()}
function hmMonumen(){hmSub('🏆 Monumen Supporter',monHtml(),'mon')}
function hmKirimDiamond(){hmSub('💎 Kirim Diamond','<small>Segera hadir.</small>')}
const PAKET={kayu:[20,5,'🪵 Kayu'],batu:[20,6,'🪨 Batu'],besi:[10,8,'⚙️ Besi'],bahan:[20,6,'🧱 Bahan'],makanan:[30,5,'🌾 Makanan']};
function hmBelanja(){hmSub('🛒 Belanja Desa (Kas Desa)',`<div class="rw tot"><span>🏦 Kas Desa</span><b>${S.kas|0}</b></div>`+Object.entries(PAKET).map(([k,p])=>`<div class="rw"><span>${p[2]} ×${p[0]}<small>Stok ${S.res[k]|0} • harga ${p[1]} kas</small></span><button ${S.kas>=p[1]?'':'disabled'} onclick="belanja('${k}')">Beli</button></div>`).join('')+'<small>Kas Desa hanya bisa dipakai Pak Bani untuk kebutuhan pulau.</small>','bel')}
function belanja(k){if(!OWNER)return;const p=PAKET[k];if(!p||S.kas<p[1]){toast('Kas Desa kurang');return}S.kas-=p[1];S.res[k]=(S.res[k]|0)+p[0];log('🛒 Pak Bani membeli '+p[0]+' '+k+' ('+p[1]+' kas)','#ffd36a');try{save();ghKick()}catch(_){}hmBelanja()}
/* ====================== v5.1 • TAHAP C: diamond, toko Saweria, 28 skin, ransel ====================== */
const RAR={common:['Common','#3aa84a',140],rare:['Rare','#3a8fe8',240],epic:['Epic','#a64ae8',360],legend:['Legendary','#e8a02a',600],mythic:['Mythic','#e83a8a',2000],donatur:['Donatur Abadi','#c9a227',5000]};
const SAWERIA='https://saweria.co/desapulaulangit',IGLINK='https://ig.me/m/desapulaulangit';
const SP={
caping:(g,u,c)=>Rf(g,.2,.1,c||0xe8d28a,0,.68,0),sailor:(g,u,c)=>{B(g,.24,.05,.22,0xffffff,0,.7,0,1);B(g,.2,.03,.2,c||0x1f3a7a,0,.67,0,1)},
witch:(g,u,c)=>{c=c||0x3a2a6a;B(g,.36,.02,.36,c,0,.68,0,1);Rf(g,.15,.26,c,0,.69,0)},
crown:(g,u,c)=>{c=c||0xd8b04a;B(g,.2,.04,.2,c,0,.7,0,1);for(const x of[-.08,0,.08])B(g,.03,.05,.03,c,x,.74,0,1);B(g,.03,.03,.03,0xd8322f,0,.72,.1,1)},
goggles:(g,u,c)=>{B(g,.22,.05,.02,c||0x3a8fe8,0,.62,.115,1);B(g,.22,.015,.2,0x2a2a2a,0,.66,0,1)},fedora:(g,u,c)=>{c=c||0x8a7a60;B(g,.28,.02,.28,c,0,.68,0,1);B(g,.18,.06,.18,c,0,.71,0,1)},
headband:(g,u,c)=>B(g,.22,.03,.22,c||0xd8322f,0,.65,0,1),hood:(g,u,c)=>{c=c||0x3a6a2a;B(g,.26,.2,.04,c,0,.62,-.1,1);B(g,.04,.2,.2,c,-.11,.62,0,1);B(g,.04,.2,.2,c,.11,.62,0,1);B(g,.24,.04,.22,c,0,.72,0,1)},
helmet:(g,u,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.3,.28,.3),new THREE.MeshLambertMaterial({color:c||0xbfe6ff,transparent:true,opacity:.32}));m.position.set(0,.6,0);g.add(m);B(g,.31,.03,.31,0xffffff,0,.47,0,1)},
mask:(g,u,c)=>B(g,.2,.09,.02,c||0x111111,0,.52,.12,1),headphone:(g,u,c)=>{c=c||0x2a2a3a;B(g,.24,.03,.03,c,0,.7,0,1);for(const s of[-1,1])B(g,.04,.09,.07,c,s*.115,.57,0,1)},
wings:(g,u,c)=>{for(const s of[-1,1]){B(g,.03,.34,.26,c||0xffe9a8,s*.16,.4,-.11,1).rotation.z=-s*.5;B(g,.03,.22,.2,c||0xffe9a8,s*.24,.3,-.1,1).rotation.z=-s*.7}},
dwings:(g,u,c)=>{for(const s of[-1,1]){B(g,.03,.42,.3,c||0x8a1a1a,s*.2,.42,-.12,1).rotation.z=-s*.55;B(g,.03,.26,.22,c||0x8a1a1a,s*.3,.3,-.1,1).rotation.z=-s*.8}},
cape:(g,u,c)=>B(g,.27,.4,.025,c||0x1a1a1f,0,.28,-.09,1),halo:(g,u,c)=>B(g,.2,.012,.2,c||0xffe14d,0,.86,0,1),
armor:(g,u,c)=>{for(const s of[-1,1])B(g,.1,.05,.12,c||0xd8b04a,s*.17,.43,0,1);B(g,.27,.04,.16,c||0xd8b04a,0,.38,0,1)},robe:(g,u,c)=>B(g,.3,.3,.18,c||0xd8c8a8,0,.18,0,1),
horns:(g,u,c)=>{for(const s of[-1,1])B(g,.03,.08,.03,c||0x555555,s*.08,.72,0,1)},leaves:(g,u,c)=>{for(const x of[-.08,0,.08])B(g,.07,.08,.07,0x3aa84a,x,.72+Math.abs(x),0,1);B(g,.28,.06,.18,0x3aa84a,0,.4,0,1)},
flower:(g,u,c)=>B(g,.05,.05,.03,0xffe0f0,.08,.7,.1,1),
staff:(g,u,c)=>{const a=u.A[1];if(a){B(a,.025,.5,.025,0x7a5a3a,.03,-.2,.05,1);B(a,.07,.07,.07,c||0xd8b04a,.03,.08,.05,1)}},
sword:(g,u,c)=>{const a=u.A[1];if(a){B(a,.02,.34,.04,0xcfd6df,.03,-.2,.06,1);B(a,.07,.02,.05,c||0xd8b04a,.03,-.04,.06,1)}},bow:(g,u,c)=>{const a=u.A[0];if(a)B(a,.02,.34,.03,c||0x7a5a3a,-.04,-.15,.05,1)},
rod:(g,u,c)=>{const a=u.A[1];if(a)B(a,.015,.5,.015,0x7a5a3a,.04,-.1,.1,1).rotation.x=-.5},umbrella:(g,u,c)=>{const a=u.A[1];if(a){B(a,.015,.4,.015,0x7a5a3a,.04,-.05,.04,1);Rf(a,.2,.1,c||0xf08aa8,.04,.13,.04)}},
fan:(g,u,c)=>{const a=u.A[1];if(a)B(a,.12,.1,.015,c||0xd8322f,.05,-.2,.07,1)},mic:(g,u,c)=>{const a=u.A[1];if(a){B(a,.025,.1,.025,0x333333,.04,-.18,.08,1);B(a,.05,.05,.05,0xbbbbbb,.04,-.12,.08,1)}},
bottle:(g,u,c)=>{const a=u.A[1];if(a)B(a,.06,.09,.06,0x3aa84a,.04,-.2,.06,1)},book:(g,u,c)=>{const a=u.A[1];if(a)B(a,.1,.02,.08,c||0x2f4a8a,.04,-.2,.06,1)}};
/* [id, nama, gender, kelangkaan, tampilan, aksesori, warna aura] */
const SKN=[
['f_sakura','Sakura Desa','f','common',{shirt:0xf7c6d8,pants:0xc23b4a,shoe:0xffffff,skirt:1},['umbrella:f08aa8','flower'],0xff9ac8],
['f_nelayan','Nelayan Cantik','f','rare',{shirt:0xf4f6fa,pants:0x1f3a7a,shoe:0x1f3a7a,skirt:1},['sailor:1f3a7a'],0x5ab0ff],
['f_putri','Gadis Nusantara','f','epic',{shirt:0xf4efe6,pants:0xd8322f,shoe:0xd8322f,skirt:1},['headband:d8322f','fan:d8322f'],0xff5a5a],
['f_astro','Astronot Gadis','f','legend',{shirt:0xe8eef6,pants:0x3a6ad0,shoe:0xe8eef6,skirt:1},['helmet:bfe6ff'],0x6ae0ff],
['f_dewi','Dewi Langit','f','legend',{shirt:0xf7f1dc,pants:0xf0e6c0,shoe:0xd8b04a,skirt:1},['crown:d8b04a','staff:d8b04a','halo:ffe14d'],0xffe14d],
['f_penyanyi','Penyanyi Desa','f','epic',{shirt:0xf4f4fa,pants:0x3a3a8a,shoe:0x2a2a3a,skirt:1},['headphone:2a2a3a','mic'],0xb86bff],
['f_herbal','Ahli Herbal','f','rare',{shirt:0xe8f0e0,pants:0x3a8a4a,shoe:0x5a4a30,skirt:1},['leaves','bottle'],0x5aff7a],
['f_penyihir','Penyihir Desa','f','epic',{shirt:0x4a2a7a,pants:0x2a1a4a,shoe:0x2a1a4a,skirt:1},['witch:3a2a6a','staff:b86bff'],0xb86bff],
['m_petani','Petani Modern','m','common',{shirt:0x4a8a3a,pants:0x2a2a30,shoe:0x3a2a1a},['caping:e8d28a'],0x5aff7a],
['m_nelayan','Nelayan Desa','m','common',{shirt:0x2f6fd0,pants:0x1f3a7a,shoe:0x1f3a7a},['headband:2f6fd0','rod'],0x5ab0ff],
['m_samurai','Samurai Nusantara','m','epic',{shirt:0x2a2a30,pants:0x1a1a1f,shoe:0x1a1a1f},['headband:d8322f','sword','armor:8a2a2a'],0xff5a5a],
['m_angkasa','Penjelajah Luar Angkasa','m','rare',{shirt:0xe8eef6,pants:0x3a6ad0,shoe:0xe8eef6},['helmet:bfe6ff'],0x6ae0ff],
['m_ranger','Ranger Hutan','m','rare',{shirt:0x3a6a2a,pants:0x2a4a1a,shoe:0x3a2a1a},['hood:3a6a2a','bow','cape:3a6a2a'],0x5aff7a],
['m_ninja','Ninja Desa','m','epic',{shirt:0x2a1a4a,pants:0x1a1030,shoe:0x1a1030},['mask:111111','headband:7a3ad0'],0xb86bff],
['m_kesatria','Kesatria Langit','m','legend',{shirt:0xe8eef6,pants:0x3a6ad0,shoe:0xd8b04a},['armor:d8b04a','cape:3a6ad0','halo:6ae0ff'],0x6ae0ff],
['m_pendekar','Pendekar Nusantara','m','legend',{shirt:0x2a2a30,pants:0x8a2a2a,shoe:0x1a1a1f},['headband:d8322f','sword'],0xff8a2a],
['m_pilot','Pilot Langit','m','legend',{shirt:0x7a5a3a,pants:0x3a2a1a,shoe:0x2a1a0a},['goggles:3a8fe8','fedora:7a5a3a'],0x6ae0ff],
['m_detektif','Detektif Desa','m','legend',{shirt:0xd8c8a8,pants:0x2a2a30,shoe:0x2a1a0a},['fedora:8a7a60','robe:d8c8a8'],0xffd36a],
['m_raja','Penguasa Pulau Langit','m','mythic',{shirt:0x1a1a1f,pants:0x1a1a1f,shoe:0xd8b04a},['crown:d8b04a','wings:ffe9a8','cape:1a1a1f','armor:d8b04a'],0xffd36a],
['m_penyihir','Penyihir Desa','m','common',{shirt:0x4a2a7a,pants:0x2a1a4a,shoe:0x2a1a4a},['witch:3a2a6a','staff:b86bff'],0xb86bff],
['m_dragon','Dragon Knight','m','epic',{shirt:0x8a2a2a,pants:0x2a1a1a,shoe:0x1a1a1f},['horns:555555','dwings:8a1a1a','armor:3a3a3a'],0xff5a5a],
['m_pangeran','Pemuda Langit','m','legend',{shirt:0xf4f6fa,pants:0x3a6ad0,shoe:0xd8b04a},['crown:d8b04a','wings:ffffff','cape:ffffff'],0xffe14d],
['m_mecha','Mecha Warrior','m','rare',{shirt:0x2a3a5a,pants:0x1a2a3a,shoe:0x1a2a3a},['helmet:5ab0ff','armor:3ad0ff'],0x3ad0ff],
['m_alam','Penjaga Alam','m','epic',{shirt:0x3aa84a,pants:0x2a6a2a,shoe:0x3a2a1a},['leaves','staff:3aa84a'],0x5aff7a],
['m_cendekia','Sang Cendekia','m','legend',{shirt:0xf4f6fa,pants:0x3a6ad0,shoe:0xf4f6fa},['halo:ffffff','robe:f4f6fa','book'],0x8ab0ff],
['m_traveler','Traveler Waktu','m','mythic',{shirt:0x1a1a2a,pants:0x2a1a4a,shoe:0x7a3ad0},['halo:b86bff','cape:7a3ad0','staff:b86bff'],0xb86bff],
['m_kaisar','Panglima Astral','m','mythic',{shirt:0x2a1a4a,pants:0x1a1030,shoe:0xd8b04a},['crown:b86bff','wings:b86bff','cape:3a1a6a'],0xff5aff],
['donatur','Donatur Abadi','x','donatur',{shirt:0x1a1a1f,pants:0xf4efe0,shoe:0xd8b04a},['crown:d8b04a','wings:ffe9a8','cape:1a1a1f','staff:d8b04a','halo:ffe14d','armor:d8b04a'],0xffd36a]
].map(a=>({id:a[0],n:a[1],g:a[2],r:a[3],look:a[4],props:a[5],aura:a[6],p:RAR[a[3]][2]}));
const SKN_BY={};SKN.forEach(s=>SKN_BY[s.id]=s);
/* data tambahan tiap skin agar mirip gambarnya: warna & model rambut, jubah panjang, gaun */
const SKX={f_sakura:{hc:0x3a2418,hs:2,ex:['dress:f7c6d8']},f_nelayan:{hc:0x1a2a5a,hs:2,ex:['dress:f4f6fa']},f_putri:{hc:0x1a1414,hs:2,ex:['dress:f4efe6'],lg:1},f_astro:{hc:0x1d2f6a,hs:2,ex:['dress:e8eef6']},
 f_dewi:{hc:0x1a1414,hs:2,ex:['dress:f7f1dc'],lg:1},f_penyanyi:{hc:0x2a1a4a,hs:2,ex:['dress:f4f4fa']},f_herbal:{hc:0x1a1414,hs:2,ex:['dress:3a8a4a']},f_penyihir:{hc:0x2a1a4a,hs:2,ex:['dress:4a2a7a'],lg:1},
 m_petani:{hc:0x15141a,hs:0},m_nelayan:{hc:0x15141a,hs:0},m_samurai:{hc:0x15141a,hs:3,lg:1},m_angkasa:{hc:0x15141a,hs:0},m_ranger:{hc:0x15141a,hs:0,lg:1},m_ninja:{hc:0x15141a,hs:0,lg:1},m_kesatria:{hc:0x15141a,hs:4,lg:1,ex:['coat:e8eef6']},
 m_pendekar:{hc:0x15141a,hs:4,lg:1},m_pilot:{hc:0x5a3a22,hs:0,lg:1},m_detektif:{hc:0x15141a,hs:0,lg:1,ex:['coat:d8c8a8']},m_raja:{hc:0x15141a,hs:4,lg:1,ex:['coat:1a1a1f']},m_penyihir:{hc:0x15141a,hs:0,lg:1,ex:['coat:4a2a7a']},
 m_dragon:{hc:0x15141a,hs:4,lg:1},m_pangeran:{hc:0x15141a,hs:4,lg:1,ex:['coat:f4f6fa']},m_mecha:{hc:0x15141a,hs:0,lg:1},m_alam:{hc:0x4aae3a,hs:4,lg:1},m_cendekia:{hc:0x15141a,hs:0,lg:1,ex:['coat:f4f6fa']},
 m_traveler:{hc:0x1a2a5a,hs:4,lg:1,ex:['coat:2a1a4a']},m_kaisar:{hc:0x15141a,hs:4,lg:1,ex:['coat:2a1a4a']},donatur:{lg:1}};
Object.assign(SP,{dress:(g,u,c)=>{c=c||0xffffff;B(g,.33,.17,.22,c,0,.12,0,1);B(g,.36,.04,.24,c,0,.04,0,1)},coat:(g,u,c)=>{c=c||0xd8c8a8;B(g,.3,.2,.19,c,0,.12,0,1);B(g,.1,.2,.02,0xffffff,0,.12,.1,1)},
 longhair:(g,u,c)=>{c=c||0x1a1414;B(g,.3,.4,.06,c,0,.44,-.15,1);for(const s of[-1,1])B(g,.05,.3,.1,c,s*.16,.46,-.03,1)}});
/* bagian yang bergerak (jubah, sayap, halo) dibuat sebagai grup terpisah supaya tidak ikut digabung */
const SK_ANIM={
 cape:(g,u,c)=>{const p=new THREE.Group();p.position.set(0,.46,-.1);B(p,.27,.4,.025,c||0x1a1a1f,0,-.2,0,1);B(p,.3,.04,.03,0xd8b04a,0,-.01,0,1);g.add(p);u.fx.push((t,mv)=>{p.rotation.x=mv?.45+.3*Math.sin(t*9):.08+.05*Math.sin(t*1.7)})},
 wings:(g,u,c)=>{const ws=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*.1,.42,-.11);B(p,.36,.03,.2,c||0xffe9a8,s*.19,.06,0,1);B(p,.3,.03,.16,c||0xffe9a8,s*.16,-.06,0,1);B(p,.22,.03,.12,c||0xffe9a8,s*.12,-.16,0,1);g.add(p);return[p,s]});u.fx.push((t,mv)=>{const f=Math.sin(t*(mv?11:2.4))*(mv?.4:.18);ws.forEach(([p,s])=>{p.rotation.z=s*(.45+f);p.rotation.y=-s*.25})})},
 dwings:(g,u,c)=>{const ws=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*.1,.42,-.12);B(p,.4,.03,.22,c||0x8a1a1a,s*.21,.1,0,1);B(p,.3,.03,.24,c||0x6a1010,s*.17,-.08,0,1);B(p,.04,.34,.04,0x2a0a0a,s*.3,0,0,1);g.add(p);return[p,s]});u.fx.push((t,mv)=>{const f=Math.sin(t*(mv?9:2))*(mv?.35:.15);ws.forEach(([p,s])=>{p.rotation.z=s*(.5+f)})})},
 halo:(g,u,c)=>{const m=new THREE.Mesh(new THREE.RingGeometry(.09,.125,20),new THREE.MeshBasicMaterial({color:c||0xffe14d,transparent:true,opacity:.9,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.y=.86;g.add(m);u.fx.push((t)=>{m.position.y=.86+.02*Math.sin(t*2.4);m.material.opacity=.7+.25*Math.sin(t*3)})}};
function addSkinProps(g,sk,x){const u=g.userData;u.fx=u.fx||[];x=x||SKX[sk.id]||{};const pg=new THREE.Group(),list=sk.props.concat(x.ex||[]);
 if(x.hs==2||sk.g=='f')list.push('longhair:'+((x.hc!=null?x.hc:0x1a1414).toString(16)));
 for(const p of list){const[n,c]=p.split(':');if(SK_ANIM[n])continue;try{(SP[n]||(()=>{}))(pg,u,c?parseInt(c,16):null)}catch(_){}}
 try{merge(pg)}catch(_){}g.add(pg);
 for(const p of list){const[n,c]=p.split(':');if(!SK_ANIM[n])continue;try{SK_ANIM[n](g,u,c?parseInt(c,16):null)}catch(_){}}
 try{const disc=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.02,20),new THREE.MeshBasicMaterial({color:sk.aura,transparent:true,opacity:.45}));disc.position.y=.02;g.add(disc);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.3,.36,24),new THREE.MeshBasicMaterial({color:sk.aura,transparent:true,opacity:.7,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.035;g.add(ring);
  const sp=[];for(let i=0;i<6;i++){const m=new THREE.Mesh(G(.035,.035,.035),new THREE.MeshBasicMaterial({color:sk.aura,transparent:true,opacity:.85}));g.add(m);sp.push(m)}
  u.fx.push((t,mv)=>{const k=.5+.5*Math.sin(t*3);disc.material.opacity=.3+.2*k;ring.scale.setScalar(1+.08*k);sp.forEach((m,i)=>{const a=t*1.7+i*Math.PI/3;m.position.set(Math.cos(a)*.3,.15+.5*((t*.35+i/6)%1),Math.sin(a)*.3);m.material.opacity=.9*(1-((t*.35+i/6)%1))})});
  u.fx.push((t,mv,w)=>{if(!mv){u.A[0].rotation.z=.07+.03*Math.sin(t*2);u.A[1].rotation.z=-.07-.03*Math.sin(t*2+1)}else{u.A[0].rotation.z=.04;u.A[1].rotation.z=-.04}})}catch(_){}}
function mkCharSkin(look,sk,vr){const x=SKX[sk.id]||{},nl=Object.assign({},look,{hair:Object.assign({},look.hair)},sk.look);nl.skin=0xffdcc2;nl.hat=null;nl.worn=[];nl.style=0;if(x.hc!=null)nl.hair.c=x.hc;if(x.hs!=null)nl.hair.s=x.hs;if(x.lg)nl.long=1;
 if(sk.id=='donatur'){nl.skirt=vr=='f'?1:0;nl.hair.s=vr=='f'?2:4;nl.hair.c=0x15141a}const g=mkChar(nl);g.userData.skid=sk.id;addSkinProps(g,sk,sk.id=='donatur'?{hs:nl.hair.s,hc:nl.hair.c,ex:vr=='f'?['dress:1a1a1f']:[]}:x);return g}
const charBuild=look=>{const sk=ME&&ME.sk&&SKN_BY[ME.sk];return sk?mkCharSkin(look,sk,ME.sv):mkChar(look)};
function charSwapRemote(v,id,vr){const old=v.g,sk=SKN_BY[id],g=sk?mkCharSkin(v.look,sk,vr):mkChar(v.look);g.scale.setScalar(v.look.sc||1);g.position.copy(old.position);g.rotation.y=old.rotation.y;const cr=old.userData.cr;g.userData.cr=cr;if(cr)g.add(cr);if(v.lb)g.add(v.lb);g.visible=old.visible;dyn.remove(old);dyn.add(g);v.g=g;v.skid=id||''}
/* ---------- diamond: top-up lewat Saweria, dikirim Pak Bani (bertanda tangan) ---------- */
const PAK_DM=[[1000,5],[10000,50],[25000,135],[50000,280],[100000,580],[250000,1500],[500000,3100],[1000000,6400]];
function dmSalin(){try{navigator.clipboard.writeText(ME.u)}catch(_){}toast('ID disalin: '+ME.u)}
function dmBayar(i){const p=PAK_DM[i];if(!p||!ME)return;ME.dp={r:p[0],d:p[1],t:Date.now()};meSave();try{window.open(SAWERIA,'_blank')}catch(_){}toast('Bayar '+rp(p[0])+' di Saweria, lalu kirim bukti ke IG');hmDiamond()}
function hmDiamond(){if(!ME)return;HM.scr='dm';const dp=ME.dp;
 hmSub('💎 Toko Diamond',`<div class="rw tot"><span>💎 Diamond kamu</span><b>${ME.dm|0}</b></div><div class="rw"><span>ID Player kamu<small>Tulis ID ini di pesan Saweria dan di bukti pembayaran</small></span><b>${esc(ME.u)}</b></div><button onclick="dmSalin()">📋 Salin ID Player</button><button class="btn" onclick="prmOpen()">🛍️ Belanja di Toko Premium</button>`+PAK_DM.map((p,i)=>`<div class="rw"><span>💎 ${p[1]} Diamond<small>${rp(p[0])}${p[1]>p[0]/200?' • bonus '+Math.round((p[1]/(p[0]/200)-1)*100)+'%':''}</small></span><button class="btn" onclick="dmBayar(${i})">Beli ${rp(p[0])}</button></div>`).join('')
 +`<div class="ms"><div><b>Cara top-up</b><small>1) Ketuk Beli lalu bayar di Saweria (${SAWERIA.replace('https://','')}). Tulis ID Player kamu di pesan.<br>2) <b>Wajib kirim bukti pembayaran ke Instagram @desapulaulangit.</b><br>3) Pak Bani mengirim diamond ke akunmu. Diamond masuk otomatis dalam maksimal 30 detik setelah dikirim.</small>${dp?`<small>Pembelian terakhir: ${rp(dp.r)} = ${dp.d} diamond (menunggu bukti dan pengiriman)</small>`:''}</div></div><a class="btn" style="text-align:center;padding:11px;border-radius:10px;background:#2f9a4a;color:#fff;text-decoration:none;display:block" href="${IGLINK}" target="_blank" rel="noopener">💬 Kirim bukti ke @desapulaulangit</a>`,'dm')}
let dmT=-1e9;
async function diamondTarik(){if(!ME||!DBU())return;const n=performance.now();if(n-dmT<30000)return;dmT=n;if(!PUBK())return;const key=keyU(ME.u),d=await dbGet('/diamond/'+encodeURIComponent(key)+'.json');if(!d||typeof d!='object')return;ME.dg=ME.dg||[];let tot=0;
 for(const id of Object.keys(d)){if(ME.dg.includes(id))continue;const e=d[id]||{},a=Math.round(+e.a||0);let ok=false;if(a>0&&a<=1e6&&e.s){try{ok=await verifyMsg('wpl-dm|'+key+'|'+a+'|'+id,e.s)}catch(_){}}if(ok){ME.dm=(ME.dm|0)+a;tot+=a}ME.dg.push(id)}
 if(ME.dg.length>100)ME.dg=ME.dg.slice(-100);meSave();if(tot)toast('💎 Diamond masuk +'+tot)}
async function signOwner(m){const j=localStorage.getItem('wpl_priv');if(!j)return null;const k=await crypto.subtle.importKey('jwk',JSON.parse(j),ECA,false,['sign']);return B64(new Uint8Array(await crypto.subtle.sign(ESG,k,TE.encode(m))))}
function dmLog(){try{return JSON.parse(localStorage.getItem('wpl_dml')||'[]')}catch(_){return[]}}
function hmKirimDiamond(){HM.scr='kdm';const L=dmLog().slice(-12).reverse().map(x=>`<div class="rw"><span>@${esc(x.u)}<small>${tglId(x.t)}</small></span><b>+${x.a} 💎</b></div>`).join('')||'<small>Belum ada pengiriman.</small>';
 hmSub('💎 Kirim Diamond ke Pemain',`<small>Ketik ID player dan jumlah diamond. Kirim hanya setelah bukti pembayaran masuk ke IG @desapulaulangit.</small><input id="dmu" type="text" maxlength="30" placeholder="ID player (username)"><input id="dmn" type="number" min="1" placeholder="Jumlah diamond"><button class="btn" onclick="kirimDiamond()">💎 Kirim Diamond</button>${PUBK()?'':'<div class="warn">⚠️ OWNER_PUBKEY belum dipasang di config.js. Buat kunci dulu lewat menu Verifikasi Warga → Buat Kunci, lalu pasang di config.js.</div>'}<b>Pengiriman terakhir</b>`+L,'kdm')}
async function kirimDiamond(){if(!OWNER)return;const u=String($('dmu').value||'').trim().toLowerCase().replace(/^@/,''),a=Math.round(+$('dmn').value||0);if(!/^[a-z0-9._]{1,30}$/.test(u)){toast('ID player tidak valid');return}if(!(a>=1&&a<=100000)){toast('Jumlah 1 sampai 100.000');return}if(!DBU()){toast('Database Firebase belum dipasang (PAJAK_DB)');return}
 const key=keyU(u),id=Date.now().toString(36)+Math.random().toString(36).slice(2,6),m='wpl-dm|'+key+'|'+a+'|'+id;let sg=null;try{sg=await signOwner(m)}catch(_){}if(!sg){toast('Kunci Pak Bani belum dibuat. Menu → Verifikasi Warga → Buat Kunci');return}
 const ok=await dbPut('/diamond/'+encodeURIComponent(key)+'/'+id,{a,t:Date.now(),s:sg});if(!ok){toast('⚠️ Gagal mengirim (cek koneksi atau aturan Firebase)');return}
 const L=dmLog();L.push({u,a,t:Date.now()});localStorage.setItem('wpl_dml',JSON.stringify(L.slice(-40)));toast('✅ '+a+' diamond dikirim ke @'+u);hmKirimDiamond()}
/* ---------- skin: toko, ransel, pakai ---------- */
let SKT='f';
const skId=(s,v)=>s.id=='donatur'?'donatur_'+(v||'f'):s.id;
const SK_C=[];['skins','Skins'].forEach(d=>['png','jpg','jpeg','PNG','JPG'].forEach(e=>SK_C.push([d,e])));
const skSrc=(id,i)=>SK_C[i]?SK_C[i][0]+'/'+id+'.'+SK_C[i][1]:null,sImg=(s,v)=>skSrc(skId(s,v),0);
function skinErr(im){const i=(+im.dataset.i||0)+1,n=skSrc(im.dataset.id,i);if(n){im.dataset.i=i;im.src=n}else{im.onerror=null;im.style.display='none';im.parentNode.classList.add('noimg')}}
function hmSkin(t){if(!ME){kartu(1);toast('Buat 🪪 kartu warga dulu supaya punya karakter');return}SKT=t||SKT;HM.scr='skin';const own=id=>(ME.bp||[]).includes(id),tab=(k,l)=>`<button class="${SKT==k?'btn':''}" onclick="hmSkin('${k}')">${l}</button>`,EM={common:'🙂',rare:'😎',epic:'🤩',legend:'🌟',mythic:'👑',donatur:'💎'};
 const card=s=>{const r=RAR[s.r],on=ME.sk==s.id,has=own(s.id),dn=s.id=='donatur';let ac;
  if(dn)ac=has?`<div class="g2"><button class="${on&&ME.sv=='f'?'btn':''}" onclick="skinPakai('donatur','f')">${on&&ME.sv=='f'?'✔ Dipakai':'Pakai ♀'}</button><button class="${on&&ME.sv=='m'?'btn':''}" onclick="skinPakai('donatur','m')">${on&&ME.sv=='m'?'✔ Dipakai':'Pakai ♂'}</button></div>`:`<div class="g2"><button onclick="donaturKlaim('f')">Beli ♀</button><button onclick="donaturKlaim('m')">Beli ♂</button></div>`;
  else ac=has?(on?`<button class="btn on" disabled>✔ Dipakai</button>`:`<button class="btn" onclick="skinPakai('${s.id}')">Pakai</button>`):`<button onclick="skinBeli('${s.id}')">Beli</button>`;
  const id0=skId(s,'f');
  return`<div class="sk${on?' on':''}"><div class="sim" style="--rc:${r[1]}" data-em="${EM[s.r]||'🙂'}"><img src="${skSrc(id0,0)}" data-id="${id0}" data-i="0" alt="" loading="lazy" onerror="skinErr(this)"><span class="rr" style="background:${r[1]}">${r[0]}</span></div><b class="sn">${esc(s.n)}</b><div class="spr">💎 ${s.p}${has?' • Dimiliki':''}</div>${dn?'<small id="dnr">Eksklusif: hanya 1 orang</small>':''}${ac}</div>`};
 const list=SKT=='bp'?(ME.bp||[]).map(i=>SKN_BY[i]).filter(Boolean):SKN.filter(s=>s.g==SKT||(s.id=='donatur'&&SKT!='bp'));
 hmSub('🎒 Skin & Ransel',`<div class="rw tot"><span>💎 Diamond</span><b>${ME.dm|0}</b></div><button class="btn" onclick="prmOpen('skin')">🛍️ Buka TOKO PREMIUM</button><div class="g2">${tab('f','👧 Cewe')}${tab('m','👦 Cowo')}</div><div class="g2">${tab('bp','🎒 Ransel ('+(ME.bp||[]).length+')')}<button onclick="hmDiamond()">💎 Top up</button></div><div class="g2"><button onclick="hm(0);lihatKu()">👁 Lihat karakterku</button>${ME.sk?'<button onclick="skinPakai(\'\')">🧍 Lepas skin</button>':'<span></span>'}</div><div class="skg">${list.map(card).join('')||'<small>Ransel kosong. Beli skin di tab Cewe atau Cowo.</small>'}</div><small>Ketuk <b>Pakai</b>: karakter di peta langsung berganti dan skin tetap terpakai setelah game dimuat ulang.</small>`,'skin');
 if(DBU())dbGet('/donatur/abadi.json').then(d=>{const e=$('dnr');if(e&&d&&d.u)e.textContent='Dimiliki oleh @'+String(d.u).replace(/,/g,'.')})}
function skinPakai(id,v){if(!ME)return;if(id&&!(ME.bp||[]).includes(id)){toast('Beli skin ini dulu');return}ME.sk=id||'';ME.sv=id=='donatur'?(v||ME.sv||'f'):'';meSave();
 let ok=true;try{kusTerap(1)}catch(e){console.error(e);ok=false}
 try{hadirKirim(true)}catch(_){}
 toast(!ok?'⚠️ Skin tersimpan, tetapi karakter belum bisa ditampilkan':id?'✨ Skin dipakai: '+SKN_BY[id].n:'🧍 Skin dilepas');skinRefresh()}
function skinRefresh(){if(typeof PS!='undefined'&&PS.open)prmRender();else hmSkin()}
function skinBeli(id){const s=SKN_BY[id];if(!ME||!s)return;if((ME.bp||[]).includes(id)){toast('Sudah ada di ransel');return}if((ME.dm|0)<s.p){toast('💎 Diamond kurang: butuh '+s.p+', kamu punya '+(ME.dm|0)+'. Top up di Toko Diamond.');return}
 ME.dm-=s.p;ME.bp=(ME.bp||[]).concat(id);meSave();toast('🎒 '+s.n+' masuk ransel');skinPakai(id)}
async function donaturKlaim(v){if(!ME)return;if(!DBU()){toast('Donatur Abadi butuh database Firebase (PAJAK_DB)');return}if((ME.dm|0)<5000){toast('💎 Diamond kurang: butuh 5.000, kamu punya '+(ME.dm|0));return}if((ME.bp||[]).includes('donatur'))return;
 const ok=await dbPut('/donatur/abadi',{u:keyU(ME.u),v,t:Date.now()});if(!ok){toast('👑 Donatur Abadi sudah dimiliki pemain lain');skinRefresh();return}ME.dm-=5000;ME.bp=(ME.bp||[]).concat('donatur');meSave();toast('👑 Kamu Donatur Abadi!');skinPakai('donatur',v)}
/* ====================== v5.2 • TAHAP D: pekerjaan dalam adegan 3D ====================== */
let W3=null,W3L=[];
const gnd=(g,c,w,d)=>bb(g,w||7,.2,d||7,c,0,-.2,0),tree=(g,x,z,s)=>{s=s||1;bb(g,.25*s,.9*s,.25*s,0x7a5a3a,x,0,z);bb(g,.9*s,.7*s,.9*s,0x3aa84a,x,.8*s,z);bb(g,.6*s,.5*s,.6*s,0x4cbf4a,x,1.3*s,z)},rock=(g,x,z,s,c)=>bb(g,.6*s,.4*s,.5*s,c||0x8a8f98,x,0,z),crate=(g,x,z,c)=>bb(g,.45,.35,.45,c||0xc9a15f,x,0,z);
const W3S={penebang:1,penambang:1,pandai:1,pengrajin:1,tukangkebun:1,petani:1},W3P={nelayan:[0,.2,.4],pelayan:[0,0,1.6],kasir:[.4,0,1.3],buruh:[0,0,1.4],pandai:[0,0,.9]};
const W3B={
def:g=>gnd(g,0x7fbf6a),
penebang:g=>{gnd(g,0x5fb04a);tree(g,-2,-1.5,1.3);tree(g,-1,-2.4,1);tree(g,1.8,-2,1.2);tree(g,2.5,.3,1);bb(g,.5,.35,.5,0x8a6a4a,.9,0,.2);bb(g,1.1,.22,.28,0x9a7a52,1.4,0,-.5);bb(g,1.1,.22,.28,0x8a6a4a,1.5,.22,-.5)},
penambang:g=>{gnd(g,0x8a8478);rock(g,-2,-1.4,2);rock(g,-1,-2.3,1.4,0x777c86);rock(g,1.8,-1.6,1.8);rock(g,2.5,.4,1.2);rock(g,-2.5,.8,1.1);bb(g,.9,.5,.7,0x555b63,1.2,0,.4);bb(g,.7,.7,.4,0x2a2a30,-1.2,0,-2.6)},
nelayan:g=>{gnd(g,0x2f8fd0,7,7);bb(g,1.2,.12,4,0x9a7a52,0,0,.5);for(let k=0;k<4;k++)bb(g,.1,.4,.1,0x6b4a2a,-.55,-.3,-1.2+k*1.2),bb(g,.1,.4,.1,0x6b4a2a,.55,-.3,-1.2+k*1.2);bb(g,.3,.25,.3,0xd8322f,1.5,-.05,-.8);B(g,.7,.04,.7,0xffffff,2.4,.02,-2,1)},
petani:g=>{gnd(g,0x8a6a4a);for(let r=0;r<4;r++)for(let k=0;k<6;k++)bb(g,.18,.3+((r+k)%3)*.1,.18,0x4cbf4a,-1.9+k*.75,0,-2+r*.7);bb(g,.9,.5,.5,0xe8c860,2.3,0,1.2);bb(g,1.2,1.1,.9,0xb04a3a,-2.3,0,1.6)},
pedagang:g=>{gnd(g,0xcfc8b4);bb(g,2.6,.7,.9,0x9a7a52,0,0,-1);for(const x of[-1.2,1.2])bb(g,.1,1.8,.1,0x6b4a2a,x,0,-.6);bb(g,2.9,.1,1.3,0xd8322f,0,1.8,-.9);for(let k=0;k<5;k++)bb(g,.3,.2,.3,[0xd8322f,0xe8a02a,0x3aa84a,0xe8c860,0xd8322f][k],-1+k*.5,.7,-1);crate(g,1.9,.4);crate(g,-1.9,.3,0xb08a50)},
pengrajin:g=>{gnd(g,0xb9a98a);for(let r=0;r<3;r++)for(let k=0;k<4;k++)bb(g,.4,.18,.22,0xb5614a,-2+k*.45,r*.18,-2);bb(g,1.2,1.1,1,0x6b6b72,1.8,0,-1);bb(g,.5,.3,.2,0xff8a2a,1.8,.2,-.48);bb(g,1.4,.5,.8,0x9a7a52,-1.6,0,.2)},
pandai:g=>{gnd(g,0x6b6560);bb(g,1.4,1,1,0x3a3a42,-1.6,0,-1.6);B(g,1.0,.1,.7,ILM,-1.6,1.05,-1.6,1);bb(g,.8,.5,.5,0x555b63,1.2,0,-.8);bb(g,.4,.12,.9,0x555b63,1.2,.5,-.8);rock(g,2.2,-1.6,1,0x9a9aa2);rock(g,2.6,-1,.7,0xb08a50)},
tukangkebun:g=>{gnd(g,0x6bbf55);for(let k=0;k<5;k++)bb(g,.7,.25,.7,[0xe85a9a,0xe8c830,0xd8322f,0xa64ae8,0xff8a2a][k],-2+k*1,0,-1.8);bb(g,3.5,.5,.4,0x2f8f3a,0,0,-2.7);bb(g,.4,.3,.3,0x3a8fe8,1.5,0,.4)},
guru:g=>{gnd(g,0xd8cfbc,7,7);bb(g,2.6,1.2,.1,0x2f5a3a,0,.6,-2.5);bb(g,2.4,.05,.12,0xe0d8c0,0,.55,-2.45);for(let r=0;r<2;r++)for(let k=0;k<3;k++){bb(g,.7,.45,.5,0x9a7a52,-1.4+k*1.4,0,-.9+r*1.1);bb(g,.4,.35,.35,0x6b4a2a,-1.4+k*1.4,0,-.4+r*1.1)}bb(g,.4,1.5,1.2,0x6b4a2a,-2.6,0,.4)},
perawat:g=>{gnd(g,0xe8eef2);bb(g,1.1,.4,2,0xffffff,-1.6,0,-1);bb(g,1,.12,.6,0x9ad0ff,-1.6,.4,-1.5);bb(g,.5,.9,.5,0xcfd6df,1.8,0,-2);bb(g,.9,.9,.1,0xcfe8f0,0,0,-2.6);bb(g,.5,.1,.1,0xd8322f,0,1.3,-2.5);bb(g,.1,.5,.1,0xd8322f,0,1.1,-2.5)},
penjaga:g=>{gnd(g,0x6fae58);bb(g,1.2,2.4,1.2,0x9a8a70,-1.8,0,-1.6);bb(g,1.6,.15,1.6,0x6b4a3a,-1.8,2.4,-1.6);B(g,.4,.3,.4,ILM,-1.8,2.8,-1.6,1);bb(g,.12,.12,2,0x7a5a3a,.8,.9,-1.8);for(let k=0;k<4;k++)bb(g,.1,1,.1,0x7a5a3a,-.2+k*.9,0,-.8)},
pegawai:g=>{gnd(g,0xcfc8b8);for(const x of[-1.5,.5]){bb(g,1.2,.5,.7,0x9a7a52,x,0,-1.3);B(g,.6,.4,.05,TVM,x,.95,-1.45,1)}bb(g,.6,1.3,.5,0x6b6b72,2.4,0,-1.8);B(g,.02,.9,.02,0xdddddd,-2.6,.45,-2.4,1);B(g,.5,.3,.02,0xd8322f,-2.35,.9,-2.4,1)},
pelayan:g=>{gnd(g,0xe0d2b8);bb(g,4,.7,.8,0x9a7a52,0,0,-1.1);bb(g,4.2,.08,1,0x6b4a2a,0,.7,-1.1);for(const x of[-1.4,0,1.4])bb(g,.4,.6,.4,0x555b63,x,0,.1);bb(g,2.4,.9,.08,0x2a3a2f,0,1.4,-2.5);const f=['🍚','🍗','🥤'];for(let k=0;k<3;k++)bb(g,.25,.18,.25,[0xf4efe6,0xc9803a,0x3a8fe8][k],-1+k*1,.78,-1.1);for(const x of[-1.4,1.4]){try{const c=mkChar(mkLook('pel'+x,0));c.scale.setScalar(1.5);c.position.set(x,0,.1);c.rotation.y=Math.PI;g.add(c)}catch(_){}}},
kasir:g=>{gnd(g,0xe4e6e9);bb(g,2.6,.35,.7,0x555b63,-.6,0,-1);bb(g,.6,.5,.5,0xc9ced3,1.2,.35,-1);B(g,.4,.25,.05,TVM,1.2,1.05,-1.05,1);for(const x of[-2.4,2.4]){bb(g,.4,1.6,2,0x6b7480,x,0,-1.6);for(let k=0;k<4;k++)bb(g,.3,.2,1.6,[0xd8322f,0x3a8fe8,0xe8c830,0x3aa84a][k],x,.3+k*.35,-1.6)}try{const c=mkChar(mkLook('kas1',0));c.scale.setScalar(1.5);c.position.set(-1.4,0,-.1);c.rotation.y=Math.PI*.9;g.add(c)}catch(_){}},
buruh:g=>{gnd(g,0x8a8f98);bb(g,5,.3,.8,0x3a3a42,0,0,-1.3);for(let k=0;k<5;k++)bb(g,.4,.3,.4,0xc9a15f,-2+k*1,.3,-1.3);bb(g,.5,1.6,.5,0x6b7480,1.8,0,-2.2);bb(g,1.4,.2,.2,0x6b7480,1.1,1.6,-2.2);W3L.length=0;RCOL.forEach((c,i)=>{const h=parseInt(c.slice(1),16),m=new THREE.MeshLambertMaterial({color:h,emissive:h,emissiveIntensity:.12});W3L.push(m);const l=B(g,.34,.34,.2,m,-1.35+i*.9,1.85,-2.5,1)})}
};
function w3Open(k){w3Close();let r;try{r=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){return}
 r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(320,190,false);const s=new THREE.Scene();s.add(new THREE.HemisphereLight(0xffffff,0x9a9fc8,.66));const d=new THREE.DirectionalLight(0xfff0d8,.55);d.position.set(5,9,6);s.add(d);
 const c=new THREE.PerspectiveCamera(38,320/190,.1,100);c.position.set(5,3.7,6.4);c.lookAt(0,.8,-.2);const g=new THREE.Group();s.add(g);W3L=[];try{(W3B[k]||W3B.def)(g)}catch(e){console.error(e)}
 let ch=null;try{ch=charBuild(lookMe());ch.scale.setScalar(1.7);const p=W3P[k]||[0,0,1.1];ch.position.set(p[0],p[1],p[2]);ch.rotation.y=.55;s.add(ch)}catch(_){}
 W3={r,s,c,ch,k,lamps:W3L.slice(),lit:-1,clk:new THREE.Clock(),raf:0};W3.raf=requestAnimationFrame(w3Loop);w3Attach()}
function w3Attach(){const el=$('w3');if(!el||!W3)return;try{el.appendChild(W3.r.domElement);const w=el.clientWidth||320,h=el.clientHeight||190;W3.r.setSize(w,h,false);W3.c.aspect=w/h;W3.c.updateProjectionMatrix()}catch(_){}}
function w3Loop(){if(!W3)return;const t=W3.clk.getElapsedTime(),sw=!!W3S[W3.k];if(W3.ch){const u=W3.ch.userData;W3.ch.position.y=(W3P[W3.k]||[0,0,0])[1]+Math.abs(Math.sin(t*3))*.03;if(u.A){const a=Math.sin(t*(sw?6:2.2))*(sw?.9:.25);u.A[0].rotation.x=a;u.A[1].rotation.x=-a}}
 W3.lamps.forEach((m,i)=>{m.emissiveIntensity=i===W3.lit?1.6:.12});W3.s.rotation.y=Math.sin(t*.25)*.12;W3.r.render(W3.s,W3.c);W3.raf=requestAnimationFrame(w3Loop)}
function w3Close(){const w=W3;W3=null;if(!w)return;try{cancelAnimationFrame(w.raf);w.r.dispose();if(w.r.forceContextLoss)w.r.forceContextLoss();w.r.domElement.remove()}catch(_){}}
function boot(){let on=false;const go=snap=>{if(on)return;on=true;meFix();meOffline();GH.LOADED=(snap&&snap.ts)||0;
 if(OWNER){let lt=0;try{lt=JSON.parse(localStorage.getItem(SAVEK)).ts||0}catch(_){}if(snap&&(snap.ts||0)>lt+60000&&loadData(snap)){LOCALTS=snap.ts;save();toast('☁️ Memakai kota terbaru dari server')}else if(!loadGame()&&!(snap&&loadData(snap)))init()}else if(!(snap&&loadData(snap)))init();
 document.body.classList.toggle('owner',OWNER);document.body.classList.toggle('viewer',!OWNER);if(!OWNER){$('hint').innerHTML='👀 Mode penonton — kota milik Pak Bani<br>Geser = putar • cubit = zoom<br>🪪 Ketuk kartu di kanan atas untuk jadi warga'}if(ME)checkMe();
 try{pusatPastikan();plotInit();landInit();landTerap()}catch(e){console.error(e)}
 updMenu();loop();cloudInit();pubAutoStart()};
 let has=false;if(OWNER){try{has=!!localStorage.getItem(SAVEK)}catch(_){}}
 if(typeof fetch!='function'){go(null);return}
 setTimeout(()=>go(null),has?2500:6000);ambilKota().then(go)}
boot();
if(!OWNER){setInterval(viewRefresh,120000);setTimeout(viewRefresh,8000)}

/* ===== Koneksi ke server (opsional: follow/sub/like/share/komentar otomatis). Tanpa server game tetap jalan ===== */
let wsOk=false,wsFail=0;
let FBOK=0;
function setNet(s){const n=$('net');n.className=(s==1||FBOK)?'on':'';n.textContent=s==1?'🟢 Terhubung ke server — event masuk otomatis':FBOK?'🟢 Online — pemain lain terlihat':s==2?'🔴 Server putus, mencoba lagi…':!DBU()?(OWNER?'⚪ Mode lokal — isi PAJAK_DB di config.js untuk online':'⚪ Offline — Firebase belum diisi'):'🟠 Firebase tidak terjangkau — cek internet/aturan'}
async function netProbe(){const db=DBU();if(!db||typeof fetch!='function'){FBOK=0;setNet(wsOk?1:0);return}try{const r=await fetch(db+'/hadir.json?shallow=true');FBOK=r.ok?1:0}catch(_){FBOK=0}setNet(wsOk?1:0)}
function onEvent(e){const n=Math.max(1,Math.min(+e.count||1,1000));
if(e.type=='follow'||e.type=='subscribe')ev('f',n,e.user?[e.user]:null);else if(e.type=='like')ev('l',n);else if(e.type=='share')ev('s',n);else if(e.type=='comment'&&e.text)cmt(String(e.text).slice(0,80),'@'+String(e.user||'penonton').slice(0,20))}
function connect(){let ws;try{ws=new WebSocket(typeof WS_URL!='undefined'&&WS_URL?WS_URL:(location.protocol=='https:'?'wss://':'ws://')+location.host)}catch(_){setNet(0);return}
ws.onopen=()=>{wsOk=true;wsFail=0;setNet(1)};
ws.onclose=()=>{if(wsOk){wsOk=false;setNet(2);setTimeout(connect,2000)}else if(++wsFail<3)setTimeout(connect,2000);else setNet(0)};
ws.onmessage=m=>{try{onEvent(JSON.parse(m.data))}catch(_){}}}
setNet(0);netProbe();setInterval(netProbe,60000);setTimeout(perintahTarik,4000);setInterval(perintahTarik,30000);if(OWNER&&location.protocol.startsWith('http')&&(LOCAL||(typeof WS_URL!='undefined'&&WS_URL)))connect();
