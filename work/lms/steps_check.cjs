// Tính lại từng dấu bằng trong lời giải, tìm bước còn viết kiểu cũ và đáp án không xuất hiện trong lời giải. Chạy: node steps_check.cjs
const fs=require('fs');
const src=['steps.js','content.js','solved.js','drive_quiz.js','extra.js','solutions.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
const exercises=new Function(src+'\nreturn exercises;')();
const THEORY=new Set(['lo','10','drive-trac-nghiem']);
function value(piece) {
  let s=piece.replace(/−/g,'-').replace(/\((?:lệnh |[A-ZĐ])[^()]*\)/g,'').replace(/\(%²\)/g,'');
  for (let old; old!==s;) { old=s; s=s.replace(/\[\[((?:(?!\[\[|\]\]|\|\|).)*)\|\|((?:(?!\[\[|\]\]|\|\|).)*)\]\]/g,'(($1)/($2))'); }
  for (let old; old!==s;) { old=s; s=s.replace(/\^\{([^{}]*)\}/g,'**($1)'); }
  s=s.replace(/\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g,n=>n.replace(/\./g,'').replace(',','.'))
    .replace(/([\d.]+)%/g,'($1/100)').replace(/([\d.]+) triệu/g,'($1*1e6)').replace(/([\d.]+) tỷ/g,'($1*1e9)')
    .replace(/√([\d.]+)/g,'(Math.sqrt($1)/100)').replace(/min\(([^;()]*);([^;()]*)\)/g,'Math.min($1,$2)').replace(/×/g,'*').replace(/\[/g,'(').replace(/\]/g,')')
    .replace(/ (?:đ|CP|USD|HKD|EUR|GBP|lần|ngày)(?![\p{L}])/gu,'').trim();
  if (!s || !/\d/.test(s) || /[^\d\s.+\-*/(),e]/.test(s.replace(/Math\.(sqrt|min)/g,''))) return null;
  try { const v=Function('return '+s)(); return Number.isFinite(v)?v:null; } catch { return null; }
}
let bad=0, equal=0, rowsN=0, worst=[]; const fail=m=>{bad++;console.log('LỖI',m)};
const number=n=>n.replace(/\./g,'').replace('−','-').replace(',','.');
for (const e of exercises) {
  const steps=e.steps||[]; if (THEORY.has(e.id)) continue;
  const groups=e.parts?e.parts.map(p=>p.steps):[steps];
  groups.flat().forEach((s,i)=>{ if(!s) fail(e.id+' bước '+i+' trống'); else if(typeof s==='string') console.log('CHỮ',e.id,i,s.slice(0,150)); });
  let all='';
  for (const s of groups.flat().filter(Boolean)) {
    if (typeof s==='string') { all+=s+' '; continue; }
    const text=[s.t,s.f,...s.rows,...s.notes].join(' ¦ '); all+=text+' ';
    if (/NaN|undefined|Infinity|null/.test(text)) fail(e.id+' · '+text.slice(0,200));
    let last=null;
    for (const row of s.rows) { rowsN++;
      const pieces=row.split(/[=≈]/); if(!row.startsWith('=')) last=null;
      let numeric=0;
      for (const piece of pieces) { const p=piece.includes(':')?piece.split(':').pop():piece, v=value(p); if(v===null) { if(!/^[^\d]*$/.test(p.replace(/_\{[^}]*\}/g,''))) last=null; continue; }
        numeric++;
        if(last!==null) { equal++; const base=/tỷ đ$/.test(p)&&!/(tỷ|triệu|\.000)/.test(row.slice(0,row.lastIndexOf('=')))?last*1e9:last; // dòng tính bằng tỷ đồng chỉ ghi đơn vị ở kết quả
        const d=Math.abs(v-base)<=.000051&&/%/.test(p)?0:Math.abs(v-base)/Math.max(Math.abs(v),Math.abs(base),1e-9); worst.push([d,e.id,s.t,row,last,v]); }
        last=v; }
    }
  }
  const seen=(all.match(/−?\d{1,3}(?:\.\d{3})+(?:,\d+)?|−?\d+(?:,\d+)?/g)||[]).map(number).map(Number);
  for (const f of e.fields) if (typeof f.value==='number' && f.value!==0 && !f.options) {
    const ok=seen.some(x=>[1,1e3,1e6,1e9,1e-3,1e-6,1e-9].some(k=>Math.abs(Math.abs(x*k)-Math.abs(f.value))<=Math.max(Math.abs(f.value)*.0005,.0051*(f.digits===4?.02:1))));
    if(!ok) fail(e.id+' ô "'+f.label+'" = '+f.value+' '+(f.unit||'')+' không có trong lời giải');
  }
}
worst.sort((a,b)=>b[0]-a[0]);
const off=worst.filter(w=>w[0]>.002); for(const w of off) console.log('LỆCH',(w[0]*100).toFixed(3)+'%',w[1],'|',w[2],'|',w[3].slice(0,230),'|',w[4],'≠',w[5]);
console.log(`${exercises.length} bài, ${rowsN} dòng thay số, ${equal} dấu bằng đã tính lại, ${off.length} lệch, ${bad} lỗi`); process.exit(bad||off.length?1:0);
