import type { Tree } from '@/lib/types';


// Returns the nodes from the root to the target, or an empty array if it is not found.
export function getPath(tree: Tree, nodeId: string): Tree[] {
  if (tree.node_id === nodeId) {
    return [tree];
  }

  for (const child of tree.children) {
    const path = getPath(child, nodeId);
    if (path.length > 0) {
      return [tree, ...path];
    }
  }

  return [];
}

export function findNode(tree: Tree, nodeId: string): Tree | undefined {
  return getPath(tree, nodeId).at(-1);
}

export function findParent(tree: Tree, nodeId: string): Tree | undefined {
  return getPath(tree, nodeId).at(-2);
}

export function getMoveTargets(tree: Tree, currentNodeId: string): { node_id: string, label: string }[] {
  // exclude the current subtree to prevent moving a node beneath itself.
  if (tree.node_id === currentNodeId) {
    return [];
  }

  const childTargets = tree.children
    .flatMap((child) => getMoveTargets(child, currentNodeId))
    .map((target) => ({ ...target, label: `${tree.label} / ${target.label}` }));

  return [{ node_id: tree.node_id, label: tree.label }, ...childTargets];
}
