# Kindred — Mobile PWA

Installable, full-screen **low-pressure campus social app** (React + TypeScript + Vite + Tailwind CSS v4 + `vite-plugin-pwa`).

> **Figma Make Prototype Link:** **[https://www.figma.com/make/fMX0v0UqDK7Lh75EWcdm2h/High-Fidelity-UI-Design-Kindered](https://www.figma.com/make/fMX0v0UqDK7Lh75EWcdm2h/High-Fidelity-UI-Design-Kindered?t=ph1Hfp65eOZqLwOV-1)**

---

## Mobile App & Demo Highlights

- **Full-Screen Standalone PWA**: Launches edge-to-edge on Android & iOS without browser address bars (`display: standalone`, `viewport-fit=cover`, safe-area insets, Android hardware Back gesture support).
- **1-Tap Demo Auth & Keep-Logged-In Session**:
  - Sign in with any `.ac.in` / `.edu` / `.edu.in` email (demo OTP `2026`) or pick one of **3 Demo Student Accounts** (`night_owl_42`, `stellar_chai`, `pixel_drifter`).
  - Returning browsers ask to resume with saved context or switch accounts.
- **Spotify-Style Branching Interests**: Tapping any interest opens a `"More like this"` shelf of related niche tags.
- **Topic-Aware Demo Chat & Shared Silence**: Works offline/on static hosts with context-aware demo replies, conversation starters, emoji picker, `Sent`/`Seen` states, Shared Silence timer + reactions, and `SafetySheet` (Report/Block/Reveal).
- **Local Two-Browser Live Sync (Dev Mode)**: Testing locally with `pnpm dev` enables real cross-browser discovery, simultaneous ice breakers, and live chat under `/api/live/*`.

---

## Run Locally

```bash
pnpm install
pnpm dev
```

*(Append `?prototype=1` to the URL if you ever want the 27-screen showcase frame.)*

## Build & Verify PWA Output

```bash
pnpm exec tsc --noEmit
pnpm build
pnpm preview
```

Outputs `dist/` with `manifest.webmanifest`, `sw.js`, and app icons (`192×192`, `512×512`, maskable, and `apple-touch-icon.png`).

## Deploy to Vercel or Netlify

Push this folder to a GitHub repository and import it on **Vercel** (`vercel.json` included) or **Netlify** (`netlify.toml` included). Open the live URL on your phone and tap **Install App / Add to Home Screen**.
