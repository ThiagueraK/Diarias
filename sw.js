// Service Worker do PWA Equipe SGD — Web Push + abertura direta na aba
self.addEventListener('install', function() {
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', function(event) {
  var d = { title: 'Equipe SGD', body: 'Novo aviso do SGD.', tag: 'sgd-geral', aba: 'atividade', prioridade: 'normal' };
  if (event.data) {
    try {
      var parsed = event.data.json();
      if (parsed && typeof parsed === 'object') d = Object.assign(d, parsed);
    } catch (e) {
      d.body = event.data.text() || d.body;
    }
  }
  var opcoes = {
    body: d.body,
    icon: './equipe-192.png',
    badge: './equipe-192.png',
    tag: d.tag || 'sgd-geral',
    renotify: true,
    requireInteraction: d.prioridade === 'alta',
    vibrate: d.prioridade === 'alta' ? [180, 80, 180, 80, 260] : [120, 60, 120],
    data: { aba: d.aba || 'atividade', id: d.id || '', url: './equipe.html#' + (d.aba || 'atividade') }
  };
  event.waitUntil(self.registration.showNotification(d.title || 'Equipe SGD', opcoes));
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  var data = (event.notification && event.notification.data) || {};
  var aba = data.aba || 'atividade';
  var destino = new URL('./equipe.html#' + aba, self.location.href).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(lista) {
      for (var i = 0; i < lista.length; i++) {
        var c = lista[i];
        if (c.url && c.url.indexOf('equipe.html') !== -1) {
          try { c.postMessage({ tipo: 'OPEN_ABA', aba: aba }); } catch (e) {}
          if ('focus' in c) return c.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(destino);
    })
  );
});
