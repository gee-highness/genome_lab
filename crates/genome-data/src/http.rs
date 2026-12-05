//! One small HTTP layer for every live source. Uses the system certificate store and
//! honours HTTPS_PROXY, so it works behind school and corporate proxies.
use crate::DataError;
use std::path::PathBuf;
use std::sync::{Mutex, OnceLock};
use std::time::Duration;

struct State {
    dir: Option<PathBuf>,
    offline: bool,
}

fn state() -> &'static Mutex<State> {
    static S: OnceLock<Mutex<State>> = OnceLock::new();
    S.get_or_init(|| {
        Mutex::new(State {
            dir: None,
            offline: false,
        })
    })
}

/// Where fetched data is kept so it works again with no internet. Unset means memory-only (no cache).
pub fn set_cache_dir(dir: Option<PathBuf>) {
    if let Some(d) = &dir {
        let _ = std::fs::create_dir_all(d);
    }
    state().lock().unwrap().dir = dir;
}

/// Offline mode: never touch the network; answer only from the cache and the bundled snapshot.
pub fn set_offline(offline: bool) {
    state().lock().unwrap().offline = offline;
}

pub fn is_offline() -> bool {
    state().lock().unwrap().offline
}

/// Files and bytes in the on-disk cache.
pub fn cache_size() -> (usize, u64) {
    let dir = state().lock().unwrap().dir.clone();
    let Some(dir) = dir else { return (0, 0) };
    let Ok(rd) = std::fs::read_dir(dir) else {
        return (0, 0);
    };
    rd.flatten()
        .filter_map(|e| e.metadata().ok())
        .filter(|m| m.is_file())
        .fold((0, 0), |(n, b), m| (n + 1, b + m.len()))
}

pub fn clear_cache() {
    let dir = state().lock().unwrap().dir.clone();
    if let Some(dir) = dir {
        if let Ok(rd) = std::fs::read_dir(dir) {
            for e in rd.flatten() {
                let _ = std::fs::remove_file(e.path());
            }
        }
    }
}

/// Stable 64-bit FNV-1a of the request, as the cache file name.
pub fn cache_key(method: &str, url: &str, body: &str) -> String {
    let mut h: u64 = 0xcbf29ce484222325;
    for b in method
        .bytes()
        .chain(*b" ")
        .chain(url.bytes())
        .chain(*b"\n")
        .chain(body.bytes())
    {
        h ^= b as u64;
        h = h.wrapping_mul(0x100000001b3);
    }
    format!("{h:016x}")
}

fn read_cache(key: &str) -> Option<String> {
    let dir = state().lock().unwrap().dir.clone();
    if let Some(dir) = dir {
        if let Ok(s) = std::fs::read_to_string(dir.join(format!("{key}.txt"))) {
            return Some(s);
        }
    }
    crate::offline::bundled(key)
}

fn write_cache(key: &str, body: &str) {
    let dir = state().lock().unwrap().dir.clone();
    if let Some(dir) = dir {
        let tmp = dir.join(format!("{key}.tmp"));
        if std::fs::write(&tmp, body).is_ok() {
            let _ = std::fs::rename(&tmp, dir.join(format!("{key}.txt")));
        }
    }
}

/// Run `fetch` unless offline; remember good answers; fall back to remembered ones when the
/// network fails. `cache_first` serves immutable files (structures) from disk without asking.
fn cached(
    key: String,
    url: &str,
    cache_first: bool,
    fetch: impl FnOnce() -> Result<String, DataError>,
) -> Result<String, DataError> {
    if cache_first || is_offline() {
        if let Some(s) = read_cache(&key) {
            return Ok(s);
        }
        if is_offline() {
            return Err(DataError::Offline(url.to_string()));
        }
    }
    match fetch() {
        Ok(s) => {
            write_cache(&key, &s);
            Ok(s)
        }
        Err(DataError::Network(e)) => read_cache(&key).ok_or(DataError::Network(e)),
        Err(e) => Err(e),
    }
}

fn agent(timeout: Duration) -> ureq::Agent {
    ureq::Agent::config_builder()
        .timeout_global(Some(timeout))
        .user_agent("genome-lab (https://github.com/gee-highness/genome_lab)")
        .http_status_as_error(false)
        .build()
        .into()
}

fn finish(
    r: Result<ureq::http::Response<ureq::Body>, ureq::Error>,
    url: &str,
) -> Result<String, DataError> {
    let mut r = r.map_err(|e| DataError::Network(e.to_string()))?;
    let code = r.status().as_u16();
    let body = r
        .body_mut()
        .with_config()
        .limit(64 * 1024 * 1024)
        .read_to_string()
        .map_err(|e| DataError::Network(e.to_string()))?;
    match code {
        200..=299 => Ok(body),
        400 | 404 => Err(DataError::NotFound(url.to_string())),
        _ => Err(DataError::Network(format!("{code} from {url}"))),
    }
}

pub(crate) fn get(url: &str) -> Result<String, DataError> {
    cached(cache_key("GET", url, ""), url, false, || {
        finish(agent(Duration::from_secs(30)).get(url).call(), url)
    })
}

/// Structure files never change once published, so the disk copy is used first.
pub(crate) fn get_file(url: &str) -> Result<String, DataError> {
    cached(cache_key("GET", url, ""), url, true, || {
        finish(agent(Duration::from_secs(120)).get(url).call(), url)
    })
}

pub(crate) fn get_json(url: &str) -> Result<String, DataError> {
    cached(cache_key("GET", url, ""), url, false, || {
        finish(
            agent(Duration::from_secs(30))
                .get(url)
                .header("Accept", "application/json")
                .call(),
            url,
        )
    })
}

pub(crate) fn post(url: &str, body: &str, timeout_secs: u64) -> Result<String, DataError> {
    cached(cache_key("POST", url, body), url, false, || {
        finish(
            agent(Duration::from_secs(timeout_secs))
                .post(url)
                .send(body),
            url,
        )
    })
}
