(function(g){
const clus=(a,gap)=>{const o=[];let s=null,p=0;for(const v of a){if(s===null)s=p=v;else if(v-p<=gap)p=v;else{o.push(Math.round((s+p)/2));s=p=v}}if(s!==null)o.push(Math.round((s+p)/2));return o};
const pad=n=>String(n).padStart(2,'0');
function darkMap(gray,W,H){
 const S=W+1,I=new Int32Array(S*(H+1));
 for(let y=0;y<H;y++){let r=0;for(let x=0;x<W;x++){r+=gray[y*W+x];I[(y+1)*S+x+1]=I[y*S+x+1]+r}}
 const R=Math.max(10,Math.round(Math.min(W,H)/35)),D=new Uint8Array(W*H);
 for(let y=0;y<H;y++){const y0=Math.max(0,y-R),y1=Math.min(H,y+R+1);
  for(let x=0;x<W;x++){const x0=Math.max(0,x-R),x1=Math.min(W,x+R+1),n=(x1-x0)*(y1-y0),m=(I[y1*S+x1]-I[y0*S+x1]-I[y1*S+x0]+I[y0*S+x0])/n,v=gray[y*W+x];
   D[y*W+x]=(v<m*.8&&v<m-28)?1:0}}
 return D}
function skew(gray,W,H){
 const D=darkMap(gray,W,H),pts=[];
 for(let y=0;y<H;y+=2)for(let x=(y>>1)%3;x<W;x+=3)if(D[y*W+x])pts.push(x,y);
 let best=0,bs=-1;
 for(let a=-6;a<=6.001;a+=.25){const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180),h=new Float64Array(H*2+W+10),off=W+5;
  for(let i=0;i<pts.length;i+=2){h[Math.round(pts[i+1]*c-pts[i]*s)+off]++}
  let sc=0;for(let i=0;i<h.length;i++)sc+=h[i]*h[i];if(sc>bs){bs=sc;best=a}}
 return best}
function parseCell(t){
 const L=t.split(/\n+/).map(s=>s.replace(/[|‘’“”'"`]/g,'').replace(/\s+/g,' ').trim()).filter(Boolean);if(!L.length)return null;
 let f=L[0].replace(/\s/g,'');const q=/^[1lI](\d{5})-?(\d)$/.exec(f);if(q)f='I'+q[1]+'-'+q[2];
 const code=/^[A-Za-zก-ฮ]\d{5}(-\d)?$/.test(f);
 if(!code&&!/โฮมรูม|แนะแนว|ชุมนุม|กิจกรรม|ลูกเสือ|ชมรม/.test(L[0]))return null;
 const rest=L.slice(1);
 return{name:code?f:L[0],teacher:code?rest.filter(s=>s.startsWith('ครู')).join(' '):'',room:code?(rest.filter(s=>!s.startsWith('ครู')).pop()||''):''};
}
async function read(gray,W,H,rc,prog){
 const D=darkMap(gray,W,H),dk=(x,y)=>D[y*W+x];
 const hy=[];let mx=0;const rows=new Int32Array(H);
 for(let y=0;y<H;y++){let c=0;for(let x=0;x<W;x++)c+=D[y*W+x];rows[y]=c;if(c>mx)mx=c}
 for(let y=0;y<H;y++)if(rows[y]>Math.max(mx*.55,W*.3))hy.push(y);
 const HL=clus(hy,6),bands=[];for(let i=0;i<HL.length-1;i++)if(HL[i+1]-HL[i]>25)bands.push([HL[i],HL[i+1]]);
 if(bands.length<4)throw new Error('ไม่พบเส้นตาราง (พบ '+bands.length+' แถว)');
 const cells=b=>{const [y0,y1]=b,vx=[];for(let x=0;x<W;x++){let c=0;for(let y=y0+5;y<y1-5;y++)c+=D[y*W+x];if(c>(y1-y0-10)*.7)vx.push(x)}
  const V=clus(vx,6),o=[];for(let j=0;j<V.length-1;j++){const x0=V[j]+5,x1=V[j+1]-4;if(x1-x0>=30)o.push({x0,x1,y0:b[0]+5,y1:b[1]-5})}return o};
 const blank=c=>{let k=0;for(let y=c.y0;y<c.y1;y++)for(let x=c.x0;x<c.x1;x++)k+=D[y*W+x];return k<40};
 const cols=[];
 for(const c of cells(bands[1])){const m=/(\d{1,2})[.:,](\d{2})/.exec(await rc(c.x0,c.y0,c.x1,c.y1));if(m)cols.push({x0:c.x0,t:pad(+m[1])+':'+m[2]})}
 if(cols.length<3)throw new Error('ไม่พบแถวเวลาของตาราง (อ่านเวลาได้ '+cols.length+' ช่อง)');
 const body=bands.slice(2,8),seq=[1,2,3,4,5,6],jobs=[];
 body.forEach((b,i)=>cells(b).forEach(c=>{if(c.x1<=cols[0].x0+8||blank(c))return;jobs.push({c,day:seq[i]})}));
 const map={};let k=0;
 for(const {c,day} of jobs){prog&&prog(++k,jobs.length);
  const r=parseCell(await rc(c.x0,c.y0,c.x1,c.y1));if(!r)continue;
  const col=cols.reduce((a,b)=>Math.abs(b.x0-c.x0)<Math.abs(a.x0-c.x0)?b:a),key=[r.name,col.t,r.room,r.teacher].join('|');
  (map[key]=map[key]||{name:r.name,room:r.room,teacher:r.teacher,time:col.t,days:[]}).days.push(day)}
 return{items:Object.values(map).sort((a,b)=>a.time.localeCompare(b.time))};
}
g.TT={read,parseCell,skew};if(typeof module!=='undefined')module.exports=g.TT;
})(typeof window!=='undefined'?window:globalThis);
