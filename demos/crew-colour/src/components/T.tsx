/** Text split into characters, so an agent can type it (data-b="type"). Spaces stay breakable. */
export function T({ s }: { s: string }) {
  return <>{[...s].map((ch, i) => (ch === " " ? " " : <span className="ch" key={i}>{ch}</span>))}</>;
}
