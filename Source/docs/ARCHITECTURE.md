# Architecture (v1.0.0)

**Pipeline:** `content/src/*.mjs` → `build-content.mjs` (strict) → `content/guides/*.json` + `content/data/*.json` → `validate-data.mjs` → `build-www.mjs` (esbuild IIFE target chrome51, ES5 boot.js, CSS lint, local Vazirmatn) → `dist/www` → `build-apk.mjs` (apktool template + `assets/www` + version/manifest patch, uber-apk-signer v1+v2+v3, zipalign) → `verify-apk.mjs`.

**Android shell** (`android/apktool-shell`, hand-written smali; readable Java twin in `android/reference-gradle`, never compiled):
- One Activity, no permissions, `allowBackup=false`, `debuggable=false`, cleartext off.
- `https://appassets.androidplatform.net/` is served from `assets/www` by `shouldInterceptRequest`; other hosts return 403 and external navigation is blocked.
- JS bridge `KYBridge`: `dial` (ACTION_DIAL only), `share`, `print`, `keepOn`, `exit`, `torch` (CameraManager.setTorchMode).
- Back: `onBackPressed` asks `window.__ic.back()`; only `'exit'`/null finishes. `onPause` calls `window.__ic.bg()` (stops siren/torch, arms PIN lock).

**Web app** (`src/`): vanilla ES modules, hash router with own history, strict CSP (`script-src 'self'`), `window.KYDATA` from `data.js`, localStorage prefix `ky1:` with in-memory fallback, offline Persian search (normalisation, synonyms, edit distance ≤ 1), PIN via PBKDF2-SHA256 (60 000 iterations).

**Failure handling:** `boot.js` (ES5) shows a Persian error screen with 110/115/125 dial buttons and retry if scripts/data fail to load (6 s watchdog).

**Versioning:** versionCode = major*10000 + minor*100 + patch. `KY_TODAY=2026-11-23` fixes the content date for reproducible rebuilds.
