'use strict';

/* 出張・渡航先チェック — クライアント側で一次情報を取得して表示する
   出典: 気象庁 (警報・注意報/地震), USGS (海外の地震), GDACS (災害アラート),
         外務省 (危険情報リンク), Open-Meteo (天気/風), ExchangeRate-API / Frankfurter (為替),
         国土地理院 / OpenStreetMap (地図)
   判定は出さない。数字と発表状況の表示のみ。 */

const QUAKE_URL = 'https://www.jma.go.jp/bosai/quake/data/list.json';
const WARN_BASE = 'https://www.jma.go.jp/bosai/warning/data/r8/';
const WARN_PAGE_URL = 'https://www.jma.go.jp/bosai/warning/';
const USGS_BASE = 'https://earthquake.usgs.gov/fdsnws/event/1/query';
const GDACS_BASE = 'https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH';
const GDACS_PAGE_URL = 'https://www.gdacs.org/';
const MOFA_COUNTRY_BASE = 'https://www.anzen.mofa.go.jp/info/pcinfectionspothazardinfo_';
const FX_URL = 'https://open.er-api.com/v6/latest/USD';
const FRANKFURTER_BASE = 'https://api.frankfurter.dev/v1/';

const $ = (id) => document.getElementById(id);
const pad2 = (n) => String(n).padStart(2, '0');
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
function fmtDT(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return esc(iso);
  return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日 ' +
    pad2(d.getHours()) + ':' + pad2(d.getMinutes());
}
function fmtEpochTz(epoch, tz) {
  try {
    return new Intl.DateTimeFormat('ja-JP', {
      timeZone: tz, month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false
    }).format(new Date(epoch));
  } catch (e) {
    return new Date(epoch).toLocaleString('ja-JP');
  }
}
function fmtEpochOffset(epoch, offsetH) {
  const d = new Date(epoch + offsetH * 3600000);
  return (d.getUTCMonth() + 1) + '月' + d.getUTCDate() + '日 ' +
    pad2(d.getUTCHours()) + ':' + pad2(d.getUTCMinutes());
}
function stampNow() {
  const d = new Date();
  return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
}
async function fetchJSON(url) {
  const r = await fetch(url, { cache: 'no-store' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
function dateStrOf(d) {
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

/* ---------- 震度（国内） ---------- */
const INT_ORDER = { '1': 1, '2': 2, '3': 3, '4': 4, '5-': 5, '5+': 6, '6-': 7, '6+': 8, '7': 9 };
const INT_LABEL = { '1': '1', '2': '2', '3': '3', '4': '4', '5-': '5弱', '5+': '5強', '6-': '6弱', '6+': '6強', '7': '7' };

/* ---------- 警報・注意報コード（気象庁の種別コード） ---------- */
const WARN_NAME = {
  '02': '暴風雪警報', '03': '大雨警報', '04': '洪水警報', '05': '暴風警報',
  '06': '大雪警報', '07': '波浪警報', '08': '高潮警報', '09': '土砂災害警報',
  '10': '大雨注意報', '12': '大雪注意報', '13': '風雪注意報', '14': '雷注意報',
  '15': '強風注意報', '16': '波浪注意報', '17': '融雪注意報', '18': '洪水注意報',
  '19': '高潮注意報', '20': '濃霧注意報', '21': '乾燥注意報', '22': 'なだれ注意報',
  '23': '低温注意報', '24': '霜注意報', '25': '着氷注意報', '26': '着雪注意報',
  '27': 'その他の注意報', '29': '土砂災害注意報',
  '32': '暴風雪特別警報', '33': '大雨特別警報', '34': '洪水特別警報', '35': '暴風特別警報',
  '36': '大雪特別警報', '37': '波浪特別警報', '38': '高潮特別警報', '39': '土砂災害特別警報',
  '43': '大雨危険警報', '44': '洪水危険警報', '48': '高潮危険警報', '49': '土砂災害危険警報'
};
function warnLevel(code) {
  const n = Number(code);
  if ([32, 33, 34, 35, 36, 37, 38, 39, 43, 44, 48, 49].indexOf(n) >= 0) return 3; // 特別警報・危険警報
  if ((n >= 2 && n <= 9) || n === 29) return 2; // 警報
  return 1; // 注意報
}

/* ---------- GDACS イベント種別 ---------- */
const GDACS_TYPES = {
  EQ: '地震', TC: '熱帯低気圧', FL: '洪水', VO: '火山噴火',
  DR: '干ばつ', WF: '森林火災', TS: '津波'
};

/* ---------- 状態 ---------- */
const ALL_PLACES = PLACES.domestic.concat(PLACES.overseas);
let currentPlace = null;
let currentDate = dateStrOf(new Date());
let quakeCache = null;                 // JMA 地震リスト
const warningCache = {};               // officeCode -> { ok, report }
let gdacsCache = null;                 // Promise<{ok, j}>
const usgsCache = {};                  // placeName -> Promise<{ok, j}>
let fxCache = null;                    // Promise<{ok, j}>
let map = null, marker = null, circle = null, tileLayer = null, tileKind = null;

/* ---------- 行き先リスト ---------- */
function renderPlaceList() {
  const q = $('search').value.trim();
  const box = $('place-list');
  box.innerHTML = '';
  const base = ALL_PLACES.filter((p) => {
    if (!q) return true;
    return p.name.includes(q) ||
      (p.pref && p.pref.includes(q)) ||
      (p.country && p.country.includes(q));
  }).map((p) => ({ p: p, c: null }));
  let cities = [];
  if (q && typeof CITIES !== 'undefined') {
    cities = CITIES.filter((c) => c.name.includes(q) || (c.kana && c.kana.includes(q)) ||
        q.includes(c.name) || c.pref.includes(q))
      .map((c) => ({ p: null, c: c }));
  }
  base.concat(cities).slice(0, 50).forEach((it) => {
    const p = it.p || {
      name: it.c.name, pref: it.c.pref, group: 'domestic', cityRef: it.c
    };
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'place-item' + (currentPlace === p ? ' active' : '');
    const isDom = p.group === 'domestic';
    b.innerHTML = '<span class="badge">' + (isDom ? '国内' : '海外') + '</span>' +
      esc(p.name) + '<span class="meta">' +
      (isDom ? esc(p.pref) : esc(p.country) + '／通貨：' + esc(p.currency)) + '</span>';
    b.addEventListener('click', () => {
      if (p.cityRef) selectCity(p.cityRef, q); else selectPlace(p);
    });
    box.appendChild(b);
  });
  if (!box.children.length) {
    box.innerHTML = '<p class="note">候補がありません。別の言葉で検索してください。</p>';
  }
}
function openList() {
  renderPlaceList();
  $('place-list').classList.add('open');
}
function closeList() {
  $('place-list').classList.remove('open');
}
function selectPlace(p) {
  currentPlace = p;
  const isDom = p.group === 'domestic';
  $('dom-blocks').classList.toggle('hidden', !isDom);
  $('ovr-blocks').classList.toggle('hidden', isDom);
  $('selected-info').textContent = isDom
    ? '選択中：' + (p.label || p.name) + '（' + p.pref + '）' + (p.geoApprox ? ' ※座標は県庁所在地で代用しています' : '')
    : '選択中：' + p.name + '（' + p.country + '）／通貨：' + p.currency;
  $('search').value = '';
  closeList();
  $('search').blur();
  updateMap();
  refreshAll();
}

/* ---------- 市区町村の選択（座標は国土地理院の住所検索で取得） ---------- */
const geoCache = {};
async function selectCity(c, rawQuery) {
  const useRaw = !!(rawQuery && rawQuery.includes(c.name) && rawQuery.length > c.name.length);
  const geoQuery = useRaw ? rawQuery : c.pref + c.name;
  const p = {
    name: c.name, pref: c.pref, prefCode: c.prefCode, code: c.code,
    class10: c.class10, offices: c.offices, group: 'domestic', city: true,
    label: useRaw ? rawQuery : null
  };
  $('selected-info').textContent = '選択中：' + (p.label || p.name) + '（' + p.pref + '）の座標を取得中…';
  closeList();
  $('search').value = '';
  $('search').blur();
  if (geoCache[geoQuery]) {
    p.lat = geoCache[geoQuery][0]; p.lon = geoCache[geoQuery][1];
  } else {
    try {
      const feats = await fetchJSON('https://msearch.gsi.go.jp/address-search/AddressSearch?q=' +
        encodeURIComponent(geoQuery));
      if (feats && feats.length && feats[0].geometry && feats[0].geometry.coordinates) {
        p.lon = feats[0].geometry.coordinates[0];
        p.lat = feats[0].geometry.coordinates[1];
        geoCache[geoQuery] = [p.lat, p.lon];
      }
    } catch (e) { /* 取得できなければ県庁所在地で代用する */ }
  }
  if (p.lat == null) {
    const cap = PLACES.domestic.find((d) => d.prefCode === c.prefCode);
    if (cap) { p.lat = cap.lat; p.lon = cap.lon; p.geoApprox = true; }
  }
  selectPlace(p);
}

/* ---------- 地図 ---------- */
const GSI_URL = 'https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png';
const GSI_ATTR = '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">地理院タイル（国土地理院）</a>';
const OSM_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>';
function updateMap() {
  if (!currentPlace) return;
  if (typeof L === 'undefined') return; // 地図ライブラリが読めなくても他の情報は出す
  const isDom = currentPlace.group === 'domestic';
  const kind = isDom ? 'gsi' : 'osm';
  const ll = [currentPlace.lat, currentPlace.lon];
  const zoom = isDom ? 9 : 6;
  if (!map) {
    map = L.map('map').setView(ll, zoom);
    tileLayer = L.tileLayer(isDom ? GSI_URL : OSM_URL, {
      attribution: isDom ? GSI_ATTR : OSM_ATTR, maxZoom: 18
    }).addTo(map);
    tileKind = kind;
    marker = L.marker(ll).addTo(map);
    circle = L.circle(ll, { radius: 300000, color: '#14476b', weight: 1 });
  } else {
    if (tileKind !== kind) {
      map.removeLayer(tileLayer);
      tileLayer = L.tileLayer(isDom ? GSI_URL : OSM_URL, {
        attribution: isDom ? GSI_ATTR : OSM_ATTR, maxZoom: 18
      }).addTo(map);
      tileKind = kind;
    }
    map.setView(ll, zoom);
    marker.setLatLng(ll);
    circle.setLatLng(ll);
  }
  if (isDom) {
    if (map.hasLayer(circle)) map.removeLayer(circle);
  } else {
    if (!map.hasLayer(circle)) circle.addTo(map);
  }
  marker.bindPopup(esc(currentPlace.label || currentPlace.name)).openPopup();
  $('link-gsi').href = 'https://maps.gsi.go.jp/#15/' + currentPlace.lat + '/' + currentPlace.lon + '/';
  $('link-osm').href = 'https://www.openstreetmap.org/#map=10/' + currentPlace.lat + '/' + currentPlace.lon;
  $('map-note-dom').classList.toggle('hidden', !isDom);
  $('map-note-ovr').classList.toggle('hidden', isDom);
}

/* ---------- 国内：警報・注意報 ---------- */
async function loadWarningOffice(code) {
  if (warningCache[code]) return warningCache[code];
  try {
    const arr = await fetchJSON(WARN_BASE + code + '.json');
    const reports = Array.isArray(arr) ? arr : [arr];
    let best = null;
    reports.forEach((r) => {
      if (!best || new Date(r.reportDatetime) > new Date(best.reportDatetime)) best = r;
    });
    warningCache[code] = { ok: true, report: best };
  } catch (e) {
    warningCache[code] = { ok: false, report: null };
  }
  return warningCache[code];
}
async function renderWarning() {
  const body = $('warning-body'), fetched = $('warning-fetched');
  body.innerHTML = '<p class="loading">取得中…</p>';
  fetched.textContent = '';
  const codes = currentPlace.offices;
  const results = await Promise.all(codes.map(loadWarningOffice));
  const okCount = results.filter((r) => r.ok).length;
  if (!okCount) {
    body.innerHTML = '<p class="error">警報・注意報の発表状況を取得できませんでした。' +
      '<a href="' + WARN_PAGE_URL + '" target="_blank" rel="noopener">気象庁の警報・注意報ページ</a>で直接確認してください。</p>';
    fetched.textContent = '取得失敗：' + stampNow();
    return;
  }
  const areas = [];
  let latest = '';
  let headline = '';
  results.forEach((res) => {
    if (!res.ok || !res.report) return;
    const rep = res.report;
    if (!latest || new Date(rep.reportDatetime) > new Date(latest)) {
      latest = rep.reportDatetime;
      headline = rep.headlineText || '';
    }
    const items = (rep.warning && rep.warning.class10Items) || [];
    items.forEach((it) => {
      const active = (it.kinds || []).filter((k) => k.code && k.status !== '解除');
      if (active.length) {
        areas.push({ code: it.areaCode, name: CLASS10[it.areaCode] || it.areaCode, items: active });
      }
    });
  });
  const partial = okCount < codes.length;
  if (currentPlace.city) {
    let found = false;
    let cityActive = [];
    results.forEach((res) => {
      if (!res.ok || !res.report) return;
      const items = (res.report.warning && res.report.warning.class20Items) || [];
      items.forEach((it) => {
        if (it.areaCode === currentPlace.code) {
          found = true;
          cityActive = cityActive.concat((it.kinds || []).filter((k) => k.code && k.status !== '解除'));
        }
      });
    });
    if (!found) {
      const sub = areas.filter((a) => a.code === currentPlace.class10);
      if (sub.length) { areas.length = 0; sub.forEach((a) => areas.push(a)); }
    } else if (!cityActive.length) {
      let html = '<p>現在、<strong>' + esc(currentPlace.name) + '</strong>に警報・注意報は発表されていません。</p>';
      if (partial) {
        html += '<p class="note">一部の地域の情報を取得できなかったため、最新の発表状況は' +
          '<a href="' + WARN_PAGE_URL + '" target="_blank" rel="noopener">気象庁の警報・注意報ページ</a>でも確認してください。</p>';
      }
      body.innerHTML = html;
      fetched.textContent = '気象庁 警報・注意報より取得：' + stampNow() +
        (latest ? '（発表情報：' + fmtDT(latest) + '）' : '');
      return;
    } else {
      areas.length = 0;
      areas.push({ code: currentPlace.code, name: currentPlace.name, items: cityActive });
    }
  }
  if (!areas.length) {
    let html = '<p>現在、<strong>' + esc(currentPlace.city ? currentPlace.name : currentPlace.pref) + '</strong>に警報・注意報は発表されていません。</p>';
    if (partial) {
      html += '<p class="note">一部の地域の情報を取得できなかったため、最新の発表状況は' +
        '<a href="' + WARN_PAGE_URL + '" target="_blank" rel="noopener">気象庁の警報・注意報ページ</a>でも確認してください。</p>';
    }
    body.innerHTML = html;
  } else {
    let maxLevel = 1;
    areas.forEach((a) => a.items.forEach((k) => {
      const lv = warnLevel(k.code);
      if (lv > maxLevel) maxLevel = lv;
    }));
    const lines = areas.map((a) => {
      const names = a.items.map((k) => esc(WARN_NAME[k.code] || ('警報・注意報（コード' + k.code + '）'))).join('、');
      return '<p><strong>' + esc(a.name) + '</strong>：' + names + '</p>';
    }).join('');
    let html;
    if (maxLevel >= 3) {
      html = '<div class="alert"><p class="kind">特別警報・危険警報を含む発表があります</p>' + lines + '</div>';
    } else if (maxLevel === 2) {
      html = '<div class="alert-warn"><p class="kind">警報が発表されています</p>' + lines + '</div>';
    } else {
      html = lines;
    }
    if (headline) {
      html += '<p class="note">見出し：' + esc(headline) + '</p>';
    }
    if (partial) {
      html += '<p class="note">一部の地域の情報を取得できませんでした。最新の発表状況は' +
        '<a href="' + WARN_PAGE_URL + '" target="_blank" rel="noopener">気象庁の警報・注意報ページ</a>でも確認してください。</p>';
    }
    html += '<p class="note">' + (currentPlace.city ? '発表は気象庁の市区町村単位の情報です。詳細は' : '区域は気象庁の一次細分区域です。詳細は') +
      '<a href="' + WARN_PAGE_URL + '" target="_blank" rel="noopener">気象庁の警報・注意報ページ</a>で確認してください。</p>';
    body.innerHTML = html;
  }
  fetched.textContent = '気象庁 警報・注意報より取得：' + stampNow() +
    (latest ? '（発表情報：' + fmtDT(latest) + '）' : '');
}

/* ---------- 国内：地震 ---------- */
async function loadQuake() {
  if (quakeCache) return quakeCache;
  const list = await fetchJSON(QUAKE_URL);
  quakeCache = { list: list, fetchedAt: stampNow() };
  return quakeCache;
}
async function renderDquake() {
  const body = $('dquake-body'), fetched = $('dquake-fetched');
  body.innerHTML = '<p class="loading">取得中…</p>';
  fetched.textContent = '';
  try {
    const data = await loadQuake();
    const code = currentPlace.prefCode;
    const now = Date.now();
    const inPref = data.list.filter((e) => (e.int || []).some((i) => i.code === code));
    const prefMaxi = (e) => {
      const it = (e.int || []).find((i) => i.code === code);
      return it ? it.maxi : '';
    };
    const within = (e, days) => now - new Date(e.at).getTime() <= days * 86400000;
    const isGe3 = (e) => (INT_ORDER[prefMaxi(e)] || 0) >= INT_ORDER['3'];
    const c7 = inPref.filter((e) => within(e, 7) && isGe3(e)).length;
    const c30 = inPref.filter((e) => within(e, 30) && isGe3(e)).length;
    let maxLabel = '—';
    let maxOrd = 0;
    inPref.filter((e) => within(e, 30)).forEach((e) => {
      const o = INT_ORDER[prefMaxi(e)] || 0;
      if (o > maxOrd) { maxOrd = o; maxLabel = INT_LABEL[prefMaxi(e)]; }
    });
    let html = '<div class="stats">' +
      '<div class="stat"><span class="stat-label">過去7日間　震度3以上</span><span class="stat-num">' + c7 + '<small>回</small></span></div>' +
      '<div class="stat"><span class="stat-label">過去30日間　震度3以上</span><span class="stat-num">' + c30 + '<small>回</small></span></div>' +
      '</div><table class="kv">' +
      '<tr><th>過去30日間の最大震度（' + esc(currentPlace.pref) + '）</th><td>' + esc(maxLabel) + '</td></tr>';
    if (inPref.length) {
      const e = inPref[0];
      html += '<tr><th>直近の地震</th><td>' + fmtDT(e.at) + '／' + esc(e.anm) +
        '／M' + esc(e.mag) + '／最大震度 ' + esc(INT_LABEL[prefMaxi(e)] || prefMaxi(e)) + '</td></tr>';
    } else {
      html += '<tr><th>直近の地震</th><td>リストの範囲では、' + esc(currentPlace.pref) +
        'で震度を観測した地震はありません</td></tr>';
    }
    html += '</table><p class="note">気象庁の地震情報リスト（直近約30日分）から、その都道府県で観測された震度で集計しています。' +
      (currentPlace.city ? '市区町村単位の震度集計はこのリストに含まれないため、' + esc(currentPlace.pref) + '単位の数字です。' : '') + '</p>';
    body.innerHTML = html;
    fetched.textContent = '気象庁 地震情報より取得：' + data.fetchedAt;
  } catch (err) {
    body.innerHTML = '<p class="error">地震情報を取得できませんでした。時間をおいて再度開くか、' +
      '<a href="https://www.jma.go.jp/bosai/quake/" target="_blank" rel="noopener">気象庁の地震情報ページ</a>で直接確認してください。</p>';
    fetched.textContent = '';
  }
}

/* ---------- 天気・風（共通） ---------- */
const WMO = {
  0: '快晴', 1: '晴れ', 2: '晴れ時々くもり', 3: 'くもり', 45: '霧', 48: '霧',
  51: '弱い霧雨', 53: '霧雨', 55: '霧雨', 56: '着氷性の霧雨', 57: '着氷性の霧雨',
  61: '弱い雨', 63: '雨', 65: '強い雨', 66: '着氷性の雨', 67: '着氷性の雨',
  71: '弱い雪', 73: '雪', 75: '強い雪', 77: '雪あられ',
  80: 'にわか雨（弱）', 81: 'にわか雨', 82: 'にわか雨（強）',
  85: 'にわか雪', 86: 'にわか雪', 95: '雷雨', 96: '雷雨（ひょうを伴う）', 99: '雷雨（ひょうを伴う）'
};
function ms(kmh) { return kmh == null ? '—' : (kmh / 3.6).toFixed(1) + ' m/s'; }
function localTimeStr(offsetSec) {
  const d = new Date(Date.now() + offsetSec * 1000);
  return (d.getUTCMonth() + 1) + '月' + d.getUTCDate() + '日 ' +
    pad2(d.getUTCHours()) + ':' + pad2(d.getUTCMinutes());
}
function diffStr(offsetSec) {
  const diffH = offsetSec / 3600 - 9;
  if (diffH === 0) return '日本と同じ';
  if (diffH < 0) return '日本より' + Math.abs(diffH) + '時間遅れ';
  return '日本より' + diffH + '時間進み';
}
async function renderWeather(bodyId, fetchedId) {
  const body = $(bodyId), fetched = $(fetchedId);
  body.innerHTML = '<p class="loading">取得中…</p>';
  fetched.textContent = '';
  const isDom = currentPlace.group === 'domestic';
  const tzParam = isDom ? 'Asia%2FTokyo' : 'auto';
  const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + currentPlace.lat +
    '&longitude=' + currentPlace.lon +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,' +
    'wind_speed_10m_max,wind_gusts_10m_max&timezone=' + tzParam + '&forecast_days=16';
  try {
    const j = await fetchJSON(url);
    const d = j.daily;
    const i = d.time.indexOf(currentDate);
    if (i < 0) {
      body.innerHTML = '<p class="error">その日付の予報が取得できませんでした。</p>';
      fetched.textContent = 'Open-Meteo 天気予報より取得：' + stampNow();
      return;
    }
    let html = '<table class="kv">' +
      '<tr><th>天気</th><td>' + esc(WMO[d.weather_code[i]] || '—') + '</td></tr>' +
      '<tr><th>気温</th><td>' + d.temperature_2m_min[i] + '〜' + d.temperature_2m_max[i] + ' ℃</td></tr>' +
      '<tr><th>降水確率（最大）</th><td>' + (d.precipitation_probability_max[i] == null ? '—' : d.precipitation_probability_max[i] + ' %') + '</td></tr>' +
      '<tr><th>最大風速</th><td>' + ms(d.wind_speed_10m_max[i]) + '</td></tr>' +
      '<tr><th>最大瞬間風速</th><td>' + ms(d.wind_gusts_10m_max[i]) + '</td></tr>';
    if (!isDom && typeof j.utc_offset_seconds === 'number') {
      html += '<tr><th>現地時刻（いま）</th><td>' + esc(localTimeStr(j.utc_offset_seconds)) +
        '（' + esc(diffStr(j.utc_offset_seconds)) + '）</td></tr>';
    }
    html += '</table>';
    if (!isDom) {
      html += '<p class="note">日付は行き先の現地日付として表示しています。現地時刻は表示時点のものです。</p>';
    }
    body.innerHTML = html;
    fetched.textContent = 'Open-Meteo 天気予報より取得：' + stampNow();
  } catch (err) {
    body.innerHTML = '<p class="error">天気予報を取得できませんでした。</p>';
    fetched.textContent = '';
  }
}

/* ---------- 海外：災害アラート（GDACS） ---------- */
function loadGdacs() {
  if (gdacsCache) return gdacsCache;
  const now = new Date();
  const from = new Date(now.getTime() - 60 * 86400000);
  const url = GDACS_BASE + '?fromdate=' + dateStrOf(from) + '&todate=' + dateStrOf(now) +
    '&eventlist=EQ;TC;FL;VO;DR;WF;TS&alertlevel=Orange;Red';
  gdacsCache = fetchJSON(url).then((j) => ({ ok: true, j: j })).catch(() => ({ ok: false, j: null }));
  return gdacsCache;
}
async function renderGdacs() {
  const body = $('gdacs-body'), fetched = $('gdacs-fetched');
  body.innerHTML = '<p class="loading">取得中…</p>';
  fetched.textContent = '';
  const res = await loadGdacs();
  if (!res.ok) {
    body.innerHTML = '<p class="error">災害アラートを取得できませんでした。' +
      '<a href="' + GDACS_PAGE_URL + '" target="_blank" rel="noopener">GDACSの公式サイト</a>で直接確認してください。</p>';
    fetched.textContent = '取得失敗：' + stampNow();
    return;
  }
  const feats = (res.j.features || []).filter((f) => {
    const ac = (f.properties && f.properties.affectedcountries) || [];
    return ac.some((c) => c.iso3 === currentPlace.iso3);
  });
  feats.sort((a, b) => new Date(b.properties.fromdate) - new Date(a.properties.fromdate));
  if (!feats.length) {
    body.innerHTML = '<p>直近60日間に、<strong>' + esc(currentPlace.country) + '</strong>を対象とする ' +
      'Orange / Red アラートはGDACSに登録されていません。</p>' +
      '<p class="note">GDACSは世界各地の大規模な災害を対象とする仕組みで、小規模な事象や各国当局のみが発表する情報は含まれません。</p>';
  } else {
    const items = feats.slice(0, 8).map((f) => {
      const p = f.properties;
      const lvl = p.alertlevel === 'Red' ? 'Red' : 'Orange';
      const typeName = GDACS_TYPES[p.eventtype] || p.eventtype;
      const title = p.eventname ? (typeName + '「' + p.eventname + '」') : (p.name || p.description || typeName);
      const sev = (p.severitydata && p.severitydata.severitytext) ? '／' + p.severitydata.severitytext : '';
      const report = (p.url && p.url.report) ? p.url.report : GDACS_PAGE_URL;
      return '<div class="event-item"><p><span class="tag ' + (lvl === 'Red' ? 'tag-red' : 'tag-orange') + '">' +
        lvl.toUpperCase() + '</span><strong>' + esc(title) + '</strong></p>' +
        '<p class="note">' + esc(p.fromdate ? String(p.fromdate).slice(0, 10) : '') + '発生' + esc(sev) +
        '／<a href="' + esc(report) + '" target="_blank" rel="noopener">GDACSのレポート</a></p></div>';
    }).join('');
    body.innerHTML = items +
      '<p class="note">GDACSのアラートレベルは Orange / Red のみを表示しています（直近60日間）。</p>';
  }
  fetched.textContent = 'GDACSより取得：' + stampNow();
}

/* ---------- 海外：地震（USGS） ---------- */
function loadUsgs() {
  const key = currentPlace.name;
  if (usgsCache[key]) return usgsCache[key];
  const now = new Date();
  const start = new Date(now.getTime() - 31 * 86400000);
  const end = new Date(now.getTime() + 86400000);
  const url = USGS_BASE + '?format=geojson&starttime=' + dateStrOf(start) + '&endtime=' + dateStrOf(end) +
    '&latitude=' + currentPlace.lat + '&longitude=' + currentPlace.lon +
    '&maxradiuskm=300&minmagnitude=4.5&orderby=time';
  usgsCache[key] = fetchJSON(url).then((j) => ({ ok: true, j: j })).catch(() => ({ ok: false, j: null }));
  return usgsCache[key];
}
async function renderUsgs() {
  const body = $('usgs-body'), fetched = $('usgs-fetched');
  body.innerHTML = '<p class="loading">取得中…</p>';
  fetched.textContent = '';
  const res = await loadUsgs();
  if (!res.ok) {
    body.innerHTML = '<p class="error">地震情報を取得できませんでした。時間をおいて再度開くか、' +
      '<a href="https://earthquake.usgs.gov/" target="_blank" rel="noopener">USGSの地震情報ページ</a>で直接確認してください。</p>';
    fetched.textContent = '';
    return;
  }
  const feats = res.j.features || [];
  const nowMs = Date.now();
  const within = (t, days) => nowMs - t <= days * 86400000;
  const in30 = feats.filter((f) => within(f.properties.time, 30));
  const c7 = feats.filter((f) => within(f.properties.time, 7)).length;
  let maxMag = null;
  in30.forEach((f) => {
    if (maxMag === null || f.properties.mag > maxMag) maxMag = f.properties.mag;
  });
  let html = '<div class="stats">' +
    '<div class="stat"><span class="stat-label">過去7日間　M4.5以上</span><span class="stat-num">' + c7 + '<small>件</small></span></div>' +
    '<div class="stat"><span class="stat-label">過去30日間　M4.5以上</span><span class="stat-num">' + in30.length + '<small>件</small></span></div>' +
    '</div>';
  if (!in30.length) {
    html += '<p>過去30日間、' + esc(currentPlace.name) + 'の半径300km以内でM4.5以上の地震は記録されていません。</p>';
  } else {
    const e = in30[0].properties;
    html += '<table class="kv">' +
      '<tr><th>過去30日間の最大</th><td>M' + (maxMag == null ? '—' : maxMag.toFixed(1)) + '</td></tr>' +
      '<tr><th>直近の地震</th><td>' + esc(e.place || '') + '／M' + (e.mag == null ? '—' : Number(e.mag).toFixed(1)) + '</td></tr>' +
      '<tr><th>発生時刻</th><td>日本時間 ' + esc(fmtEpochTz(e.time, 'Asia/Tokyo')) +
      '／現地 ' + esc(fmtEpochOffset(e.time, currentPlace.tzOffset)) + '（標準時換算の目安）</td></tr></table>';
  }
  html += '<p class="note">USGSの地震カタログから集計しています。マグニチュードは日本国内で使われる震度とは別の指標です。</p>';
  body.innerHTML = html;
  fetched.textContent = 'USGS 地震カタログより取得：' + stampNow();
}

/* ---------- 海外：危険情報（外務省） ---------- */
function renderMofa() {
  const body = $('mofa-body'), fetched = $('mofa-fetched');
  const url = MOFA_COUNTRY_BASE + currentPlace.mofa + '.html';
  body.innerHTML =
    '<p>危険情報・スポット情報の内容（レベルを含む）は、外務省の公式ページで確認してください。本ページではレベルを取得・表示していません。</p>' +
    '<p class="map-links">' +
    '<a href="' + url + '" target="_blank" rel="noopener">外務省：' + esc(currentPlace.country) + 'の危険情報・スポット情報</a><br>' +
    '<a href="https://www.anzen.mofa.go.jp/" target="_blank" rel="noopener">外務省 海外安全ホームページ（トップ）</a></p>';
  fetched.textContent = '';
}

/* ---------- 海外：為替 ---------- */
function loadFx() {
  if (fxCache) return fxCache;
  fxCache = fetchJSON(FX_URL).then((j) => ({ ok: true, j: j })).catch(() => ({ ok: false, j: null }));
  return fxCache;
}
function fmtRate(v) {
  return v >= 100 ? v.toFixed(1) : (v >= 10 ? v.toFixed(2) : v.toFixed(3));
}
async function renderFx() {
  const body = $('fx-body'), fetched = $('fx-fetched');
  body.innerHTML = '<p class="loading">取得中…</p>';
  fetched.textContent = '';
  const cur = currentPlace.currency;
  const res = await loadFx();
  if (!res.ok || !res.j.rates || !res.j.rates[cur] || !res.j.rates.JPY) {
    body.innerHTML = '<p class="error">為替レートを取得できませんでした。</p>';
    fetched.textContent = '';
    return;
  }
  const per = res.j.rates.JPY / res.j.rates[cur]; // 1単位あたりの円
  let scale = 1;
  if (per < 0.05) scale = 10000;
  else if (per < 0.5) scale = 1000;
  else if (per < 5) scale = 100;
  let html = '<p>' + scale.toLocaleString() + ' ' + esc(cur) + ' ＝ <span class="big">' +
    fmtRate(per * scale) + ' 円</span></p>' +
    '<p class="note">1 ' + esc(cur) + ' ＝ ' + fmtRate(per) + ' 円（市場レートの参考値です。両替レートとは異なります）</p>';
  // 直近の動き（Frankfurter: 欧州中央銀行の参照レート）
  try {
    const end = new Date();
    const start = new Date(end.getTime() - 9 * 86400000);
    const fj = await fetchJSON(FRANKFURTER_BASE + dateStrOf(start) + '..' + dateStrOf(end) +
      '?base=' + cur + '&symbols=JPY');
    const days = Object.keys(fj.rates || {}).sort();
    if (days.length >= 2) {
      const first = fj.rates[days[0]].JPY;
      const last = fj.rates[days[days.length - 1]].JPY;
      const pct = (last - first) / first * 100;
      html += '<table class="kv"><tr><th>直近の動き</th><td>' +
        esc(days[0]) + '：1 ' + esc(cur) + ' ＝ ' + fmtRate(first) + ' 円 → ' +
        esc(days[days.length - 1]) + '：' + fmtRate(last) + ' 円（' +
        (pct >= 0 ? '+' : '') + pct.toFixed(1) + '%）</td></tr></table>' +
        '<p class="note">欧州中央銀行の参照レート（営業日のみ）で比較しています。</p>';
    } else {
      html += '<p class="note">この通貨の直近の動きは取得できませんでした（現在のレートのみ表示しています）。</p>';
    }
  } catch (err) {
    html += '<p class="note">この通貨の直近の動きは取得できませんでした（現在のレートのみ表示しています）。</p>';
  }
  body.innerHTML = html;
  fetched.textContent = 'ExchangeRate-APIより取得：' + stampNow() +
    (res.j.time_last_update_utc ? '（レート更新：' + esc(res.j.time_last_update_utc) + '）' : '');
}

/* ---------- 全体更新 ---------- */
function refreshAll() {
  if (!currentPlace) return;
  if (currentPlace.group === 'domestic') {
    renderWarning();
    renderDquake();
    renderWeather('dweather-body', 'dweather-fetched');
  } else {
    renderGdacs();
    renderUsgs();
    renderMofa();
    renderFx();
    renderWeather('oweather-body', 'oweather-fetched');
  }
}

/* ---------- 初期化 ---------- */
(function init() {
  const dateInput = $('date');
  const today = new Date();
  const max = new Date(today.getTime() + 7 * 86400000);
  dateInput.min = dateStrOf(today);
  dateInput.max = dateStrOf(max);
  dateInput.value = currentDate;
  dateInput.addEventListener('change', () => {
    currentDate = dateInput.value || currentDate;
    if (!currentPlace) return;
    if (currentPlace.group === 'domestic') renderWeather('dweather-body', 'dweather-fetched');
    else renderWeather('oweather-body', 'oweather-fetched');
  });
  const searchInput = $('search');
  searchInput.addEventListener('focus', openList);
  searchInput.addEventListener('input', openList);
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#search, #place-list')) closeList();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeList();
  });
  $('page-fetched').textContent = 'このページの情報は、開いた時点で各出典から取得しています。';
  const def = PLACES.domestic.find((p) => p.pref === '東京都') || PLACES.domestic[0];
  selectPlace(def);
})();
