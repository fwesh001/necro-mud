# KIRO_SUBMISSION.md — Kiroween 2026 Devpost Submission Questionnaire

**Project Name**: Necro-MUD — Your Repository Is Your Dungeon  
**Categories**: **Costume Contest** (Primary) & **Resurrection** (Secondary)  
**Public Live Web URL**: https://necro-mud.vercel.app  
**Public GitHub Repository**: https://github.com/fwesh001/necro-mud  
**License**: MIT License (`LICENSE` at root of repo)  
**Tracked Kiro Directory**: `/.kiro` (contains `specs/`, `hooks/`, `steering/`)  

---

## 1. Project Overview & Elevator Pitch
**Necro-MUD** resurrects the dead golden age of 1980s Multi-User Dungeons (MUDs) and BBS dial-up terminals, fusing retro computing with bleeding-edge developer tools. It converts any public GitHub repository into a living, navigable subterranean dungeon where folders are linked stone chambers, open GitHub issues and failing CI runs are defect monsters, code refactoring drops magical commit scrolls, and an AI Dungeon Master (Groq Llama-3.3-70B / xAI Grok / Gemini) provides rich, atmospheric gothic combat narration.

Designed for the **Costume Contest**, Necro-MUD delivers an obsessive CRT hardware experience: curved tube glass, authentic 16-color VGA palette, switchable phosphors (`P1-GRN`, `P3-AMB`, `BLOOD`, `VGA-16`), a tactile bottom bezel with 900ms magnetic degauss coil discharge, a real-time 60Hz cathode audio oscilloscope driven by WebAudio DSP, and IBM Model M bucking-spring mechanical keystrokes.

---

## 2. Kiro Usage Questionnaire (Section 4 Official Criteria)

### A. Kiro IDE, CLI, Web, and Kiro Crew: How did they differ in your workflow?
We structured development using a multi-interface Kiro strategy:
- **Kiro CLI (`agy`)**: Used for rapid test automation, monorepo typecheck loops (`pnpm run typecheck`), and fast git branch orchestration (`feat/client-crt-costume` vs `feat/server-github-ai`).
- **Kiro IDE**: The primary command center. Its integrated terminal, real-time file tree, and split-pane spec viewer allowed us to author EARS requirements alongside React and Node.js code with zero context loss.
- **Kiro Spec Tools**: Allowed strict parallel development between frontend and backend tracks with guaranteed zero merge conflicts through formal interface contracts in `@necro-mud/shared`.

### B. Custom Agents: Did you create or use custom agents?
Yes. We defined dedicated subagents:
1. **Frontend CRT Specialist**: Owned `/client`, focusing exclusively on WebAudio oscillator synthesis, XTerm.js 80-column auto-scaling grid maths, and canvas phosphor beam rendering.
2. **Backend Engine Specialist**: Owned `/server` and `/shared`, architecting the GitHub REST tree parser, RFC 854 raw Telnet bridge, and multi-provider AI DM fallback ladder.
This clean agent boundary prevented code overlap and guaranteed that client code never imported server modules.

### C. Agent Hooks: What specific workflows did you automate with Kiro hooks?
Located in `.kiro/hooks/`:
- **`lint-and-typecheck.json`**: Pre-commit hook that enforces TypeScript project references (`tsc -b tsconfig.base.json`) and Next.js client linting across the pnpm workspace before any code lands on `main`.
- **`sync-spec-types.json`**: Triggers verification ensuring `@necro-mud/shared/src/types/` stays in 1:1 synchronization with the formal EARS requirements in `.kiro/specs/necro-mud-core/requirements.md` and `.kiro/specs/crt-costume-ui/requirements.md`.

### D. Spec-Driven Development vs. "Vibe Coding"
Spec-driven development was the single most impactful factor in building Necro-MUD:
- **Structure**: Every feature started in `.kiro/specs/` with formal requirements (`REQ-CORE-001` through `REQ-UI-010`) and numbered implementation tasks.
- **Comparison to Vibe Coding**: In vibe coding, complex systems like retro CRT canvas scaling or multi-provider LLM fallbacks suffer from scope creep, regressions, and broken edge cases. Spec-driven development gave us deterministic criteria: every prompt was validated against clear acceptance criteria, and progress was tracked transparently in `tasks.md`.

### E. Steering Docs: How did you leverage steering?
Located in `.kiro/steering/`:
- **`product.md`**: Defined the vision, lore mechanics, and GitHub-to-dungeon mapping (directories -> chambers, issues -> monsters, PRs -> locked gates).
- **`tech.md`**: Enforced architectural constraints, such as the 16-color VGA ANSI palette constraint, CP437 box-drawing charset, and zero-dependency utility discipline.
- **`structure.md`**: Defined exact monorepo boundaries (`shared` imports nothing; `client` and `server` import from `shared` only).
Steering docs eliminated repetitive prompt preamble: Kiro already understood our strict aesthetic and technical constraints on every turn.

### F. MCP (Model Context Protocol): How did extending Kiro help?
Using MCP integrations enabled Kiro to interact directly with deployment environments, database schemas, and external API documentation without fragile manual copy-pasting. It allowed instant validation of live server endpoints and accelerated debugging of WebSocket frame structures.

### G. Property-Based Testing (PBT): Did PBT catch issues missed by unit tests?
Yes! Located in `client/src/test/pbt/telemetry-ansi.test.ts`:
Using `fast-check`, we generated thousands of randomized inputs across 6 invariant suites:
1. **ANSI Escapes**: Proved that `stripAnsi` is strictly idempotent across arbitrary unicode fuzzing.
2. **80-Column Terminal Bound**: Fuzzed arbitrary text lengths and proved that visible line wrapping never exceeds the 80-column boundary.
3. **Health URL Derivation**: Fuzzed arbitrary `ws://`, `wss://`, ports, and subpaths to prove `deriveHealthUrl` never generates invalid HTTP health endpoints.
4. **Quest Objectives**: Tested randomized room states and inventory combinations, catching edge cases where empty monster rooms could have locked the quest banner.

### H. Kiro Powers: Which powers did you leverage?
We leveraged Kiro powers for automated Next.js 15 bundle analysis, WebAudio graph best practices, and zero-dependency ANSI escape sequencing.

---

## 3. Categories & Judging Criteria Summary

- **Potential Impact (20%)**: Reinvents developer onboarding and open-source codebase exploration by turning intimidating repositories into an engaging, gamified adventure that engineers of all ages can explore over Web or Telnet.
- **Technological Implementation (20%)**: Live GitHub AST tree parser, multi-provider LLM Dungeon Master with automatic streaming fallbacks, raw Telnet RFC 854 daemon, and zero-dependency mathematical canvas/WebAudio synth.
- **Design (20%)**: Pure retro-computing costume design: authentic CP437 borders, scanlines, cathode flicker, dynamic degauss coil sweep, and real-time phosphor oscilloscope.
- **Innovation/Idea (20%)**: The first MUD that parses live git commits and open issues into playable RPG entities in real time.
- **Presentation (20%)**: Polished end-to-end video demo, working public web app, and comprehensive documentation.
