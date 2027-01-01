import FeedbackOutlinedIcon from "@mui/icons-material/FeedbackOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import LightbulbOutlinedIcon from "@mui/icons-material/LightbulbOutlined";
import ReportGmailerrorredOutlinedIcon from "@mui/icons-material/ReportGmailerrorredOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import { Children, cloneElement, type ComponentProps, isValidElement, type ReactNode } from "react";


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

export default function AdmonitionBlockquote(blockquoteProps: ComponentProps<"blockquote">) {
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
}
