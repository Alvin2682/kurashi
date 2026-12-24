import { useState } from "react";
import data from "../data/core.json";
import { Picture, BigButton, SayButton, CheckList } from "../components.jsx";
const { D, COLORS, B, X, S, R, RL, T, FORM } = data;
import TOPICS from "../data/topics.js";
const LOC = ["ja-JP", "en-GB", "my-MM", "zh-CN", "vi-VN", "ne-NP", "ko-KR"];

/* extra sections for the city office procedures ①〜⑫ */
function Procedure({ n, l }) {
  const x = X[n], r = R[n], [moved, setMoved] = useState("");
  let due = "";
  if (moved) { const t = new Date(moved + "T12:00:00"); t.setDate(t.getDate() + 14); due = t.toLocaleDateString(LOC[l], { year: "numeric", month: "long", day: "numeric" }) + (l ? " — " : " ") + T.r[l]; }
  const box = (title, body) => <details><summary>{title}</summary>{body}</details>;
  return <>
    {box("💡 " + RL[2][l], <><p>✅ {r[0][l]}</p><p>⚠️ {r[1][l]}</p><p>👉 {r[2][l]}</p></>)}
    {box("✔️ " + T.c[l], <CheckList key={n} l={l} items={x.c.map((c, i) => [`ck-${n}-${i}`, c[l]])} />)}
    {box("🗣️ " + T.s[l], <><p lang="ja"><b>{x.s[0]}</b></p><p lang="ja">{x.s[1]}</p>{l > 0 && <p>{x.s[l + 1]}</p>}<SayButton text={x.s[0]} l={l} /> <BigButton text={x.s[0]} l={l} /></>)}
    {x.d && box("📅 " + T.d[l], <><input type="date" value={moved} onChange={e => setMoved(e.target.value)} aria-label={T.d[l]} /><p aria-live="polite">{due}</p></>)}
    {n === "①" && box("📄 " + T.f[l], <ul>{FORM.map((f, i) => <li key={i}>{f[l]}</li>)}</ul>)}
    <p className="hint">🔗 <a href={S[n][1]} target="_blank" rel="noopener">{S[n][0]}</a></p>
  </>;
}

const LABELS = {
  "#work/shops": ["お店の 募集", "Shop jobs", "ဆိုင်အလုပ်", "店铺招聘", "Việc ở cửa hàng", "पसलका काम", "가게 채용"],
  "#work/sites": ["求人サイト", "Job sites", "အလုပ်ရှာ site", "招聘网站", "Trang việc làm", "जागिर साइट", "구인 사이트"],
  "#work/s2": ["応募・面接", "Apply and interview", "လျှောက်ထား・အင်တာဗျူး", "应聘・面试", "Ứng tuyển, phỏng vấn", "निवेदन र अन्तर्वार्ता", "지원·면접"],
  "#work/s4": ["給料の 計算", "Pay calculator", "လစာတွက်ရန်", "工资计算", "Tính lương", "तलब हिसाब", "급여 계산"],
  "#work/s5": ["トラブル相談", "Get help with trouble", "ပြဿနာ တိုင်ပင်ရန်", "纠纷咨询", "Tư vấn khi có rắc rối", "समस्या परामर्श", "문제 상담"],
  "#bousai": ["防災・避難場所", "Disaster and shelters", "ဘေးအန္တရာယ်", "防灾・避难", "Phòng chống thiên tai", "विपद् र आश्रय", "방재·대피"],
  "#bousai/talk": ["緊急の 日本語", "Emergency Japanese", "အရေးပေါ် ဂျပန်စကား", "紧急日语", "Tiếng Nhật khẩn cấp", "आपतकालीन जापानी", "긴급 일본어"],
};

function Topic({ topic, l }) {
  const names = { "#work/shops": "🏪", "#work/sites": "🔎", "#work/s2": "📞", "#work/s4": "💴", "#work/s5": "🆘", "#bousai": "🛟", "#bousai/talk": "🗣️" };
  return <>
    <ul className="points">{topic.points.map((p, i) => <li key={i}>{p[l]}</li>)}</ul>
    {topic.links.map(([name, url]) => <a key={url} className="official" href={url} target="_blank" rel="noopener">🔗 {name} ↗</a>)}
    {topic.inside && <nav className="more">{topic.inside.map(([, href]) => <a key={href} href={href}>{names[href]} {LABELS[href][l]} ›</a>)}</nav>}
  </>;
}

export default function Item({ l, id }) {
  const d = D[id];
  if (!d) return null;
  const n = d[1][0][0];
  return <>
    <h2>{d[1][l]}</h2>
    <div id="list">
      <article style={{ "--c": COLORS[d[0]] }}><Picture item={d} big /><p>{d[2][l]}</p></article>
      {d[1][0] === "緊急の 電話番号" && <><a className="call" href="tel:110">{B.police[l]}</a><a className="call" href="tel:119">{B.fire[l]}</a></>}
    </div>
    {d[0] === 3 && TOPICS[d[1][0]] && <Topic topic={TOPICS[d[1][0]]} l={l} />}
    {d[0] === 2 && X[n] && <Procedure key={n} n={n} l={l} />}
  </>;
}
