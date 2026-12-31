import "highlight.js/styles/github-dark.css";
import "@/features/editor/preview.css";

import { Box } from "@mui/material";
import ReactMarkdown from "react-markdown";
import rehypeAutoLinkHeading from "rehype-autolink-headings";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import remarkEmoji from "remark-emoji";
import remarkGmf from "remark-gfm";


function Preview(props: { text: string }) {
  return (
    <Box
      id="preview"
      sx={(theme) => ({
        flex: 1,
        minHeight: 0,
        overflow: "auto",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        px: 5,
        py: 2,

        [theme.breakpoints.down("sm")]: {
          px: 2,
          py: 1,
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
        components={{
          // Leaving the page would discard unsaved text, so open links in a new tab.
          a: (anchorProps) => {
            const attributes = { ...anchorProps };
            delete attributes.node;
            const isAnchorLink = attributes.href?.startsWith("#");
            return (
              <a
                {...attributes}
                {...(isAnchorLink ? {} : { target: "_blank", rel: "noopener noreferrer" })}
              />
            );
          },
        }}
      >
        {props.text}
      </ReactMarkdown>
    </Box>
  );
}

export default Preview;
