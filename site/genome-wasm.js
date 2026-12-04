// Loads genome.wasm (built from crates/genome-wasm) and exposes call(request) -> response object.
// Request and response are the JSON documents defined in crates/genome-api.
export async function loadGenome(url = 'genome.wasm') {
  const bytes = await (await fetch(url)).arrayBuffer();
  const { instance } = await WebAssembly.instantiate(bytes, {});
  const x = instance.exports;
  const enc = new TextEncoder(), dec = new TextDecoder();
  return {
    call(request) {
      const input = enc.encode(JSON.stringify(request));
      const inPtr = x.gl_alloc(input.length);
      new Uint8Array(x.memory.buffer, inPtr, input.length).set(input);
      const packed = x.gl_call(inPtr, input.length);
      x.gl_free(inPtr, input.length);
      const outPtr = Number(packed >> 32n), outLen = Number(packed & 0xffffffffn);
      const text = dec.decode(new Uint8Array(x.memory.buffer, outPtr, outLen));
      x.gl_free(outPtr, outLen);
      return JSON.parse(text);
    },
  };
}
