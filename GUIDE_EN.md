# KomakYar guide (v1.0.0)

## 1. Install
Copy `APK/komakyar-1.0.0-release.apk` to an Android 7.0+ phone and open it (allow "install from this source" if asked). Check integrity with `sha256sum -c komakyar-1.0.0-release.apk.sha256`. No permissions are requested.

## 2. Test on a real device (NOT done — your step)
Back button (inner page → previous; home → toast, second press exits), SOS / 110 / 115 / 125 buttons (dialer only, no auto-call), flashlight (LED, with screen-light fallback), share, print/save-as-PDF, PIN lock (lock after background, emergency buttons on lock screen, 30 s delay after 5 failures), keep-awake, siren, compass, rotation, dark theme, airplane mode, backup/restore.

## 3. Cafe Bazaar
Upload the APK, use `Store/BAZAAR_TEXTS_*.txt`, icon `Screenshots/store-icon-512.png`, images `Screenshots/01…06` (simulated; add real device screenshots if required). Re-check current market limits. Updates must use the same key and a higher versionCode (major*10000 + minor*100 + patch).

## 4. Rebuild
```bash
cd Source && npm ci            # first APK build downloads apktool + uber-apk-signer (SHA-256 pinned; jars are not in the zip, 27 MB)
node scripts/build-www.mjs
node scripts/build-apk.mjs          # reads ../Keystore/keystore.properties; refuses debug keys
node scripts/verify-apk.mjs build/apk-out/komakyar-1.0.0-release.apk --expect-version 1.0.0
npm test                            # needs Playwright + Chromium
```
Rebuilds give identical `dist/www` (SHA-256) and identical APK entries (names/sizes/CRC); APK bytes differ only by zip timestamps.

## 5. Key backup
Keep `Keystore/komakyar-release.jks` and `KEYSTORE_INFO.txt` in two separate safe places, never in git. Losing them means you cannot update the listing.

## 6. Limitations
- Never run on a real device or emulator. APK structure, signature, manifest and class logic (via decompile) were verified; the smali shell is hand-written because no SDK/javac→dex existed. `android/reference-gradle` is an uncompiled reference.
- The original Kotlin/Compose/Room spec was replaced by the WebView-template approach you chose.
- All 125 guides are "unreviewed" by medical professionals; no doses; no military routes/locations; no UXO instructions. 112 is inactive; 194/121/122 are limited-verification.
- Local storage is not encrypted; the PIN only hides the UI.
- CI workflow written, not run. Store images are simulated, not real screenshots. Exact market text/image limits were not verified.
