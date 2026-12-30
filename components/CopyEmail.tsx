import { useEffect, useRef, useState } from "react";
import { links, type Text } from "@/lib/content";
import { count } from "@/lib/count";

export default function CopyEmail({ t }: { t: Text }) {
  const [state, setState] = useState<"copy" | "copied" | "failed">("copy");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    let next: typeof state = "copied";
    try {
      await navigator.clipboard.writeText(links.email);
      count("contact_click", { way: "email copied" });
    } catch {
      next = "failed";
    }
    setState(next);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("copy"), 2600);
  };
  return (
    <>
      <button className="button" type="button" onClick={copy}>
        {/* Both texts keep their place, so the button does not change its size */}
        <span className="copy-label"><span data-on={state !== "copied"}>{t.contact.copy}</span><span data-on={state === "copied"} aria-hidden="true">✓ {t.contact.copied}</span></span>
      </button>
      <span className={state === "failed" ? "copy-failed" : "hidden"} role="status">{state === "copy" ? "" : t.contact[state]}</span>
    </>
  );
}
