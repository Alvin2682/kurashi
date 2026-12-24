import { useState } from "react";
import data from "../data/core.json";
import GM from "../data/gomi.json";
import { ymd, short, findCity, kinds, icsText } from "../lib/gomi.js";
import { load, save } from "../lib/store.js";
import { saveFile } from "../lib/download.js";
import { ItemList, Phrase, matches } from "../components.jsx";
import Sections, { split, Info } from "../sections.jsx";
const { CITY, PREF, GT, GC, GX, F, D, UI } = data;
/* official 2027 calendar pages for the two areas whose data here ends in December 2026 */
const NEXT = { "東京都世田谷区": "https://www.city.setagaya.lg.jp/02241/27859.html", "埼玉県川口市": "https://www.city.kawaguchi.lg.jp/soshiki/01100/040/4/2/3488.html" };
const END = ["この サイトの データは この 月で 終わります。新しい 公式の カレンダーを 見て ください", "This site's data ends this month or has ended. Please check the new official calendar",
  "ဒီ site ရဲ့ data က ဒီလအထိပဲ ရှိပါတယ်။ တရားဝင် ပြက္ခဒိန်အသစ်ကို ကြည့်ပါ", "本网站的数据即将或已经结束。请查看新的官方日历", "Dữ liệu trên trang này sắp hết hoặc đã hết. Hãy xem lịch chính thức mới",
  "यो साइटको डेटा सकिँदैछ वा सकियो। नयाँ आधिकारिक क्यालेन्डर हेर्नुहोस्", "이 사이트의 데이터는 곧 끝나거나 끝났습니다. 새 공식 달력을 확인하세요"];
const LOC = ["ja-JP", "en-GB", "my-MM", "zh-CN", "vi-VN", "ne-NP", "ko-KR"];

function initialPlace() {
  const pref = PREF.includes(load("gpref")) ? load("gpref") : "東京都", saved = load("gcity");
  const town = saved !== null && (saved === "" || CITY[pref].includes(saved)) ? saved : pref === "東京都" ? "新宿区" : "";
  return { pref, town };
}

function areaList(m) {
  const list = m.c.flatMap((c, i) => c[0].map(n => ({ name: n, group: i }))).sort((a, b) => a.name.localeCompare(b.name, "ja"));
  const count = {};
  list.forEach(x => count[x.name] = (count[x.name] || 0) + 1);
  return list.map(x => ({ ...x, label: count[x.name] > 1 ? `${x.name} (${x.group + 1})` : x.name }));
}

function Calendar({ l, m, area }) {
  const co = m.c[area.group], now = new Date();
  const month = x => new Date(+x.slice(0, 4), +x.slice(5) - 1, 1), first = month(m.f), last = month(m.t);
  const [view, setView] = useState(() => { const d = new Date(now.getFullYear(), now.getMonth(), 1); return d < first ? first : d > last ? last : d; });
  const [picked, setPicked] = useState(null), [msg, setMsg] = useState("");
  const fmt = (d, o) => d.toLocaleDateString(LOC[l], o);
  const names = d => {
    const k = kinds(m, co, d);
    if (!k) return [GT.unk[l]];
    if (k.length) return k.map(i => GC[i][0] + " " + GC[i][l + 1]);
    return [co[2].some(o => !o[2] && o[0] === short(d)) ? GT.closed[l] : GT.none[l]];
  };
  const day = (d, label) => <article className="gday">
    <small>{label ? label + "　" : ""}{fmt(d, { month: "short", day: "numeric", weekday: "short" })}</small>
    <h2>{names(d).map((n, i) => <div key={i}>{n}</div>)}</h2></article>;
  const tomorrow = new Date(now); tomorrow.setDate(tomorrow.getDate() + 1);
  const y = view.getFullYear(), mo = view.getMonth(), days = new Date(y, mo + 1, 0).getDate();
  const move = n => { setView(new Date(y, mo + n, 1)); setPicked(null); };
  const download = async () => {
    const text = icsText(m, co, area.label, i => GC[i][l + 1]);
    if (!text) return setMsg(GT.unk[l]);
    try { await saveFile("gomi-calendar.ics", text, "text/calendar"); setMsg(GX.u[11][l]); }
    catch (e) { setMsg(e?.code === "declined" ? "" : GX.u[12][l]); }
  };
  const expired = ymd(now).slice(0, 7) > m.t;
  const official = NEXT[m.p + m.n] || (/^https?:/.test(m.u) ? m.u : "https://www.google.com/search?q=" + encodeURIComponent(`${m.p} ${m.n} ごみ収集カレンダー ${now.getFullYear()}`));
  const ending = !expired && ymd(now).slice(0, 7) === m.t;
  return <>
    {(expired || ending) && <p className="wbad"><b>⚠️ {END[l]} ({m.t})</b><br /><a href={official} target="_blank" rel="noopener">{GT.find[l]} ↗</a></p>}
    {day(now, GT.today[l])}{day(tomorrow, GT.tom[l])}
    <p className="hint">⏰ {m.by ? GT.by[l] : GT.chk[l]}</p>
    <div className="gnav">
      <button type="button" aria-label="previous month" disabled={view <= first} onClick={() => move(-1)}>‹</button>
      <b>{fmt(view, { year: "numeric", month: "long" })}</b>
      <button type="button" aria-label="next month" disabled={view >= last} onClick={() => move(1)}>›</button>
    </div>
    <div className="gcal">
      {[0, 1, 2, 3, 4, 5, 6].map(n => <small key={n}>{fmt(new Date(2026, 0, 4 + n), { weekday: "narrow" })}</small>)}
      {Array.from({ length: new Date(y, mo, 1).getDay() }, (_, i) => <span key={"e" + i} />)}
      {Array.from({ length: days }, (_, i) => {
        const d = new Date(y, mo, i + 1), k = kinds(m, co, d);
        const cls = "gc" + (k?.includes(0) ? " b" : k?.includes(2) ? " n" : "") + (ymd(d) === ymd(now) ? " now" : "");
        return <button type="button" key={i} className={cls} aria-label={fmt(d, { month: "long", day: "numeric" }) + " " + names(d).join(", ")}
          onClick={() => setPicked(d)}><b>{i + 1}</b><i>{k ? k.map(x => GC[x][0]).join("") : "?"}</i></button>;
      })}
    </div>
    {picked && day(picked)}
    <button type="button" className="gics" onClick={download}>{GX.u[9][l]}</button>
    <p role="status">{msg}</p>
    <ul className="gleg">{[...new Set(co[1].map(r => r[0]))].sort((a, b) => a - b).map(i => <li key={i}>{GC[i][0]} {GC[i][l + 1]}</li>)}</ul>
    <Info><p>{GX.u[10][l]}</p><p><small>{GT.range[l]}: {m.f} 〜 {m.t}{!m.by && <> ｜ <a href="https://github.com/tecolicom/japan-gomi-data" target="_blank" rel="noopener">japan-gomi-data</a> (CC BY 4.0)</>}</small></p>
    {/^https?:/.test(m.u) && <a className="ext" href={m.u} target="_blank" rel="noopener">{GT.go[l]}</a>}</Info>
  </>;
}

