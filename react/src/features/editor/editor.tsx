import "easymde/dist/easymde.min.css";
import "@/features/editor/editor.css";

import { Alert, Box, Snackbar } from "@mui/material";
import type EasyMDE from "easymde";
import type { Options } from "easymde";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import SimpleMde from "react-simplemde-editor";

import EditorHeader from "@/features/editor/editor_actions";
import EditorToolbar from "@/features/editor/editor_toolbar";
import Preview from "@/features/editor/preview";
import Breadcrumb from "@/features/tree/breadcrumbs";
import RequestHandler from "@/lib/request_handler";
import TreeHandler from "@/lib/tree_handler";
import type { Node, Tree } from "@/lib/types";
import loadingState from "@/store/loading_store";
import userStore from '@/store/user_store';


function Editor(props: { tree: Tree, nodeId: string }) {
  const { idToken } = userStore();
  const { setLoading } = loadingState();
  const [markdownValue, setMarkdownValue] = useState("");
  const [loadError, setLoadError] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  const [saved, setSaved] = useState<{ nodeId: string, text: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const editorRef = useRef<EasyMDE | null>(null);

  // Saving stays disabled until the text on screen belongs to the current page.
  const isLoaded = saved?.nodeId === props.nodeId;
  const saveStatus = !isLoaded ? null
    : isSaving ? "saving"
      : markdownValue === saved.text ? "saved" : "unsaved";

  const requests = new RequestHandler(idToken);

  useEffect(() => {
    let active = true;

    const fetchNode = async () => {
      setLoading(true);
      setLoadError(false);
      setIsPreview(false);
      setSaved(null);

      try {
        const res = await requests.get<Node>(
          `/api/nodes/${props.nodeId}`,
        );
        if (!active) return;
        if (!res.ok) {
          throw new Error("node request failed");
        }
        // The editor normalizes line breaks, so compare with the same form.
        const text = res.body.text.replace(/\r\n?/g, "\n");
        setMarkdownValue(text);
        setSaved({ nodeId: props.nodeId, text });

      } catch (error) {
        if (active) {
          console.error("node loading error", error);
          setLoadError(true);
        }

      } finally {
        setLoading(false);
      }
    };

    fetchNode();
    return () => { active = false; };
  }, [props.nodeId]);

  const options: Options = useMemo(() => ({
    spellChecker: false,
    placeholder: "Markdownで入力",
    lineNumbers: false,
    sideBySideFullscreen: false,
    toolbar: false,
    status: false,
  }), []);

  const getMdeInstance = useCallback((instance: EasyMDE) => {
    editorRef.current = instance;
    // The autofocus option of SimpleMde moves the cursor to the end, so focus here to stay at the top.
    instance.codemirror.focus();
  }, []);

  // A request can finish after the user moved to another page, so match by node id.
  function markSaved(nodeId: string, text: string) {
    setSaved((current) => current?.nodeId === nodeId ? { nodeId, text } : current);
  }

  async function save() {
    if (!isLoaded || isSaving) return;
    const nodeId = props.nodeId;
    const text = markdownValue;
    setIsSaving(true);
    setSaveError(false);

    try {
      const label = new TreeHandler(props.tree).getNode(nodeId)?.label;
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

  if (loadError) {
    return <Alert severity="error">ページを読み込めませんでした。</Alert>;

  }else {
    return (
      <>
        <Box display="flex" flexWrap="wrap" alignItems="center" justifyContent="space-between" gap={1} mb={1.5}>
          <Breadcrumb tree={props.tree} nodeId={props.nodeId} />
          <EditorHeader
            tree={props.tree}
            nodeId={props.nodeId}
            text={markdownValue}
            isPreview={isPreview}
            onPreviewChange={setIsPreview}
            saveStatus={saveStatus}
            onSave={save}
            onTextSaved={markSaved}
          />
        </Box>

        {/* Keep the editor mounted to preserve its cursor and undo history. */}
        <Box
          display={isPreview ? "none" : "flex"}
          flexDirection="column"
          flex={1}
          minHeight={0}
          border="1px solid"
          borderColor="divider"
          borderRadius={2}
          overflow="hidden"
        >
          <EditorToolbar editorRef={editorRef} />
          <Box className="editor-body" flex={1} minHeight={0}>
            {isLoaded &&
              <SimpleMde
                value={markdownValue}
                onChange={setMarkdownValue}
                options={options}
                getMdeInstance={getMdeInstance}
              />
            }
          </Box>
        </Box>
        {isPreview && <Preview text={markdownValue} />}

        <Snackbar open={saveError} autoHideDuration={6000} onClose={() => setSaveError(false)}>
          <Alert severity="error" onClose={() => setSaveError(false)}>
            保存できませんでした。もう一度お試しください。
          </Alert>
        </Snackbar>
      </>
    );
  };
};

export default Editor;
