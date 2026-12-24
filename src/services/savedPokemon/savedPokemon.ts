import { collection, deleteDoc, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { getFirebaseFirestore } from '@/services/firebase/firebase';

const savedCollection = (uid: string) =>
  collection(getFirebaseFirestore(), 'users', uid, 'savedPokemon');

export const subscribeSavedPokemon = (
  uid: string,
  onChange: (ids: Set<number>) => void,
  onError: () => void
) =>
  onSnapshot(
    savedCollection(uid),
    snapshot => {
      const ids = new Set<number>();
      snapshot.forEach(entry => {
        if (/^[1-9]\d{0,5}$/.test(entry.id)) {
          ids.add(Number(entry.id));
        }
      });
      onChange(ids);
    },
    onError
  );

export const setPokemonSaved = (uid: string, id: number, saved: boolean): Promise<void> => {
  const reference = doc(savedCollection(uid), String(id));
  return saved ? setDoc(reference, {}) : deleteDoc(reference);
};