export default function Gomi({ l, sub }) {
  const [place, setPlace] = useState(initialPlace), [chosen, setChosen] = useState(""), [q, setQ] = useState("");
  const { pref, town } = place;
  const change = (p, t) => { save("gpref", p); save("gcity", t); setPlace({ pref: p, town: t }); setChosen(""); };
  const m = town ? findCity(GM, pref, town) : null, areas = m ? areaList(m) : [];
  const area = m && (areas.find(x => x.label === (chosen || load("ga-" + m.p + m.n))) || (m.by ? areas.find(x => x.name === "大久保1丁目") : null));
  const u = i => GX.u[i][l];
  const official = <a className="ext" target="_blank" rel="noopener" href={"https://www.google.com/search?q=" + encodeURIComponent(`${pref} ${town} ごみ 分け方 出し方 公式`)}>{F.fsite[l]}（{town || pref}） ↗</a>;
  const calendar = <section id="gs">
      <select value={pref} aria-label={F.fh[l]} onChange={e => change(e.target.value, "")}>
        {PREF.map(p => <option key={p} value={p}>{GM.some(x => x.p === p) ? "✅ " : ""}{p}</option>)}</select>
      <select value={town} aria-label={F.town[l]} onChange={e => change(pref, e.target.value)}>
        <option value="">{F.town[l]}</option>
        {CITY[pref].map(t => <option key={t} value={t}>{findCity(GM, pref, t) ? "✅ " : ""}{t}</option>)}</select>
      {!m && town && <><p>{GT.nodata[l]}</p><a className="ext" target="_blank" rel="noopener"
        href={"https://www.google.com/search?q=" + encodeURIComponent(`${pref} ${town} ごみ収集カレンダー 公式`)}>{GT.find[l]}</a></>}
      {m && <><label htmlFor="garea">{GT.area[l]}</label>
        <select id="garea" value={area?.label || ""} onChange={e => { save("ga-" + m.p + m.n, e.target.value); setChosen(e.target.value); }}>
          {!area && <option value="">{GT.area[l]}</option>}
          {areas.map(x => <option key={x.group + x.label}>{x.label}</option>)}</select></>}
      {area && <Calendar key={m.p + m.n + area.label} l={l} m={m} area={area} />}
    </section>;
  const rules = <><ul className="grules">{GX.r.map((a, i) => <li key={i}>{a[l]}</li>)}</ul><p>{official}</p><Info><p>{u(7)}</p></Info></>;
  const big = <><ul className="grules">{GX.s.map((a, i) => <li key={i}>{a[l]}</li>)}</ul>
      {GX.p.map((a, i) => <Phrase key={i} ja={a[0]} translation={a[l]} l={l} />)}
      <a className="ext" target="_blank" rel="noopener" href={"https://www.google.com/search?q=" + encodeURIComponent(`${pref} ${town} 粗大ごみ 申し込み 公式`)}>{u(8)}</a>
      <Info><p>{u(7)}</p></Info></>;
  const what = <>
    <input id="q" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={UI.q[l]} aria-label={UI.q[l]} />
    <ItemList l={l} none={UI.none[l]} items={D.filter(d => d[0] === 1 && matches(d, q))} />
  </>;
  return <Sections base="#gomi" sub={sub} items={[calendar, rules, big, what].map((body, i) => ({ id: ["cal", "rules", "big", "what"][i], ...split(u(i)), body }))} />;
}
