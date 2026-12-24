import { useEffect, useState } from "react";
import { speak, save, useStored } from "./lib/store.js";
import data from "./data/core.json";
const { C, COLORS, PIC, B } = data;

export function Picture({ item, big }) {
  const key = item[0] === 1 && Object.keys(PIC).find(k => item[1][1].startsWith(k));
  if (!key) return null;
  /* PIC is our own static SVG data */
  return <svg className={big ? "pic big-pic" : "pic"} viewBox="0 0 64 64" aria-hidden="true" stroke="#1b2540" strokeWidth="2.5"
    strokeLinejoin="round" strokeLinecap="round" dangerouslySetInnerHTML={{ __html: PIC[key] }} />;
}

export function ItemList({ items, l, none }) {
  if (!items.length) return <p>{none}</p>;
  return <div id="list">{items.map(d => (
    <a className="item" key={data.D.indexOf(d)} href={"#item-" + data.D.indexOf(d)}>
      <article style={{ "--c": COLORS[d[0]] }}><Picture item={d} /><small>{C[d[0]][l]}</small><h2>{d[1][l]}</h2></article>
    </a>))}</div>;
}

export function Phrase({ ja, translation, l }) {
  return <article><p lang="ja"><b>{ja}</b></p>{l > 0 && <p>{translation}</p>}
    {window.speechSynthesis && <button type="button" onClick={() => speak(ja)}>{B.say[l]}</button>}</article>;
}

export const matches = (d, q) => !q || (d[1].join() + d[2].join() + C[d[0]].join()).toLowerCase().includes(q.trim().toLowerCase());

/* show one Japanese sentence full screen, to show to staff or neighbours */
export function BigButton({ text, l, children }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const close = () => setOpen(false);
    addEventListener("hashchange", close);
    return () => removeEventListener("hashchange", close);
  }, []);
  return <>
    <button type="button" onClick={() => setOpen(true)}>{children || B.big[l]}</button>
    {open && <div className="big"><p lang="ja">{text}</p><button type="button" onClick={() => setOpen(false)}>{B.close[l]}</button></div>}
  </>;
}

export const SayButton = ({ text, l }) => window.speechSynthesis ? <button type="button" onClick={() => speak(text)}>{B.say[l]}</button> : null;

export function Note({ l }) { return <p id="note">{data.NOTE[l]}</p>; }

export function Check({ id, children }) {
  const [v, set] = useStored(id);
  return <label className="ck"><input type="checkbox" checked={v === "1"} onChange={e => set(e.target.checked ? "1" : "0")} /> {children}</label>;
}

const CHECK_HINT = ["用意できた ものを タップして ください（この スマホに 残ります）", "Tap what you have ready (saved on this phone)", "ပြင်ဆင်ပြီးသားကို နှိပ်ပါ (ဒီဖုန်းမှာ မှတ်ထားပါမယ်)", "请点击已准备好的物品（保存在本手机）", "Chạm vào những thứ đã chuẩn bị (lưu trên máy này)", "तयार भएका कुरामा ट्याप गर्नुहोस् (यो फोनमा सुरक्षित हुन्छ)", "준비한 것을 누르세요 (이 휴대폰에 저장됩니다)"];
const CHECK_RESET = ["すべて 消す", "Clear all", "အားလုံး ပြန်ဖျက်မယ်", "全部清除", "Xóa tất cả", "सबै हटाउनुहोस्", "모두 지우기"];

/* a to-do list the user ticks themselves; items = [[storageKey, text], ...] */
export function CheckList({ l, items }) {
  const [round, setRound] = useState(0);
  const clear = () => { items.forEach(([id]) => save(id, "0")); setRound(round + 1); };
  return <>
    <p className="hint">{CHECK_HINT[l]}</p>
    {items.map(([id, text]) => <Check key={id + round} id={id}>{text}</Check>)}
    <button type="button" className="reset" onClick={clear}>↺ {CHECK_RESET[l]}</button>
  </>;
}
