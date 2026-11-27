# Test report (run 2026-11-26 in the build container)

| Step | Result |
|---|---|
| Content validation (strict) | 0 errors, 0 warnings, 125 guides |
| Data validation (doses, numbers, refs) | passed |
| www build + ES-check (es6/es5) + CSS lint | passed |
| UI tests (Playwright/Chromium; 851×393, 640×360, 393×851; fake KYBridge) | 87 / 87 |
| Rebuild twice, compare (www SHA-256 identical; APK entries name/size/CRC identical) + verify-apk | 7 / 7 |
| androguard decompile of the smali classes | 0 errors, logic matches `reference-gradle/MainActivity.java` |

**Not run:** real device or emulator; Gradle build; CI workflow; medical review; TalkBack on a device; WebView versions older than the Chromium used (old-WebView behaviour was only simulated by deleting newer built-ins).
Raw data: `test-report.json`, `ui-test-report.json`.
