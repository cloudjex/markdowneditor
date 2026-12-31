import "highlight.js/styles/github-dark.css";
import "@/features/editor/preview.css";

import { Box } from "@mui/material";
import { Children, isValidElement, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import rehypeAutoLinkHeading from "rehype-autolink-headings";
import rehypeHighlight from "rehype-highlight";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";
import remarkEmoji from "remark-emoji";
import remarkGmf from "remark-gfm";

function getText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(getText).join("");
  }

  if (isValidElement<{ children?: ReactNode }>(node)) {
    return getText(node.props.children);
  }

  return "";
}

function getAdmonitionKind(children: ReactNode): "note" | "warning" | null {
  const text = getText(children).trim();
  if (text.startsWith("[!NOTE]")) {
    return "note";
  }
  if (text.startsWith("[!WARNING]")) {
    return "warning";
  }
  return null;
}

function removeAdmonitionMarker(children: ReactNode): ReactNode {
  return Children.map(children, (child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) {
      return child;
    }

    const text = getText(child.props.children).trim();
    if (text === "[!NOTE]" || text === "[!WARNING]") {
      return null;
    }

    return child;
  });
}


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
          rehypeRaw,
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
          blockquote: (blockquoteProps) => {
            const kind = getAdmonitionKind(blockquoteProps.children);
            if (!kind) {
              return <blockquote>{blockquoteProps.children}</blockquote>;
            }

            return (
              <blockquote className={`markdown-admonition markdown-admonition-${kind}`}>
                {removeAdmonitionMarker(blockquoteProps.children)}
              </blockquote>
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
