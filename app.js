{
const $ = id => document.getElementById(id);
const val = id => $(id).value.trim();
const money = n => 'NT$' + Math.round(n).toLocaleString('en-US');
const label = v => `${v.name}（${v.area}${v.addr}）`;

// 頁尾公司資料
$('company').innerHTML = [COMPANY.name, COMPANY.taxId && '統一編號：' + COMPANY.taxId, COMPANY.address && '地址：' + COMPANY.address,
  `官方 LINE：<a href="https://line.me/R/ti/p/${encodeURIComponent(COMPANY.line)}">${COMPANY.line}</a>（點擊左方直接加入）`,
  COMPANY.instagram && `Instagram：<a href="https://www.instagram.com/${COMPANY.instagram}/">@${COMPANY.instagram}</a>`].filter(Boolean).join('<br>');

const AREAS = [...new Set(VENUES.map(v => v.area))];
if ($('areas')) $('areas').textContent = AREAS.map(a => `${a} ${VENUES.filter(v => v.area === a).length} 間`).join('、');

// 複製文字：先用同步方式，IG 內建瀏覽器也能用
function copy(text) {
  const t = document.createElement('textarea');
  t.value = text; t.readOnly = true; t.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px';
  document.body.append(t); t.select(); t.setSelectionRange(0, text.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch {}
  t.remove();
  if (!ok && navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
}
// 表單內容放進網址 # 後面（不會傳到伺服器），讓手機掃碼後接著填
const pack = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unpack = t => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
const fields = form => [...form.querySelectorAll('input,select,textarea')];
function restore(form) {
  if (!location.hash.startsWith('#d=')) return;
  try {
    const o = unpack(location.hash.slice(3));
    for (const e of fields(form)) if (e.id in o) { if (e.type === 'checkbox') e.checked = !!o[e.id]; else e.value = String(o[e.id]).slice(0, 300); }
  } catch {}
  history.replaceState(null, '', location.pathname + location.search);
}
// 手機：直接開啟官方 LINE 並帶入文字；電腦：顯示 QR，掃了就帶著資料到手機
function toLine(text, msg, form) {
  copy(text);
  const id = encodeURIComponent(COMPANY.line);
  const phone = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (phone) {
    msg.textContent = '已複製。LINE 沒有自動帶入文字時，請長按輸入框貼上再送出。';
    location.href = `https://line.me/R/oaMessage/${id}/?${encodeURIComponent(text)}`;
    return;
  }
  const o = {};
  for (const e of fields(form)) { const v = e.type === 'checkbox' ? +e.checked : e.value.trim().slice(0, 80); if (v !== '') o[e.id] = v; }
  const q = qrcode(0, 'L');
  q.addData(location.origin + location.pathname + '#d=' + pack(o)); q.make();
  let box = $('qr');
  if (!box) { box = document.createElement('div'); box.id = 'qr'; msg.after(box); }
  box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 16, scalable: true }) + `<p><b>用手機掃描</b><br>資料會帶到手機，再按一次按鈕就直接進 LINE。</p><p class="soft">電腦有登入 LINE？內容已複製，可直接貼到 ${COMPANY.line} 的聊天室，或<a href="https://line.me/R/ti/p/${id}" target="_blank" rel="noopener">開啟官方帳號頁</a>。</p>`;
  msg.textContent = '';
  box.scrollIntoView({ block: 'nearest' });
}

// ===== 價格 =====
const R = x => Array.isArray(x) ? x : [x, x];                          // 金額一律當成 [最低, 最高]
const tier = (t, n) => t == null ? null : Array.isArray(t) ? R(t.find(r => n <= r[0])[1]) : R(t);
const cash = ([a, b]) => b === null ? money(a) + ' 起' : a === b ? money(a) : `${money(a)}–${Math.round(b).toLocaleString('en-US')}`;
const times = ([a, b], k) => [a * k, b === null ? null : b * k];
const isDay = v => typeof v.rate === 'object' && 'weekday' in v.rate;
const rates = v => typeof v.rate !== 'object' ? [['檯費', v.rate]] : isDay(v) ? [['檯費（週一至四）', v.rate.weekday], ['檯費（週五至日）', v.rate.weekend]] : Object.entries(v.rate).map(([k, r]) => [k + '檯費', r]);
const per10 = r => (r % 6 ? '約 ' : '') + money(r / 6);
const tiers = t => !Array.isArray(t) ? cash(R(t)) : t.length === 1 ? cash(R(t[0][1])) : t.map(([m, p], i) => { const from = i ? t[i - 1][0] + 1 : 1; return `${m === 99 ? from + ' 位以上' : from === m ? m + ' 位' : `${from}–${m} 位`} ${cash(R(p))}`; }).join('<br>');
function feeList(v) {
  const x = v.ref ? '（參考）' : '', w = v.waiter, L = rates(v).map(([k, r]) => [k, `${per10(r)}／10 分鐘<br>${money(r)}／小時`]);
  L.push(['包廂費' + x, v.room == null ? '另計' : tiers(v.room)], ['少爺小費' + x, w == null ? '另計' : w.solo ? `1 位 ${money(w.solo)}，2 位以上 ${money(w.group)}<br>週五、週六 ${money(w.group)}` : cash(R(w))]);
  L.push(['男客人頭' + x, v.men == null ? '另計' : money(v.men) + '／位'], ['女客人頭' + x, v.women == null ? '另計' : money(v.women) + '／位']);
  if (v.table != null) L.push(['桌面／水費', tiers(v.table)]);
  if (v.clean) L.push(['清潔費', money(v.clean)]);
  if (v.mic) L.push(['麥克風套', money(v.mic)]);
  L.push(['經理檯費（每次）', money(v.manager || MANAGER_FEE)]);
  return L.map(r => `<div><span>${r[0]}</span><span>${r[1]}</span></div>`).join('') + (v.note ? `<p class="soft">${v.note}。</p>` : '');
}

// 店家頁
if ($('list')) {
  const GROUPS = [['禮服', '禮服店'], ['便服', '便服店'], ['制服+禮服', '制服＋禮服店'], ['制服', '制服店'], ['男模', '男模會館'], ['', '其他']];
  const group = v => v.type.join('+');
  const hitQ = v => (v.name + v.area + v.addr).toLowerCase().includes(val('q').toLowerCase());
  const hitA = v => !val('farea') || v.area === val('farea');
  const hitT = v => !val('ftype') || v.type.includes(val('ftype'));
  const fill = (id, all, items, count) => { const keep = $(id).value; $(id).innerHTML = `<option value="">${all}（${count('')}）</option>` + items.map(([k, t]) => `<option value="${k}">${t}（${count(k)}）</option>`).join(''); $(id).value = keep; };
  const card = v => `<article class="card"><p class="tag"><span>${v.area}</span>${v.mode ? `<span>${v.mode}</span>` : ''}</p><h3>${v.name}</h3>
    <a class="addr" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('台北市' + v.area + v.addr)}" target="_blank" rel="noopener">${v.addr}</a>
    <p class="hours">${v.hours ? v.hours.replace(/；/g, '<br>') : '營業時間請洽人員'}</p>
    <div class="price">${rates(v).map(([k, r]) => `<div><span>${k}</span><span><b>${per10(r)}</b>／10 分鐘</span></div>`).join('')}</div>
    <details><summary>收費明細</summary><div class="fees">${feeList(v)}</div></details>
    <a class="btn main" href="estimate.html?v=${v.id}" aria-label="試算訂位 ${v.name}">試算訂位</a></article>`;
  const draw = () => {
    fill('farea', '全部地區', AREAS.map(a => [a, a]), k => VENUES.filter(v => hitQ(v) && hitT(v) && (!k || v.area === k)).length);
    fill('ftype', '全部店型', GROUPS.filter(g => g[0] && !g[0].includes('+')), k => VENUES.filter(v => hitQ(v) && hitA(v) && (!k || v.type.includes(k))).length);
    const hits = VENUES.filter(v => hitQ(v) && hitA(v) && hitT(v));
    $('count').textContent = `符合條件 ${hits.length} 間`;
    $('clear').hidden = !(val('q') || val('farea') || val('ftype'));
    $('list').innerHTML = GROUPS.map(([k, t]) => { const g = hits.filter(v => group(v) === k); return g.length ? `<section class="group"><h2>${t}<small>${g.length} 間</small></h2><div class="cards">${g.map(card).join('')}</div></section>` : ''; }).join('')
      || '<p>找不到符合的店家，換個條件試試。</p>';
  };
  $('q').oninput = $('farea').onchange = $('ftype').onchange = draw;
  $('clear').onclick = () => { $('q').value = $('farea').value = $('ftype').value = ''; draw(); };
  draw();
}

// 試算：每項都是 [名稱, [最低, 最高]]；沒資料的項目列入 missing
function estimate(v, { men, women, hosts, hours, kind, day }) {
  const guests = men + women, units = Math.ceil(hours * 6), rows = [], missing = [], x = v.ref ? '（參考）' : '';
  const add = (name, p) => p ? rows.push([name, p]) : missing.push(name);
  const rate = !isDay(v) ? R(typeof v.rate === 'object' ? v.rate[kind] : v.rate)
    : day == null ? [v.rate.weekday, v.rate.weekend] : R([5, 6, 0].includes(day) ? v.rate.weekend : v.rate.weekday);
  rows.push([`${typeof v.rate === 'object' && !isDay(v) ? kind : ''}檯費（${hosts} 位 × ${units} 節）`, times(rate, hosts * units / 6)]);
  add('包廂費' + x, tier(v.room, guests));
  const w = v.waiter;
  add('少爺小費' + x, w == null ? null : w.solo ? (guests > 1 || w.busyDays.includes(day) ? R(w.group) : day == null ? [w.solo, w.group] : R(w.solo)) : R(w));
  if (men) add(`男客人頭（${men} 位）${x}`, v.men == null ? null : R(v.men * men));
  if (women) add(`女客人頭（${women} 位）${x}`, v.women == null ? null : R(v.women * women));
  if (v.table != null) rows.push(['桌面／水費', tier(v.table, guests)]);
  if (v.clean) rows.push(['清潔費', R(v.clean)]);
  if (v.mic) rows.push(['麥克風套', R(v.mic)]);
  rows.push(['經理檯費（每次）', R(v.manager || MANAGER_FEE)]);
  const total = rows.reduce(([a, b], [, p]) => [a + p[0], b === null || p[1] === null ? null : b + p[1]], [0, 0]);
  if (missing.length) total[1] = null; // 有未列項目，總額顯示「起」
  return { rows, missing: missing.map(m => m.replace(/（.*/, '')), total };
}

// 試算訂位頁
if ($('form')) {
  $('venue').innerHTML = '<option value="any">不挑店家，幫我推薦</option>' + [...AREAS, '男模會館'].map(a => `<optgroup label="${a}">${VENUES.filter(v => (v.kind || v.area) === a).map(v => `<option value="${v.id}">${v.name}${v.type.length ? `（${v.type.join('／')}）` : ''}｜${v.addr}</option>`).join('')}</optgroup>`).join('');
  for (let h = 1; h <= 6; h += .5) $('hours').add(new Option(h + ' 小時', h, h === 2, h === 2));
  const d = new Date(), pad = n => String(n).padStart(2, '0');
  $('date').min = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const want = new URLSearchParams(location.search).get('v');
  $('venue').value = VENUES.some(v => String(v.id) === want) ? want : want === 'any' ? 'any' : String(VENUES[0].id);
  const num = id => Math.min(99, Math.max(0, Math.floor(+$(id).value) || 0));
  let text = '';
  const draw = () => {
    const v = VENUES.find(x => String(x.id) === $('venue').value), any = !v;
    const kinds = v && typeof v.rate === 'object' && !isDay(v) ? Object.keys(v.rate) : [];
    if ($('kind').dataset.for !== kinds.join()) {
      const keep = $('kind').value || $('kind').dataset.want;
      $('kind').innerHTML = kinds.map(k => `<option value="${k}">${k}（${per10(v.rate[k])}／10 分鐘）</option>`).join('');
      if (kinds.includes(keep)) $('kind').value = keep;
      $('kind').dataset.for = kinds.join();
    }
    $('kind').parentElement.hidden = !kinds.length;
    document.querySelector('.any').hidden = !any;
    const day = $('date').value ? new Date($('date').value + 'T00:00').getDay() : null;
    const n = { men: num('men'), women: num('women'), hosts: num('hosts'), hours: +$('hours').value, kind: $('kind').value, day };
    const guests = n.men + n.women, e = v && guests ? estimate(v, n) : null;
    $('rows').innerHTML = e ? e.rows.map(r => `<div><span>${r[0]}</span><span>${cash(r[1])}</span></div>`).join('') + e.missing.map(m => `<div><span>${m}</span><span>另計</span></div>`).join('') + (v.note ? `<p class="soft">${v.note}。</p>` : '') : '';
    const more = e && e.missing.length ? '，另加未列項目' : '';
    $('total').textContent = e ? cash(e.total) : any ? '由人員推薦' : '請填客人人數';
    const need = v && guests ? Math.max(v.minHosts || 0, v.halfOver && guests > v.halfOver ? Math.floor(guests / 2) + 1 : 0) : 0;
    $('hint').textContent = e ? `${day === 0 && v.hours.includes('週日休息') ? '這間店週日通常休息，請先洽詢。' : ''}${need > n.hosts ? `這間店此人數至少需 ${need} 位公關。` : ''}平均每位客人約 ${cash([e.total[0] / guests, e.total[1] === null ? null : e.total[1] / guests])}${more}。酒水未計入。此為參考金額，實際以店家確認為準。`
      : any ? '告訴我們預算和喜歡的氣氛，人員會推薦店家並報價。' : '';
    const when = $('date').value ? $('date').value.replaceAll('-', '/') + `（${'日一二三四五六'[day]}）` : '未定';
    text = ['【蒂芬妮訂位需求】', `店家：${any ? '不挑店家，請推薦' : label(v)}`,
      ...(any ? [`地區：${val('area')}`, `喜歡的氣氛：${val('mood') || '未填'}`] : []),
      `日期：${when} ${$('time').value}`.trim(), `人數：男客 ${n.men} 位、女客 ${n.women} 位，公關 ${n.hosts} 位${kinds.length ? `（${n.kind}）` : ''}`, `時間：${n.hours} 小時`,
      ...(e ? ['—', ...e.rows.map(r => `${r[0]}：${cash(r[1])}`), ...(e.missing.length ? [`另計：${e.missing.join('、')}`] : []), `預估合計：${cash(e.total)}${more}`, '酒水未計入，以店家確認為準', '—'] : []),
      `預算需求：${val('budget') || '未填'}`, `稱呼：${val('name') || '未填'}`, `備註：${val('note') || '無'}`, `同行者皆滿 18 歲：${$('adult').checked ? '是' : '未確認'}`].join('\n');
    $('out').textContent = text;
  };
  if (location.hash.startsWith('#d=')) { try { $('kind').dataset.want = unpack(location.hash.slice(3)).kind || ''; } catch {} }
  restore($('form'));
  if (!$('venue').value) $('venue').value = 'any';
  $('form').oninput = $('form').onchange = () => { $('qr')?.remove(); draw(); };
  $('form').onsubmit = e => e.preventDefault();
  $('go').onclick = () => {
    draw();
    for (const [id, ok, tip] of [['men', num('men') + num('women'), '請填客人人數。'], ['date', $('date').value, '請選擇日期。'], ['name', val('name'), '請填寫稱呼。'], ['adult', $('adult').checked, '請確認同行者皆已滿 18 歲。']])
      if (!ok) { $('msg').textContent = tip; $(id).focus(); return; }
    toLine(text, $('msg'), $('form'));
  };
  draw();
}

// 招募頁
if ($('jform')) {
  restore($('jform'));
  $('jform').onsubmit = e => e.preventDefault();
  $('jgo').onclick = () => {
    const age = Math.floor(+val('jage')), stop = (id, tip) => { $('jmsg').textContent = tip; $(id).focus(); };
    if (!val('jplace')) return stop('jplace', '請選擇面試與上班地點。');
    if (!val('jname')) return stop('jname', '請填寫姓名或暱稱。');
    if (!age) return stop('jage', '請填寫年齡。');
    if (age < 18) return stop('jage', '須滿 18 歲才能應徵。');
    if (!(+val('jheight') >= 100 && +val('jheight') <= 230)) return stop('jheight', '請填寫身高（公分）。');
    if (!(+val('jweight') >= 30 && +val('jweight') <= 200)) return stop('jweight', '請填寫體重（公斤）。');
    if (!$('jadult').checked) return stop('jadult', '請確認已滿 18 歲。');
    toLine(['【蒂芬妮應徵】', `想了解的工作：${val('jrole')}`, `面試／上班地點：${val('jplace')}`, `姓名／暱稱：${val('jname')}`, `年齡：${age}（已滿 18 歲）`, `身高／體重：${val('jheight')} 公分／${val('jweight')} 公斤`,
      `目前居住地：${val('jcity') || '未填'}`, `方便聯絡時間：${val('jtime') || '未填'}`, `相關經驗：${val('jexp')}`, `最快可上班日期：${val('jstart').replaceAll('-', '/') || '未填'}`,
      `想先了解：${val('jnote') || '無'}`, '照片：稍後在這裡傳送'].join('\n'), $('jmsg'), $('jform'));
  };
}
}
