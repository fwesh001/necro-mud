# Necro-MUD — Your Repository Is Your Dungeon
*Kiroween 2026 Hackathon Submission (Costume Contest + Resurrection)*

---

### Inspiration
There was a lost magic to the golden age of 1980s computing: the mechanical clack of IBM Model M buckling-spring keyboards, the rhythmic squeal of a 2400-baud modem handshake, and the eerie green glow of cathode-ray tube monitors running Multi-User Dungeons (MUDs) and Bulletin Board Systems (BBS).

At the same time, every software engineer knows that exploring an unfamiliar or legacy codebase often feels like venturing into a dark, haunted crypt. Cryptic stack traces, tangled callback pyramids, failing CI/CD pipelines, and unresolved blocker tickets lurk in the shadows.

We asked ourselves: **What if we resurrected the dead BBS and MUD era—not as a nostalgic museum piece, but as a living, breathing developer tool where your actual GitHub repository is the dungeon?**

Enter **Necro-MUD**: an authentic, AI-possessed terminal adventure that turns live Git repositories into playable subterranean dungeons.

---

### What It Does
Necro-MUD dynamically hydrates any public GitHub repository into a navigable, multiplayer text adventure accessible via modern web browsers and raw Telnet terminals:

- **Repository-to-Dungeon Hydration**: Top-level directories materialize as linked stone chambers extending north from *The Repository Gates*. Open GitHub issues and failing GitHub Actions runs spawn as hostile defect monsters with real-world issue titles, stack traces, and labels.
- **Obsessive CRT Costume Design (Costume Contest)**: An authentic curved glass monitor featuring scanlines, phosphor persistence, an authentic 16-color VGA palette, switchable phosphors (`P1-GRN`, `P3-AMB`, `BLOOD`, `VGA-16`), a physical bottom bezel with a 900ms magnetic degauss coil discharge, and an interactive 60Hz cathode audio oscilloscope.
- **Zero-Asset WebAudio DSP Synthesis**: Every sound—from the 2400-baud modem dial-up handshake to mechanical key clicks and the 60Hz transformer hum—is synthesized on the fly using WebAudio oscillators and noise buffers. No audio asset bloat.
- **Multi-Provider AI Dungeon Master**: An autonomous AI DM (powered by Groq Llama-3.3-70B, xAI Grok, or Gemini) watches over combat, dynamically spinning gothic, atmospheric battle narration strictly formatted within authentic 80-column terminal bounds.
- **Haunted BIOS Patcher & Commit Scrolls**: An interactive BIOS diagnostic overlay allows players to apply inline code fixes (`PATCH`), slaying defects to loot magical Commit Scrolls (`scroll-hotfix`, `scroll-rollback`, `scroll-refactor`) that can be unleashed (`CAST`) in battle.
- **Dual-Protocol Access**: Play seamlessly in your browser at [https://necro-mud.vercel.app](https://necro-mud.vercel.app) or connect using a vintage terminal client via raw Telnet: `telnet necro-mud-server.onrender.com 2323`.
- **Real-Time Hall of Fame & Session Reattachment**: Developer ranks range from *Intern Drifter* to *Principal Arch-Mage*. Local session re-attachment ensures that network blips or page refreshes seamlessly restore your adventurer with full stats and inventory.

---

### How We Built It

#### 1. Spec-Driven Development with Kiro
Rather than relying on unstructured "vibe coding", we used Kiro to build Necro-MUD from spec to ship:
- **Formal EARS Specifications**: Maintained in `.kiro/specs/` (`necro-mud-core` and `crt-costume-ui`), defining strict input/output behaviors for every combat rule, ANSI renderer, and terminal geometry calculation.
- **Steering Documents**: Maintained in `.kiro/steering/` (`product.md`, `tech.md`, `structure.md`), enforcing strict non-negotiable rules: the 16-color VGA palette, CP437 box-drawing charset, 80-column terminal width, and clean monorepo import discipline (`client` and `server` import from `shared` only).
- **Automated Hooks**: Configured in `.kiro/hooks/` (`lint-and-typecheck.json`, `sync-spec-types.json`) to automate typecheck validation across the `pnpm` workspace on every code edit.

#### 2. Architecture & Tech Stack
- **Monorepo**: Managed via `pnpm` workspaces:
  - `@necro-mud/shared`: Zero-dependency domain types, ANSI color codes, CP437 constants, and protocol packet definitions.
  - `@necro-mud/server`: Node.js, Express, WebSocket (`ws`), Telnet RFC 854 daemon, GitHub REST API parser, and AI Dungeon Master integration.
  - `@necro-mud/client`: Next.js 15 App Router, React 19, TailwindCSS, XTerm.js with custom auto-scaling font geometry, HTML5 Canvas oscilloscope, and WebAudio DSP synth.
- **Production Deployments**:
  - **Backend**: Hosted on Render as a Node.js Web Service with instant `/api/health` cold-start readiness.
  - **Frontend**: Hosted on Vercel with automatic production WebSocket routing.

#### 3. Core Algorithms & Math
Necro-MUD relies on exact mathematical formulations for combat, telemetry, and display rendering:

- **Melee Combat Damage Resolution**:
  $$\text{Damage} = \max\left(0, \text{ATK}_{\text{player}} + \text{roll}(d_6) - \text{DEF}_{\text{target}}\right)$$

- **Bounded HP Bar Segment Calculation**:
  For an HP bar of $N = 20$ segments:
  $$\text{Segments}_{\text{filled}} = \operatorname{clamp}\left(0, \left\lfloor \frac{\text{HP}}{\text{HP}_{\text{max}}} \times N \right\rfloor, N\right)$$

- **Responsive 80-Column CRT Grid Scaling**:
  To ensure the authentic 80-column terminal fills the monitor without horizontal scrollbars:
  $$\text{fontSize} = \operatorname{clamp}\left(9, \left\lfloor \frac{W_{\text{viewport}} - 32}{80 \times 0.6} \right\rfloor, 22\right)$$
  $$\text{rows} = \operatorname{clamp}\left(24, \left\lfloor \frac{H_{\text{viewport}} - 16}{\text{fontSize} \times 1.25} \right\rfloor, 48\right)$$

#### 4. Property-Based Testing (PBT)
Using `fast-check` in `client/src/test/pbt/telemetry-ansi.test.ts`, we verified our system against thousands of fuzzed inputs to prove core mathematical invariants:
- **ANSI Idempotency**: $\forall s \in \Sigma^*, \operatorname{stripAnsi}(\operatorname{stripAnsi}(s)) = \operatorname{stripAnsi}(s)$
- **Max Width Guarantee**: Arbitrary strings fuzzed through terminal wrapping never exceed 80 characters.
- **URL Mapping Invariance**: WebSocket URLs (`ws://`, `wss://`) fuzzed with arbitrary query strings always derive valid HTTP `/api/health` endpoints.

---

### Challenges We Ran Into

1. **Responsive 80-Column Terminal Geometry Without Horizontal Scrollbars**:
   Standard XTerm.js `FitAddon` dynamically expands column counts to fill wide screens. This violated our aesthetic constraint: 80 columns of CP437 ASCII art left dead black space on the right, or rendered native OS scrollbars. We solved this by creating a custom canvas-based glyph measurement loop and `ResizeObserver` that locks the terminal strictly to 80 columns while smoothly scaling font size and row count to fit any screen.

2. **Zero-Asset WebAudio DSP Synthesis**:
   Most web games use large `.mp3` or `.wav` sound packs. To stay lightweight and zero-dependency, we built our entire soundscape directly in code using `AudioContext`. Synthesizing the 2400-baud dial-up modem handshake required chaining multiple `OscillatorNode` instances with `BiquadFilterNode` frequency sweeps, modulated carrier tones, and pseudo-random noise buffers.

3. **Asynchronous Live GitHub Hydration vs. Instant Health Checks**:
   Fetching recursive Git trees, open issues, and workflow runs from GitHub can take 1–2 seconds. Cloud platforms like Render require `/api/health` to respond immediately or mark the deploy failed. We solved this with a two-phase boot strategy: the server instantly seeds an offline fallback dungeon to pass health checks immediately, while an asynchronous promise hydrates the live GitHub repository in the background and hot-swaps the world via WebSocket events.

4. **Session Reattachment & Real-Time Stats Desynchronization**:
   Early in testing, network interruptions caused the WebSocket server to assign new player IDs (e.g., jumping from `Adventurer-0001` to `Adventurer-0002` with 0 XP). Furthermore, in-memory combat XP gains were not immediately reflected in the `TOP` Hall of Fame. We resolved this by implementing client-side `localStorage` session tokens, server-side query parameter re-attachment, and real-time active player aggregation in the leaderboard engine.

---

### Accomplishments That We're Proud Of
- **Dual Category Dominance**: Seamlessly uniting **Costume Contest** (unforgettable retro CRT monitor, phosphor shaders, degauss magnetic sweep, audio oscilloscope) and **Resurrection** (reviving 1980s MUDs with modern Git ASTs and AI).
- **Zero Asset Bloat**: 100% of sound effects, shaders, and ASCII art are generated dynamically in code.
- **Universal Multi-Platform Play**: You can play in a modern browser with full WebAudio and CRT shaders, or connect from a vintage VT100 terminal over raw Telnet.
- **Flawless Code Discipline**: Maintained strict architectural boundaries, a 16-color VGA palette, and zero merge conflicts throughout the hackathon.

---

### What We Learned
- **Spec-Driven Development Beats Vibe Coding**: Having formal EARS specs and Kiro steering docs eliminated prompt ambiguity. Complex tasks—like integrating multi-provider LLM fallbacks or designing WebAudio frequency graphs—were implemented cleanly on the first pass because the contracts were formally documented.
- **The Beauty of CP437 and Retro Ergonomics**: Working within strict 80-column constraints forced us to focus on information density, typography, and visual clarity in ways modern web design often overlooks.

---

### What's Next for Necro-MUD
- **Pull Request Boss Raids**: When a developer opens a massive Pull Request on GitHub, it materializes as a multi-stage dungeon boss that requires a team of hackers to defeat.
- **Git Blame Phantoms**: Apparitions haunting specific chambers based on `git blame` history, whispering commit messages and author lore.
- **Multiplayer Co-Op Raids**: Real-time dungeon crawling where distributed development teams explore, patch, and refactor open-source codebases together.
