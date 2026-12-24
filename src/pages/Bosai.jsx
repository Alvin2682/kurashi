import { useState } from "react";
import data from "../data/core.json";
import { useStored, load, save } from "../lib/store.js";
import { BigButton, SayButton, CheckList } from "../components.jsx";
import Sections, { Info } from "../sections.jsx";
const { PREF, CITY, F, BT, BX, BH, BI, LG, PH, TT, CC, SA, SS, SP } = data;
const LOC = ["ja-JP", "en", "my", "zh-CN", "vi", "ne", "ko"];
const LG_DEFAULT = ["en", "en", "my", "zh", "vi", "ne", "ko"];
const COUNTRIES = Array.isArray(CC) ? CC : CC.split(" ");

const Ext = ({ href, children }) => <a className="ext" href={href} target="_blank" rel="noopener">{children}</a>;
const Big = ({ href, children }) => <a className="call bmap" href={href} target="_blank" rel="noopener">{children}</a>;
const Box = ({ title, children, id }) => <details id={id}><summary>{title}</summary>{children}</details>;

function Shelter({ l }) {
  const [pref, setPref] = useState(() => (PREF.includes(load("pref")) ? load("pref") : "東京都"));
  const [town, setTown] = useState(() => (CITY[pref].includes(load("town")) ? load("town") : ""));
  const q = pref + " " + town, maps = "https://www.google.com/maps/search/?api=1&query=";
  const link = (text, href) => <a className="call bmap" target="_blank" rel="noopener" href={town ? href : undefined} style={{ opacity: town ? 1 : 0.4 }}>{text}</a>;
  return <>
    <select value={pref} aria-label={F.fh[l]} onChange={e => { save("pref", e.target.value); setPref(e.target.value); setTown(""); }}>{PREF.map(p => <option key={p}>{p}</option>)}</select>
    <select value={town} aria-label={F.town[l]} onChange={e => { save("town", e.target.value); setTown(e.target.value); }}><option value="">{F.town[l]}</option>{CITY[pref].map(t => <option key={t}>{t}</option>)}</select>
    {link(BT.m1[l], maps + encodeURIComponent(q + " 指定緊急避難場所"))}
    {link(BT.m2[l], maps + encodeURIComponent(q + " 指定避難所"))}
    {link(BT.m3[l], "https://www.google.com/search?q=" + encodeURIComponent(q + " 指定緊急避難場所 一覧 公式"))}
    <Info><b>{BT.h1[l]}</b><p>{BT.e[l]}</p><p>{BT.s[l]}</p><p>{BT.note[l]}</p>
      <Ext href="https://disaportal.gsi.go.jp/">{BT.l1[l]}</Ext><Ext href="https://www.gsi.go.jp/bousaichiri/hinanbasho.html">{BT.l2[l]}</Ext></Info>
  </>;
}

function Help({ l }) {
  const [code, setCode] = useStored("lg", LG_DEFAULT[l]);
  const i = Math.max(0, LG.findIndex(x => x[0] === code));
  return <div>
    <select value={LG[i][0]} aria-label="Language" onChange={e => setCode(e.target.value)}>{LG.map(x => <option key={x[0]} value={x[0]}>{x[1]}</option>)}</select>
    {PH.map((p, n) => <article key={n}><p lang="ja"><b>{p[0]}</b></p><p lang="ja">{p[1]}</p><p lang={LG[i][0]}>{p[2][i]}</p><SayButton text={p[0]} l={l} /> <BigButton text={p[0]} l={l} /></article>)}
  </div>;
}

function Embassy({ l }) {
  const [code, setCode] = useStored("cc", "MM");
  let names;
  try { names = new Intl.DisplayNames([LOC[l], "en"], { type: "region" }); } catch { names = { of: x => x }; }
  const list = COUNTRIES.map(c => [c, names.of(c)]).sort((a, b) => a[1].localeCompare(b[1], LOC[l]));
  const ja = new Intl.DisplayNames(["ja"], { type: "region" }).of(code);
  return <div>
    <select value={code} aria-label="Country" onChange={e => setCode(e.target.value)}>{list.map(x => <option key={x[0]} value={x[0]}>{x[1]}</option>)}</select>
    {code === "MM" ? <article><b>在日ミャンマー大使館</b><p lang="ja">〒140-0001 東京都品川区北品川4丁目8-26</p><a className="call" href="tel:0334419291">03-3441-9291</a></article> : <p>{TT.none[l]}</p>}
    <Big href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`駐日${ja}大使館`)}>{TT.map[l]}</Big>
    <Big href="https://www.mofa.go.jp/mofaj/link/emblist/index.html">{TT.list[l]}</Big>
  </div>;
}

