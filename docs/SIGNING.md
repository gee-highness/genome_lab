# Signing the installers (G Solutions Squared)

The apps already list the publisher "G Solutions Squared". The name Windows and macOS actually show comes from your certificate, so unsigned builds still say "unknown publisher". The workflows sign by themselves as soon as you add these repository secrets (Settings, Secrets and variables, Actions). Missing secrets just mean an unsigned build. Never paste secrets into chat or commit them.

| Platform | Secrets | Notes |
|---|---|---|
| Windows | `WINDOWS_CERTIFICATE` (base64 of the `.pfx`), `WINDOWS_CERTIFICATE_PASSWORD` | Needs a certificate you can export as a file. Certificates that live only on a hardware token or cloud service (Azure Trusted Signing, SSL.com eSigner, DigiCert KeyLocker) need a different step: ask for it when you have one. |
| macOS | `APPLE_CERTIFICATE` (base64 of the Developer ID `.p12`), `APPLE_CERTIFICATE_PASSWORD`, `APPLE_SIGNING_IDENTITY`, `APPLE_ID`, `APPLE_PASSWORD` (app-specific), `APPLE_TEAM_ID` | Apple Developer Program, organisation account. The build is notarised with the Apple ID. |
| Android | `ANDROID_KEYSTORE` (base64 of the `.jks`), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` | Use the same password for the store and key. Play Store upload also needs a Play developer account. |
| Linux | none | No publisher warning. |

Make base64 with `base64 -w0 file`. Not tested with real certificates yet.
