importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js')
// // Initialize the Firebase app in the service worker by passing the generated config 

const firebaseConfig = {
  apiKey: "AIzaSyDOFhzqLclxso0K-hPtAzZfW--PaNPdImk",
  authDomain: "learning-management-syst-b118b.firebaseapp.com",
  projectId: "learning-management-syst-b118b",
  storageBucket: "learning-management-syst-b118b.firebasestorage.app",
  messagingSenderId: "470799046515",
  appId: "1:470799046515:web:310b2ddd0182c564619706",
  measurementId: "G-TGFQPKJ40N",
};

firebase?.initializeApp(firebaseConfig)


// Retrieve firebase messaging
const messaging = firebase.messaging();

self.addEventListener('install', function (event) {
  // console.log('Hello world from the Service Worker :call_me_hand:');
});

// Handle background messages
self.addEventListener('push', function (event) {
  const payload = event.data.json();
  // console.log('Push event received:', payload);
  const notificationTitle = payload.data.title;
  const notificationOptions = {
    body: payload.data.title,
    icon: payload.data.image ? payload.data.image : null,
  };

  event.waitUntil(
    self.registration.showNotification(notificationTitle, notificationOptions)
  );
});