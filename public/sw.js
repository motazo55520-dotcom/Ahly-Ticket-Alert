const CACHE_NAME='ahly-alert-shell-v2';
const APP_SHELL=['./','./index.html','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE_NAME);
 await cache.addAll(APP_SHELL);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
 event.respondWith((async()=>{
  const cached=await caches.match(request);
  if(cached)return cached;
  try{
   const response=await fetch(request);
   if(response&&response.ok){
    const cache=await caches.open(CACHE_NAME);
    cache.put(request,response.clone());
   }
   return response;
  }catch(error){
   if(request.mode==='navigate')return caches.match('./index.html');
   throw error;
  }
 })());
});
self.addEventListener('push',event=>{
 let data={title:'Ahly Ticket Alert',body:'يوجد تحديث مؤكد بخصوص تذاكر الأهلي.'};
 try{if(event.data)data={...data,...event.data.json()}}catch(_){}
 event.waitUntil(self.registration.showNotification(data.title,{
  body:data.body,icon:'./icon.svg',badge:'./icon.svg',tag:data.tag||'ahly-ticket-update',
  data:{url:data.url||'./'}
 }));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const target=event.notification.data&&event.notification.data.url||'./';
 event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
  for(const client of list){if('focus'in client)return client.focus()}
  return clients.openWindow(target);
 }));
});