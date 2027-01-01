import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { IconButton, Tooltip } from "@mui/material";
import { type ComponentProps, isValidElement, type ReactNode, useState } from "react";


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


export default function CodeBlock(props: ComponentProps<"pre"> & { node?: unknown }) {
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

