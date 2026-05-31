import { FormEvent, useState } from "react";
import { extractReturnValue, submitDream } from "../genlayer";

type Props = {
  onSubmitted: (dreamId: string) => void;
};

export default function SubmitDream({ onSubmitted }: Props) {
  const [dream, setDream] = useState("");
  const [journal, setJournal] = useState("");
  const [refs, setRefs] = useState("");
  const [fee, setFee] = useState("0");
  const [status, setStatus] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("Submitting dream...");
    try {
      const refsJson = refs.trim()
        ? JSON.stringify(refs.split(",").map((url) => url.trim()).filter(Boolean))
        : "";
      const receipt = await submitDream(dream.trim(), journal.trim(), refsJson, fee.trim() || "0");
      const raw = extractReturnValue(receipt);
      const match = raw.match(/\d+/);
      const dreamId = match ? match[0] : "";
      if (dreamId) onSubmitted(dreamId);
      setStatus(dreamId ? `Dream #${dreamId} submitted.` : "Submitted. Check the transaction receipt for the id.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Submission failed.");
    }
  }

  return (
    <section className="panel submit-panel">
      <div className="panel-heading">
        <span className="kicker">Dream intake</span>
        <h2>Submit a dream</h2>
      </div>
      <form onSubmit={handleSubmit} className="stack">
        <textarea
          value={dream}
          onChange={(event) => setDream(event.target.value)}
          placeholder="I was walking through a glass forest under two moons..."
          required
        />
        <input value={journal} onChange={(event) => setJournal(event.target.value)} placeholder="Optional journal URL" />
        <input
          value={refs}
          onChange={(event) => setRefs(event.target.value)}
          placeholder="Optional symbolism URLs, comma separated"
        />
        <input
          inputMode="numeric"
          pattern="[0-9]*"
          value={fee}
          onChange={(event) => setFee(event.target.value.replace(/\D/g, ""))}
          placeholder="Submit fee in native units"
        />
        <button type="submit">Submit dream</button>
      </form>
      {status && <p className="status">{status}</p>}
    </section>
  );
}
