//! Evidence pack: versioned, checksummed reference data (papers, trials, drug cards) that works offline.
//! The installer carries one pack; a newer pack can be installed from a file or after an online download.
//! Nothing here needs the network: `install` only reads text it is given.
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::{path::PathBuf, sync::Mutex};

const BUNDLED: &str = include_str!("../data/evidence/pack.json");
static DIR: Mutex<Option<PathBuf>> = Mutex::new(None);

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct Section {
    pub name: String,
    pub sha256: String,
    /// JSON text of the section (kept as text so the checksum is exact).
    pub text: String,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct Pack {
    pub format: u32,
    pub version: String,
    pub date: String,
    pub sources: Vec<String>,
    pub sections: Vec<Section>,
}

#[derive(Serialize, Clone, Debug)]
pub struct PackInfo {
    pub version: String,
    pub date: String,
    pub sections: Vec<String>,
    pub bytes: usize,
    /// "bundled" (inside the installer) or "installed" (added later from a file or download).
    pub origin: String,
}

fn hex(bytes: &[u8]) -> String {
    bytes.iter().map(|b| format!("{b:02x}")).collect()
}

impl Pack {
    /// Parses and fully verifies a pack: known format, safe section names, checksums match, valid JSON.
    pub fn parse(text: &str) -> Result<Pack, String> {
        let p: Pack =
            serde_json::from_str(text).map_err(|e| format!("not an evidence pack: {e}"))?;
        if p.format != 1 {
            return Err(format!(
                "unsupported pack format {} (this app reads format 1)",
                p.format
            ));
        }
        if p.version.is_empty()
            || p.version.len() > 32
            || !p.version.chars().all(|c| c.is_ascii_digit() || c == '.')
        {
            return Err("bad pack version".into());
        }
        for s in &p.sections {
            if s.name.is_empty()
                || s.name.len() > 32
                || !s.name.chars().all(|c| c.is_ascii_lowercase() || c == '_')
            {
                return Err(format!("bad section name {:?}", s.name));
            }
            if hex(&Sha256::digest(s.text.as_bytes())) != s.sha256 {
                return Err(format!(
                    "checksum mismatch in section {} (file damaged or edited)",
                    s.name
                ));
            }
            serde_json::from_str::<serde_json::Value>(&s.text)
                .map_err(|e| format!("section {} is not JSON: {e}", s.name))?;
        }
        Ok(p)
    }
    pub fn section(&self, name: &str) -> Option<&str> {
        self.sections
            .iter()
            .find(|s| s.name == name)
            .map(|s| s.text.as_str())
    }
}

/// Folder where installed packs are kept (the app sets it to its data folder).
pub fn set_dir(dir: Option<PathBuf>) {
    *DIR.lock().unwrap() = dir;
}

fn installed_path() -> Option<PathBuf> {
    DIR.lock()
        .unwrap()
        .as_ref()
        .map(|d| d.join("evidence-pack.json"))
}

/// Dotted versions compare numerically ("2026.12.10" is newer than "2026.12.9").
fn newer(a: &str, b: &str) -> bool {
    let n = |s: &str| {
        s.split('.')
            .map(|x| x.parse::<u64>().unwrap_or(0))
            .collect::<Vec<_>>()
    };
    n(a) > n(b)
}

/// The pack in use: an installed one if it verifies and is newer than the bundled one, otherwise the bundled pack.
pub fn active() -> (Pack, PackInfo) {
    let bundled = Pack::parse(BUNDLED).expect("bundled evidence pack must verify");
    if let Some(text) = installed_path().and_then(|p| std::fs::read_to_string(p).ok()) {
        if let Ok(p) = Pack::parse(&text) {
            if !newer(&bundled.version, &p.version) {
                let info = info_of(&p, text.len(), "installed");
                return (p, info);
            }
        }
    }
    let info = info_of(&bundled, BUNDLED.len(), "bundled");
    (bundled, info)
}

fn info_of(p: &Pack, bytes: usize, origin: &str) -> PackInfo {
    PackInfo {
        version: p.version.clone(),
        date: p.date.clone(),
        sections: p.sections.iter().map(|s| s.name.clone()).collect(),
        bytes,
        origin: origin.into(),
    }
}

/// Installs a pack from text (a file the user picked, or a download). Verifies first; refuses an older pack than the one in use.
pub fn install(text: &str) -> Result<PackInfo, String> {
    let p = Pack::parse(text)?;
    let (cur, _) = active();
    if newer(&cur.version, &p.version) {
        return Err(format!(
            "this pack ({}) is older than the one in use ({})",
            p.version, cur.version
        ));
    }
    let path = installed_path().ok_or("no data folder to store the pack")?;
    if let Some(d) = path.parent() {
        std::fs::create_dir_all(d).map_err(|e| e.to_string())?;
    }
    std::fs::write(&path, text).map_err(|e| e.to_string())?;
    Ok(info_of(&p, text.len(), "installed"))
}

/// Text of one section of the active pack, for example `section("refs")`.
pub fn section(name: &str) -> Option<String> {
    active().0.section(name).map(|s| s.to_string())
}
