import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const colors = [
  ['Ember', '#ff541b', '#cc3510'],
  ['Glacier', '#95bcca', '#466884'],
  ['Graphite', '#444747', '#181919'],
];

// Upper, overlay, laces, midsole, outsole and heel accent.
const finishes:Record<string,string[]>={
  'Court 02':['#fffdf7','#e2ded6','#fffdf9','#eee3cf','#d9cbb2','#164e31'],
  'Lane 03':['#b6afa5','#999185','#fff7e9','#bd844c','#996235','#b9aea1'],
  'Pivot High':['#68202b','#50141e','#792433','#f5e6cc','#47121c','#872939'],
  'Relay 04':['#969ca5','#d9dce2','#f3f4f6','#ebebea','#263348','#174bb1'],
  'Ridge 05':['#565332','#777144','#ff791d','#b5a583','#252522','#343624'],
  'Cloud 06':['#e1d9c9','#fff8e7','#faf3e4','#f5ebd8','#ded1b8','#cfc3ad'],
};

export function sneaker(name='Flux 01') {
  const court=name==='Court 02',lane=name==='Lane 03',high=name==='Pivot High';
  const trail=name==='Ridge 05',cloud=name==='Cloud 06',relay=name==='Relay 04';
  const flat=court||lane||high;
  const finish=finishes[name];
  const root = new T.Group();
  const parts = Array.from({length:4}, () => new T.Group());
  root.add(...parts);
  const [upper, insert, foam, rubber] = parts;
  const material = (color:string) => new T.MeshStandardMaterial({color, side:T.DoubleSide});
  const [shell,trim,ivory,sole,outsole,accent]=(finish??['#ff541b','#cc3510','#fff6dc','#f3ead9','#242423','#242423']).map(material);
  const dark=material(high?'#32131c':flat?'#857e72':'#242423');
  if(relay){trim.metalness=.5;trim.roughness=.32}
  if(flat&&!lane)shell.roughness=.48;
  // Tileable height fields bake into GLB-compatible colour and tangent normal maps.
  function fabric(kind:'knit'|'grain'|'cord',repeatX:number,repeatY:number){
    const n=128,field=new Float32Array(n*n);
    let seed=93;
    const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296-.5);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const a=(x+8*(Math.floor(y/16)%2))%16-8,b=y%16-8;
      const r=Math.hypot(a*.95,b*1.18);
      field[x+n*y]=kind==='grain'?noise()*.28:
       kind==='cord'?.16*Math.sin((x+Math.abs(y%32-16))*.785398)+noise()*.08:
       .15*Math.sin(x*1.57+y*.39)-.95*Math.exp(-r*r/14)+noise()*.14;
    }
    function texture(normal:boolean){
      const c=document.createElement('canvas');c.width=c.height=n;
      const ctx=c.getContext('2d')!,pixels=ctx.createImageData(n,n);
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){
        const i=y*n+x,light=kind==='grain'?246+field[i]*(lane?170:56):233+field[i]*143;
        const gain=kind==='grain'?47:144;
        pixels.data.set(normal?[128+gain*(field[y*n+(x+1)%n]-field[i]),128+gain*(field[i]-field[(y+1)%n*n+x]),248,255]:[light,light,light,255],4*i);
      }
      ctx.putImageData(pixels,0,0);
      const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;
      t.repeat.set(repeatX,repeatY);t.anisotropy=4;
      if(!normal)t.colorSpace=T.SRGBColorSpace;
      return t;
    }
    return {map:texture(false),normalMap:texture(true)};
  }
  Object.assign(shell,flat?fabric('grain',7,5):fabric('knit',finish?9:14,finish?6:9));
  Object.assign(ivory,fabric('cord',4,1));
  ivory.roughness=.86;
  const thread=material(high?'#aa6362':trail?'#b0a580':lane?'#dbcbb6':relay?'#f7faff':'#fff6df');
  const welt=material(high?'#bcafa0':lane?'#986539':trail?'#706755':'#c6bcab');
  const ring=material(high?'#552329':trail?'#4a4830':relay?'#aeb9cb':flat?'#d4cabd':'#b6a997');
  ring.metalness=.32;ring.roughness=.38;
  const stitches:T.BufferGeometry[]=[];
  function sew(path:(t:number)=>T.Vector3,count:number){
    for(let i=0;i<count;i++){
      const a=path(i/count),b=path((i+.74)/count);
      const g=new T.CylinderGeometry(.009,.009,a.distanceTo(b),5,1,true);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize()));
      g.translate(...a.lerp(b,.5).toArray());stitches.push(g);
    }
  }
  const vec=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
  function add(group:T.Group,g:T.BufferGeometry,m:T.Material){
    const mesh=new T.Mesh(g,m);group.add(mesh);return mesh;
  }
  function tube(group:T.Group,points:T.Vector3[],r:number,m:T.Material,closed=false){
    add(group,new T.TubeGeometry(new T.CatmullRomCurve3(points,closed),48,r,8,closed),m);
  }
  function surface(group:T.Group,m:T.Material,point:(u:number,v:number)=>T.Vector3,n=80,k=32){
    const positions=[],uv=[],indices=[];
    for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){
      positions.push(...point(i/n,j/k).toArray());uv.push(i/n,j/k);
      const a=i*(k+1)+j,b=a+k+1;
      if(i<n&&j<k)indices.push(a,b,a+1,b,b+1,a+1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();add(group,g,m);
  }
  const exp=(x:number)=>Math.exp(-x*x);
  const width=(x:number)=>Math.pow(Math.max(0,1-(x/3)**6),.44)*(.91+.15*exp(x-1.36)-.13*exp(x+.55));
  const floor=(x:number)=>-.48+(flat?.135:.32)*Math.pow(Math.max(0,x/3),4)+(flat?.035:.12)*exp(x+3)+(flat?0:.12*exp((x+.84)*1.34)-.09*exp((x-1.4)*1.2));
  const height=(x:number)=> (high?1.33/(1+Math.exp(4*(x+.36))):0)
    +(cloud?.06:0)-.12*exp((x-2.24)*1.1)-(court?.26:lane?.17:0)*exp((x+1.85)*.76)+.73+1.05/(1+Math.exp(3*(x+.12)))+.18*exp((x+.75)*2)-.39*exp((x+1.88)*2);
  function body(u:number,v:number){
    const x=(u-.5)*5.88,a=v*Math.PI;
    const rise=Math.pow(Math.max(0,Math.sin(a)),.78);
    const y=floor(x)+(height(x)-.15*Math.pow(Math.max(0,x/3),4))*rise*Math.pow(Math.max(0,1-(x/2.94)**12),.45);
    return vec(x,y,width(x/0.98)*Math.cos(a)*(.97-.15*rise));
  }
  surface(upper,shell,body);
  // Closed foot-shaped sections with rounded edges and a rising toe.
  function layer(group:T.Group,m:T.Material,offset:number,depth:number,size:number){
    surface(group,m,(u,v)=>{
      const x=(u-.5)*6,a=v*2*Math.PI;
      const rounded=(t:number)=>Math.sign(t)*Math.pow(Math.abs(t),.33);
      const down=(1-rounded(Math.sin(a)))/2;
      const sculpt=flat?0:(cloud?.29:trail?.18:.12)*exp((x+.57)*2.16)
        -(cloud?.13:.055)*exp((x+2.12)*1.65)+(cloud?.05:.02)*Math.cos(5*x);
      const blend=group===foam?down:group===rubber?1:0;
      const flare=group===foam&&!flat?.055*Math.sin(Math.PI*down):0;
      return vec(x*size,floor(x)+offset-depth*down+blend*sculpt,width(x)*size*rounded(Math.cos(a))*(1+flare));
    });
  }
  const depth=cloud?.74:high?.41:flat?.48:trail?.46:.54;
  layer(insert,flat||cloud||relay?sole:dark,.035,.105,.96);
  layer(foam,sole,-.055,depth,cloud?1.025:1.01);
  layer(rubber,outsole,-depth-.02,flat?.085:.13,cloud?1.02:1);
  const steps=trail?13:cloud?15:19;
  if(!flat)for(let i=0;i<steps;i++){
    const x=-2.78+i*5.56/(steps-1);
    const arch=(cloud?.29:trail?.18:.12)*exp((x+.57)*2.16)
      -(cloud?.13:.055)*exp((x+2.12)*1.65)+(cloud?.05:.02)*Math.cos(5*x);
    for(const side of [-1,1]){
      const tread=add(rubber,new RoundedBoxGeometry(trail?.34:cloud?.33:.235,trail?.26:.145,width(x)*.94,1,.055),relay&&i%4<2?accent:outsole);
      tread.position.set(x,floor(x)-depth-.148+arch,side*width(x)*.49);
      tread.rotation.set(0,side*(trail?.24:.1),x>1?.45*(x/3)**3:0);
    }
  }
  for(const side of [1,-1]){
    const sideAt=(x:number,h:number)=>body(x/5.88+.5,side===1?h:1-h);
    const line=(coords:number[][],r:number,m:T.Material)=>tube(upper,coords.map(([x,h])=>sideAt(x,h)),r,m);
    const seam=(from:number,to:number,h0:number,h1:number,count:number)=>sew(t=>{
      const p=sideAt(T.MathUtils.clamp(from+(to-from)*t,-2.91,2.91),h0+(h1-h0)*t);
      p.z+=side*.045;p.y+=.018;return p;
    },count);
    seam(-2.7,2.65,.032,.032,56);
    seam(-.96,1.3,.277,.277,28);
    seam(1.37,1.91,.262,.033,12);
    if(finish){
      // Contoured overlays follow the same surface as the upper on both sides.
      function panel(left:number,right:number,low:number,top:number,slope:number,m:T.Material){
        surface(upper,m,(u,v)=>{
          const x=T.MathUtils.clamp(left+(right-left)*u+slope*v,-2.935,2.935);
          const p=sideAt(x,low+(top-low)*v);
          p.z+=side*.025;p.y+=.016;return p;
        },30,10);
        if(right-left>.45&&right+slope<2.92)seam(right-.04,right+slope-.04,low+.012,top-.012,12);

      }
      panel(-1.03,1.32,.265,.35,.13,trim);
      panel(-2.935,relay||cloud?-2.52:-1.68,court?.24:.015,court?.46:.28,court?0:-.36,relay||cloud?trim:accent);
      line([[-2.48,.02],[-1.72,.12],[-1.26,.24],[-.91,.31]],.026,trim);
      if(flat){
        line([[1.33,.31],[1.48,.18],[1.68,.07],[1.92,.01]],.026,trim);
        line([[-2.77,.035],[-1.6,.036],[0,.03],[1.6,.05],[2.78,.16]],.029,trim);
        if(court)for(let j=0;j<3;j++)for(let i=0;i<4;i++){
          const dot=add(upper,new T.SphereGeometry(.032,8,6),dark);
          dot.position.copy(sideAt(-.88+j*.44+i*.105,.07+.046*i));
        }
        if(lane)panel(-1.44,.25,.02,.235,.65,trim);
        if(high){
          panel(-2.82,-.72,.23,.315,.14,trim);
          line([[-2.67,.34],[-1.97,.32],[-1.15,.34],[-.69,.39]],.065,accent);
          panel(1.54,2.9,.01,.115,.41,trim);
        }
      }else{
        panel(1.64,2.92,.01,.16,.52,trail?outsole:trim);
        if(trail){
          for(let j=0;j<3;j++)panel(-1.76+j*.78,-1.51+j*.78,.02,.305,.61,trim);
          line([[-2.78,.13],[-1.58,.05],[-.83,.25],[-.54,.035],[.06,.24],[.27,.035],[.92,.24],[1.49,.06]],.053,trim);
        }else{
          function band(path:number[][],span:number,mat:T.Material){
            const curve=new T.CatmullRomCurve3(path.map(([x,h])=>vec(x,h,0)));
            surface(upper,mat,(u,v)=>{
              const {x,y}=curve.getPoint(u);
              const q=sideAt(x, y+span*(v-.5));
              q.z+=side*(.038+.014*Math.sin(v*Math.PI));
              return q;
            },72,6);
            sew(t=>{
              const {x,y}=curve.getPoint(t),q=sideAt(x,y+span*.26);
              q.z+=side*.054;return q;
            },Math.ceil(curve.getLength()*10));

          }
          band([[-2.77,.22],[-1.8,.14],[-.6,.08],[.16,.19],[1.1,.27]],.066,trim);
          band([[-2.74,.09],[-1.9,.17],[-1.15,.22],[-.6,.28]],.05,relay?accent:trim);
          band([[-1.33,.22],[-1.5,.15],[-.91,.075],[-.48,.036]],.065,trim);
          band([[.55,.22],[.26,.15],[.57,.066],[.91,.04]],.055,trim);
          band([[1.32,.23],[1.1,.14],[1.53,.075],[2.6,.088]],.065,trim);
          if(relay)band([[1.18,.18],[1.24,.106],[1.57,.05]],.035,accent);
          for(const x of (cloud?[-2.24,-1.61,.59,1.26,1.95]:[-2.42,-.61])){
            const pod=add(foam,new T.SphereGeometry(1,24,14),relay&&x<0?accent:sole);
            pod.scale.set(cloud?.61:.48,cloud?.34:.115,.155);
            pod.position.set(x,floor(x)-depth*(cloud?.74:.49),side*width(x)*.93);
          }
        }
      }
    }else{
    line([[-2.75,.15],[-2.2,.18],[-1.55,.16],[-.95,.25],[.8,.32],[1.65,.18],[2.65,.12]],.05,trim);
    line([[-2.55,.02],[-2.28,.25],[-2.15,.36]],.085,trim);
    line([[-.77,.33],[.08,.32],[.88,.31],[1.45,.27]],.105,trim);
    // N monogram follows the curvature of both side panels.
    for(const [start,end] of [[-1.08,-.65],[.05,-.65],[.05,.48]]){
      surface(upper,ivory,(u,v)=>{
        const p=sideAt(start+(end-start)*u+v*.19,.04+.23*u);
        p.z+=side*.043;return p;
      },18,3);
    }
    }
    for(let j=0;j<(flat?1:2);j++){
      const points=Array.from({length:65},(_,i)=>{
        const x=-2.9+i*5.8/64;
        const wave=flat?0:.064*Math.sin(2.8*x)+.06*exp((x+.65)*2);
        return vec(x,floor(x)-.177-j*.127+wave,side*width(x)*(flat?1.007:cloud?1.068:1.055));
      });
      tube(foam,points,flat?.012:.021,j===0?welt:sole);
    }
  }
  // Padded gusset and individually crossed laces seated into eyelets.
  surface(upper,shell,(u,v)=>{
    const p=body((-1.13+2.63*u)/5.88+.5,.34+.32*v);
    p.y+=.022+.08*exp(u*9);return p;
  },36,16);
  const rows=high?9:7;
  const row=(i:number)=>(high?-1.04:-.83)+i*(high?.29:.35);
  for(let i=0;i<rows;i++){
    for(const side of [-1,1]){
      const h=.5+side*.162;
      const p=body(row(i)/5.88+.5,h);
      const eye=add(upper,new T.TorusGeometry(.068,.017,6,14),ring);
      eye.position.copy(p);eye.position.y+=.045;
      eye.rotation.x=-Math.PI/2-side*.77;
      if(i===rows-1)continue;
      const path=Array.from({length:19},(_,j)=>{
        const t=j/18,x=row(i)+(row(i+1)-row(i))*t;
        const q=body(x/5.88+.5,h-side*.324*t);
        q.y+=.048+(side===1?.115:.046)*Math.sin(Math.PI*t);
        return q;
      });
      tube(upper,path,trail?.054:.046,ivory);
    }
  }
  const seams=mergeGeometries(stitches);
  add(upper,seams,thread);stitches.forEach(g=>g.dispose());
  // Follow the actual upper at the heel so tall collars stay connected.
  function opening(a:number,r:number){
    const x=-1.91+.75*r*Math.cos(a);
    const p=body(x/5.88+.5,.5-.17*r*Math.sin(a));
    p.y+=.027;
    return p;
  }
  const collar=Array.from({length:48},(_,i)=>opening(i*Math.PI/24,1));
  tube(upper,collar,.105,court?accent:trim,true);
  surface(upper,dark,(u,v)=>opening(u*2*Math.PI,v));
  if(!flat)tube(upper,[vec(-2.7,.85,0),vec(-2.95,1.45,0),vec(-2.65,1.35,0),vec(-2.55,1.1,0)],.07,accent);
  return {root,parts,shell,trim};
}
