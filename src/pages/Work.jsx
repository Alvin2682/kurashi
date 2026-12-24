import { useState } from "react";
import data from "../data/core.json";
import { useStored, load, save } from "../lib/store.js";
import { ItemList, Phrase } from "../components.jsx";
import Sections, { split, Info } from "../sections.jsx";
const { CITY, PREF, SH, PAY, AR, WX, JB, D, UI, P } = data;
const NL = ["ja-JP", "en-US", "my-MM", "zh-CN", "vi-VN", "ne-NP", "ko-KR"];

const Lines = ({ rows, l }) => <ul className="grules">{rows.map((r, i) => <li key={i}>{r[l]}</li>)}</ul>;
const Ext = ({ href, children }) => <a className="ext" href={href} target="_blank" rel="noopener">{children}</a>;
const Site = ({ href, name, children }) => <a className="ext jsite" href={href} target="_blank" rel="noopener"><b>{name}</b> ↗<small>{children}</small></a>;
const Tel = ({ n, label }) => <a className="call" href={"tel:" + n.replaceAll("-", "")}>📞 {n}<small>{label}</small></a>;

function AreaSearch({ l }) {
  const [area, setArea] = useState(() => { try { const a = JSON.parse(load("area")); if (CITY[a[0]]) return a; } catch {} return ["東京都", ""]; });
  const change = a => { save("area", JSON.stringify(a)); setArea(a); };
  const where = area[0] + area[1];
  const link = (name, href) => <a className="jsite" href={href} target="_blank" rel="noopener"><b>{[1, 3, 4].includes(l) ? `${AR.g[l]} ${name}` : `${name} ${AR.g[l]}`} ↗</b></a>;
  return <div className="area"><h3>{AR.h[l]}</h3>
    <label>{AR.p[l]}<select value={area[0]} onChange={e => change([e.target.value, ""])}>{Object.keys(CITY).map(p => <option key={p}>{p}</option>)}</select></label>
    <label>{AR.c[l]}<select value={area[1]} onChange={e => change([area[0], e.target.value])}><option value="">{AR.all[l]}</option>{CITY[area[0]].map(c => <option key={c}>{c}</option>)}</select></label>
    {link("Indeed", `https://jp.indeed.com/jobs?q=${encodeURIComponent("アルバイト")}&l=${encodeURIComponent(where)}`)}
    {link("Google", "https://www.google.com/search?q=" + encodeURIComponent(where + " アルバイト 募集"))}
    </div>;
}

function Hours({ l, u }) {
  const h1 = useStored("wh1"), h2 = useStored("wh2"), h3 = useStored("wh3"), jobs = [h1, h2, h3];
  const [wage, setWage] = useStored("wwage"), [pref, setPref] = useStored("wpref", "東京都");
  const hours = jobs.reduce((a, [v]) => a + Math.max(0, +v || 0), 0), left = Math.round((28 - hours) * 100) / 100;
  const num = v => v.toLocaleString(NL[l], { maximumFractionDigits: 1 }), yen = v => "¥" + Math.round(v).toLocaleString("en-US");
  const min = WX.MW[pref] ?? WX.MW["東京都"], w = Math.max(0, +wage || 0);
  const num_input = (label, value, set, step, max) => <label className="wf">{label}<input type="number" inputMode="decimal" min="0" max={max} step={step} value={value} onChange={e => set(e.target.value)} /></label>;
  return {
    check: <>{jobs.map(([v, set], i) => <div key={i}>{num_input(`${u("job")} ${i + 1}　${u("wk")}`, v, set, 0.5, 168)}</div>)}
      <p role="status" className={left < 0 ? "wbad" : "wgood"}><b>{u("total")}: {num(hours)} / {num(28)}</b><br />{left < 0 ? `${u("over")} (+${num(-left)})` : `${u("ok")}: ${num(left)}`}</p>
      <p>{u("r1")}</p><p><small>{u("r2")}</small></p></>,
    pay: <><label className="wf">{u("pref")}<select value={pref} onChange={e => setPref(e.target.value)}>{PREF.map(p => <option key={p}>{p}</option>)}</select></label>
      {num_input(u("wage"), wage, setWage, 1)}
      <p role="status"><b>{u("min")}: {yen(min)}</b>{w > 0 && <><br />{w < min ? u("low") : u("high")}{hours > 0 && <><br />{u("week")}: {yen(w * hours)}<br />{u("month")}: {yen(w * hours * 52 / 12)}<br />{u("year")}: {yen(w * hours * 52)}</>}</>}</p>
      <p><small>{u("est")}<br />{u("src")}</small></p><Ext href="https://saiteichingin.mhlw.go.jp/table/page_list_nationallist.php">{u("off")}</Ext><Lines rows={WX.PY} l={l} /></>,
  };
}

