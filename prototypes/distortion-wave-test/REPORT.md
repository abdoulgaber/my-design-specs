# Distortion waves prompt: test report

Tested 12 Dec 2026 with `distortion-waves@0.1.0`, React 18.3, Vite 5, headless Chromium (WebGL2, software-rendered).
Subject: the Madar transfer sheet (Review → Receipt). Test app source: `App.tsx` in this folder.

## Verdict

The prompt is accurate. Every prop, option and handle method it names exists in the package's types, and the
usage example typechecks and builds as written. It is missing two practical instructions, added below.

| Check | Result |
| --- | --- |
| Package exists, MIT, no dependencies, no install scripts | ✅ |
| Prop names (`revealed`, `source`, `overlay`, `type`, `palette`, `waveStyle`, `cornerRadius`, `scrub`, `live`, `resolution`, `reducedMotion`, `onFinish`) | ✅ all real |
| `waveStyle` keys in the prompt (`anticipation`, `travel`, `returnSpeed`, `amplitude`, `lensWidth`, `aberration`, `blur`, `rimWidth`, `particleCount`) | ✅ all real |
| Handle: `play()`, `reverse()`, `reset()`, `prepare()` | ✅ |
| `type="vertical"` from the Confirm button | ✅ wave opens from the button, receipt revealed |
| `revealed={false}` collapses into the source | ✅ |
| `type="center"` from the avatar, avatar held sharp and changed in place | ✅ |
| `type="horizontal"` with no `revealedContent`, started by `ref.play()` | ✅ passes over and leaves the view as it was |
| `onFinish(revealed)` | ✅ fired with the right value every run |
| `scrub` (0–1) | ✅ freezes the wave at any point (`frames-scrub.png`, `wave.gif`) |
| Reduced motion | ✅ plain crossfade, `onFinish` still fires |
| Console errors | none (only GPU-stall warnings from the test's own screenshots) |
| Network | the code's only `fetch` calls load the page's own images and fonts for the snapshot |

## What the prompt is missing

1. **What happens to the overlay after the wave.** `overlay` stays on top of *both* views, so the Confirm
   button is still sitting on the receipt when the wave ends. This happened in the first test run. Tell the
   model to change it in place (Confirm → Done) or hide it in `onFinish`. Do not unmount it on click: it is
   the `source`, and the wave needs its position.
2. **Next.js.** The component uses refs, state and WebGL, so in the App Router the file needs `"use client"`.

Nice to have: `data-dw-skip` (leave an element out of the picture) and `<canvas data-dw-live>` (a small canvas
the wave keeps reading while it bends, for a check mark that animates mid-wave).

## Improved prompt (paste this)

```
Add Distortion waves from Libraries.dev to my React app: a colourful wave that opens from the
element that started it and carries one view into another, bending my own DOM as it passes.

Install: npm install distortion-waves (React 18+, WebGL2). In Next.js App Router, put it in a
"use client" component.

Usage:
import { useRef, useState } from "react";
import { DistortionWave } from "distortion-waves";

function Transfer() {
  const [sent, setSent] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <DistortionWave
      revealed={sent}
      source={button}
      revealedContent={<Receipt />}
      overlay={
        <button ref={button} onClick={() => setSent(!sent)}>
          {sent ? "Done" : "Confirm"}
        </button>
      }
      style={{ width: 620, borderRadius: 28, overflow: "hidden" }}
    >
      <Review />
    </DistortionWave>
  );
}

- revealed: true sends the wave out, false collapses it into the source.
- children / revealedContent: the two views, my own DOM, stacked; give both an opaque background.
  With no revealedContent the wave carries the element into itself (start it with ref.play()).
- source: the element, ref or rect it opens from (the button, edge or avatar). Default: the control
  that was just pressed. A click on the source leans the wave toward the pointer; focus sets that point.
- overlay: content that stays above the wave, unbent and live, over BOTH views. After the wave, change
  it in place (Confirm → Done) or hide it in onFinish; never unmount the source while the wave runs.
- type: "vertical" (up from a button at the bottom), "horizontal" (right from a tall source at the left)
  or "center" (a ring from an avatar or icon, the source held sharp so it can change in place).
- palette: "colorful" | "green" | "ocean" | "sunset" | "mono" | a hex colour. waveStyle: anticipation,
  travel, returnSpeed, amplitude, lensWidth, aberration, blur, rimWidth, particleCount…
- cornerRadius defaults to the element's own border-radius: give the element its corners and
  overflow: hidden.
- onFinish(revealed), scrub (0–1), live, resolution, reducedMotion; ref: play(), reverse(), reset(),
  prepare().
- Images and fonts from another origin need CORS to appear in the picture; iframes are left out. Add
  data-dw-skip to leave an element out; a small <canvas data-dw-live> keeps animating under the wave.

Match it to my app: pick the type from where the action starts, pass the element that starts it as
source, and keep that element in overlay if it should stay live.

The package is MIT. Docs: https://libraries.dev/waves
```
