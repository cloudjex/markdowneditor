import "easymde/dist/easymde.min.css";
import "@/features/editor/editor.css";

import { Alert, Box, Snackbar } from "@mui/material";
import type EasyMDE from "easymde";
import type { Options } from "easymde";
import { useCallback, useMemo, useRef, useState } from "react";
import SimpleMde from "react-simplemde-editor";

import EditorHeader from "@/features/editor/editor_actions";
import EditorToolbar from "@/features/editor/editor_toolbar";
import Preview from "@/features/editor/preview";
import useNodeText from "@/features/editor/use_node_text";
import Breadcrumb from "@/features/tree/breadcrumbs";
import type { Tree } from "@/lib/types";


function Editor(props: { tree: Tree, nodeId: string }) {
  const node = useNodeText(props.tree, props.nodeId);
  const [isPreview, setIsPreview] = useState(false);
  const [previewNodeId, setPreviewNodeId] = useState(props.nodeId);
  const editorRef = useRef<EasyMDE | null>(null);

  // Go back to edit mode when the page changes.
  if (previewNodeId !== props.nodeId) {
    setPreviewNodeId(props.nodeId);
    setIsPreview(false);
  }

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

  if (node.loadError) {
    return <Alert severity="error">ページを読み込めませんでした。</Alert>;
  }

  return (
    <>
      <Box display="flex" flexWrap="wrap" alignItems="center" justifyContent="space-between" gap={1} mb={1.5}>
        <Breadcrumb tree={props.tree} nodeId={props.nodeId} />
        <EditorHeader
          tree={props.tree}
          nodeId={props.nodeId}
          text={node.text}
          isPreview={isPreview}
          onPreviewChange={setIsPreview}
          saveStatus={node.saveStatus}
          onSave={node.save}
          onTextSaved={node.markSaved}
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
          {node.isLoaded &&
            <SimpleMde
              value={node.text}
              onChange={node.setText}
              options={options}
              getMdeInstance={getMdeInstance}
            />
          }
        </Box>
      </Box>
      {isPreview && <Preview text={node.text} />}

      <Snackbar open={node.saveError} autoHideDuration={6000} onClose={node.clearSaveError}>
        <Alert severity="error" onClose={node.clearSaveError}>
          保存できませんでした。もう一度お試しください。
        </Alert>
      </Snackbar>
    </>
  );
}

export default Editor;
