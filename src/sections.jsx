/* a page is a grid of big buttons; tapping one shows only that part (#page/part) */
export default function Sections({ base, sub, items, children }) {
  const current = items.find(x => x.id === sub);
  if (current) return <><h2 className="sec">{current.icon} {current.label}</h2>{current.body}</>;
  return <>
    <nav className="tiles">{items.map((x, i) => <a key={x.id} href={x.href || `${base}/${x.id}`} className={"t" + (i % 6)}>
      <i aria-hidden="true">{x.icon}</i><span>{x.label}</span></a>)}</nav>
    {children}
  </>;
}
/* "📅 Calendar" -> { icon: "📅", label: "Calendar" } */
export const split = text => { const i = text.indexOf(" "); return { icon: text.slice(0, i), label: text.slice(i + 1) }; };
export const Info = ({ children }) => <details className="info"><summary>ℹ️</summary>{children}</details>;
