// Konfigurasi Firebase KHUSUS PENGUJIAN.
// Buat project Firebase terpisah, lalu isi nilai dari Firebase Console > Project settings.
// Jangan gunakan project uns-fleet-service atau kredensial produksi.
export const firebaseConfig = {
    apiKey: "REPLACE_WITH_TEST_API_KEY",
    authDomain: "REPLACE_WITH_TEST_PROJECT_ID.firebaseapp.com",
    databaseURL: "https://REPLACE_WITH_TEST_PROJECT_ID-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "REPLACE_WITH_TEST_PROJECT_ID",
    storageBucket: "REPLACE_WITH_TEST_PROJECT_ID.firebasestorage.app",
    messagingSenderId: "REPLACE_WITH_TEST_MESSAGING_SENDER_ID",
    appId: "REPLACE_WITH_TEST_APP_ID"
};
