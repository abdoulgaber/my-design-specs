import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { DistortionWave, type DistortionWaveHandle } from "distortion-waves";

declare global { interface Window { __log: string[] } }
window.__log = [];
const log = (s: string) => { window.__log.push(s); };

const sheet: CSSProperties = { width: 360, height: 520, borderRadius: 32, overflow: "hidden", background: "#0f0f11" };
const view: CSSProperties = { height: 520, background: "#0f0f11", color: "#fff", padding: "28px 22px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 };
const avatar = (bg: string): CSSProperties => ({ width: 76, height: 76, borderRadius: "50%", background: bg, display: "grid", placeItems: "center", fontWeight: 700, fontSize: 22 });
const row: CSSProperties = { width: "100%", display: "flex", justifyContent: "space-between", padding: "12px 14px", fontSize: 14, borderBottom: "1px solid #ffffff14" };
const pill: CSSProperties = { position: "absolute", left: 22, right: 22, bottom: 22, height: 54, border: 0, borderRadius: 99, background: "#f4f4f5", color: "#0a0a0a", fontSize: 16, fontWeight: 600, cursor: "pointer" };

function Review({ note }: { note?: ReactNode }) {
  return (
    <div style={view} dir="rtl">
      <strong style={{ fontSize: 17 }}>تحويل</strong>
      <div style={avatar("linear-gradient(135deg,#5EEAD4,#0E7490)")}>م أ</div>
      <div style={{ fontSize: 44, fontWeight: 700 }}>١٬٠٠٠ <small style={{ fontSize: 15, opacity: .65 }}>ج.م</small></div>
      <div style={{ fontSize: 14, opacity: .65 }}>لمحمد أحمد · بنك مصر ••٧١٣٨</div>
      <div style={{ width: "100%", marginTop: 12, borderRadius: 18, background: "#17171a" }}>
        <div style={row}><span style={{ opacity: .65 }}>من</span><b>الحساب الجاري ••٢٢٤١</b></div>
        <div style={{ ...row, borderBottom: 0 }}><span style={{ opacity: .65 }}>الرسوم</span><b>مجاناً · فوري</b></div>
      </div>
      {note}
    </div>
  );
}

function Receipt() {
  return (
    <div style={{ ...view, background: "#06231a" }} dir="rtl">
      <strong style={{ fontSize: 17 }}>تحويل</strong>
      <div style={avatar("#34D399")}><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#04140d" strokeWidth="2.6" strokeLinecap="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></div>
      <div style={{ fontSize: 44, fontWeight: 700 }}>١٬٠٠٠ <small style={{ fontSize: 15, opacity: .65 }}>ج.م</small></div>
      <div style={{ fontSize: 26, fontWeight: 700 }}>اتحوّلوا</div>
      <div style={{ fontSize: 14, opacity: .7 }}>وصلوا لمحمد أحمد · رقم العملية ٤٨٢١٩٣</div>
    </div>
  );
}

/* 1. vertical: the action starts at a button at the bottom */
function Vertical() {
  const [sent, setSent] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <section data-case="vertical">
      <h2>vertical · from the Confirm button</h2>
      <DistortionWave
        revealed={sent}
        source={button}
        revealedContent={<Receipt />}
        overlay={<button ref={button} data-test="confirm" style={{ ...pill, background: sent ? "#34D399" : "#f4f4f5", transition: "background .4s" }} onClick={() => setSent(!sent)}>{sent ? "تم" : "أكّد التحويل"}</button>}
        onFinish={(r) => log("vertical:" + r)}
        style={sheet}
      >
        <Review />
      </DistortionWave>
      <button data-test="v-back" onClick={() => setSent(false)}>collapse back</button>
    </section>
  );
}

/* 2. center: a ring from the avatar; the avatar stays sharp and changes in place */
function Center() {
  const [done, setDone] = useState(false);
  const av = useRef<HTMLButtonElement>(null);
  return (
    <section data-case="center">
      <h2>center · ring from the avatar</h2>
      <DistortionWave
        type="center"
        palette="green"
        revealed={done}
        source={av}
        revealedContent={<Receipt />}
        overlay={<button ref={av} data-test="avatar" aria-label="أكّد" onClick={() => setDone(true)}
          style={{ ...avatar(done ? "#34D399" : "linear-gradient(135deg,#5EEAD4,#0E7490)"), position: "absolute", top: 58, left: "50%", marginLeft: -38, border: 0, color: "#fff", cursor: "pointer" }}>{done ? "✓" : "م أ"}</button>}
        onFinish={(r) => log("center:" + r)}
        style={sheet}
      >
        <Review note={<p style={{ fontSize: 13, opacity: .6, marginTop: 20 }}>اضغط على الصورة للتأكيد</p>} />
      </DistortionWave>
    </section>
  );
}

/* 3. horizontal + no revealedContent: the wave passes over the view and leaves it as it was, driven by ref.play() */
function Horizontal() {
  const wave = useRef<DistortionWaveHandle>(null);
  const rail = useRef<HTMLDivElement>(null);
  return (
    <section data-case="horizontal">
      <h2>horizontal · ref.play() from a left rail</h2>
      <DistortionWave ref={wave} type="horizontal" palette="sunset" source={rail}
        overlay={<div ref={rail} style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 10, background: "#F5A524" }} />}
        onFinish={(r) => log("horizontal:" + r)} style={sheet}>
        <Review />
      </DistortionWave>
      <button data-test="h-play" onClick={() => wave.current?.play()}>play</button>
    </section>
  );
}

const scrubAt = new URLSearchParams(location.search).get("scrub");
function Scrub({ at }: { at: number }) {
  return (
    <DistortionWave revealed scrub={at} source={{ x: 22, y: 444, w: 316, h: 54 }} focus={{ x: 180, y: 470 }}
      revealedContent={<Receipt />} overlay={<button style={pill}>أكّد التحويل</button>} style={sheet}>
      <Review />
    </DistortionWave>
  );
}

export default function App() {
  if (scrubAt !== null) return <main style={{ padding: 6, background: "#000", fontFamily: "system-ui, 'DejaVu Sans', sans-serif" }}><Scrub at={Number(scrubAt)} /></main>;
  return (
    <main style={{ display: "flex", gap: 32, padding: 24, background: "#000", minHeight: "100vh", fontFamily: "system-ui, 'DejaVu Sans', sans-serif", color: "#aaa" }}>
      <Vertical /><Center /><Horizontal />
    </main>
  );
}
