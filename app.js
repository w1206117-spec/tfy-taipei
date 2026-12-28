{
const $ = id => document.getElementById(id);
const val = id => $(id).value.trim();
const money = n => 'NT$' + Math.round(n).toLocaleString('en-US');
const label = v => `${v.name}（${v.area}${v.addr}）`;

// 頁尾公司資料
$('company').innerHTML = [COMPANY.name, COMPANY.taxId && '統一編號：' + COMPANY.taxId, COMPANY.address && '地址：' + COMPANY.address,
  `官方 LINE：<a href="https://line.me/R/ti/p/${encodeURIComponent(COMPANY.line)}">${COMPANY.line}</a>`,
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
// 手機：開啟官方 LINE 並帶入文字；電腦：開啟官方帳號頁
function toLine(text, msg) {
  copy(text);
  msg.textContent = '已複製。LINE 沒有自動帶入文字時，請長按輸入框貼上再送出。';
  const id = encodeURIComponent(COMPANY.line);
  const phone = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  location.href = phone ? `https://line.me/R/oaMessage/${id}/?${encodeURIComponent(text)}` : `https://line.me/R/ti/p/${id}`;
}

// 店家頁
if ($('list')) {
  let area = '全部';
  const draw = () => {
    const q = val('q').toLowerCase();
    $('tabs').innerHTML = ['全部', ...AREAS].map(a => `<button class="btn" aria-pressed="${a === area}" data-a="${a}">${a}</button>`).join('');
    $('list').innerHTML = VENUES.filter(v => (area === '全部' || v.area === area) && (v.name + v.area + v.addr).toLowerCase().includes(q))
      .map(v => `<div class="v"><div><h2>${v.name}</h2><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('台北市' + v.area + v.addr)}" target="_blank" rel="noopener">${v.area}${v.addr}</a><p class="soft">${v.price ? `檯費 ${money(v.price.per10)}／10 分鐘，最低 ${v.price.minHours} 小時` : '價格請洽人員報價'}</p></div><a class="btn" href="estimate.html?v=${v.id}" aria-label="試算訂位 ${v.name}">試算訂位</a></div>`).join('')
      || '<p>找不到符合的店家，換個店名或路名試試。</p>';
  };
  $('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { area = b.dataset.a; draw(); } };
  $('q').oninput = draw; draw();
}

// 試算：回傳逐項費用；沒有價格時回傳 null
function estimate(p, { guests, hosts, reds, hours }) {
  if (!p) return null;
  const billed = Math.max(hours, p.minHours || 0), units = Math.ceil(billed * 6);
  const red = p.red10 == null ? 0 : Math.min(reds, hosts);
  const rows = [[`檯費（${hosts - red} 位 × ${units} 單位）`, (hosts - red) * units * p.per10]];
  if (red) rows.push([`紅牌（${red} 位 × ${units} 單位）`, red * units * p.red10]);
  rows.push(['包廂費', p.room[guests <= 1 ? 0 : guests <= 5 ? 1 : 2]], ['少爺費', p.waiter || 0], [`人頭費（${guests} 位）`, guests * (p.head || 0)]);
  if (p.service) rows.push([`服務費 ${p.service}%`, rows.reduce((s, r) => s + r[1], 0) * p.service / 100]);
  rows.push(['經理檯費（固定）', MANAGER_FEE]);
  return { rows, total: rows.reduce((s, r) => s + r[1], 0), raised: billed > hours ? billed : 0 };
}

// 試算訂位頁
if ($('form')) {
  $('venue').innerHTML = '<option value="any">不挑店家，幫我推薦</option>' + AREAS.map(a => `<optgroup label="${a}">${VENUES.filter(v => v.area === a).map(v => `<option value="${v.id}">${v.name}｜${v.addr}</option>`).join('')}</optgroup>`).join('');
  for (let h = 1; h <= 6; h += .5) $('hours').add(new Option(h + ' 小時', h, h === 2, h === 2));
  const d = new Date(), pad = n => String(n).padStart(2, '0');
  $('date').min = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const want = new URLSearchParams(location.search).get('v');
  $('venue').value = VENUES.some(v => String(v.id) === want) ? want : want === 'any' ? 'any' : String(VENUES[0].id);
  const num = (id, min) => Math.max(min, Math.floor(+$(id).value) || 0);
  let text = '';
  const draw = () => {
    const v = VENUES.find(x => String(x.id) === $('venue').value), any = !v;
    const n = { guests: num('guests', 1), hosts: num('hosts', 0), reds: num('reds', 0), hours: +$('hours').value };
    document.querySelector('.any').hidden = !any;
    const canRed = !!v?.price && v.price.red10 != null;
    document.querySelector('.red').hidden = !canRed;
    const e = estimate(v?.price, n);
    $('rows').innerHTML = (e ? e.rows : [['經理檯費（固定）', MANAGER_FEE]]).map(r => `<div><span>${r[0]}</span><span>${money(r[1])}</span></div>`).join('');
    $('total').textContent = e ? money(e.total) : any ? '由人員推薦' : '請洽人員報價';
    $('hint').textContent = e ? `平均每位客人約 ${money(e.total / n.guests)}。${e.raised ? `此店最低 ${e.raised} 小時，已依最低時數計算。` : ''}${v.price.note ? v.price.note + '。' : ''}實際金額以店家確認為準。`
      : any ? '告訴我們預算和喜歡的氣氛，人員會推薦店家並報價。' : '這間店的其他費用尚未公布，送出後由人員回覆完整明細。';
    const day = $('date').value ? $('date').value.replaceAll('-', '/') + `（${'日一二三四五六'[new Date($('date').value + 'T00:00').getDay()]}）` : '未定';
    text = ['【蒂芬妮訂位需求】', `店家：${any ? '不挑店家，請推薦' : label(v)}`,
      ...(any ? [`總預算：${val('budget') || '未填'}`, `地區：${val('area')}`, `喜歡的氣氛：${val('mood') || '未填'}`] : []),
      `日期：${day} ${$('time').value}`.trim(), `人數：客人 ${n.guests} 位，公關 ${n.hosts} 位${canRed && n.reds ? `（紅牌 ${Math.min(n.reds, n.hosts)} 位）` : ''}`,
      `時間：${n.hours} 小時`, `預估金額：${e ? `${money(e.total)}（含經理檯費 ${money(MANAGER_FEE)}），以店家確認為準` : '請人員報價'}`,
      `稱呼：${val('name') || '未填'}`, `備註：${val('note') || '無'}`, `同行者皆滿 18 歲：${$('adult').checked ? '是' : '未確認'}`].join('\n');
    $('out').textContent = text;
  };
  $('form').oninput = $('form').onchange = draw;
  $('form').onsubmit = e => e.preventDefault();
  $('go').onclick = () => {
    draw();
    for (const [id, ok, tip] of [['date', $('date').value, '請選擇日期。'], ['name', val('name'), '請填寫稱呼。'], ['adult', $('adult').checked, '請確認同行者皆已滿 18 歲。']])
      if (!ok) { $('msg').textContent = tip; $(id).focus(); return; }
    toLine(text, $('msg'));
  };
  draw();
}

// 招募頁
if ($('jform')) {
  $('jform').onsubmit = e => e.preventDefault();
  $('jgo').onclick = () => {
    if (!val('jname')) { $('jmsg').textContent = '請填寫暱稱。'; return $('jname').focus(); }
    if (!$('jadult').checked) { $('jmsg').textContent = '須滿 18 歲才能應徵。'; return $('jadult').focus(); }
    toLine(['【蒂芬妮應徵】', `暱稱：${val('jname')}`, `職務：${val('jrole')}`, `可上班時間：${val('jtime') || '未填'}`, `想先了解：${val('jnote') || '無'}`, '已滿 18 歲：是'].join('\n'), $('jmsg'));
  };
}
}
