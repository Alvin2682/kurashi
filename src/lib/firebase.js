/* Cloud Firestore through its REST API */
import config from "../firebase-config.js";
export const enabled = Boolean(config.projectId && config.apiKey);
const url = col => `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/(default)/documents/${col}?key=${config.apiKey}`;

export async function getNews() {
  const res = await fetch(url("news"));
  if (!res.ok) throw new Error(res.status);
  const json = await res.json();
  return (json.documents || []).map(d => ({ id: d.name, text: d.fields?.text?.stringValue || "" })).filter(n => n.text);
}

export async function sendFeedback(text, lang) {
  const res = await fetch(url("feedback"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields: { text: { stringValue: text }, lang: { stringValue: lang } } }),
  });
  if (!res.ok) throw new Error(res.status);
}
