import { useEffect, useState } from "react";
import { connectWallet, getConnectedAddress, reads } from "../genlayer";

export default function DreamerProfile() {
  const [address, setAddress] = useState("");
  const [points, setPoints] = useState("0");
  const [owned, setOwned] = useState<string[]>([]);
  const [status, setStatus] = useState("");

  async function refreshProfile(nextAddress = address) {
    if (!nextAddress) return;
    setStatus("Reading dreamer profile...");
    try {
      const [score, nextNft] = await Promise.all([reads.points(nextAddress), reads.nftCount()]);
      const ownedIds: string[] = [];
      for (let id = 1; id < Number(nextNft); id += 1) {
        const owner = await reads.nftOwner(String(id));
        if (owner.toLowerCase() === nextAddress.toLowerCase()) {
          ownedIds.push(String(id));
        }
      }
      setPoints(String(score));
      setOwned(ownedIds);
      setStatus("");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not refresh profile.");
    }
  }

  async function handleConnect() {
    try {
      const nextAddress = await connectWallet();
      setAddress(nextAddress);
      await refreshProfile(nextAddress);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Wallet connection failed.");
    }
  }

  useEffect(() => {
    getConnectedAddress().then((current) => {
      if (current) {
        setAddress(current);
        refreshProfile(current);
      }
    });
  }, []);

  return (
    <section className="panel profile-panel">
      <div className="panel-heading row">
        <div>
          <span className="kicker">Dreamer</span>
          <h2>Profile</h2>
        </div>
        <button type="button" className="secondary" onClick={address ? () => refreshProfile() : handleConnect}>
          {address ? "Refresh" : "Connect"}
        </button>
      </div>
      <div className="profile-stat">
        <span>Dream points</span>
        <strong>{points}</strong>
      </div>
      <div className="address">{address || "No wallet connected"}</div>
      <div className="owned-list">
        {owned.length ? owned.map((id) => <span key={id}>#{id}</span>) : <span>No owned prophecies found</span>}
      </div>
      {status && <p className="status">{status}</p>}
    </section>
  );
}
