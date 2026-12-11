# Prompt pack: recreating the "Madar" prototypes with Claude

Source: three screen recordings of concept prototypes posted by Abdullah Sobhy (Arabic, Egyptian dialect, RTL).
Use them to study the craft. If you post your own version, credit the original and change something important.

---

## 0. Ground rules (they decide the result more than any single prompt)

1. **One flow per session, one file per flow.** Ask for a single `index.html` (React 18 + Framer Motion from a CDN, or Vite if you're working in Claude Code). Don't ask for "the app".
2. **Build in four passes and accept each before you move on:**
   static layout → states → transitions → polish (glow, grain, haptics-feel timing).
3. **Give numbers, not adjectives.** "Spring stiffness 260, damping 28" gets you further than "smooth".
4. **Show, don't tell.** Paste a screenshot of the frame you want into every iteration prompt (claude.ai and Claude Code both accept images).
5. **Asset layer vs. code layer.** The orb, the green smoke and the Doom figure are *assets* (shader or rendered video/image). Everything else is code. Don't try to get a photoreal glass orb from CSS.
6. **Frame it as a phone.** Render inside a 390×844 viewport with a 55px corner radius and a fake status bar, then screen-record at 60 fps.

### Shared system prompt (paste first in every session)

```
You are a senior motion/product designer who writes production front-end code.
Build mobile prototypes at 390×844, dark UI, RTL Arabic (dir="rtl", lang="ar").
Stack: a single index.html with React 18, Framer Motion, and Tailwind loaded from CDNs.
No placeholder lorem ipsum: use the exact copy I give you.
Typography: "IBM Plex Sans Arabic" for body (400/500/700). Use the same family at 700 or
"Readex Pro" for display headlines. Use Arabic-Indic digits (٠١٢٣٤٥٦٧٨٩) everywhere.
Motion: spring physics by default (stiffness 260–380, damping 26–32), nothing linear
except progress fills. Respect prefers-reduced-motion.
Colors: background #000, surface #111214, hairline rgba(255,255,255,.08),
secondary text rgba(255,255,255,.55). Each flow has one accent color, which I'll specify.
After writing code, list every state and transition you implemented, plus anything you skipped.
```

---

## 1. "ألوان مدار": assistant colour picker (orb personality)

**What the video shows:** a glass sphere character with glowing pill-shaped eyes and a swirling nebula inside, plus a fresnel rim. There are five swatches: عنبر amber, نعناعي mint, ثلجي ice, بنفسجي violet and أزرق blue. When you pick one, the big orb cross-fades to the new colour, the eyes change expression (mint gets happy `^^` arcs), the name below fades in with the accent colour, and **the whole screen border glows in the accent**. The selected swatch gets a 2px ring.

### Prompt A: build the orb as a shader (the hard part, so do it first and on its own)

```
Build a reusable <Orb color="#8b5cf6" mood="neutral|happy|listening|thinking" size={220}/>
component with Three.js (react-three-fiber is fine) in a transparent canvas.

Look: a glass sphere seen head-on.
- Interior: slow domain-warped 3D simplex noise (2 octaves, speed 0.15) mixed between
  the accent colour and near-black, so it reads like a nebula/caustic swirl.
- Fresnel rim: pow(1 - dot(N, V), 2.5) * accent * 1.6, additive.
- One soft specular highlight top-left, plus a thin white "lightning" filament that
  drifts across the surface every ~4 s.
- Bottom inner glow (accent at 60%) as if lit from below.
- Eyes: two rounded pills (10×26 px at size 220), pure white with a 12px accent bloom,
  sitting slightly above centre. They blink every 3–5 s (scaleY 1 → 0.1 → 1 over 140 ms).
  mood="happy" morphs the pills into upside-down U arcs (^^) with a 220 ms spring.
  mood="listening" makes the eyes gently bob with the audio level prop.
- Idle: the orb breathes (scale 1 → 1.025, 3.2 s ease-in-out loop) and floats ±4px.
- Expose a `color` prop that tweens all shader uniforms over 600 ms when it changes.
Provide a fallback for no-WebGL: a radial-gradient circle with a CSS conic shimmer.
```

> If the shader never looks right after 3–4 rounds, take the asset route: generate a still of a "glass orb with nebula inside, pill eyes, black background" in an image model, animate it into a 4 s seamless loop with an image-to-video model, export 5 colour variants, and drop them in as `<video autoplay muted loop playsinline>` inside a circle mask. Many "wow" prototypes do this.

### Prompt B: the picker screen

```
Using <Orb/>, build the "ألوان مدار" screen inside a 390×844 phone.
- Header: title "ألوان مدار" centered, circular close button (40px, #1a1a1c) on the left.
- Center: Orb size 230.
- Below the orb: colour name, 34px display weight, filled with a vertical gradient of the accent.
- Bottom: 5 mini orbs (44px, same component at low detail) in a row, 28px gap:
  عنبر #F5A524, نعناعي #34D399, ثلجي #8FD3E8, بنفسجي #A78BFA, أزرق #3B82F6.
  Selected swatch: 2px accent ring, 4px offset, scale 1.08.
- Selecting a swatch:
  1) the big orb tweens to the new colour (600 ms),
  2) the name label crossfades with an 8px vertical slide (out up, in from below),
  3) the screen border gets an inner glow: box-shadow inset 0 0 0 1.5px accent,
     inset 0 0 40px accent@35%, animated in over 400 ms, then pulsing softly,
  4) mint sets mood="happy"; the others set "neutral".
- Swiping left/right on the big orb also changes the colour.
```

---

## 2. Cinema seat booking ("مقعدك اتحجز")

**What the video shows:** "اختار مقعدك" for Doomsday, IMAX, Thursday 18 December. There's a curved glowing screen and a **3D perspective seat map** (rows A–I fanning outward, two blocks, some seats taken). You tap a seat, it lights up white, and a caption reads "الصف H · مقعد ٧ / في النص بالظبط · أحسن زاوية في القاعة". A round ↑ button invites a **swipe up**. Green smoke rises from the bottom and fills the screen, and "جاري حجز مقعدك" appears. Then the success state: the film logo, "مقعدك اتحجز", "انضميت لجيش دوم · جندي رقم ٤٢", a white pill "شوف تذكرتك", the villain figure rising from the bottom, and a green glowing border.

> ⚠️ Marvel/Doom logos and characters are someone else's IP. They're fine in a private study. For a portfolio, swap in your own film concept or a fictional title.

### Prompt C: seat map

```
Build a cinema seat-selection screen, accent #22C55E (toxic green), RTL Arabic.
Header: "اختار مقعدك" (17px, 700) + subtitle "دومزداي · IMAX · الخميس ١٨ ديسمبر" (12px, 55% white).

Screen: an SVG arc 300px wide at the top with a 2px white→transparent stroke,
a soft green-white glow beneath it (blur 24px), and the label "شاشة IMAX" in 10px.

Seats: rows A–I, each row = left block of 6 + aisle + right block of 6.
Lay them out in a container with `perspective: 700px; transform: rotateX(38deg)`
so the rows recede, and widen each row by 4% so they fan out.
Each seat is a small SVG armchair (backrest + cushion) in #5b5f63 with an inner top highlight.
Randomly mark ~15% as taken (#2a2c2e, no highlight, not tappable).
Row letters on the right edge in 10px.

Interaction:
- Seats animate in row by row (stagger 30 ms, y 12→0, opacity 0→1).
- Tapping a seat: scale 1→1.25→1.1 spring, fill white, white glow 10px.
  Previously selected seat returns to normal.
- The caption fades up below the map: "الصف H · مقعد ٧" (20px, 700) and
  "في النص بالظبط · أحسن زاوية في القاعة". Generate this subtitle from the seat's
  position: centre = "في النص بالظبط", edges = "زاوية جانبية", front rows = "قريب أوي من الشاشة".
- A 56px white circle with a black ↑ appears under the caption, bobbing 4px every 1.6 s,
  with the hint "اسحب لفوق لتأكيد الحجز".
```

### Prompt D: swipe-to-confirm + smoke + success

```
Add the confirmation sequence to the seat screen.
1) Drag the ↑ button upward (Framer Motion drag="y", constrained). Past 140px = confirm,
   otherwise spring back.
2) On confirm, a full-screen green smoke layer rises from the bottom over 1.2 s.
   Build it as a WebGL fragment shader (fbm noise, colour #0f5132→#22c55e, alpha
   driven by a rising mask edge), OR as a stock smoke video on black with
   mix-blend-mode: screen and a green tint. Seats fade and blur (8px) as it covers them.
3) In the smoke: a ^ chevron pulsing upward and the text "جاري حجز مقعدك" (16px) for 1.4 s.
4) Success state (crossfade 500 ms):
   - Film logo image at the top (placeholder <img src="logo.png">), scale 0.9→1.
   - "مقعدك اتحجز" 40px, display weight.
   - "انضميت لجيش دوم · جندي رقم ٤٢" (bold the name) and the line
     "دومزداي · الصف H مقعد ٧ · ١٨ ديسمبر" (12px, 55%).
   - White pill button "شوف تذكرتك" (black text, 44px tall).
   - A character PNG rising from the bottom edge (y 120→0, 900 ms spring, delay 400 ms).
   - Phone border inner glow in green (same recipe as the colour picker).
   - The ticket number counts up from 1 to ٤٢ over 800 ms.
```

---

## 3. "مدار": AI finance assistant that sends money

**What the video shows:**

1. **Empty state:** the orb, then "أهلاً يا عبدالله" with a violet-pink gradient on the name and "أساعدك في إيه النهارده؟" in grey, suggestion cards above the input, and an edit button and an X in the header.
2. **The user asks** "أقدر أشتري آيفون بـ ٦٥,٠٠٠؟". The screen edge glows violet while the assistant shows "بيفكر..." next to a mini orb.
3. **A streamed answer** with **bold key figures**: paying cash pulls from the emergency fund and delays the Japan trip by about 14 months, while 12 monthly instalments of 5,416 are lighter. Then an **insight card**: "فكّر فيها شوية", a chip reading "تأثير عالي", a red→amber→green bar and a link "افتح المحاكي". Below it are the action icons (like, dislike, copy, retry) and the reply chips "قسطها على ١٢ شهر" and "أستنى لحد إمتى؟".
4. **Voice mode:** a full-screen orb, "بسمعك..." with a waveform, and a live transcript that fills in "حوّل لمحمد ألف جنيه".
5. **Back in chat:** the user bubble, then "جاهز. راجع التحويل لمحمد وأكده:" with an inline card for محمد أحمد, بنك مصر ••٧١٣٨, ١,٠٠٠ ج.م and a white button "أكد التحويل".
6. **Bottom sheet "تحويل":** avatar with a ring, the large amount ١,٠٠٠ ج.م, "لمحمد أحمد", a details card ("من: الحساب الجاري ••٢٢٤١", "الرسوم والوصول: مجاناً · فوري"), "رصيدك بعد التحويل: ٤٧,٢٥٠ ج.م", and a **press-and-hold** button "اضغط مطولاً لتأكيد التحويل" whose fill sweeps across.
7. **Processing:** the sheet border glows green, a number animates with "بيتحوّل لمحمد...", then confetti and the success message "اتحوّلوا" with a "تم" button.

### Prompt E: chat shell + streaming + insight card

```
Build "مدار", an AI money assistant chat, 390×844, RTL, accent violet #A78BFA, success #34D399.
Reuse <Orb/> (or a 64px gradient sphere placeholder).

Empty state:
- Header: 40px circular buttons. Close X on the visual right (RTL start), new-chat/edit icon
  on the visual left (RTL end). Title "مدار" centred.
- Orb 120px aligned to the start side, then "أهلاً يا عبدالله" (34px, gradient #C084FC→#F0ABFC on
  the name only) and "أساعدك في إيه النهارده؟" (34px, 45% white).
- 3 horizontal suggestion cards above the input (icon + 2-line text), and an input pill
  "اسأل مدار" with a + button and a mic button.

Scripted conversation (no real API; use a setTimeout script so the demo is deterministic):
1) User sends "أقدر أشتري آيفون بـ ٦٥,٠٠٠؟". The bubble springs in from the bottom.
2) Thinking: mini orb + "بيفكر..." with a shimmer sweep across the text; at the same time the
   phone frame gets an animated violet edge glow (conic-gradient border rotating, 2 s loop).
3) Stream this answer word by word (35 ms/word), bolding the marked parts:
   "لو دفعت **٦٥,٠٠٠ ج.م** كاش، هتسحب من **صندوق الطوارئ** وسفرية اليابان هتتأخر حوالي
    **١٤ شهور**. التقسيط على ١٢ شهر أخف بكتير: **٥,٤١٦ ج.م** في الشهر."
4) Then the insight card fades/scales in (0.96→1):
   rounded 20px, amber hairline border rgba(245,165,36,.35), title "فكّر فيها شوية",
   chip "تأثير عالي" (amber text on amber@12%), a 6px bar with gradient
   #EF4444→#F59E0B→#22C55E AND a white 12px marker dot at 28% so the bar actually means
   something, link "افتح المحاكي" in light blue.
5) Action row (thumbs up, thumbs down, copy, regenerate) as 18px outline icons at 50% opacity.
6) Reply chips: "قسطها على ١٢ شهر" and "أستنى لحد إمتى؟".
```

### Prompt F: voice mode

```
Tapping the mic opens voice mode as a full-screen overlay (fade + orb scales from its chat
position to the centre using Framer Motion layoutId).
- Orb 200px, mood="listening".
- Label "بسمعك..." under it, then a live transcript that types out "حوّل لمحمد ألف جنيه"
  word by word (180 ms/word) while a 40-bar waveform animates (canvas, bars mirrored,
  heights driven by smoothed noise, accent colour).
- After the last word: 600 ms pause, then the overlay collapses back and the transcript
  becomes a user bubble in the chat (shared layoutId).
- Close X at the bottom centre.
```

### Prompt G: transfer card → hold-to-confirm sheet → success

```
Continue the chat:
1) Assistant: "جاهز. راجع التحويل لـ**محمد** وأكده:" then an inline card:
   avatar (memoji PNG) + "محمد أحمد" + "بنك مصر ••٧١٣٨", amount "١,٠٠٠ ج.م" on the other side,
   and a full-width white button "أكد التحويل".
2) The button opens a bottom sheet (Framer Motion, drag-to-dismiss, grabber, 28px radius):
   title "تحويل", close X, avatar 64px inside a thin ring,
   amount "١,٠٠٠" (48px, 700) + "ج.م" (16px), "لمحمد أحمد",
   a grouped card: "من" | "الحساب الجاري ••٢٢٤١" / "الرسوم والوصول" | "مجاناً · فوري",
   caption "رصيدك بعد التحويل: ٤٧,٢٥٠ ج.م".
   Primary: a press-and-hold button "اضغط مطولاً لتأكيد التحويل".
   Holding fills it right→left (RTL) with a violet→blue gradient over 1.2 s and also
   draws the avatar ring as a progress circle. Releasing early drains it back (300 ms).
   Use navigator.vibrate(10) ticks every 25% where supported.
3) On complete: the sheet border switches to a green inner glow, the details collapse, the
   amount animates through a rolling-digits counter (like @number-flow/react) while the
   text reads "بيتحوّل لمحمد..." for 1.6 s.
4) Success: a green check draws itself on the avatar, a confetti burst comes from the
   avatar (canvas-confetti, 80 particles, green/white/teal, origin = avatar centre),
   the title "اتحوّلوا ✓", and a white "تم" button. "تم" closes the sheet and appends a compact
   "✓ اتحوّلوا · ١,٠٠٠ ج.م لمحمد أحمد" receipt card to the chat.
```

---

## 4. Iteration prompts (where most of the quality comes from)

Use these after each pass. Attach a screenshot of the original frame *and* of yours.

- `Compare my screenshot to the reference. List the 10 biggest visual differences, ranked by how much they hurt the overall impression, then fix the top 5 only.`
- `Slow every animation to 0.25× and walk me through each one frame by frame: what moves, from what value, to what value, with what easing. Then fix any that start or stop abruptly.`
- `The glow looks cheap. Rebuild it as layered light: 1px sharp inner stroke, 12px soft inner glow, 40px wide ambient bloom at 20%, and 2% film grain on top.`
- `Audit the Arabic typography: line-height for Arabic should be 1.6–1.8, numbers should be Arabic-Indic, punctuation should be "،" and "؟", and nothing should sit flush against an edge in RTL.`
- `Give me a /demo route that auto-plays the whole flow with no taps, timed for a 25-second screen recording.`

## 5. Recording it like the video

- Run the file locally, open Chrome DevTools at 390×844 (or iPhone 14 Pro), zoom to 100% and hide the cursor.
- Record with QuickTime or OBS at 60 fps, or put it on your phone (`npx serve`, open it via your LAN IP) and use iOS screen recording. The originals were captured on an iPhone at 1284×2778.
- Optionally drop the recording into a device mockup (Rotato, or a Figma iPhone frame plus a video export).
