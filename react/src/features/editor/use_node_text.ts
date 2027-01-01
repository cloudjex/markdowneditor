import { useEffect, useState } from "react";

import RequestHandler from "@/lib/request_handler";
import { findNode } from "@/lib/tree";
import type { Node, Tree } from "@/lib/types";
import { withLoading } from "@/store/loading_store";
import userStore from '@/store/user_store';


// Loads and saves the text of a page, including the Ctrl+S shortcut.
function useNodeText(tree: Tree, nodeId: string) {
  const { idToken } = userStore();
  const [text, setText] = useState("");
  const [loadError, setLoadError] = useState(false);
  const [saved, setSaved] = useState<{ nodeId: string, text: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const requests = new RequestHandler(idToken);

  // Saving stays disabled until the text on screen belongs to the current page.
  const isLoaded = saved?.nodeId === nodeId;
  const saveStatus = !isLoaded ? null
    : isSaving ? "saving"
      : text === saved.text ? "saved" : "unsaved";

  useEffect(() => {
    let active = true;

    const fetchNode = async () => {
      setLoadError(false);
      setSaved(null);

      try {
        const res = await withLoading(() => requests.get<Node>(`/api/nodes/${nodeId}`));
        if (!active) return;
        if (!res.ok) {
          throw new Error("node request failed");
        }
        // The editor normalizes line breaks, so compare with the same form.
        const loadedText = res.body.text.replace(/\r\n?/g, "\n");
        setText(loadedText);
        setSaved({ nodeId, text: loadedText });

      } catch (error) {
        if (active) {
          console.error("node loading error", error);
          setLoadError(true);
        }
      }
    };

    fetchNode();
    return () => { active = false; };
  }, [nodeId]);

  // A request can finish after the user moved to another page, so match by node id.
  function markSaved(savedNodeId: string, savedText: string) {
    setSaved((current) => current?.nodeId === savedNodeId ? { nodeId: savedNodeId, text: savedText } : current);
  }

  async function save() {
    if (!isLoaded || isSaving) return;
    setIsSaving(true);
    setSaveError(false);

    try {
      const label = findNode(tree, nodeId)?.label;
      const res = await requests.put(`/api/nodes/${nodeId}`, { text, label });
      if (!res.ok) {
        throw new Error("save request failed");
      }
      markSaved(nodeId, text);

    } catch (error) {
      console.error("node saving error", error);
      setSaveError(true);

    } finally {
      setIsSaving(false);
    }
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        save();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  return {
    text,
    setText,
    isLoaded,
    loadError,
    saveStatus,
    save,
    markSaved,
    saveError,
    clearSaveError: () => setSaveError(false),
  } as const;
}

export type NodeText = ReturnType<typeof useNodeText>;
export type CurrentEditorNode = Pick<NodeText, "text" | "isLoaded"> & {
  nodeId: string;
  markSaved?: NodeText["markSaved"];
};
export type CurrentEditorNodeRef = { current: CurrentEditorNode };

export default useNodeText;
