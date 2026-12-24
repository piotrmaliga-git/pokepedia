import { beforeEach, describe, expect, it, vi } from 'vitest';
import { setPokemonSaved, subscribeSavedPokemon } from './savedPokemon';

const mocks = vi.hoisted(() => ({
  collection: vi.fn(() => 'collection'),
  doc: vi.fn(() => 'document'),
  onSnapshot: vi.fn(),
  setDoc: vi.fn(),
  deleteDoc: vi.fn(),
}));
vi.mock('@/services/firebase/firebase', () => ({ getFirebaseFirestore: () => 'db' }));
vi.mock('firebase/firestore', () => mocks);

describe('saved Pokemon Firestore service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('subscribes to the owner path and accepts only valid Pokemon IDs', () => {
    const changed = vi.fn();
    const error = vi.fn();
    subscribeSavedPokemon('alice', changed, error);
    expect(mocks.collection).toHaveBeenCalledWith('db', 'users', 'alice', 'savedPokemon');
    const next = mocks.onSnapshot.mock.calls[0][1] as (snapshot: unknown) => void;
    next({
      forEach: (fn: (entry: { id: string }) => void) =>
        ['1', '0', '01', 'x'].forEach(id => fn({ id })),
    });
    expect(changed).toHaveBeenCalledWith(new Set([1]));
    expect(mocks.onSnapshot.mock.calls[0][2]).toBe(error);
  });

  it('writes and removes an empty document under the owner path', async () => {
    await setPokemonSaved('alice', 25, true);
    expect(mocks.doc).toHaveBeenCalledWith('collection', '25');
    expect(mocks.setDoc).toHaveBeenCalledWith('document', {});
    await setPokemonSaved('bob', 25, false);
    expect(mocks.collection).toHaveBeenLastCalledWith('db', 'users', 'bob', 'savedPokemon');
    expect(mocks.deleteDoc).toHaveBeenCalledWith('document');
  });
});
