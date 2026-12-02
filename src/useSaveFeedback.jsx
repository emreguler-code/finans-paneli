import { useEffect, useRef, useState } from "react";
export function useSaveFeedback() {
  const [phase, setPhase] = useState("preview"),
    pending = useRef(null),
    alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (pending.current) {
        clearTimeout(pending.current.timer);
        pending.current.resolve(false);
      }
    };
  }, []);
  const pause = (ms) =>
    new Promise((resolve) => {
      pending.current = {
        resolve,
        timer: setTimeout(() => {
          pending.current = null;
          resolve(alive.current);
        }, ms),
      };
    });
  async function complete(reset) {
    setPhase("saved");
    if (!(await pause(450))) return;
    setPhase("resetting");
    if (
      !(await pause(
        matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 160,
      ))
    )
      return;
    reset();
    setPhase("preview");
  }
  return { phase, setPhase, complete };
}
