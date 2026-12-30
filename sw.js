/* Wise Choice — Offline-First Service Worker (v1.0) */
var CACHE = 'wise-choice-v1.26';
var ASSETS = [
  './',
  './index.html',
  './style.css',
  './manifest.webmanifest',
  './logo.png',
  './favicon.png',
  './apple-touch-icon.png',
  './data/config.js',
  './data/manifest.js',
  './data/sample-questions.js',
  './data/2000.js',
  './data/2001.js',
  './data/2002.js',
  './data/2003.js',
  './data/2004.js',
  './data/2005.js',
  './data/2006.js',
  './data/2007.js',
  './data/2008.js',
  './data/2009.js',
  './data/2010.js',
  './data/2011.js',
  './data/2012.js',
  './data/2013.js',
  './data/2014.js',
  './data/2015.js',
  './data/2016.js',
  './data/2017.js',
  './data/2018.js',
  './data/2019.js',
  './data/2020.js',
  './data/2021.js',
  './data/2022.js',
  './data/2023.js',
  './data/2024.js',
  './data/notes.js',
  './js/core.js',
  './js/quiz.js',
  './js/analytics.js',
  './js/mentor.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(ASSETS).catch(function () { return Promise.resolve(); });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(function (cached) {
      if (cached) return cached;
      return fetch(e.request).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var clone = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(e.request, clone); });
        }
        return res;
      }).catch(function () {
        return caches.match('./index.html');
      });
    })
  );
});
