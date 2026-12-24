import { ref, watch } from 'vue';
import { useAuth } from '@/composables/useAuth/useAuth';
import { setPokemonSaved, subscribeSavedPokemon } from '@/services/savedPokemon/savedPokemon';
import type { SavedPokemonAction } from '@/common/types/pokemon';
import type { IndexStatus } from '@/common/types/status';

export const useSavedPokemon = () => {
  const { user, isReady } = useAuth();
  const savedIds = ref(new Set<number>());
  const pendingIds = ref(new Set<number>());
  const status = ref<IndexStatus>('idle');
  const writeError = ref(false);
  const lastAction = ref<SavedPokemonAction | null>(null);
  const retryVersion = ref(0);
  let generation = 0;

  watch(
    [() => user.value?.uid, retryVersion],
    ([uid], _previous, onCleanup) => {
      const current = ++generation;
      savedIds.value = new Set();
      pendingIds.value = new Set();
      writeError.value = false;
      lastAction.value = null;
      status.value = uid ? 'loading' : 'idle';
      onCleanup(() => {
        generation++;
      });
      if (!uid) return;

      try {
        const unsubscribe = subscribeSavedPokemon(
          uid,
          ids => {
            if (generation !== current) return;
            savedIds.value = ids;
            status.value = 'ready';
          },
          () => {
            if (generation !== current) return;
            savedIds.value = new Set();
            status.value = 'error';
          }
        );
        onCleanup(() => {
          generation++;
          unsubscribe();
        });
      } catch {
        if (generation === current) status.value = 'error';
      }
    },
    { immediate: true, flush: 'sync' }
  );

  const toggle = async (id: number) => {
    const uid = user.value?.uid;
    if (!uid || status.value !== 'ready' || pendingIds.value.has(id)) return;
    const current = generation;
    const next = !savedIds.value.has(id);
    pendingIds.value = new Set([...pendingIds.value, id]);
    writeError.value = false;
    lastAction.value = null;
    try {
      await setPokemonSaved(uid, id, next);
      if (generation === current) lastAction.value = { id, saved: next };
    } catch {
      if (generation === current) writeError.value = true;
    } finally {
      if (generation === current) {
        const pending = new Set(pendingIds.value);
        pending.delete(id);
        pendingIds.value = pending;
      }
    }
  };

  return {
    user,
    isReady,
    savedIds,
    pendingIds,
    status,
    writeError,
    lastAction,
    clearWriteError: () => (writeError.value = false),
    clearLastAction: () => (lastAction.value = null),
    toggle,
    retry: () => retryVersion.value++,
  };
};
