/*
 * Saves a sign-up to the "waitlist" collection in Firestore.
 *
 * Firebase is only loaded when someone presses "Let us know",
 * so people who are just visiting never contact it.
 */
const FIREBASE = 'https://www.gstatic.com/firebasejs/10.13.0';

// These values are meant to be public. What people can do is limited by firestore.rules.
const CONFIG = {
  apiKey: 'AIzaSyA_GV-c1KhwK9_oSWtBNP0aE8ooG58x8Lo',
  authDomain: 'my-lumicue.firebaseapp.com',
  projectId: 'my-lumicue',
  storageBucket: 'my-lumicue.firebasestorage.app',
  messagingSenderId: '106863139505',
  appId: '1:106863139505:web:4f4bef34c27633dfb9a090',
};

let database = null; // connected once, then reused if someone has to try again

async function connect() {
  const [{ initializeApp }, firestore] = await Promise.all([
    import(`${FIREBASE}/firebase-app.js`),
    import(`${FIREBASE}/firebase-firestore.js`),
  ]);
  return { firestore, db: firestore.getFirestore(initializeApp(CONFIG)) };
}

export async function saveSignup({ email, notes }) {
  database ??= await connect();
  const { firestore, db } = database;

  const signup = {
    // firestore.rules requires a name and a role. We no longer ask for them, so these never change.
    name: 'Not asked',
    role: 'other',
    email: email.toLowerCase().slice(0, 200),
    createdAt: firestore.serverTimestamp(),
  };
  if (notes) signup.notes = notes.slice(0, 1000);
  await firestore.addDoc(firestore.collection(db, 'waitlist'), signup);
}
