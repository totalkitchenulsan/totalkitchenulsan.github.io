// 정적 파일만 캐시합니다. 접수 데이터(POST)는 절대 캐시하지 않습니다.
var VERSION='order-v37';
var FILES=['./','./index.html','./app.css','./app.js','./admin.js','./submit.js','./config.js','./examples/header.jpg','./data/apt/idx.json','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-180.png','./examples/prod-strainer.jpg','./examples/prod-hood.jpg','./examples/ex-strainer.jpg','./examples/ex-hood-sticker.jpg','./examples/ex-hood-logo.jpg','./examples/ex-hood-front.jpg','./examples/ex-filter-size.jpg'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(VERSION).then(function(c){return c.addAll(FILES);}));self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==VERSION;}).map(function(x){return caches.delete(x);}));}));self.clients.claim();});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(function(r){var c=r.clone();caches.open(VERSION).then(function(ca){ca.put(e.request,c);});return r;}).catch(function(){return caches.match(e.request).then(function(m){return m||caches.match('./index.html');});}));
});
