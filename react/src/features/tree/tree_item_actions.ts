import { createContext } from "react";

import type { CurrentEditorNodeRef } from "@/features/editor/use_node_text";
import type { Tree } from "@/lib/types";


export interface TreeItemActions {
  rootNodeId: string;
  tree: Tree;
  currentEditorNodeRef: CurrentEditorNodeRef;
  openMenuNodeId: string | null;
  /* eslint-disable no-unused-vars */
  onCreate: (nodeId: string) => void;
  onDelete: (nodeId: string) => void;
  onRename: (nodeId: string, text: string) => void;
  onMove: (nodeId: string) => void;
  onMenuOpen: (nodeId: string) => void;
  onMenuClose: (nodeId: string) => void;
  /* eslint-enable no-unused-vars */
}

export const TreeItemActionsContext = createContext<TreeItemActions | null>(null);
