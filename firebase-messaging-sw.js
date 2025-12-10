// firebase-messaging-sw.js

importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js');

const firebaseConfig = {
  apiKey: "AIzaSyCMmBCz6_1Hi3AdwYC9MeiI5mDokWKr57g",
  authDomain: "race-push-notif-dev.firebaseapp.com",
  projectId: "race-push-notif-dev",
  messagingSenderId: "353487390034",
  appId: "1:353487390034:web:9a1c4b5693f0387050e68b"
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

messaging.onBackgroundMessage(function(payload) {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);

  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/icon.png' // Optional
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
