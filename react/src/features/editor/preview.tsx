import "highlight.js/styles/github-dark.css";
import "@/features/editor/preview.css";

import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import FeedbackOutlinedIcon from "@mui/icons-material/FeedbackOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import LightbulbOutlinedIcon from "@mui/icons-material/LightbulbOutlined";
import ReportGmailerrorredOutlinedIcon from "@mui/icons-material/ReportGmailerrorredOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import { Box, IconButton, Tooltip } from "@mui/material";
import { Children, cloneElement, isValidElement, type ComponentProps, type ReactNode, useState } from "react";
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

type AdmonitionKind = "note" | "tip" | "important" | "warning" | "caution";

const ADMONITIONS = {
  note: { title: "Note", icon: InfoOutlinedIcon },
  tip: { title: "Tip", icon: LightbulbOutlinedIcon },
  important: { title: "Important", icon: FeedbackOutlinedIcon },
  warning: { title: "Warning", icon: WarningAmberOutlinedIcon },
  caution: { title: "Caution", icon: ReportGmailerrorredOutlinedIcon },
} satisfies Record<AdmonitionKind, { title: string; icon: typeof InfoOutlinedIcon }>;

function parseAdmonition(children: ReactNode): { kind: AdmonitionKind; children: ReactNode } | null {
  const blocks = Children.toArray(children);
  const index = blocks.findIndex((child) => typeof child !== "string" || child.trim() !== "");
  const paragraph = blocks[index];
  if (!isValidElement<{ children?: ReactNode }>(paragraph) || paragraph.type !== "p") {
    return null;
  }

  const content = Children.toArray(paragraph.props.children);
  if (typeof content[0] !== "string") {
    return null;
  }

  const match = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:[ \t]*\r?\n|[ \t]*$)/.exec(content[0]);
  if (!match) {
    return null;
  }

  const hasLineBreak = match[0].includes("\n");
  const next = content[1];
  const hasBreakElement = isValidElement(next) && next.type === "br";
  if (!hasLineBreak && content.length > 1 && !hasBreakElement) {
    return null;
  }

  content[0] = content[0].slice(match[0].length);
  if (!hasLineBreak && hasBreakElement) {
    content.splice(1, 1);
  }
  if (content.length === 1 && content[0] === "") {
    blocks.splice(index, 1);
  } else {
    blocks[index] = cloneElement(paragraph, undefined, ...content);
  }

  return { kind: match[1].toLowerCase() as AdmonitionKind, children: blocks };
}

function CodeBlock(props: ComponentProps<"pre"> & { node?: unknown }) {
  const [copied, setCopied] = useState(false);
  const preProps = { ...props };
  delete preProps.node;

  async function copyCode() {
    const code = getText(props.children).replace(/\n$/, "");

    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <pre {...preProps}>
      <Tooltip title={copied ? "コピーしました" : "コードをコピー"}>
        <IconButton
          aria-label="コードをコピー"
          className="code-copy-button"
          onClick={copyCode}
          size="small"
        >
          <ContentCopyIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      {props.children}
    </pre>
  );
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
          pre: (preProps) => <CodeBlock {...preProps} />,
          blockquote: (blockquoteProps) => {
            const admonition = parseAdmonition(blockquoteProps.children);
            if (!admonition) {
              return <blockquote>{blockquoteProps.children}</blockquote>;
            }

            const { title, icon: AdmonitionIcon } = ADMONITIONS[admonition.kind];
            return (
              <blockquote className={`markdown-admonition markdown-admonition-${admonition.kind}`}>
                <div className="markdown-admonition-title">
                  <AdmonitionIcon />
                  {title}
                </div>
                {admonition.children}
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
