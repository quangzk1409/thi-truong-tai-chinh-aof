// Tài khoản và đồng bộ tiến độ qua Supabase. Không đăng nhập thì trang không gọi mạng.
const accountKey = 'tttc-tai-khoan';
let account = readAccount(); // {name, uid, token, refresh, expires, base}; base = trạng thái lần đồng bộ trước
let syncTimer, syncing = null, syncNote = '';

function readAccount() {
  try { return JSON.parse(localStorage.getItem(accountKey)); } catch { return null; }
}
function keepAccount(value) {
  account = value;
  try { value ? localStorage.setItem(accountKey,JSON.stringify(value)) : localStorage.removeItem(accountKey); } catch { /* chỉ giữ trong phiên */ }
}
const signedIn = () => Boolean(account?.refresh);

async function callServer(path, {token, ...options} = {}) {
  const response = await fetch(supabaseUrl+path,{...options,headers:{apikey:supabaseKey,'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{}),...options.headers}});
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* lỗi không phải JSON */ }
  if (!response.ok) throw Object.assign(new Error(data?.message ?? data?.msg ?? 'Máy chủ báo lỗi'),{status:response.status,code:data?.error_code ?? data?.code});
  return data;
}
const accountEmail = name => `${name}@${accountDomain}`;
const sessionFrom = data => ({uid:data.user.id,token:data.access_token,refresh:data.refresh_token,expires:Date.now()+data.expires_in*1000});

async function freshToken() {
  // Thẻ khác có thể vừa đổi phiên, nên đọc lại trước khi làm mới.
  const stored = readAccount();
  if (stored?.uid===account.uid && stored.expires>account.expires) account = {...account,token:stored.token,refresh:stored.refresh,expires:stored.expires};
  if (account.expires-Date.now()<60000) {
    try {
      keepAccount({...account,...sessionFrom(await callServer('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:account.refresh})}))});
    } catch (error) {
      if (error.status>=400 && error.status<500 && error.status!==429) keepAccount({...account,refresh:null});
      throw error;
    }
  }
  return account.token;
}

// Postgres jsonb đổi thứ tự khóa, nên so sánh theo thứ tự đã sắp.
const canon = value => JSON.stringify(value,(_,v)=>v && typeof v==='object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a],[b])=>a<b?-1:1)) : v);

// Gộp ba bên theo từng bài: chỗ nào máy này đã sửa kể từ lần đồng bộ trước thì giữ của máy này, còn lại lấy từ tài khoản.
function mergeState(base, local, remote) {
  if (!remote) return local;
  const same = (a,b) => canon(a)===canon(b);
  const merged = {...initial};
  for (const section of ['drafts','attempts','notebooks']) {
    const mine = local[section]??{}, theirs = remote[section]??{}, before = base?.[section];
    merged[section] = {};
    for (const id of new Set([...Object.keys(mine),...Object.keys(theirs)])) {
      const changed = before ? !same(mine[id],before[id]) : !(id in theirs);
      let value = changed ? mine[id] : theirs[id];
      // Lần đăng nhập đầu: bản trong tài khoản được ưu tiên, nhưng nháp viết ở máy này không bị mất.
      const [a,b] = [theirs[id]?.text?.trim(),mine[id]?.text?.trim()];
      if (!before && section==='notebooks' && a && b && !a.includes(b)) value = {...value,text:`${theirs[id].text}\n\n${mine[id].text}`};
      if (value!==undefined) merged[section][id] = value;
    }
  }
  for (const key of ['last','instant']) merged[key] = (base ? !same(local[key],base[key]) : remote[key]==null) ? local[key] : remote[key]??initial[key];
  return merged;
}

function syncNow() {
  clearTimeout(syncTimer);
  if (!signedIn()) return Promise.resolve(false);
  // ponytail: ghi cả dòng sau khi vừa đọc; hai máy bấm đúng cùng một giây thì máy ghi sau thắng. Thêm số phiên bản nếu thành vấn đề.
  syncing ??= (async () => {
    const uid = account.uid;
    try {
      const token = await freshToken();
      const [row] = await callServer('/rest/v1/tien_do?select=du_lieu',{token});
      if (account?.uid!==uid) return false;
      const merged = mergeState(account.base,state,row?.du_lieu), packed = JSON.stringify(merged);
      if (canon(merged)!==canon(state)) {
        state = JSON.parse(packed);
        storeState();
        if (!main.contains(document.activeElement) || document.activeElement===main) { if (activeRoute.view==='quiz') openQuiz(packById[activeRoute.id]); render(); }
      }
      if (!row || canon(merged)!==canon({...initial,...row.du_lieu})) {
        await callServer('/rest/v1/tien_do',{token,method:'POST',headers:{Prefer:'resolution=merge-duplicates'},body:JSON.stringify({user_id:uid,du_lieu:JSON.parse(packed)})});
      }
      if (account?.uid!==uid) return false;
      keepAccount({...account,base:JSON.parse(packed)});
      syncNote = '';
      return true;
    } catch (error) {
      syncNote = signedIn() ? 'Chưa đồng bộ được, sẽ thử lại' : 'Phiên đã hết hạn, hãy đăng nhập lại';
      return false;
    } finally {
      syncing = null;
      renderChrome();
      if (signedIn() && canon(state)!==canon(account.base) && !syncNote) queueSync();
    }
  })();
  return syncing;
}
function queueSync() {
  if (!signedIn()) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(syncNow,1500);
}

const accountDialog = document.querySelector('#account-dialog');
const accountButton = document.querySelector('#account-button');
function renderAccount() {
  accountButton.textContent = signedIn() ? account.name : 'Đăng nhập';
  document.querySelector('#sync-note').textContent = syncNote || (canStore ? '' : 'Trình duyệt này không lưu được bài');
  accountButton.setAttribute('aria-label',signedIn()?`Tài khoản ${account.name}`:'Đăng nhập hoặc tạo tài khoản');
}
function openAccount() {
  document.querySelector('#account-body').innerHTML = signedIn()
    ? `<p>Bạn đang dùng tài khoản <strong>${safe(account.name)}</strong>.</p><p class="subtle">${syncNote?safe(syncNote)+'.':'Tiến độ và bài nháp tự lưu vào tài khoản. Đăng nhập ở máy khác để học tiếp.'}</p>
      <p class="feedback error" id="account-feedback" role="alert"></p>
      <div class="actions"><button type="button" class="button secondary" id="account-logout">Đăng xuất</button></div>`
    : `<form id="account-form"><p class="subtle">Đăng nhập để lưu tiến độ và học tiếp ở máy khác. Bài bạn đã làm trên máy này sẽ được đưa vào tài khoản.</p>
      <label>Tên đăng nhập<input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required minlength="3" maxlength="30" pattern="[A-Za-z0-9_]{3,30}" title="3–30 ký tự: chữ không dấu, số hoặc dấu gạch dưới" value="${safe(account?.name)}"></label>
      <label>Mật khẩu<input name="password" type="password" autocomplete="current-password" required minlength="6" maxlength="72"></label>
      <p class="subtle">Tên gồm chữ không dấu, số hoặc gạch dưới. Mật khẩu từ 6 ký tự. Hãy ghi nhớ mật khẩu vì web không có cách gửi lại.</p>
      <p class="feedback error" id="account-feedback" role="alert"></p>
      <div class="actions"><button class="button" value="login">Đăng nhập</button><button class="button secondary" value="signup">Tạo tài khoản</button></div></form>`;
  if (!accountDialog.open) accountDialog.showModal();
}
accountButton.addEventListener('click',openAccount);
accountDialog.addEventListener('submit',async event=>{
  if (event.target.id!=='account-form') return;
  event.preventDefault();
  const form = event.target, feedback = form.querySelector('#account-feedback'), buttons = form.querySelectorAll('button');
  const name = form.username.value.trim().toLowerCase(), password = form.password.value, signup = event.submitter?.value==='signup';
  feedback.textContent = '';
  if (account && account.name!==name && !confirm(`Máy này đang giữ bài của “${account.name}”. Chuyển sang “${name}” sẽ bỏ phần chưa kịp đồng bộ của “${account.name}” khỏi máy. Tiếp tục?`)) return;
  buttons.forEach(button=>button.disabled=true);
  try {
    if (signup) await callServer('/functions/v1/dang-ky',{method:'POST',token:supabaseKey,body:JSON.stringify({username:name,password})});
    const session = sessionFrom(await callServer('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:accountEmail(name),password})}));
    const sameUser = account?.uid===session.uid;
    if (account && !sameUser) state = structuredClone(initial);
    keepAccount({name,...session,base:sameUser?account.base:null});
    storeState();
    syncNote = '';
    renderAccount();
    accountDialog.close();
    await syncNow();
  } catch (error) {
    feedback.textContent = error.status===undefined ? 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.'
      : error.status===409 ? 'Tên này đã có người dùng. Chọn tên khác, hoặc bấm Đăng nhập nếu là của bạn.'
      : error.status===429 ? 'Bạn thử quá nhiều lần. Chờ vài phút rồi thử lại.'
      : error.code==='invalid_credentials' ? 'Sai tên đăng nhập hoặc mật khẩu.'
      : signup ? error.message : 'Chưa đăng nhập được. Thử lại sau ít phút.';
  } finally {
    buttons.forEach(button=>button.disabled=false);
  }
});
accountDialog.addEventListener('click',async event=>{
  if (event.target.id!=='account-logout') return;
  event.target.disabled = true;
  await syncing;
  if (!await syncNow() && signedIn() && !confirm('Chưa đồng bộ được. Đăng xuất bây giờ sẽ mất phần bài mới làm trên máy này. Vẫn đăng xuất?')) { event.target.disabled = false; return; }
  const token = account?.token;
  keepAccount(null);
  // Máy dùng chung: xóa bài của người vừa đăng xuất, bản trong tài khoản vẫn còn.
  state = structuredClone(initial);
  storeState();
  accountDialog.close();
  render({navigate:true});
  callServer('/auth/v1/logout?scope=local',{method:'POST',token}).catch(()=>{});
});
addEventListener('online',syncNow);
document.addEventListener('visibilitychange',()=>{ if (signedIn()) syncNow(); });
syncNow();
