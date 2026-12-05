//! One small HTTP layer for every live source. Uses the system certificate store and
//! honours HTTPS_PROXY, so it works behind school and corporate proxies.
use crate::DataError;
use std::time::Duration;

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
    finish(agent(Duration::from_secs(30)).get(url).call(), url)
}

pub(crate) fn get_json(url: &str) -> Result<String, DataError> {
    finish(
        agent(Duration::from_secs(30))
            .get(url)
            .header("Accept", "application/json")
            .call(),
        url,
    )
}

pub(crate) fn post(url: &str, body: &str, timeout_secs: u64) -> Result<String, DataError> {
    finish(
        agent(Duration::from_secs(timeout_secs))
            .post(url)
            .send(body),
        url,
    )
}
