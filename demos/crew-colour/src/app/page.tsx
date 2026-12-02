import { Hero } from "@/components/Hero";
import { Smooth, FixedNav } from "@/components/Smooth";
import { Selection } from "@/components/Selection";

/**
 * A designer's portfolio whose hero is built live by a crowd of coloured multiplayer cursors, and every section
 * below builds itself the same way as it scrolls in.
 * In order: the hero, the clients strip, selected work, about, services, the process, kind words, contact.
 * All the words, projects and numbers are in src/data/site.ts.
 */
export default function Page() {
  return (
    <>
      <Smooth />
      <FixedNav />
      <main>
        <Hero />
      </main>
      <Selection />
      <div className="status sec-status" aria-live="polite"><i /><span className="st-text" /><span className="st-bar"><b /></span></div>
    </>
  );
}
