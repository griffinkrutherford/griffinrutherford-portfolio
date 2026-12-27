/*
 * The way back (node tools/arcade-app/build.cjs --off): this worker takes the place of the one of the arcade app in this folder, throws away what that one had
 * saved, and is gone. The pages then come from the network again. Scores and codes are not touched.
 * Leave it in place: a missing sw.js would leave the old worker where it is.
 */
'use strict';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil((async () => {
    const app = new URL(self.registration.scope).pathname.replace(/\//g, '');
    await caches.delete(`arcade-app:${app}`);
    await self.registration.unregister();
})()));
self.addEventListener('message', event => event.ports[0]?.postMessage(event.data?.type === 'fill' ? {state: '', share: 0} : false));
