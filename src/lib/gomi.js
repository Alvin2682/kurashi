/* Garbage calendar logic (rules follow the japan-gomi-data dataset) */
export const ymd = t => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
export const short = t => ymd(t).slice(2).replaceAll("-", "");

export const findCity = (GM, pref, town) => GM.find(m => m.p === pref && (town === m.n || town.endsWith("郡" + m.n) ||
  (m.n.endsWith("市") && town.startsWith(m.n) && town.endsWith("区"))));

/* null = unknown, otherwise the category numbers collected that day */
export function kinds(m, co, t) {
  const k = ymd(t), sk = short(t), mon = k.slice(0, 7);
  if (mon < m.f || mon > m.t || co[3].some(u => k >= u[0] && k <= u[1])) return null;
  const bit = 1 << t.getDay(), week = String(Math.ceil(t.getDate() / 7)), set = new Set();
  co[1].forEach(r => { if (r[1] === 0 ? r[2] & bit : r[1] === 1 ? r[2] & bit && r[3].includes(week) : r[2].includes(sk)) set.add(r[0]); });
  const ov = co[2].filter(o => o[0] === sk);
  if (ov.some(o => !o[2])) return [];
  if (ov.length) {
    set.clear();
    co[1].forEach(r => { if (r[1] === 0 && r[2] & bit) set.add(r[0]); });
    ov.forEach(o => { if (o[1] >= 0) set.add(o[1]); });
  }
  return [...set].sort((a, b) => a - b);
}

/* calendar file for the next 3 months, with a reminder the evening before */
export function icsText(m, co, area, label) {
  const out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//seikatsu-guide//JA", "CALSCALE:GREGORIAN"];
  const esc = t => t.replace(/([\\;,])/g, "\\$1"), enc = new TextEncoder(), stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  const d = new Date(); d.setHours(12, 0, 0, 0);
  const end = new Date(d); end.setMonth(end.getMonth() + 3);
  let n = 0;
  for (; d <= end; d.setDate(d.getDate() + 1)) {
    const k = kinds(m, co, d);
    if (!k || !k.length) continue;
    const a = ymd(d).replaceAll("-", ""), next = new Date(d); next.setDate(next.getDate() + 1);
    const title = "🗑 " + k.map(label).join(" / "); n++;
    out.push("BEGIN:VEVENT", `UID:${a}-${encodeURIComponent(m.n + area)}@seikatsu-guide`, "DTSTAMP:" + stamp,
      "DTSTART;VALUE=DATE:" + a, "DTEND;VALUE=DATE:" + ymd(next).replaceAll("-", ""), "SUMMARY:" + esc(title),
      "DESCRIPTION:" + esc(m.n + " " + area), "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + esc(title), "TRIGGER:-PT4H", "END:VALARM", "END:VEVENT");
  }
  out.push("END:VCALENDAR");
  const fold = s => { let r = "", len = 0; for (const ch of s) { const b = enc.encode(ch).length; if (len + b > 73) { r += "\r\n "; len = 1; } r += ch; len += b; } return r; };
  return n ? out.map(fold).join("\r\n") + "\r\n" : "";
}
