import { useState } from "react";
import DreamInterpretation from "./components/DreamInterpretation";
import DreamerProfile from "./components/DreamerProfile";
import ProphecyGallery from "./components/ProphecyGallery";
import SubmitDream from "./components/SubmitDream";

export default function App() {
  const [latestDreamId, setLatestDreamId] = useState("");

  return (
    <>
      <style>{styles}</style>
      <main>
        <header className="hero">
          <div>
            <p className="eyebrow">GenLayer intelligent contract dApp</p>
            <h1>GenOneiro</h1>
            <p className="lede">
              Submit a dream, let an on-chain AI ritual read symbolism and journal context, then turn vivid dreams into
              Prophecy NFTs, reminders, and dream points.
            </p>
          </div>
          <DreamerProfile />
        </header>
        <div className="layout">
          <SubmitDream onSubmitted={setLatestDreamId} />
          <DreamInterpretation initialDreamId={latestDreamId} />
          <ProphecyGallery />
        </div>
        <footer>
          Dream interpretation here is for reflection and entertainment only, not medical or psychological advice.
        </footer>
      </main>
    </>
  );
}

const styles = `
:root {
  color: #f7f1ff;
  background: #080713;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
  background:
    radial-gradient(circle at 18% 12%, rgba(156, 116, 255, 0.32), transparent 28rem),
    radial-gradient(circle at 88% 8%, rgba(44, 201, 190, 0.18), transparent 24rem),
    linear-gradient(145deg, #080713 0%, #15112d 48%, #0d1024 100%);
}

body::before {
  content: "";
  position: fixed;
  inset: 0;
  pointer-events: none;
  background-image:
    radial-gradient(circle, rgba(255,255,255,0.82) 0 1px, transparent 1px),
    radial-gradient(circle, rgba(190,169,255,0.62) 0 1px, transparent 1px);
  background-position: 0 0, 24px 18px;
  background-size: 84px 84px, 126px 126px;
  opacity: 0.22;
}

main {
  position: relative;
  width: min(1180px, calc(100% - 32px));
  margin: 0 auto;
  padding: 40px 0 28px;
}

.hero {
  min-height: 320px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  align-items: end;
  gap: 28px;
  padding: 44px 0;
}

.eyebrow, .kicker {
  margin: 0 0 8px;
  color: #9ee7dc;
  font-size: 0.78rem;
  letter-spacing: 0;
  text-transform: uppercase;
  font-weight: 700;
}

h1, h2, h3, p { margin-top: 0; }

h1 {
  margin-bottom: 12px;
  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(4rem, 12vw, 8rem);
  line-height: 0.9;
  font-weight: 500;
  text-shadow: 0 0 34px rgba(184, 151, 255, 0.55);
}

h2 { margin-bottom: 0; font-size: 1.35rem; }
h3 { margin-bottom: 10px; }

.lede {
  max-width: 700px;
  color: #d7cff0;
  font-size: 1.08rem;
  line-height: 1.7;
}

.layout {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.gallery-panel { grid-column: 1 / -1; }

.panel {
  border: 1px solid rgba(218, 205, 255, 0.2);
  border-radius: 8px;
  padding: 20px;
  background: rgba(19, 16, 39, 0.72);
  box-shadow: 0 18px 70px rgba(0, 0, 0, 0.26), inset 0 1px 0 rgba(255,255,255,0.05);
  backdrop-filter: blur(18px);
}

.panel-heading { margin-bottom: 16px; }
.row { display: flex; align-items: center; justify-content: space-between; gap: 14px; }
.stack { display: grid; gap: 12px; }
.inline-form { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; gap: 10px; }

textarea, input {
  width: 100%;
  min-height: 44px;
  border: 1px solid rgba(223, 215, 255, 0.18);
  border-radius: 8px;
  padding: 12px 13px;
  color: #fff;
  background: rgba(255, 255, 255, 0.07);
  outline: none;
}

textarea {
  min-height: 172px;
  resize: vertical;
  line-height: 1.5;
}

textarea:focus, input:focus {
  border-color: #9ee7dc;
  box-shadow: 0 0 0 3px rgba(158, 231, 220, 0.12);
}

button {
  min-height: 44px;
  border: 0;
  border-radius: 8px;
  padding: 0 16px;
  color: #0b0920;
  background: #9ee7dc;
  font-weight: 800;
  cursor: pointer;
}

button.secondary {
  color: #f7f1ff;
  background: rgba(255, 255, 255, 0.11);
  border: 1px solid rgba(255,255,255,0.14);
}

button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.status, .reminder {
  margin: 14px 0 0;
  color: #cbbfe8;
  line-height: 1.5;
}

.verdict {
  display: grid;
  gap: 14px;
  margin-top: 18px;
  color: #e8e0fb;
}

.chips, .themes, .owned-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip, .themes span, .owned-list span, .badge {
  border-radius: 999px;
  padding: 6px 10px;
  background: rgba(158, 231, 220, 0.12);
  color: #bff5ec;
  font-size: 0.84rem;
}

.meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  color: #cfc5eb;
  font-size: 0.9rem;
}

.meta-row span {
  border-left: 1px solid rgba(255,255,255,0.16);
  padding-left: 9px;
}

.meta-row span:first-child { border-left: 0; padding-left: 0; }

.prophecy {
  border: 1px solid rgba(158, 231, 220, 0.3);
  border-radius: 8px;
  padding: 18px;
  background: linear-gradient(135deg, rgba(124, 91, 255, 0.18), rgba(158, 231, 220, 0.1));
  box-shadow: 0 0 32px rgba(158, 231, 220, 0.12);
  font-family: Georgia, "Times New Roman", serif;
  font-size: 1.25rem;
  line-height: 1.45;
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.nft-card {
  min-height: 260px;
  display: grid;
  align-content: start;
  gap: 12px;
  border: 1px solid rgba(255,255,255,0.16);
  border-radius: 8px;
  padding: 18px;
  background:
    linear-gradient(160deg, rgba(123, 88, 246, 0.24), rgba(20, 18, 45, 0.86)),
    radial-gradient(circle at top right, rgba(158, 231, 220, 0.18), transparent 14rem);
}

.nft-card p {
  color: #eee9ff;
  line-height: 1.55;
}

.owner, .address {
  overflow-wrap: anywhere;
  color: #a99ec6;
  font-size: 0.82rem;
}

.profile-stat {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 12px;
}

.profile-stat strong {
  font-size: 2.2rem;
  color: #9ee7dc;
}

footer {
  margin-top: 24px;
  color: #a99ec6;
  font-size: 0.9rem;
}

@media (max-width: 860px) {
  main { width: min(100% - 24px, 680px); padding-top: 20px; }
  .hero, .layout, .gallery-grid { grid-template-columns: 1fr; }
  .hero { min-height: auto; padding: 28px 0; }
  .gallery-panel { grid-column: auto; }
  .inline-form { grid-template-columns: 1fr; }
}
`;
