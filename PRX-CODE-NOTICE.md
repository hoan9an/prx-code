# PRX Code Notice

PRX Code is a derivative work based on **ZCode** (`v4.0.0`, commit `a4b44451`) by **Z.ai** (`https://github.com/zai-org/ZCode`), licensed under the **Apache License, Version 2.0**.

Modifications by **VibePRX** (`https://vibeprx.com`):

- Isolated runtime data directory (`.prx-code`), deep-link scheme (`prxcode://`), Linux desktop entry (`prx-code.desktop`), and Windows Explorer context menu (`PRXCode.OpenInPRXCode`, cleaning legacy `ZCode.OpenInZCode`).
- Rebranded desktop product identity, icons, loading animation (`ChatLoadingOrbs`), titlebar/settings brand lockup (`PRX Code`), About dialog/SVG, installer metadata (`installer.nsh`), default locale (`en-US`), and user-facing strings to **PRX Code** / **VibePRX**.
- Added **VibePRX** as a first-class account provider using RFC 8628 Device Code sign-in, real OAuth avatar display, live `5h` / `1h` / daily quota meters, proactive quota warnings, auth-error recovery, sub-key revocation on sign-out, and served model catalog metadata (`fair_use_weight`, `vision`, `reasoning`, context/output tokens).
- Scoped `x-prx-client` and `x-prx-session-mode` headers strictly to `*.vibeprx.com`, honored `x-should-retry: false`, and mapped gateway quota/permission/safety error codes cleanly in `apps/zcode-cli`.
- Disabled upstream third-party telemetry, ARMS RUM, warehouse event reporting, silent Anthropic redirects, CDN icon/asset fetches (`cdn-zcode.z.ai`), upstream force-update/config/marketing polling, and plaintext model I/O dumps by default.
- Reframed conversation compaction prompts declaratively while preserving summary headings and security constraints verbatim.
- Expanded static egress guard (`scripts/no-third-party-egress.mjs`) and bundled `LICENSE` + `PRX-CODE-NOTICE.md` in packaged resources.

Original ZCode copyright notices, `LICENSE`, and `THIRD-PARTY-NOTICES.md` are preserved unchanged.
