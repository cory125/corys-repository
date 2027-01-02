// Builds www/ (what ships inside the app) from ../little-boots, the live website. Run by "npm run sync".
import {cpSync,rmSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {buildSync} from 'esbuild';
const WEB='../little-boots/',OUT='www/';
rmSync(OUT,{recursive:true,force:true});mkdirSync(OUT+'fonts',{recursive:true});
for(const f of ['trails.js','routes.js','weather.js','alerts.js','legal.js','leaflet.js','leaflet.css','images'])cpSync(WEB+f,OUT+f,{recursive:true});
for(const w of [500,700,900])cpSync(`node_modules/@fontsource/overpass/files/overpass-latin-${w}-normal.woff2`,`${OUT}fonts/overpass-${w}.woff2`);
cpSync('src/native.css',OUT+'native.css');
buildSync({entryPoints:['src/native.js'],bundle:true,minify:true,format:'iife',target:'safari16',outfile:OUT+'native.js'});
let h=readFileSync(WEB+'index.html','utf8');
const swap=(a,b)=>{const n=h.replace(a,b);if(n===h)throw Error('index.html changed, could not find '+a);h=n};
swap(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis[^>]*>/,'<script src="native.js"></script><script src="licences.js"></script>');
swap('</style></head>','</style><link rel="stylesheet" href="native.css"></head>');
swap(/<link rel="manifest"[^>]*>/,'');swap(/<link rel="apple-touch-icon"[^>]*><link rel="icon"[^>]*>/,'');swap(/<meta property="og:title"[^\n]*\n/,'\n');
swap(/if\('serviceWorker' in navigator\)[^\n]*\n/,'\n');
// One map style, from whichever provider src/config.js names
swap(/const s=L\.tileLayer\('https:\/\/tile\.openstreetmap[^\n]*\n/,"L.tileLayer(window.MAP_TILES||'https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:(window.MAP_CREDIT?window.MAP_CREDIT+' ':'')+A}).addTo(M);\n");
swap(/ L\.control\.layers\([^\n]*?addTo\(M\);/,' ');
writeFileSync(OUT+'index.html',h);
// Not licensed for commercial apps, so not shipped: Windy's built-in map and Komoot's measurements. Links to both stay
const edit=(f,a,b)=>{const t=readFileSync(OUT+f,'utf8'),n=t.replace(a,b);if(n===t)throw Error(f+' changed, could not find '+a);writeFileSync(OUT+f,n)};
edit('weather.js',/ <h2>Live rain and wind map<\/h2><iframe[^\n]*\n/,'');edit('weather.js',' Map: Windy.','');
edit('trails.js',/(komoot\.com\/[^']*'),[\d.]+,\d+\]/g,'$1]');
// Licence notices that have to travel with the app
const M='node_modules/',lic=[['Leaflet 1.9.4 (BSD 2-Clause)','licences/leaflet.txt'],['Capacitor (MIT)',M+'@capacitor/core/LICENSE'],['Overpass (SIL Open Font Licence 1.1)',M+'@fontsource/overpass/LICENSE'],['Open Database Licence','licences/odbl.txt']];
writeFileSync(OUT+'licences.js','window.LICENCES='+JSON.stringify(lic.map(([n,f])=>n+'\n\n'+readFileSync(f,'utf8').trim()).join('\n\n\n'))+';');
console.log('www/ is ready');
