// Builds a compact map: polygons as Mercator coords, simplified; output JSON of delta-encoded ints.
import fs from 'fs'; import {feature,mesh} from 'topojson-client';
const j=f=>JSON.parse(fs.readFileSync(f));
const W=-168,E=60,S=-24,N=78;
const merc=([x,y])=>[x*Math.PI/180, -Math.log(Math.tan(Math.PI/4+Math.max(-80,Math.min(80,y))*Math.PI/360))];
function clip(ring,[w,s,e,n]){ // Sutherland-Hodgman in lon/lat
 const edges=[[p=>p[0]>=w,(a,b)=>{const t=(w-a[0])/(b[0]-a[0]);return [w,a[1]+t*(b[1]-a[1])]}],[p=>p[0]<=e,(a,b)=>{const t=(e-a[0])/(b[0]-a[0]);return [e,a[1]+t*(b[1]-a[1])]}],[p=>p[1]>=s,(a,b)=>{const t=(s-a[1])/(b[1]-a[1]);return [a[0]+t*(b[0]-a[0]),s]}],[p=>p[1]<=n,(a,b)=>{const t=(n-a[1])/(b[1]-a[1]);return [a[0]+t*(b[0]-a[0]),n]}]];
 let r=ring; for(const [inn,x] of edges){const o=[];for(let i=0;i<r.length;i++){const a=r[(i+r.length-1)%r.length],b=r[i];const ia=inn(a),ib=inn(b);if(ib){if(!ia)o.push(x(a,b));o.push(b)}else if(ia)o.push(x(a,b))}r=o;if(!r.length)return[]}return r}
function simp(p,t){ if(p.length<4)return p; const k=new Uint8Array(p.length);k[0]=k[p.length-1]=1;const st=[[0,p.length-1]];while(st.length){const[a,b]=st.pop();let m=0,mi=-1;const[ax,ay]=p[a],[bx,by]=p[b];const L=Math.hypot(bx-ax,by-ay);for(let i=a+1;i<b;i++){const d=L?Math.abs((by-ay)*p[i][0]-(bx-ax)*p[i][1]+bx*ay-by*ax)/L:Math.hypot(p[i][0]-ax,p[i][1]-ay);if(d>m){m=d;mi=i}}if(m>t){k[mi]=1;st.push([a,mi],[mi,b])}}return p.filter((_,i)=>k[i])}
const area=r=>{let a=0;for(let i=0;i<r.length;i++){const[p,q]=r[i],[s,t]=r[(i+1)%r.length];a+=p*t-s*q}return Math.abs(a/2)};
const rings=g=>g.type==='GeometryCollection'?g.geometries.flatMap(rings):g.type==='MultiPolygon'?g.coordinates.flat():g.type==='Polygon'?g.coordinates:[];
const Q=20000;
const near=([x,y])=>(x>-100&&x<-66&&y>28&&y<49.5)||(x>-11&&x<5&&y>48&&y<59.5);
function enc(list,tol,minA,far){const out=[];let n=0;for(const r of list){const isN=r.some(near);
 let s;if(!isN)s=simp(r.map(merc),far);else{s=[];let i=0;while(i<r.length){const f=near(r[i]);let k=i;while(k<r.length&&near(r[k])===f)k++;s.push(...simp(r.slice(i,Math.min(k+1,r.length)).map(merc),f?tol:far));i=k}}
 if(s.length<3||area(s)<(isN?minA:far*far*40))continue;const a=[];let px=0,py=0;for(const[x,y]of s){const X=Math.round(x*Q),Y=Math.round(y*Q);a.push(X-px,Y-py);px=X;py=Y}out.push(a);n+=s.length}console.log(out.length,'rings',n,'pts');return out}
const fine=[-100,30,-70,48.5]; const box=[W,S,E,N];
const w=j('node_modules/world-atlas/land-50m.json'); const land=rings(feature(w,w.objects.land).features?{type:'GeometryCollection',geometries:feature(w,w.objects.land).features.map(f=>f.geometry)}:feature(w,w.objects.land).geometry).map(r=>clip(r,box)).filter(r=>r.length>3);
const lk=j('lakes.geojson').features.filter(f=>(f.properties.scalerank??9)<=3).flatMap(f=>rings(f.geometry)).map(r=>clip(r,box)).filter(r=>r.length>3);
const us=j('node_modules/us-atlas/states-10m.json'); const inner=mesh(us,us.objects.states,(a,b)=>a!==b).coordinates.filter(l=>l.some(([x,y])=>x>W&&x<-60&&y>S&&y<50));
const st=[];let sn=0;for(const l of inner){const s=simp(l.map(merc),.0007);const a=[];let px=0,py=0;for(const[x,y]of s){const X=Math.round(x*Q),Y=Math.round(y*Q);a.push(X-px,Y-py);px=X;py=Y}st.push(a);sn+=s.length}console.log('states',sn);
const out={q:Q,land:enc(land,.00035,1.5e-6,.0035),lakes:enc(lk,.0002,3e-6,.003),states:st};
fs.writeFileSync(process.argv[2],JSON.stringify(out));
// Salt Creek and the Des Plaines River, from the USGS National Hydrography Dataset (public domain).
const RQ=4e6; const lines={};
for(const f of j('nhd6.json').features){const n=f.properties.gnis_name||f.properties.GNIS_NAME;(lines[n]??=[]).push(...(f.geometry.type==='LineString'?[f.geometry.coordinates]:f.geometry.coordinates))}
const key=p=>p[0].toFixed(5)+','+p[1].toFixed(5);
function join(ls){ls=ls.map(l=>l.slice());for(let go=true;go;){go=false;outer:for(let a=0;a<ls.length;a++)for(let b=0;b<ls.length;b++)if(a!==b&&key(ls[a].at(-1))===key(ls[b][0])){ls[a].push(...ls[b].slice(1));ls.splice(b,1);go=true;break outer}}return ls}
out.rivers=Object.entries(lines).map(([name,ls])=>{let n=0;const paths=join(ls).filter(l=>l.length>8).map(l=>{const s=simp(l.map(merc),3e-6);n+=s.length;let px=0,py=0;return s.flatMap(([x,y])=>{const X=Math.round(x*RQ),Y=Math.round(y*RQ);const r=[X-px,Y-py];px=X;py=Y;return r})});console.log(name,paths.length,'paths',n,'pts');return{name,q:RQ,paths}});
fs.writeFileSync(process.argv[2],JSON.stringify(out));
