import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { deleteApp, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  getAuth,
  signOut,
  type Auth,
} from 'firebase/auth';
import {
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  setDoc,
  terminate,
  type Firestore,
} from 'firebase/firestore';

const enabled = Boolean(
  process.env.FIRESTORE_EMULATOR_HOST && process.env.FIREBASE_AUTH_EMULATOR_HOST
);
const emulatorDescribe = enabled ? describe : describe.skip;

emulatorDescribe('Firestore owner rules (emulators)', () => {
  const apps: FirebaseApp[] = [];
  const databases: Firestore[] = [];
  let aliceAuth: Auth;
  let bobAuth: Auth;
  let alice: Firestore;
  let bob: Firestore;
  let uid: string;

  beforeAll(async () => {
    const [host, port] = process.env.FIRESTORE_EMULATOR_HOST!.split(':');
    const makeClient = (name: string) => {
      const app = initializeApp({ projectId: 'demo-pokepedia', apiKey: 'fake-api-key' }, name);
      apps.push(app);
      const auth = getAuth(app);
      connectAuthEmulator(auth, `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}`, {
        disableWarnings: true,
      });
      const db = getFirestore(app);
      connectFirestoreEmulator(db, host, Number(port));
      databases.push(db);
      return { auth, db };
    };
    const first = makeClient('rules-alice');
    const second = makeClient('rules-bob');
    aliceAuth = first.auth;
    alice = first.db;
    bobAuth = second.auth;
    bob = second.db;
    const unique = Date.now();
    uid = (
      await createUserWithEmailAndPassword(aliceAuth, `alice-${unique}@example.test`, 'password123')
    ).user.uid;
    await createUserWithEmailAndPassword(bobAuth, `bob-${unique}@example.test`, 'password123');
  }, 30000);

  afterAll(async () => {
    await Promise.all(databases.map(db => terminate(db)));
    await Promise.all(apps.map(app => deleteApp(app)));
  });

  it('allows the owner to create, read, list and delete their saved Pokemon', async () => {
    const entry = doc(alice, 'users', uid, 'savedPokemon', '25');
    await setDoc(entry, {});
    expect((await getDoc(entry)).exists()).toBe(true);
    expect((await getDocs(collection(alice, 'users', uid, 'savedPokemon'))).size).toBe(1);
    await deleteDoc(entry);
    expect((await getDoc(entry)).exists()).toBe(false);
  });

  it('rejects other users, guests, invalid data and unrelated paths', async () => {
    const ownerEntry = doc(alice, 'users', uid, 'savedPokemon', '1');
    await setDoc(ownerEntry, {});
    await expect(getDoc(doc(bob, 'users', uid, 'savedPokemon', '1'))).rejects.toThrow();
    await expect(getDocs(collection(bob, 'users', uid, 'savedPokemon'))).rejects.toThrow();
    await expect(setDoc(doc(bob, 'users', uid, 'savedPokemon', '2'), {})).rejects.toThrow();
    await expect(deleteDoc(doc(bob, 'users', uid, 'savedPokemon', '1'))).rejects.toThrow();
    await expect(setDoc(doc(alice, 'users', uid, 'savedPokemon', '01'), {})).rejects.toThrow();
    await expect(setDoc(ownerEntry, { extra: true })).rejects.toThrow();
    await expect(setDoc(doc(alice, 'users', uid), {})).rejects.toThrow();
    await signOut(aliceAuth);
    await expect(getDoc(ownerEntry)).rejects.toThrow();
    await expect(setDoc(ownerEntry, {})).rejects.toThrow();
    await expect(deleteDoc(ownerEntry)).rejects.toThrow();
  });
});
