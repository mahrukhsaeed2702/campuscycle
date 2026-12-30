import { useEffect, useState } from "react";
import { API_URL } from "../api.js";

const GIVE_UP_AFTER = 120; // seconds

/** Shows the page only when the API answers. A free server sleeps when unused. */
export default function ServerGate({ children }) {
  const [status, setStatus] = useState("connecting"); // connecting, waking, ready, failed
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const started = Date.now();
    const slow = setTimeout(() => active && setStatus("waking"), 3000);

    async function check() {
      try {
        const response = await fetch(`${API_URL}/health`);
        if (response.ok && active) {
          clearTimeout(slow);
          setStatus("ready");
          return;
        }
      } catch {
        // Not awake yet, try again below
      }
      if (!active) return;
      if ((Date.now() - started) / 1000 > GIVE_UP_AFTER) setStatus("failed");
      else setTimeout(check, 3000);
    }
    check();
    return () => { active = false; clearTimeout(slow); };
  }, [attempt]);

  if (status === "ready") return children;
  if (status === "failed") {
    return (
      <div className="notice" role="alert">
        <h1>The data server is not answering</h1>
        <p>Check your internet connection. If you run the project locally, start the backend first.</p>
        <button className="primary" onClick={() => { setStatus("connecting"); setAttempt(attempt + 1); }}>
          Try again
        </button>
      </div>
    );
  }
  return (
    <div className="notice" role="status">
      <h1>{status === "waking" ? "Waking up the server" : "Connecting"}</h1>
      {status === "waking" && <p>It sleeps when nobody is using it. This usually takes about a minute.</p>}
    </div>
  );
}
