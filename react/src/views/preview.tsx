import "highlight.js/styles/github-dark.css";
import "@/css/preview.css";

import { Alert, Box } from "@mui/material";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { useLocation, useParams } from "react-router-dom";
import rehypeAutoLinkHeading from "rehype-autolink-headings";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import remarkEmoji from "remark-emoji";
import remarkGmf from "remark-gfm";

import RequestHandler from "@/lib/request_handler";
import type { Node } from "@/lib/types";
import loadingState from "@/store/loading_store";
import userStore from "@/store/user_store";


function Preview() {
  const { idToken, previewText, setPreviewText } = userStore();
  const { setLoading } = loadingState();
  const [loadError, setLoadError] = useState(false);

  const requests = new RequestHandler(idToken);

  const location = useLocation();
  const nodeId = useParams<{ node_id: string }>().node_id || "";

  useEffect(() => {
    let active = true;

    async function fetchPreview() {
      // the special route previews the editor's unsaved text from the store.
      if (nodeId === "state") {
        setLoadError(false);
        return;
      }

      setLoading(true);
      setLoadError(false);

      try {
        const res = await requests.get<Node>(
          `/api/nodes/${nodeId}`,
        );
        if (!active) return;
        if (!res.ok) {
          throw new Error("preview request failed");
        }
        setPreviewText(res.body.text);

      } catch (error) {
        if (active) {
          console.error("preview loading error", error);
          setLoadError(true);
        }

      } finally {
        setLoading(false);
      }
    };

    fetchPreview();
    return () => { active = false; };
  }, [nodeId]);

  // retry anchor scrolling after the markdown has been rendered.
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace("#", "");
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [previewText, location.hash]);


  return (
    <>
      <title>プレビュー | cloudjex.com</title>

      {loadError && <Alert severity="error">プレビューを読み込めませんでした。</Alert>}
      <Box
        id="preview"
        sx={(theme) => ({
          border: "1px solid #ddd",
          borderRadius: 3,
          px: 5,
          py: 2,
          mx: 7,
          my: 5,

          [theme.breakpoints.down("sm")]: {
            border: 'none',
            px: 1,
            py: 1,
            mx: 1,
            my: 1,
          }
        })}
      >
        <ReactMarkdown
          rehypePlugins={[
            rehypeHighlight,
            rehypeSlug,
            [
              rehypeAutoLinkHeading, {
                behavior: "prepend", content: () => ({
                  type: "element",
                  tagName: "span",
                  properties: { className: ["heading-anchor"] },
                  children: [{ type: "text", value: "#" }],
                })
              }
            ],
          ]}
          remarkPlugins={[remarkGmf, remarkEmoji]}
        >
          {loadError ? "" : previewText}
        </ReactMarkdown>
      </Box >
    </>
  );
}

export default Preview;
