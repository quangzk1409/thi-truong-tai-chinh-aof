// Kiểm tra thật với Supabase: tạo tài khoản thử, đồng bộ hai máy, phân quyền. Xóa tài khoản thu_* sau khi chạy.
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),{chromium}=require(process.env.TTTC_PLAYWRIGHT);
const url=process.argv[2]??pathToFileURL(require('node:path').resolve(__dirname,'../../outputs/LMS-Thi-truong-tai-chinh.html')).href;
const stamp=Date.now().toString(36), name=`thu_${stamp}`, other=`thu2_${stamp}`, pass=require('node:crypto').randomBytes(9).toString('hex');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.TTTC_BROWSER}); const errors=[];
 const device=async()=>{const c=await b.newContext({viewport:{width:1280,height:850}});const p=await c.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await p.goto(url);return p};
 const sign=async(p,user,password,button)=>{await p.locator('#account-button').click();await p.getByLabel('Tên đăng nhập').fill(user);await p.getByLabel('Mật khẩu').fill(password);await p.locator('#account-form').getByRole('button',{name:button}).click()};
 const synced=p=>p.waitForFunction(()=>signedIn()&&!syncing&&account.base&&canon(state)===canon(account.base)&&!syncNote);
 const note=(p,id,text)=>p.goto(`${url}#tu-luyen/${id}`).then(()=>p.locator('#notebook-text').evaluate((x,t)=>{x.closest('details').open=true;x.value=t;x.dispatchEvent(new Event('input',{bubbles:true}))},text));
 const one=await device();
 await note(one,'on-1','Nháp máy 1');
 await sign(one,name.toUpperCase(),pass,'Tạo tài khoản'); await synced(one);
 assert.equal(await one.locator('#account-button').innerText(),name);
 await sign(await device(),name,pass,'Tạo tài khoản').then(()=>0);
 const two=await device();
 await sign(two,name,'sai-mat-khau','Đăng nhập'); await two.getByText('Sai tên đăng nhập hoặc mật khẩu.').waitFor();
 await two.getByLabel('Mật khẩu').fill(pass); await two.locator('#account-form').getByRole('button',{name:'Đăng nhập'}).click(); await synced(two);
 assert.equal(await two.evaluate(()=>state.notebooks['on-1'].text),'Nháp máy 1');
 // hai máy sửa hai bài khác nhau: giữ cả hai
 await note(two,'on-2','Nháp máy 2'); await synced(two);
 await note(one,'on-3','Nháp máy 1b'); await synced(one);
 assert.deepEqual(await one.evaluate(()=>['on-1','on-2','on-3'].map(id=>state.notebooks[id]?.text)),['Nháp máy 1','Nháp máy 2','Nháp máy 1b']);
 // tải lại vẫn đăng nhập; làm mới phiên khi hết hạn
 await one.evaluate(()=>keepAccount({...account,expires:0})); await one.reload(); await synced(one);
 assert.ok(await one.evaluate(()=>account.expires>Date.now()));
 // người khác không đọc, không ghi được
 const three=await device(); await sign(three,other,pass,'Tạo tài khoản'); await synced(three);
 const uid=await one.evaluate(()=>account.uid);
 const steal=await three.evaluate(async uid=>{
   const rows=await callServer('/rest/v1/tien_do?select=user_id',{token:account.token});
   const write=await callServer('/rest/v1/tien_do',{token:account.token,method:'POST',headers:{Prefer:'resolution=merge-duplicates'},body:JSON.stringify({user_id:uid,du_lieu:{}})}).then(()=>'ghi được',e=>e.status);
   const anon=await callServer('/rest/v1/tien_do?select=*').then(()=>'đọc được',e=>e.status);
   return {own:rows.length===1&&rows[0].user_id===account.uid,write,anon};
 },uid);
 assert.equal(steal.own,true); assert.ok([401,403].includes(steal.write),String(steal.write)); assert.ok([401,403].includes(steal.anon),String(steal.anon));
 // đăng xuất xóa bài khỏi máy, tài khoản vẫn giữ
 await one.locator('#account-button').click(); await one.getByRole('button',{name:'Đăng xuất'}).click();
 await one.waitForFunction(()=>!account); assert.equal(await one.evaluate(()=>Object.keys(state.notebooks).length),0);
 await sign(one,name,pass,'Đăng nhập'); await synced(one); assert.equal(await one.evaluate(()=>state.notebooks['on-2'].text),'Nháp máy 2');
 // đối chiếu bản in có ảnh
 await one.goto(`${url}#bai/13`); await one.getByRole('button',{name:'Đối chiếu bản in'}).click();
 await one.waitForFunction(()=>{const i=[...document.querySelectorAll('#source-body img')];return i.length&&i.every(x=>x.complete&&x.naturalWidth>0)});
 await one.getByRole('button',{name:'Đóng',exact:true}).click();
 if(process.env.SHOTS){await one.evaluate(()=>accountButton.textContent);await three.goto(url+'#home');await three.screenshot({path:process.env.SHOTS+'/h1.png'});const m=await device();await m.setViewportSize({width:390,height:844});await m.screenshot({path:process.env.SHOTS+'/h2.png'});await m.locator('#account-button').click();await m.screenshot({path:process.env.SHOTS+'/h3.png'});assert.ok(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
 assert.deepEqual(errors,[]); console.log('TÀI KHOẢN ĐẠT',name,other); await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
