(function(g){
const clus=a=>{const o=[];let s=null,p=0;for(const v of a){if(s===null)s=p=v;else if(v-p<=3)p=v;else{o.push(Math.round((s+p)/2));s=p=v}}if(s!==null)o.push(Math.round((s+p)/2));return o};
const pad=n=>String(n).padStart(2,'0');
function parseCell(t){
 const L=t.split(/\n+/).map(s=>s.replace(/[|‘’“”'"`]/g,'').replace(/\s+/g,' ').trim()).filter(Boolean);if(!L.length)return null;
 let f=L[0].replace(/\s/g,'');const q=/^[1lI](\d{5})-?(\d)$/.exec(f);if(q)f='I'+q[1]+'-'+q[2];
 const code=/^[A-Za-zก-ฮ]\d{5}(-\d)?$/.test(f);
 if(!code&&!/โฮมรูม|แนะแนว|ชุมนุม|กิจกรรม|ลูกเสือ|ชมรม/.test(L[0]))return null;
 const rest=L.slice(1);
 return{name:code?f:L[0],teacher:code?rest.filter(s=>s.startsWith('ครู')).join(' '):'',room:code?(rest.filter(s=>!s.startsWith('ครู')).pop()||''):''};
}
async function read(gray,W,H,rc,prog){
 let s=0,n=0;for(let i=0;i<gray.length;i+=7){s+=gray[i];n++}
 const th=s/n*.55,dk=(x,y)=>gray[y*W+x]<th;
 const hy=[];for(let y=0;y<H;y++){let c=0;for(let x=0;x<W;x++)if(dk(x,y))c++;if(c>W*.6)hy.push(y)}
 const HL=clus(hy),bands=[];for(let i=0;i<HL.length-1;i++)if(HL[i+1]-HL[i]>25)bands.push([HL[i],HL[i+1]]);
 if(bands.length<4)throw new Error('grid');
 const cells=b=>{const [y0,y1]=b,vx=[];for(let x=0;x<W;x++){let c=0;for(let y=y0+4;y<y1-4;y++)if(dk(x,y))c++;if(c>(y1-y0-8)*.8)vx.push(x)}
  const V=clus(vx),o=[];for(let j=0;j<V.length-1;j++){const x0=V[j]+4,x1=V[j+1]-3;if(x1-x0>=30)o.push({x0,x1,y0:b[0]+4,y1:b[1]-4})}return o};
 const blank=c=>{let k=0;for(let y=c.y0;y<c.y1;y++)for(let x=c.x0;x<c.x1;x++)if(dk(x,y))k++;return k<40};
 const cols=[];
 for(const c of cells(bands[1])){const m=/(\d{1,2})[.:,](\d{2})/.exec(await rc(c.x0,c.y0,c.x1,c.y1));if(m)cols.push({x0:c.x0,t:pad(+m[1])+':'+m[2]})}
 if(cols.length<3)throw new Error('time');
 const body=bands.slice(2,8),seq=[1,2,3,4,5,6],jobs=[];
 body.forEach((b,i)=>cells(b).forEach(c=>{if(c.x1<=cols[0].x0+8||blank(c))return;jobs.push({c,day:seq[i]})}));
 const map={};let k=0;
 for(const {c,day} of jobs){prog&&prog(++k,jobs.length);
  const r=parseCell(await rc(c.x0,c.y0,c.x1,c.y1));if(!r)continue;
  const col=cols.reduce((a,b)=>Math.abs(b.x0-c.x0)<Math.abs(a.x0-c.x0)?b:a),key=[r.name,col.t,r.room,r.teacher].join('|');
  (map[key]=map[key]||{name:r.name,room:r.room,teacher:r.teacher,time:col.t,days:[]}).days.push(day)}
 return{items:Object.values(map).sort((a,b)=>a.time.localeCompare(b.time))};
}
g.TT={read,parseCell};if(typeof module!=='undefined')module.exports=g.TT;
})(typeof window!=='undefined'?window:globalThis);
