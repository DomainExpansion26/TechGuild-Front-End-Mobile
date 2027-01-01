type Listener = () => void;

const authExpiredListeners = new Set<Listener>();

export const sessionEvents = {
  onAuthExpired(listener: Listener): () => void {
    authExpiredListeners.add(listener);
    return () => {
      authExpiredListeners.delete(listener);
    };
  },

  emitAuthExpired(): void {
    authExpiredListeners.forEach((listener) => {
      try {
        listener();
      } catch {
        // Prevent one listener from breaking others
      }
    });
  },
};
