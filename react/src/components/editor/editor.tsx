import "easymde/dist/easymde.min.css";
import "@/css/editor.css";

import { Alert, Box } from "@mui/material";
import type { Options } from "easymde";
import { useEffect, useMemo, useState } from "react";
import SimpleMde from "react-simplemde-editor";

import Breadcrumb from "@/components/editor/breadcrumbs";
import EditorHeader from "@/components/editor/editor_header";
import Preview from "@/components/editor/preview";
import RequestHandler from "@/lib/request_handler";
import type { Node, Tree } from "@/lib/types";
import loadingState from "@/store/loading_store";
import userStore from '@/store/user_store';


function Editor(props: { tree: Tree, nodeId: string }) {
  const { idToken } = userStore();
  const { setLoading } = loadingState();
  const [markdownValue, setMarkdownValue] = useState("");
  const [loadError, setLoadError] = useState(false);
  const [isPreview, setIsPreview] = useState(false);

  const requests = new RequestHandler(idToken);

  useEffect(() => {
    let active = true;

    const fetchNode = async () => {
      setLoading(true);
      setLoadError(false);
      setIsPreview(false);

      try {
        const res = await requests.get<Node>(
          `/api/nodes/${props.nodeId}`,
        );
        if (!active) return;
        if (!res.ok) {
          throw new Error("node request failed");
        }
        setMarkdownValue(res.body.text);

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
    autofocus: true,
    placeholder: "",
    lineNumbers: true,
    sideBySideFullscreen: false,
    toolbar: false
  }), []);

  if (loadError) {
    return <Alert severity="error">ページを読み込めませんでした。</Alert>;

  }else {
    return (
      <>
        <Box display="flex" justifyContent="space-between">
          <Breadcrumb tree={props.tree} nodeId={props.nodeId} />
          <EditorHeader
            tree={props.tree}
            nodeId={props.nodeId}
            text={markdownValue}
            isPreview={isPreview}
            onTogglePreview={() => setIsPreview(!isPreview)}
          />
        </Box>

        {/* Keep the editor mounted to preserve its cursor and undo history. */}
        <Box display={isPreview ? "none" : "block"}>
          <SimpleMde
            value={markdownValue}
            onChange={setMarkdownValue}
            options={options}
          />
        </Box>
        {isPreview && <Preview text={markdownValue} />}
      </>
    );
  };
};

export default Editor;
