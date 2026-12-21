# Releasing

Status: skeleton. Nothing here has been run on a real tag yet.

1. Generate icons once: `cd apps/desktop/src-tauri && cargo tauri icon path/to/logo.png`.
2. Tag: `git tag v0.0.1 && git push origin v0.0.1`. The Release workflow builds Windows, macOS (universal) and Linux installers into a public GitHub release; the website download table lists them automatically (it reads the latest release).
3. Signing (needed before public release): Windows code-signing certificate, Apple Developer ID plus notarization, Tauri updater key. Add as repository secrets; none are set up yet.
4. Android: the same workflow builds a debug-signed APK (Genome-Lab-android.apk) and attaches it to the release. Play Store needs a release key. Still to do: iOS (needs an Apple account), Flatpak and Snap packaging, store submissions.

## Security note: desktop CSP
The desktop shell's Content-Security-Policy allows `unsafe-eval` because the bundled Mol* viewer needs it in WebKit. Only bundled local scripts are loaded (no remote scripts, no inline scripts). Tauri adds nonces to the policy, so inline `style=""` attributes are ignored: put styles in the stylesheet. Revisit if Mol* stops needing eval.

## Linux store manifests
Drafts live in `packaging/flatpak/` and `packaging/snap/`. Both consume the `.deb` from the first tagged release:
fill in the URL and sha256, then submit to Flathub / the Snap Store. They are untested until a release exists.

## Repository name
This repository is `gss-labs` (renamed from `genome_lab`). It is the public home for GSS Labs: the Genome Lab source, and the downloads for both Genome Lab (tags `v*`) and Geography Lab (tags `geo-v*`, copied from the private gss-lms build). The website is https://gee-highness.github.io/gss-labs/. After renaming, anyone who installed the web app from the old address must reinstall it from the new one.
