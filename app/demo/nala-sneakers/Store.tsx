'use client';
import {useEffect,useRef,useState} from 'react';
import * as T from 'three';
import Image from 'next/image';
import {ShoppingBag, Heart, X} from 'lucide-react';
import {sneaker,colors} from './model';
import './sneakers.css';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {studio} from './studio';

const stories=[
 ['FLUX 01','Geser untuk memutar sepatu atau gulir untuk melihat konstruksinya.'],
 ['360°','Siluet rendah, tumit berlapis, dan ujung sol yang melengkung.'],
 ['INSIDE','Upper rajut · Insole · Midsole busa · Outsole karet'],
 ['KNIT','Lihat dari dekat pola rajut, panel samping, dan tali silang.'],
 ['YOUR PAIR','Pilih warna dan ukuran EU untuk pasanganmu.']
];
const price=(amount:number)=>'Rp'+amount.toLocaleString('id-ID');
const products=[
 ...colors.map(([color])=>({name:'Flux 01',color,category:'Running',amount:899000,original:0})),
 {name:'Court 02',color:'Forest',category:'Lifestyle',amount:749000,original:0},
 {name:'Lane 03',color:'Stone',category:'Lifestyle',amount:639000,original:799000},
 {name:'Pivot High',color:'Merlot',category:'Basketball',amount:1149000,original:0},
 {name:'Relay 04',color:'Cobalt',category:'Running',amount:999000,original:0},
 {name:'Ridge 05',color:'Olive',category:'Trail',amount:1249000,original:0},
 {name:'Cloud 06',color:'Ivory',category:'Lifestyle',amount:799000,original:999000},
].map((item,id)=>({...item,id}));
const sizes=[38,39,40,41,42,43,44,45];
type Cart={id:number;size:number;qty:number};
function ProductPreview({variant}:{variant:number}){
 const ref=useRef<HTMLCanvasElement>(null);
 const [state,setState]=useState<'loading'|'ready'|'error'>('loading');
 const label=products[variant].name+' '+products[variant].color;
 useEffect(()=>{
  const view=ref.current!;
  let closed=false;
  let release=()=>{};
  const dispose=(root:T.Object3D)=>root.traverse(obj=>{
   if(obj instanceof T.Mesh){
    obj.geometry.dispose();
    obj.material.map?.dispose();obj.material.normalMap?.dispose();
    obj.material.dispose();
   }
  });
  new GLTFLoader().loadAsync(`/nala-sneakers/shoe-${variant}.glb`).then(({scene:model})=>{
   if(closed){dispose(model);return}
   const renderer=new T.WebGLRenderer({canvas:view,alpha:true,antialias:true});
   const {scene,camera,pose}=studio(model);
   let yaw=0,last=0;
   function draw(){
    pose(yaw);
    renderer.render(scene,camera);
   }
   function resize(){
    if(!view.clientWidth)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    renderer.setSize(view.clientWidth,view.clientHeight,false);
    draw();
   }
   const observer=new ResizeObserver(resize);
   observer.observe(view);
   view.onpointerdown=e=>{last=e.clientX;view.setPointerCapture(e.pointerId)};
   view.onpointermove=e=>{
    if(!view.hasPointerCapture(e.pointerId))return;
    yaw+=(e.clientX-last)*2*Math.PI/view.clientWidth;last=e.clientX;draw();
   };
   view.onkeydown=e=>{
    if(['ArrowRight','ArrowLeft'].includes(e.key)){
     e.preventDefault();yaw+=e.key==='ArrowRight'?.25:-.25;draw();
    }
   };
   release=()=>{
    observer.disconnect();view.onpointerdown=view.onpointermove=view.onkeydown=null;
    dispose(scene);renderer.dispose();
   };
   resize();
   setState('ready');
  }).catch(()=>{if(!closed)setState('error')});
  return ()=>{closed=true;release()};
 },[variant]);
 return <>
  <figure className="product-view">
   <Image style={{visibility:state==="ready"?"hidden":"visible"}} src={`/nala-sneakers/shoe-${variant}.png`} alt={label} width={960} height={600} unoptimized/>
   <canvas ref={ref} tabIndex={state==='ready'?0:-1} aria-label={label+' 3D'} style={{opacity:state==='ready'?1:0}}/>
  </figure>
  <p role="status" style={{textAlign:'center',marginBottom:14}}>{state==='ready'?'↔ Geser untuk memutar 3D':state==='loading'?'Memuat model 3D…':'Model 3D tidak tersedia'}</p>
 </>;
}
export default function Store(){
 const stage=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null),bag=useRef<HTMLDialogElement>(null);
 const [chapter,setChapter]=useState(0),[color,setColor]=useState(0),[size,setSize]=useState(42);
 const [items,setItems]=useState<Cart[]>([]),[done,setDone]=useState(false),[fallback,setFallback]=useState(false);
 const updateColor=useRef((value:number)=>{void value});
 useEffect(()=>{
  const area=stage.current!,view=canvas.current!;
  const context=view.getContext('webgl2',{alpha:true,antialias:true});
  if(!context){setFallback(true);return}
  const renderer=new T.WebGLRenderer({canvas:view,context,alpha:true,antialias:true});
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,4,-4,.1,100);
  camera.position.set(0,0,15);
  const shoe=sneaker();scene.add(shoe.root);
  const key=new T.DirectionalLight(0xfff9ed,2.1);key.position.set(4,7,4);
  const rim=new T.DirectionalLight(0xffffff,1.7);rim.position.set(-5,3,-4);
  scene.add(new T.HemisphereLight(0xffffff,0xb5a998,1.65),key,rim);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let yaw=0,start=0,drag=false,raf=0;
  function draw(){
   raf=0;
   const p=T.MathUtils.clamp(-area.getBoundingClientRect().top/(area.offsetHeight-view.offsetHeight),0,1);
   const ease=(a:number,b:number)=>T.MathUtils.smoothstep(p,a,b);
   const opened=motion.matches?Number(p>=.37&&p<.65):ease(.32,.46)-ease(.58,.69);
   const zoom=motion.matches?0:ease(.63,.74)-ease(.78,.91);
   setChapter(p<.09?0:p<.36?1:p<.65?2:p<.87?3:4);
   shoe.parts.forEach((part,i)=>part.position.y=opened*[1.05,.16,-.47,-1.23][i]);
   shoe.root.rotation.set(.29+.16*opened,-.45+yaw+(motion.matches?0:Math.PI*2*ease(.035,.36))+.3*opened,-.16+.16*opened+.24*zoom);
   const wide=view.clientWidth>700;
   shoe.root.position.y=wide ? -.35 : 0;
   const scale=(1+zoom*.65)*(1-opened*.22)*(wide?.87:1);
   shoe.root.scale.setScalar(scale);
   renderer.render(scene,camera);
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
  function resize(){
   const w=view.clientWidth,h=view.clientHeight;
   renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h,false);
   const width=Math.max(7.5,6.1*w/h);
   camera.left=-width/2;camera.right=width/2;camera.top=width*h/w/2;camera.bottom=-camera.top;
   camera.updateProjectionMatrix();schedule();
  }
  function down(e:PointerEvent){drag=true;start=e.clientX;view.setPointerCapture(e.pointerId)}
  function move(e:PointerEvent){if(drag){yaw+=(e.clientX-start)*.012;start=e.clientX;schedule()}}
  function up(){drag=false}
  function rotate(e:KeyboardEvent){if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();yaw+=e.key==='ArrowRight'?.3:-.3;schedule()}}
  updateColor.current=i=>{shoe.shell.color.set(colors[i][1]);shoe.trim.color.set(colors[i][2]);schedule()};
  view.addEventListener('pointerdown',down);view.addEventListener('pointermove',move);view.addEventListener('lostpointercapture',up);view.addEventListener('keydown',rotate);
  const observer=new ResizeObserver(resize);observer.observe(view);resize();
  window.addEventListener('scroll',schedule,{passive:true});
  return ()=>{
   observer.disconnect();window.removeEventListener('scroll',schedule);cancelAnimationFrame(raf);
   view.removeEventListener('pointerdown',down);view.removeEventListener('pointermove',move);view.removeEventListener('lostpointercapture',up);view.removeEventListener('keydown',rotate);
   shoe.root.traverse(obj=>{if(obj instanceof T.Mesh){obj.geometry.dispose();obj.material.map?.dispose();obj.material.normalMap?.dispose();obj.material.dispose()}});renderer.dispose();
  };
 },[]);
 const count=items.reduce((a,b)=>a+b.qty,0);
 const [query,setQuery]=useState('');
 const [category,setCategory]=useState('Semua');
 const [sort,setSort]=useState('Pilihan');
 const [saved,setSaved]=useState<number[]>([]);
 const [selected,setSelected]=useState(0);
 const detail=useRef<HTMLDialogElement>(null);
 const [preview,setPreview]=useState(false);
 const product=products[selected];
 const visible=products.filter(item=>{
  const match=[item.name,item.color,item.category].join(' ').toLowerCase().includes(query.trim().toLowerCase());
  return match && (category==='Semua'||category===item.category||(category==='Sale'&&item.original>0)||(category==='Favorit'&&saved.includes(item.id)));
 });
 if(sort!=='Pilihan')visible.sort((a,b)=>sort==='Termurah'?a.amount-b.amount:b.amount-a.amount);
 const total=items.reduce((sum,item)=>sum+products[item.id].amount*item.qty,0);
 function add(id:number){
  const match=items.find(x=>x.id===id&&x.size===size);
  setItems(match?items.map(x=>x===match?{...x,qty:x.qty+1}:x):[...items,{id,size,qty:1}]);
  detail.current?.close();
  setDone(false);bag.current?.showModal();
 }
 function cartButton(){
  return <button onClick={()=>bag.current?.showModal()}><ShoppingBag size={19}/> Tas ({count})</button>
 }
 return <main className="flux">
 <div ref={stage} className="flux-story"><div className="flux-stage">
 <header><b>NALA<span>®</span></b><a href="#koleksi">Shop</a><a href="#pilih">Ukuran</a>{cartButton()}</header>
 <h1>{stories[chapter][0]}</h1>
 <div className="flux-shadow"/>
 <canvas ref={canvas} tabIndex={0} aria-label="Model Flux 01. Geser horizontal atau gunakan tombol panah untuk memutar."/>
 {fallback&&<p className="flux-error">Aktifkan WebGL 2 untuk melihat model 3D.</p>}
 <div className="flux-bottom"><div><strong>NALA / FLUX 01</strong><p>{stories[chapter][1]}</p></div><div className="flux-palette">{colors.map(([name,hex],i)=><button key={name} aria-label={name} aria-pressed={color===i} style={{background:hex}} onClick={()=>{setColor(i);updateColor.current(i)}}/>)}<small>{colors[color][0]}</small></div></div>
 </div></div>
 <section id="pilih"><div><small>NALA SNEAKERS / {colors[color][0]}</small><h2>FLUX 01</h2><p>{price(products[color].amount)}</p><a href="#warna" onClick={e=>{e.preventDefault();window.scrollTo({top:stage.current!.offsetHeight-window.innerHeight,behavior:'smooth'})}}>Lihat warna di model 3D</a></div>
 <div><strong>Ukuran EU</strong><div className="flux-sizes">{sizes.map(n=><button key={n} aria-pressed={size===n} onClick={()=>setSize(n)}>{n}</button>)}</div><button className="flux-buy" onClick={()=>add(color)}>Masukkan ke tas</button><p>Konsep portofolio · Harga dan checkout simulasi.</p></div></section>
 <div id="koleksi" className="nala-shop">
 <div className="shop-tools"><h2>Koleksi NALA</h2>{cartButton()}</div>
 <div className="shop-tools">
 <input type="search" placeholder="Cari model, warna, atau kategori" aria-label="Cari sneakers" value={query} onChange={e=>setQuery(e.target.value)}/>
 <select aria-label="Urutkan harga" value={sort} onChange={e=>setSort(e.target.value)}>{['Pilihan','Termurah','Termahal'].map(label=><option key={label}>{label}</option>)}</select>
 </div>
 <div className="shop-tabs">{['Semua','Running','Lifestyle','Basketball','Trail','Sale','Favorit'].map(label=><button key={label} aria-pressed={category===label} onClick={()=>setCategory(label)}>{label}{label==='Favorit'&&' ('+saved.length+')'}</button>)}</div>
 <p role="status">{visible.length} produk</p>
 <div className="shop-grid">{visible.map(item=><article key={item.id}>
 <button className="shop-card" onClick={()=>{setSelected(item.id);setPreview(true);if(item.id<3){setColor(item.id);updateColor.current(item.id)}detail.current?.showModal()}}>
 <Image src={`/nala-sneakers/shoe-${item.id}.png`} alt={item.name+' '+item.color} unoptimized width={960} height={600}/>
 <small>{item.category}</small><strong>{item.name} · {item.color}</strong>
 <span>{price(item.amount)} {item.original>0&&<del>{price(item.original)}</del>}</span>
 </button>
 <button className="shop-heart" aria-label={'Favorit '+item.name+' '+item.color} aria-pressed={saved.includes(item.id)} onClick={()=>setSaved(saved.includes(item.id)?saved.filter(id=>id!==item.id):[...saved,item.id])}><Heart size={20} fill={saved.includes(item.id)?'currentColor':'none'}/></button>
 </article>)}</div>
 {!visible.length&&<button className="flux-buy" onClick={()=>{setCategory('Semua');setQuery('')}}>Tampilkan semua produk</button>}
 </div>
 <dialog ref={detail} onClose={()=>setPreview(false)} aria-label="Detail sneakers">
 <button aria-label="Tutup detail" onClick={()=>detail.current?.close()}><X/></button>
 <h3>{product.name} · {product.color}</h3>
 {preview&&!fallback?<ProductPreview key={selected} variant={selected}/>:<Image className="shop-preview" src={`/nala-sneakers/shoe-${selected}.png`} alt={product.name} unoptimized width={960} height={600}/>}
 <strong>{price(product.amount)} · EU {size}</strong>
 <div className="flux-sizes">{sizes.map(n=><button key={n} aria-pressed={size===n} onClick={()=>setSize(n)}>{n}</button>)}</div>
 <button className="flux-buy" onClick={()=>add(product.id)}>Masukkan ke tas</button>
 {selected<3&&<button onClick={()=>{detail.current?.close();setColor(selected);updateColor.current(selected);window.scrollTo(0,0)}}>Lihat cerita 3D</button>}
 </dialog>
 <dialog ref={bag}><button aria-label="Tutup" onClick={()=>bag.current?.close()}><X/></button><h3>Tas belanja</h3>
 {items.map((item,i)=><div key={item.id+'-'+item.size}><p>{products[item.id].name} · {products[item.id].color} · EU {item.size} × {item.qty}</p><button onClick={()=>setItems(items.filter((_,j)=>j!==i))}>Hapus</button></div>)}
 {count>0?<button className="flux-buy" onClick={()=>{setDone(true);setItems([])}}>Simulasi checkout · {price(total)}</button>:<p>{done?'Simulasi selesai. Tidak ada pembayaran yang diproses.':'Tas masih kosong.'}</p>}</dialog></main>
}
