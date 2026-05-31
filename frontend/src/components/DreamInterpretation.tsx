import { useState } from "react";
import { extractReturnValue, interpretDream, reads } from "../genlayer";

type Verdict = {
  symbols?: { symbol: string; meaning: string }[];
  themes?: string[];
  emotional_tone?: string;
  interpretation?: string;
  prophecy?: string;
  significance_score?: number;
  action?: string;
  reminder?: string;
};

function parseVerdict(raw: string): Verdict | null {
  try {
    return JSON.parse(raw) as Verdict;
  } catch {
    return null;
  }
}

export default function DreamInterpretation({ initialDreamId }: { initialDreamId: string }) {
  const [dreamId, setDreamId] = useState(initialDreamId);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [status, setStatus] = useState("");

  async function loadInterpretation(id = dreamId) {
    const raw = await reads.dreamInterpretation(id);
    setVerdict(parseVerdict(raw));
    return raw;
  }

  async function handleInterpret() {
    setStatus("Consulting sources, journal, and validator consensus...");
    try {
      const receipt = await interpretDream(dreamId);
      const returned = extractReturnValue(receipt);
      const parsed = parseVerdict(returned);
      if (parsed) {
        setVerdict(parsed);
      } else {
        await loadInterpretation(dreamId);
      }
      const nftId = await reads.dreamNft(dreamId);
      setStatus(nftId && Number(nftId) > 0 ? `Interpreted and minted Prophecy #${nftId}.` : "Interpreted.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Interpretation failed.");
    }
  }

  return (
    <section className="panel interpretation-panel">
      <div className="panel-heading">
        <span className="kicker">On-chain oracle</span>
        <h2>Interpretation</h2>
      </div>
      <div className="inline-form">
        <input value={dreamId} onChange={(event) => setDreamId(event.target.value.replace(/\D/g, ""))} placeholder="Dream id" />
        <button type="button" onClick={handleInterpret} disabled={!dreamId}>
          Interpret
        </button>
        <button type="button" className="secondary" onClick={() => loadInterpretation()} disabled={!dreamId}>
          Load
        </button>
      </div>
      {status && <p className="status">{status}</p>}
      {verdict && (
        <div className="verdict">
          <div className="chips">
            {(verdict.symbols ?? []).map((item) => (
              <span className="chip" title={item.meaning} key={`${item.symbol}-${item.meaning}`}>
                {item.symbol}
              </span>
            ))}
          </div>
          <div className="meta-row">
            <span>{verdict.emotional_tone}</span>
            <span>{verdict.significance_score ?? 0}/100</span>
            <span>{verdict.action}</span>
          </div>
          <p>{verdict.interpretation}</p>
          <div className="prophecy">{verdict.prophecy}</div>
          <div className="themes">{(verdict.themes ?? []).map((theme) => <span key={theme}>{theme}</span>)}</div>
          {verdict.reminder && <p className="reminder">{verdict.reminder}</p>}
        </div>
      )}
    </section>
  );
}
