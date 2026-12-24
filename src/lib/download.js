/* save a file: normal browsers use a link; the claude.ai preview uses its downloads capability */
let preview = null;
window.claude?.use?.("downloads").then(x => (preview = x), () => {});
export async function saveFile(filename, data, type) {
  if (preview) return preview.save({ filename, data });
  if (window.claude) throw { code: "unavailable" };
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = filename;
  document.body.append(a); a.click(); a.remove();
}
