# Reference Gradle project (NOT built or tested here)

The shipped APK is produced by `scripts/build-apk.mjs` (apktool + hand-written smali, no Android SDK needed) because the build
environment had no access to Maven/Google/Gradle. `MainActivity.java` in this folder is a readable Java equivalent of that smali
(`android/apktool-shell/smali/...`). It has **never been compiled** by the author; treat it as a starting point for Android Studio.

Use it if you later want a conventional Gradle build:

1. `cd ../..` then `npm ci && npm run build:www` (creates `dist/www`).
2. Open `android/reference-gradle` in Android Studio (AGP 8.5.x, JDK 17).
3. Put your release keystore details in `../../../Keystore/keystore.properties` (keys: `storeFile`, `storePassword`, `keyAlias`, `keyPassword`) or export the `KY_*` env vars.
4. `./gradlew assembleRelease` (a Gradle wrapper must be generated with `gradle wrapper --gradle-version 8.7`).

The web assets are copied from `dist/www` by the `syncWww` task. Never sign a release with a debug key.
