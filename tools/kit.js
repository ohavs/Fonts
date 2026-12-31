// The path library for Node: tests and the build of the ready fonts.
import{readFileSync}from'node:fs';import{createRequire}from'node:module';import{setPathKit}from'../engine/outline.js';
const r=createRequire(import.meta.url),f=r.resolve('pathkit-wasm/bin/pathkit.js');
export async function kit(){setPathKit(await r(f)({wasmBinary:readFileSync(f.replace(/js$/,'wasm'))}))}
