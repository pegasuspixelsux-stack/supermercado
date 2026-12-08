import { getApp, getApps, initializeApp } from "firebase/app";

// La configuración web de Firebase es pública por diseño. Lo que protege los datos
// son Authentication y las reglas de seguridad (firestore.rules).
const firebaseConfig = {
  apiKey: "AIzaSyDC3cvNk47rJoYbJqE7PfanFiWQd6XxkDA",
  authDomain: "supermercado-7c1f9.firebaseapp.com",
  projectId: "supermercado-7c1f9",
  storageBucket: "supermercado-7c1f9.firebasestorage.app",
  messagingSenderId: "1062370681555",
  appId: "1:1062370681555:web:425afd9fd15fd4b450aa26",
};

/** La app todavía no la importa: los datos siguen en localStorage. */
export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