const SHOPS = ["お店", "Shops", "ဆိုင်များ", "店铺", "Cửa hàng", "पसलहरू", "가게"];
const SITES = ["求人サイト", "Job sites", "အလုပ်ရှာ site", "招聘网站", "Trang việc làm", "जागिर साइट", "구인 사이트"];
const GUIDE = ["知っておく", "Good to know", "သိထားရန်", "须知", "Nên biết", "जान्नुपर्ने", "알아두기"];

export default function Work({ l, sub }) {
  const u = k => WX.U[k][l], T = SH.t;
  const calc = Hours({ l, u });
  const free = ["0120-811-610", "0120-531-401", "0120-531-407", "0120-531-402", "0120-531-406", "0120-531-408", "0120-613-801"][l];
  const paid = [null, "0570-001-701", "0570-001-707", "0570-001-702", "0570-001-706", "0570-001-708", "0570-001-709"][l];

  const shops = <>
    {SH.c.map(([key, icon, duty, list]) => <details key={key}><summary>{icon} {T[key][l]}</summary>
      <p className="hint">{T[duty][l]}</p>
      <div className="shops">{list.map(([name, href]) => <a className="jsite shop" key={name} href={href} target="_blank" rel="noopener">
        <b>{name} ↗</b>{PAY.w[name] && <><strong>{PAY.w[name][0]}</strong><small>{PAY.t.ex[l]}（{PAY.t[PAY.w[name][1]][l]}）</small></>}</a>)}</div></details>)}
    <Info><p>{T.note[l]}</p><p>{PAY.t.n[l]}</p></Info>
  </>;
  const sites = <>
    <p className="wbad jwarn">{JB.w[l]}</p>
    <AreaSearch l={l} />
    <Site href={l ? "https://work.yolo-japan.com/en" : "https://work.yolo-japan.com/ja"} name="YOLO WORK">{JB.yo[l]}</Site>
    <Site href="https://baito.mynavi.jp/kodawari/foreign/" name="マイナビバイト">{JB.my[l]}</Site>
    <Site href="https://townwork.net/" name="タウンワーク">townwork.net</Site>
    <Site href="https://www.baitoru.com/" name="バイトル">baitoru.com</Site>
    <Site href="https://www.hellowork.mhlw.go.jp/" name="ハローワーク">{JB.hw[l]}</Site>
    <Site href="https://jsite.mhlw.go.jp/tokyo-foreigner/gaikokujin_center_goannai.html" name="新宿外国人雇用支援・指導センター">{JB.sc[l]}<br />TEL 03-3204-8609</Site>
    <Info><p>{JB.n[l]}</p><p>{AR.n[l]}</p><Ext href="https://www.npa.go.jp/bureau/safetylife/yamibaito/hanzaishaboshu.html">{u("off")}（警察庁）</Ext></Info>
  </>;
  const bodies = [
    calc.check,
    <><Lines rows={WX.AT} l={l} /><details><summary>🗣 日本語</summary>{WX.AP.map((a, i) => <Phrase key={i} ja={a[0]} translation={a[l]} l={l} />)}</details></>,
    <Lines rows={WX.CV} l={l} />,
    calc.pay,
    <><h4>{u("free")}</h4><Tel n={free} label={u("freeh")} />
      {paid && <><h4>{u("paid")}</h4><Tel n={paid} label={u("h10") + (l === 2 ? " ・ " + u("myd") : l === 6 ? " ・ " + u("kod") : "")} /></>}
      <details><summary>ℹ️ {u("h5")}</summary><Lines rows={WX.TR} l={l} /><p><small>{u("ny")}</small></p><Ext href="https://www.check-roudou.mhlw.go.jp/soudan/foreigner.html">{u("off")}</Ext></details></>,
    <><Lines rows={WX.TX} l={l} /><Ext href="https://www.nta.go.jp/publication/pamph/koho/kurashi/html/02_2.htm">{u("off")}</Ext></>,
  ];
  const guide = <ItemList l={l} none={UI.none[l]} items={D.filter(d => d[0] === 3)} />;
  return <Sections base="#work" sub={sub} items={[
    { id: "shops", icon: "🏪", label: SHOPS[l], body: shops },
    { id: "sites", icon: "🔎", label: SITES[l], body: sites },
    ...bodies.map((body, i) => ({ id: "s" + (i + 1), ...split(u("j" + (i + 1))), body })),
    { id: "guide", icon: "📘", label: GUIDE[l], body: guide },
  ]} />;
}
