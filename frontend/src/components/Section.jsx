/** A titled block that handles the loading, error and empty states. */
export default function Section({ title, note, state, empty, children }) {
  const ready = !state || state.data;
  return (
    <section className={state?.loading ? "section loading" : "section"} aria-busy={state?.loading}>
      <h2>{title}</h2>
      {note && <p className="note">{note}</p>}
      {state?.error && <p className="error" role="alert">Could not load this. {state.error}</p>}
      {!ready && !state.error && <p className="note">Loading</p>}
      {ready && (empty ? <p className="empty">No hours match these filters. Remove one to see data.</p> : children)}
    </section>
  );
}
