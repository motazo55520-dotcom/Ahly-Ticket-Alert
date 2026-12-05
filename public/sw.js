self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('push',event=>{
 let data={title:'Ahly Ticket Alert',body:'يوجد تحديث مؤكد بخصوص تذاكر الأهلي.'};
 try{if(event.data)data={...data,...event.data.json()}}catch(_){}
 event.waitUntil(self.registration.showNotification(data.title,{
  body:data.body,icon:'icon.svg',badge:'icon.svg',tag:data.tag||'ahly-ticket-update',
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