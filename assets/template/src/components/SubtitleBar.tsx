import React from "react";
import { printFont as FONT } from "../paper/PaperSystem";
import { splitCaption } from "./splitCaption";

export { splitCaption };

export const SubtitleBar: React.FC<{ text: string; progress: number }> = ({ text, progress }) => {
  const chunks = splitCaption(text);
  const total = chunks.reduce((a, c) => a + c.length, 0);
  let acc = 0;
  let idx = chunks.length - 1;
  for (let i = 0; i < chunks.length; i++) {
    acc += chunks[i].length;
    if (progress * total <= acc) {
      idx = i;
      break;
    }
  }
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 30, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          fontFamily: FONT, fontSize: 44, fontWeight: 800, color: "#faf6ec",
          background: "rgba(33, 21, 14, 0.82)", border: "1px solid rgba(236, 219, 179, 0.35)",
          padding: "10px 32px", borderRadius: 16, letterSpacing: 2,
        }}
      >
        {chunks[idx]}
      </div>
    </div>
  );
};
