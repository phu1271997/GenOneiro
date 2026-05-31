import { useState } from "react";
import { reads, verifyProphecy } from "../genlayer";

type Prophecy = {
  id: string;
  owner: string;
  status: string;
  meta: {
    prophecy?: string;
    emotional_tone?: string;
    significance_score?: number;
    themes?: string[];
  };
};

export default function ProphecyGallery() {
  const [items, setItems] = useState<Prophecy[]>([]);
  const [status, setStatus] = useState("");

  async function loadGallery() {
    setStatus("Reading minted prophecies...");
    try {
      const next = Number(await reads.nftCount());
      const loaded: Prophecy[] = [];
      for (let id = 1; id < next; id += 1) {
        const nftId = String(id);
        const [owner, fulfilled, rawMeta] = await Promise.all([
          reads.nftOwner(nftId),
          reads.nftFulfilled(nftId),
          reads.nftMeta(nftId)
        ]);
        loaded.push({
          id: nftId,
          owner,
          status: fulfilled || "UNKNOWN",
          meta: rawMeta ? JSON.parse(rawMeta) : {}
        });
      }
      setItems(loaded);
      setStatus(loaded.length ? "" : "No Prophecy NFTs minted yet.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not load gallery.");
    }
  }

  async function verify(id: string) {
    setStatus(`Verifying Prophecy #${id}...`);
    try {
      await verifyProphecy(id);
      await loadGallery();
      setStatus(`Prophecy #${id} verified.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Verification failed.");
    }
  }

  return (
    <section className="panel gallery-panel">
      <div className="panel-heading row">
        <div>
          <span className="kicker">Prophecy NFTs</span>
          <h2>Gallery</h2>
        </div>
        <button type="button" className="secondary" onClick={loadGallery}>
          Refresh
        </button>
      </div>
      {status && <p className="status">{status}</p>}
      <div className="gallery-grid">
        {items.map((item) => (
          <article className="nft-card" key={item.id}>
            <div className="badge">{item.status}</div>
            <h3>Prophecy #{item.id}</h3>
            <p>{item.meta.prophecy}</p>
            <div className="meta-row">
              <span>{item.meta.emotional_tone}</span>
              <span>{item.meta.significance_score ?? 0}/100</span>
            </div>
            <div className="owner">{item.owner}</div>
            <button type="button" onClick={() => verify(item.id)}>
              Verify
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
