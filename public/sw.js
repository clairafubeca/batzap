// Service worker mínimo: só habilita a instalação do app. Não guarda nada em cache (dados sempre ao vivo).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
