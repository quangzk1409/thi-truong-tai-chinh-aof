// Kiểm tra sổ công thức: máy tính phải ra đúng con số trong ví dụ, mọi {{f id}} và bài liên kết phải tồn tại. Chạy: node formulas_check.cjs
const fs=require('fs');
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const digits={'%':2,'đ lẻ':2,'tỷ giá':4,'đ':0,'CP':0,'$':2};
new Function('require','digits','read','fs',['steps.js','content.js','solved.js','drive_quiz.js','extra.js','formulas.js'].map(read).join('\n')+`
let bad=0;const fail=m=>{bad++;console.log('LỖI',m)};
for (const f of formulas) {
  const [inputs,run]=f.calc;
  const args=inputs.map(([,v,u])=>u==='dãy'?v.split(';').map(Number):v);
  for (const [label,value,unit] of run(...args)) {
    const shown=vi(value,digits[unit]??2);
    const plain=value.toFixed(digits[unit]??2).replace('.',',');
    if (!f.example.includes(shown)&&!f.example.replace(/\\./g,'').includes(plain)&&!f.example.includes(vi(value))) fail(f.id+' · '+label+' = '+shown+' '+unit+' không có trong ví dụ: '+f.example);
  }
  for (const id of f.links) if(!exerciseById[id]) fail(f.id+' liên kết bài '+id);
}
const used=new Set();
for (let i=1;i<=7;i++) for (const m of read('theory/'+i+'.md').matchAll(/\\{\\{f ([\\w-]+)\\}\\}/g)) { used.add(m[1]); if(!formulaById[m[1]]) fail('chương '+i+' thiếu công thức '+m[1]); }
for (const f of formulas) if(!used.has(f.id)) fail(f.id+' chưa xuất hiện trong lý thuyết');
for (const list of Object.values(formulasByTopic)) for (const id of list) if(!formulaById[id]) fail('formulasByTopic '+id);
console.log(formulas.length+' công thức, '+bad+' lỗi');process.exitCode=bad?1:0;
`)(require,digits,read,fs);
