import { Fragment } from "react";
import { T } from "@/components/T";

/** a heading line split into pieces: plain words, a [colour block] and a {highlighted} word */
export function pieces(line: string) {
  return line.split(/(\[[^\]]+\]|\{[^}]+\})/).filter(Boolean).map((s) =>
    s[0] === "[" ? { k: "blk" as const, s: s.slice(1, -1) } : s[0] === "{" ? { k: "mark" as const, s: s.slice(1, -1) } : { k: "txt" as const, s });
}

/**
 * The page's headings, built by the cursors: plain words are typed, a [word] drops in on a colour block and a
 * {word} is typed, then underlined with a highlighter. `o` numbers the build order from there (hero only).
 */
export function Words({ lines, o }: { lines: string[]; o?: number }) {
  let n = o ?? 0;
  const at = () => (o === undefined ? undefined : n++);
  return (
    <>
      {lines.map((line, li) => (
        <span className="hl" key={li}>
          {pieces(line).map((p, pi) => (
            <Fragment key={pi}>
              {p.k === "txt" && <span className={/^[.,!?;:]/.test(p.s) ? "punct" : undefined} data-o={at()} data-b="type" data-label="Heading"><T s={p.s} /></span>}
              {p.k === "blk" && <span className="blk" data-o={at()} data-b="scan" data-label="Block">{p.s}</span>}
              {p.k === "mark" && (() => {
                const m = at(), t = at();
                return (
                  <span className="mark-w">
                    <span className="mark" data-o={m === undefined ? undefined : m + 40} data-b="line" data-label="Highlight" aria-hidden="true" />
                    <span className="mark-t" data-o={t} data-b="type" data-label="Heading"><T s={p.s} /></span>
                  </span>
                );
              })()}
            </Fragment>
          ))}
        </span>
      ))}
    </>
  );
}
