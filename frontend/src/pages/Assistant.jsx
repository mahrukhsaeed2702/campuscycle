import { useEffect, useRef, useState } from "react";
import { post } from "../api.js";

const EXAMPLES = [
  "What is rebalancing and why is it needed?",
  "How does rain affect bike sharing?",
  "When is demand highest on working days?",
  "How did you clean the data?",
];

/** Turn "[1]" inside an answer into a link that opens source 1. */
function AnswerText({ text, id }) {
  const open = (number) => (event) => {
    event.preventDefault();
    const source = document.getElementById(`${id}-${number}`);
    source.open = true;
    source.scrollIntoView({ block: "nearest" });
    source.querySelector("summary").focus();
  };
  return text.replaceAll("**", "").split(/\n+/).map((paragraph, i) => (
    <p key={i}>
      {paragraph.split(/(\[\d+\])/).map((part, n) => {
        const number = part.match(/^\[(\d+)\]$/)?.[1];
        return number
          ? <a key={n} href={`#${id}-${number}`} className="cite" aria-label={`Source ${number}`} onClick={open(number)}>{number}</a>
          : part;
      })}
    </p>
  ));
}

function Sources({ sources, id }) {
  return (
    <div className="sources">
      <h3>Sources</h3>
      {sources.map((source) => (
        <details key={source.number} id={`${id}-${source.number}`}>
          <summary><span className="cite">{source.number}</span> {source.title}{source.section && `: ${source.section}`}</summary>
          <blockquote>{source.text}</blockquote>
          <p className="note">{source.source}. <a href={source.url} target="_blank" rel="noreferrer">Open the source</a></p>
        </details>
      ))}
    </div>
  );
}

export default function Assistant() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]); // { id, question, answer?, error? }
  const [busy, setBusy] = useState(false);
  const last = useRef(null);

  // The braces matter: an effect must not return anything except a cleanup function
  useEffect(() => { last.current?.scrollIntoView({ block: "nearest" }); }, [messages]);

  async function send(text) {
    const asked = text.trim();
    if (asked.length < 3 || busy) return;
    const id = `q${messages.length}`;
    const update = (result) => setMessages((all) => all.map((m) => (m.id === id ? { ...m, ...result } : m)));
    setMessages((all) => [...all, { id, question: asked }]);
    setQuestion("");
    setBusy(true);
    try {
      update({ answer: await post("/api/ask", { question: asked }) });
    } catch (error) {
      update({ error: error.message });
    }
    setBusy(false);
  }

  return (
    <div className="chat">
      <h1>Ask about bike sharing</h1>
      <p className="lead">
        Answers come only from our collection of studies, planning guides and project documents, and show their sources.
      </p>

      {messages.length === 0 && (
        <div className="examples">
          <h2>Try one of these</h2>
          {EXAMPLES.map((example) => (
            <button key={example} type="button" onClick={() => send(example)}>{example}</button>
          ))}
        </div>
      )}

      <div aria-live="polite">
        {messages.map((message) => (
          <article key={message.id} ref={last}>
            <h2 className="question">{message.question}</h2>
            {message.error && <p className="error">Could not get an answer. {message.error}</p>}
            {!message.answer && !message.error && <p className="note">Searching the documents</p>}
            {message.answer && <AnswerText text={message.answer.answer} id={message.id} />}
            {message.answer?.sources.length > 0 && <Sources sources={message.answer.sources} id={message.id} />}
          </article>
        ))}
      </div>

      <form className="ask" onSubmit={(event) => { event.preventDefault(); send(question); }}>
        <label className="hidden" htmlFor="question">Your question</label>
        <input id="question" value={question} maxLength={300} autoComplete="off" placeholder="Type your question"
          onChange={(event) => setQuestion(event.target.value)} />
        <button className="primary" disabled={busy || question.trim().length < 3}>Ask</button>
      </form>
      <p className="note">
        An AI model writes the answers, so check important facts in the source. Please don't enter personal information.
      </p>
    </div>
  );
}
