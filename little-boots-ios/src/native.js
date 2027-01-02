// Runs only inside the iPhone app. Swaps browser features for the iPhone's own.
import {Capacitor} from '@capacitor/core';
import {Geolocation} from '@capacitor/geolocation';
import {Share} from '@capacitor/share';
import {Filesystem,Directory,Encoding} from '@capacitor/filesystem';
import {OPEN_METEO_KEY,MAP_TILES,MAP_CREDIT} from './config.js';
const SITE='https://cory125.github.io/corys-repository/little-boots/';
window.NO_WINDY=true;window.MAP_TILES=MAP_TILES;window.MAP_CREDIT=MAP_CREDIT;
if(Capacitor.isNativePlatform()){
 document.documentElement.classList.add('native');
 // Location, in the same shape as the browser's, so the map code needs no changes
 const live=new Map;let next=1;
 const geo={
  watchPosition(ok,no,o={}){const n=next++;live.set(n,null);(async()=>{
    try{let p=await Geolocation.checkPermissions();if(p.location!='granted')p=await Geolocation.requestPermissions();
     if(p.location!='granted')throw{denied:1}}catch(e){if(live.has(n))no&&no({code:1,message:'Location is off'});return}
    if(!live.has(n))return;
    const id=await Geolocation.watchPosition({enableHighAccuracy:!!o.enableHighAccuracy,timeout:o.timeout,maximumAge:o.maximumAge},(p,e)=>{if(!live.has(n))return;
     if(p)ok(p);else no&&no({code:/0003|0007|0008/.test(e&&e.code||'')?1:2,message:e&&e.message})});
    if(live.has(n))live.set(n,id);else Geolocation.clearWatch({id})})();return n},
  clearWatch(n){const id=live.get(n);live.delete(n);if(id)Geolocation.clearWatch({id})},
  getCurrentPosition(ok,no,o){Geolocation.getCurrentPosition(o).then(ok,e=>no&&no({code:2,message:e.message}))}};
 Object.defineProperty(navigator,'geolocation',{value:geo,configurable:true});
 // Share sheet. Links go to the public website, because the app's own address means nothing to anyone else
 const share=async d=>{try{await Share.share({title:d.title,url:SITE+(d.url||'').replace(/^[^#]*/,'')})}catch(e){if(!/cancel/i.test(e.message||''))throw e}};
 Object.defineProperty(navigator,'share',{value:share,configurable:true});
 // Route download: save the file, then offer it to CalTopo, Gaia GPS, Files and so on
 const click=HTMLAnchorElement.prototype.click;
 HTMLAnchorElement.prototype.click=function(){if(!this.download||!this.href.startsWith('blob:'))return click.call(this);
  const name=this.download;realFetch(this.href).then(r=>r.text()).then(data=>Filesystem.writeFile({path:name,data,directory:Directory.Cache,encoding:Encoding.UTF8})).then(f=>Share.share({title:name,files:[f.uri]})).catch(e=>{if(!/cancel/i.test(e.message||''))alert('The route file could not be saved. Try again.')})};
}
// Keep the last forecast and closures for when there is no signal. Both show their own age on screen.
const realFetch=window.fetch.bind(window);
if(Capacitor.isNativePlatform())window.fetch=async(u,o)=>{let url=String(u.url||u);if(OPEN_METEO_KEY&&url.startsWith('https://api.open-meteo.com/'))u=url=url.replace('https://api.','https://customer-api.')+'&apikey='+OPEN_METEO_KEY;const keep=/^https:\/\/((customer-)?api\.open-meteo\.com|raw\.githubusercontent\.com)\//.test(url),k='net:'+url.replace(/&apikey=.*/,'');
 if(!keep)return realFetch(u,o);
 try{const r=await realFetch(u,o);if(r.ok)r.clone().text().then(t=>{try{localStorage.setItem(k,t)}catch(e){}});return r}
 catch(e){let t=null;try{t=localStorage.getItem(k)}catch(x){}if(t)return new Response(t,{status:200,headers:{'content-type':'application/json'}});throw e}};
