import { ViewTransition } from "react";

/**
 * Animates moving between pages. A template is like a layout, except Next.js makes a fresh
 * copy for each page, which is what lets the old page leave and the new one arrive.
 * Links marked "nav-forward" or "nav-back" slide sideways; everything else fades up.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const move = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "page" };
  return (
    <ViewTransition enter={move} exit={move} default="none">
      <div className="flex flex-1 flex-col">{children}</div>
    </ViewTransition>
  );
}
