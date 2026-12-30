import { useEffect, useState } from "react";

// Set VITE_API_URL when the backend is not running on this computer.
export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

/** Turn { season: ["Winter", "Fall"], start: "" } into "season=Winter&season=Fall". */
function toQuery(params) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    for (const item of [value].flat()) {
      if (item !== "" && item !== null && item !== undefined) query.append(name, item);
    }
  }
  return query.toString();
}

async function readResponse(response) {
  if (response.ok) return response.json();
  const body = await response.json().catch(() => null);
  // FastAPI explains rejected input in "detail"
  const reason = Array.isArray(body?.detail)
    ? body.detail.map((d) => `${d.loc.at(-1)}: ${d.msg.replace("Value error, ", "")}`).join(". ")
    : `The server answered with error ${response.status}.`;
  throw new Error(reason);
}

export async function get(path, params = {}, signal) {
  const query = toQuery(params);
  return readResponse(await fetch(`${API_URL}${path}${query ? `?${query}` : ""}`, { signal }));
}

export async function post(path, body) {
  return readResponse(await fetch(API_URL + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }));
}

/** Load data for a component. Loads again whenever the path or params change. */
export function useApi(path, params = {}) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const key = JSON.stringify(params);

  useEffect(() => {
    const controller = new AbortController(); // cancels an old request if a newer one starts
    setState((old) => ({ ...old, loading: true })); // keep showing old data while loading
    get(path, JSON.parse(key), controller.signal)
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((error) => {
        if (error.name !== "AbortError") setState({ data: null, error: error.message, loading: false });
      });
    return () => controller.abort();
  }, [path, key]);

  return state;
}
