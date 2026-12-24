import { useEffect, useState } from "react";
import data from "./data/core.json";
import { useStored } from "./lib/store.js";
import Home from "./pages/Home.jsx";
import Search from "./pages/Search.jsx";
import Gomi from "./pages/Gomi.jsx";
import Work from "./pages/Work.jsx";
import Item from "./pages/Item.jsx";
import City, { Ward } from "./pages/City.jsx";
import Bosai from "./pages/Bosai.jsx";
const { L, UI, H, BACK } = data;
const TABS = ["#home", "#city", "#gomi", "#work", "#bousai"];

/* the last list page, so that "back" on an item returns there */
let from = "#home";
function useHash() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    let last = location.hash;
    const on = () => {
      if (location.hash.startsWith("#item-") && !last.startsWith("#item-")) from = last || "#home";
      last = location.hash; setHash(last); scrollTo(0, 0);
    };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return hash;
}

export default function App() {
  const hash = useHash(), [stored, setLang] = useStored("lang", "0");
  const l = L[+stored] ? +stored : 0;
  const [base, sub] = hash.split("/");
  const item = hash.match(/^#item-(\d+)$/);
  const Page = { "#city": City, "#ward": Ward, "#bousai": Bosai, "#search": Search, "#gomi": Gomi, "#work": Work }[base];
  const home = !Page && !item;
  useEffect(() => { document.documentElement.lang = L[l][0]; }, [l]);
  useEffect(() => { document.body.dataset.page = home ? "home" : "inner"; }, [home]);
  const itemCat = item && data.D[+item[1]]?.[0];
  const tab = item ? { 1: "#gomi", 2: "#city", 3: "#work" }[itemCat] : base === "#ward" ? "#city" : base;
  const up = item ? (from === "#home" ? tab || "#home" : from) : sub ? base : base === "#ward" ? "#city" : "#home";
  const titleOf = key => (data.N.find(n => n[0] === key) || [])[2] || data.P.find(p => "#" + p[0] === key)?.[2];
  const language = <select id="ls" aria-label="Language" value={l} onChange={e => setLang(e.target.value)}>
    {L.map((x, i) => <option key={x[0]} value={i}>{x[1]}</option>)}</select>;
  return <>
    {home
      ? <header><div><nav id="langs">{language}</nav><h1>{UI.title[l]}</h1></div></header>
      : <header className="bar"><a className="back" href={up} aria-label={BACK[l]}>‹</a><h1>{titleOf(tab || base)?.[l] || UI.title[l]}</h1>{language}</header>}
    <main>
      {home && <Home l={l} lang={L[l][0]} />}
      {Page && <Page key={base} l={l} sub={sub} />}
      {item && <Item key={hash} l={l} id={+item[1]} />}
    </main>
    {!home && <footer>市区町村名: Geolonia 住所データ (CC BY 4.0)</footer>}
    {!home && <nav id="tabs" aria-label="Menu">{TABS.map((u, i) => <a key={u} href={u} aria-current={u === (tab || base) ? "page" : undefined}>{H.tabs[i][l]}</a>)}</nav>}
  </>;
}