const TILE = {
  place: ["避難場所", "Shelters", "ခိုလှုံရာ", "避难场所", "Nơi sơ tán", "आश्रयस्थल", "대피소"],
  quake: ["地震の とき", "Earthquake", "ငလျင်", "地震时", "Động đất", "भूकम्प", "지진"],
  bag: ["持ち物", "Emergency bag", "အရေးပေါ်အိတ်", "应急包", "Túi khẩn cấp", "आपतकालीन झोला", "비상 가방"],
  talk: ["日本語", "Japanese", "ဂျပန်စကား", "日语", "Tiếng Nhật", "जापानी भाषा", "일본어"],
  emb: ["大使館", "Embassy", "သံရုံး", "大使馆", "Đại sứ quán", "दूतावास", "대사관"],
  alert: ["警報・通知", "Alerts", "သတိပေးချက်", "警报", "Cảnh báo", "चेतावनी", "경보"],
};

export default function Bosai({ l, sub }) {
  const t = BX.t, [place, setPlace] = useStored("myplace");
  const item = (id, icon, body) => ({ id, icon, label: TILE[id][l], body });
  return <Sections base="#bousai" sub={sub} items={[
    item("place", "📍", <>{place && <p id="mine">⭐ {place}</p>}<Shelter l={l} />
      <Box title={t.my[l]}><input type="text" value={place} onChange={e => setPlace(e.target.value)} placeholder={t.ph[l]} /></Box></>),
    item("quake", "🏚️", <>
      <Box title={BH[l]}>{BI.map((g, i) => <div key={i}><h3>{g[0][l]}</h3><ul>{g[1].map((x, j) => <li key={j}>{x[l]}</li>)}</ul></div>)}</Box>
      <Box title={t.d[l]}>{BX.d.map((x, i) => <p key={i}>{x[l]}</p>)}</Box>
      <Box title={t.c[l]}><p>{BX.c[l]}</p></Box>
      <Box title={SA.t[l]}><ul>{SS.map((x, i) => <li key={i}>{x[l]}</li>)}</ul></Box></>),
    item("bag", "🎒", <CheckList l={l} items={BX.bag.map((x, i) => ["bag" + i, x[l]])} />),
    item("talk", "🗣️", <>
      <Help l={l} />
      <Box title={SA.p[l]}>{SP.map((x, i) => <article key={i}><p lang="ja"><b>{x[0]}</b></p><p lang="ja">{x[1]}</p>{l > 0 && <p>{x[l + 1]}</p>}<SayButton text={x[0]} l={l} /> <BigButton text={x[0]} l={l} /></article>)}</Box>
      <Box title={t.w[l]}>{BX.w.map((x, i) => <p key={i}><b lang="ja">{x[0]}</b>（{x[1]}）{l > 0 && <><br />{x[l + 1]}</>}</p>)}</Box></>),
    item("emb", "🏳️", <Embassy l={l} />),
    item("alert", "⚠️", <>
      <Box title={t.lv[l]}>{BX.lv.map((x, i) => <p className="lv" key={i} style={{ "--c": x.color }}><b>{x.n}　{x.t[l]}</b><br />{x.d[l]}</p>)}</Box>
      <Box title={TT.app[l]}><p>{TT.appt[l]}</p><Ext href="https://www.mlit.go.jp/kankocho/seisaku_seido/kihonkeikaku/jizoku_kankochi/anzenkakuho/inbound/tool.html">{TT.info[l]}</Ext></Box></>),
  ]}>
    <p className="sos"><a className="call" href="tel:110">110</a><a className="call" href="tel:119">119</a></p>
  </Sections>;
}
