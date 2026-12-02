export const splitCaption = (text: string): string[] => {
  const parts = text.split(/(?<=[，。；：！？])/).map((s) => s.trim()).filter(Boolean);
  const out: string[] = [];
  let cur = "";
  for (const p of parts) {
    if ((cur + p).length > 22 && cur) {
      out.push(cur);
      cur = p;
    } else cur += p;
  }
  if (cur) out.push(cur);
  return out;
};
