import { useState } from "react";
export const load = k => { try { return localStorage.getItem(k); } catch { return null; } };
export const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
/* useState that is remembered in this browser */
export function useStored(key, initial = "") {
  const [v, set] = useState(() => load(key) ?? initial);
  return [v, x => { save(key, x); set(x); }];
}
export function speak(text) {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ja-JP"; u.rate = 0.8;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}
