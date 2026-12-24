import { useState } from "react";
import data from "../data/core.json";
import { ItemList } from "../components.jsx";
import Sections from "../sections.jsx";
const { D, FAQ, F, PREF, CITY, UI, W, WL, S, SL } = data;

/* official links shown under each question */
const ISA = ["入管の 相談センター（多言語）", "Immigration Information Center (multilingual)", "လူဝင်မှု အကြံပေးစင်တာ (ဘာသာစုံ)", "入管咨询中心（多语言）", "Trung tâm tư vấn nhập cư (đa ngôn ngữ)", "अध्यागमन परामर्श केन्द्र (बहुभाषी)", "출입국 상담센터(다국어)"];
const Out = ({ href, children }) => <a className="ext" href={href} target="_blank" rel="noopener">{children} ↗</a>;
function faqLinks(i, l) {
  const find = <a className="ext" href="#city/find">🗺️ {F.ft[l]}</a>;
  if (i === 1) return <><Out href={S["①"][1]}>{SL[l]}（{S["①"][0]}）</Out>{find}</>;
  if (i === 3) return <><Out href="https://www.moj.go.jp/isa/consultation/center/index.html">{ISA[l]}</Out><a className="call" href="tel:0570013904">📞 0570-013904</a>{find}</>;
  return find;
}

function Finder({ l }) {
  const [pref, setPref] = useState("東京都"), [town, setTown] = useState("");
  const q = pref + " " + town;
  const link = (text, href) => <a className="ext" target="_blank" rel="noopener" href={town ? href : undefined} style={{ opacity: town ? 1 : 0.4 }}>{text}</a>;
  return <section id="finder">
    <select value={pref} aria-label={F.fh[l]} onChange={e => { setPref(e.target.value); setTown(""); }}>{PREF.map(p => <option key={p}>{p}</option>)}</select>
    <select value={town} aria-label={F.town[l]} onChange={e => setTown(e.target.value)}><option value="">{F.town[l]}</option>{CITY[pref].map(t => <option key={t}>{t}</option>)}</select>
    <p>{link(F.fmap[l], "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q + " 役所 役場"))}
      {link(F.fsite[l], "https://www.google.com/search?q=" + encodeURIComponent(q + " 役所 公式サイト"))}</p>
    <p><a className="ext" href="https://www.j-lis.go.jp/spd/map-search/cms_1069.html" target="_blank" rel="noopener">{F.fall[l]}</a>
      </p>
  </section>;
}

const TILE = {
  todo: ["手続き", "Procedures", "လုပ်ငန်းများ", "手续", "Thủ tục", "प्रक्रिया", "절차"],
  faq: ["よくある質問", "FAQ", "အမေးများ", "常见问题", "Hỏi đáp", "धेरै सोधिने प्रश्न", "자주 묻는 질문"],
  find: ["役所を 探す", "Find office", "ရုံးရှာ", "找政府机构", "Tìm ủy ban", "कार्यालय खोज्नुहोस्", "관청 찾기"],
  ward: ["東京23区", "Tokyo 23 wards", "တိုကျို 区", "东京23区", "23 quận Tokyo", "टोकियो २३ वडा", "도쿄 23구"],
};

export default function City({ l, sub }) {
  const item = (id, icon, body, href) => ({ id, icon, label: TILE[id][l], body, href });
  return <Sections base="#city" sub={sub} items={[
    item("todo", "📝", <><ItemList l={l} none={UI.none[l]} items={D.filter(d => d[0] === 2)} /><p className="hint">{data.NOTE[l]}<br /><a href="#city/find">🗺️ {F.ft[l]}</a></p></>),
    item("faq", "❓", <section id="faq">{FAQ.map((q, i) => <details key={i}><summary>{q[0][l]}</summary><p>{q[1][l]}</p><div className="links">{faqLinks(i, l)}</div></details>)}</section>),
    item("find", "🗺️", <Finder l={l} />),
    item("ward", "🏢", null, "#ward"),
  ]} />;
}

export function Ward({ l }) {
  const [q, setQ] = useState("");
  const rows = W.filter(x => (x[0] + x[1]).toLowerCase().includes(q.trim().toLowerCase()));
  return <>
    <input id="q" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={WL[2][l]} aria-label={WL[2][l]} />
    <div id="list">{rows.map(x => <article key={x[0]} style={{ "--c": "#8a4fbf" }}>
      <h2>{x[0]} <small>{x[1]}</small></h2><p>{`〒${x[2]}\n東京都${x[0]}${x[3]}`}</p>
      <a className="ext" href={x[4]} target="_blank" rel="noopener">{WL[0][l]}</a>
      <a className="ext" target="_blank" rel="noopener" href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${x[0]}役所 東京都${x[0]}${x[3]}`)}>{WL[1][l]}</a>
    </article>)}</div>
    {!rows.length && <p>{UI.none[l]}</p>}
  </>;
}
