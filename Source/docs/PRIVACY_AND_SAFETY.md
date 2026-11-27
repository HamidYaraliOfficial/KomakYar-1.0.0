# Privacy & safety summary
- No Android permissions, no network (CSP `connect-src 'self'`, external requests blocked by the shell), no ads/analytics/accounts.
- Personal data (notes, family plan, custom lists, settings, progress) stays in the WebView's localStorage on the device; it is **not encrypted**. Export/import/wipe are in Settings. The optional PIN only hides the UI.
- Android's uninstall removes the data; `allowBackup=false` keeps it out of cloud backups.
- The app is general education, not a replacement for emergency services; this is shown at onboarding, in About and in every guide.
