# Releasing

Status: skeleton. Nothing here has been run on a real tag yet.

1. Generate icons once: `cd apps/desktop/src-tauri && cargo tauri icon path/to/logo.png`.
2. Tag: `git tag v0.0.1 && git push origin v0.0.1`. The Release workflow builds Windows, macOS (universal) and Linux installers into a draft GitHub release.
3. Signing (needed before public release): Windows code-signing certificate, Apple Developer ID plus notarization, Tauri updater key. Add as repository secrets; none are set up yet.
4. Still to do: Android and iOS (Tauri mobile), Flatpak and Snap packaging, the web/WASM build, store submissions.
