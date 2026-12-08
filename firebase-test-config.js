// Firebase Emulator Suite only. This file contains no production credentials.
export const firebaseConfig = {
    apiKey: "demo-api-key",
    authDomain: "demo-uns-fleet-test.firebaseapp.com",
    databaseURL: "https://demo-uns-fleet-test-default-rtdb.firebaseio.com",
    projectId: "demo-uns-fleet-test",
    storageBucket: "demo-uns-fleet-test.appspot.com",
    messagingSenderId: "000000000000",
    appId: "1:000000000000:web:0000000000000000000000"
};

export const useFirebaseEmulators = true;
export const emulatorConfig = {
    host: "127.0.0.1",
    databasePort: 9000,
    authUrl: "http://127.0.0.1:9099"
};
