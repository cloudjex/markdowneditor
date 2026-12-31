import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { Group, Tree } from "@/lib/types";


interface UserState {
  email: string;
  idToken: string;
  groups: Group[];
  tree: Tree;

  /* eslint-disable no-unused-vars */
  setEmail: (email: string) => void;
  setIdToken: (idToken: string) => void;
  setGroups: (groups: Group[]) => void;
  setTree: (tree: Tree) => void;

  resetUserState: () => void;
}

const userStore = create<UserState>()(
  persist((set) => ({
    email: "",
    idToken: "",
    groups: [],
    tree: { children: [], node_id: "", label: "" },

    setEmail: (email: string): void => { set({ email }); },
    setIdToken: (idToken: string): void => { set({ idToken: idToken }); },
    setGroups: (groups: Group[]): void => { set({ groups: groups }); },
    setTree: (tree: Tree): void => { set({ tree: tree }); },

    resetUserState: () => set({
      email: "",
      idToken: "",
      groups: [],
      tree: { children: [], node_id: "", label: "" },
    }),
  }),
    {
      name: "user-store",
      version: 1,
      // Drop the note text that older versions saved in localStorage.
      migrate: (state) => {
        delete (state as Record<string, unknown>).previewText;
        return state as UserState;
      },
    }
  )
);

export default userStore;
