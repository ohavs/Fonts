import{defineConfig}from'vite';
export default defineConfig({root:'web',base:'./',build:{outDir:'../dist',emptyOutDir:true,target:'chrome107',assetsInlineLimit:0},worker:{format:'es'},optimizeDeps:{include:['pathkit-wasm/bin/pathkit.js'],exclude:['brotli-wasm']},server:{fs:{allow:['..']}}});
