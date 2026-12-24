import { useState } from "react";
import data from "../data/core.json";
import { ItemList, matches } from "../components.jsx";
const { UI, C, D, P } = data;

export default function Search({ l }) {
  const [q, setQ] = useState(""), [cat, setCat] = useState(0);
  const title = P.find(p => p[0] === "search")[2];
  return <>
    <h2>{title[l]}</h2>
    <input id="q" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={UI.q[l]} aria-label={UI.q[l]} />
    <nav>{C.map((c, i) => <button type="button" key={i} aria-pressed={i === cat} onClick={() => setCat(i)}>{c[l]}</button>)}</nav>
    <ItemList l={l} none={UI.none[l]} items={D.filter(d => (!cat || d[0] === cat) && matches(d, q))} />
  </>;
}
