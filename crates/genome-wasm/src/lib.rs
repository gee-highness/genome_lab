//! Tiny WebAssembly wrapper around `genome_api::handle`.
//! JS side: allocate a buffer with `gl_alloc`, write the UTF-8 request into memory, call `gl_call`,
//! read the returned (pointer, length), then free both buffers with `gl_free`.
//! See site/genome-wasm.js for the glue.

use std::mem;

#[no_mangle]
pub extern "C" fn gl_alloc(len: usize) -> *mut u8 {
    let mut v = Vec::<u8>::with_capacity(len);
    let p = v.as_mut_ptr();
    mem::forget(v);
    p
}

/// # Safety
/// `ptr` and `len` must come from `gl_alloc(len)` or from a `gl_call` result, and be freed once.
#[no_mangle]
pub unsafe extern "C" fn gl_free(ptr: *mut u8, len: usize) {
    drop(Vec::from_raw_parts(ptr, 0, len));
}

/// Returns `(ptr << 32) | len` of the JSON response.
///
/// # Safety
/// `ptr` must point to `len` readable bytes allocated with `gl_alloc`.
#[no_mangle]
pub unsafe extern "C" fn gl_call(ptr: *const u8, len: usize) -> u64 {
    let req = std::slice::from_raw_parts(ptr, len);
    let out = match std::str::from_utf8(req) {
        Ok(s) => genome_api::handle(s),
        Err(_) => r#"{"error":"request is not valid UTF-8"}"#.to_string(),
    };
    let mut bytes = out.into_bytes();
    bytes.shrink_to_fit();
    let (p, l) = (bytes.as_mut_ptr() as usize as u64, bytes.len() as u64);
    mem::forget(bytes);
    (p << 32) | l
}
