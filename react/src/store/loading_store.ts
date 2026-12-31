import { create } from "zustand";


interface LoadingState {
  loadingStack: number;

  /* eslint-disable no-unused-vars */
  setLoading: (loading: boolean) => void;
}

// Not persisted: a reload during a request would leave the spinner on forever.
const loadingState = create<LoadingState>()((set) => ({
  loadingStack: 0,

  setLoading: (loading: boolean) => {
    set((state) => {
      // count overlapping operations so one completion does not hide another.
      const stack = loading
        ? state.loadingStack + 1
        : state.loadingStack - 1;

      return { loadingStack: stack };
    });
  },
}));

// Shows the spinner while the task runs, even if the task throws.
export async function withLoading<T>(task: () => Promise<T>): Promise<T> {
  const { setLoading } = loadingState.getState();
  setLoading(true);
  try {
    return await task();
  } finally {
    setLoading(false);
  }
}

export default loadingState;
