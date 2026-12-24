import { useEffect, useState } from "react";
import data from "../data/core.json";
import * as fb from "../lib/firebase.js";
import town from "../town.js";
const { N, P } = data;
const SEARCH = P.find(p => p[0] === "search")[2];
/* tap area of each building, in the drawing's coordinates (x, y, width, height) */
const SPOTS = { "#city": [8, 170, 172, 275, "#3d5a99"], "#work": [214, 240, 172, 205, "#f4842d"], "#gomi": [8, 525, 172, 170, "#2e8b57"], "#bousai": [214, 505, 172, 190, "#c1121f"] };
const VIEW = [0, 130, 390, 580];
const pct = (v, total) => (v / total) * 100 + "%";

function Town({ l }) {
  return <div className="town">
    <svg viewBox={VIEW.join(" ")} aria-hidden="true" dangerouslySetInnerHTML={{ __html: town }} />
    {N.map(n => {
      const [x, y, w, h, color] = SPOTS[n[0]];
      return <a key={n[0]} href={n[0]} style={{ left: pct(x, VIEW[2]), top: pct(y - VIEW[1], VIEW[3]), width: pct(w, VIEW[2]), height: pct(h, VIEW[3]) }}>
        <span style={{ borderColor: color }}>{n[2][l]}</span></a>;
    })}
  </div>;
}

const T = {
  tap: ["たてものを タップ してください", "Tap a building", "အဆောက်အအုံကို နှိပ်ပါ", "请点击建筑物", "Chạm vào một tòa nhà", "भवनमा ट्याप गर्नुहोस्", "건물을 눌러 주세요"],
  news: ["お知らせ", "News", "အသိပေးချက်", "通知", "Thông báo", "सूचना", "알림"],
  title: ["ご意見を 送る", "Send feedback", "အကြံပြုချက် ပို့ရန်", "提交意见", "Gửi góp ý", "प्रतिक्रिया पठाउनुहोस्", "의견 보내기"],
  warn: ["名前や 電話番号は 書かないで ください。", "Do not write your name or phone number.", "နာမည်၊ ဖုန်းနံပါတ် မရေးပါနဲ့။", "请不要填写姓名或电话号码。", "Đừng ghi tên hoặc số điện thoại.", "नाम वा फोन नम्बर नलेख्नुहोस्।", "이름이나 전화번호는 쓰지 마세요."],
  send: ["送る", "Send", "ပို့မယ်", "发送", "Gửi", "पठाउनुहोस्", "보내기"],
  ok: ["送りました。ありがとうございます。", "Sent. Thank you.", "ပို့ပြီးပါပြီ။ ကျေးဇူးတင်ပါတယ်။", "已发送，谢谢。", "Đã gửi. Cảm ơn bạn.", "पठाइयो। धन्यवाद।", "보냈습니다. 감사합니다."],
  ng: ["送れませんでした。", "Could not send.", "ပို့လို့ မရပါ။", "发送失败。", "Không gửi được.", "पठाउन सकिएन।", "보내지 못했습니다."],
};

function Firebase({ l, lang }) {
  const [news, setNews] = useState([]), [text, setText] = useState(""), [state, setState] = useState("");
  useEffect(() => { fb.getNews().then(setNews).catch(() => {}); }, []);
  const submit = async e => {
    e.preventDefault(); setState("sending");
    try { await fb.sendFeedback(text.trim(), lang); setText(""); setState("ok"); } catch { setState("ng"); }
  };
  return <>
    {news.length > 0 && <><h3>{T.news[l]}</h3>{news.map(n => <p key={n.id}>{n.text}</p>)}</>}
    <details id="fb"><summary>{T.title[l]}</summary>
      <form onSubmit={submit}><p><small>{T.warn[l]}</small></p>
        <textarea rows="4" maxLength="500" required value={text} onChange={e => setText(e.target.value)} aria-label={T.title[l]} />
        <button type="submit" disabled={state === "sending" || !text.trim()}>{T.send[l]}</button>
        <p role="status">{T[state]?.[l]}</p></form></details>
  </>;
}

export default function Home({ l, lang }) {
  return <div id="home">
    <a className="find" href="#search"><span aria-hidden="true">🔍</span> {SEARCH[l]}</a>
    <p className="tap">{T.tap[l]}</p>
    <Town l={l} />
    {fb.enabled && <Firebase l={l} lang={lang} />}
  </div>;
}
