import CodeIcon from "@mui/icons-material/Code";
import FormatBoldIcon from "@mui/icons-material/FormatBold";
import FormatItalicIcon from "@mui/icons-material/FormatItalic";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import FormatListNumberedIcon from "@mui/icons-material/FormatListNumbered";
import FormatQuoteIcon from "@mui/icons-material/FormatQuote";
import FormatStrikethroughIcon from "@mui/icons-material/FormatStrikethrough";
import LinkIcon from "@mui/icons-material/Link";
import TableChartOutlinedIcon from "@mui/icons-material/TableChartOutlined";
import TitleIcon from "@mui/icons-material/Title";
import { Box, IconButton, Tooltip } from "@mui/material";
import EasyMDE from "easymde";
import type { RefObject } from "react";


const ACTIONS = [
  { label: "見出し", icon: <TitleIcon />, run: EasyMDE.toggleHeadingSmaller },
  { label: "太字", icon: <FormatBoldIcon />, run: EasyMDE.toggleBold },
  { label: "斜体", icon: <FormatItalicIcon />, run: EasyMDE.toggleItalic },
  { label: "取り消し線", icon: <FormatStrikethroughIcon />, run: EasyMDE.toggleStrikethrough },
  { label: "箇条書き", icon: <FormatListBulletedIcon />, run: EasyMDE.toggleUnorderedList },
  { label: "番号付きリスト", icon: <FormatListNumberedIcon />, run: EasyMDE.toggleOrderedList },
  { label: "引用", icon: <FormatQuoteIcon />, run: EasyMDE.toggleBlockquote },
  { label: "コード", icon: <CodeIcon />, run: EasyMDE.toggleCodeBlock },
  { label: "リンク", icon: <LinkIcon />, run: EasyMDE.drawLink },
  { label: "表", icon: <TableChartOutlinedIcon />, run: EasyMDE.drawTable },
];

function EditorToolbar(props: { editorRef: RefObject<EasyMDE | null> }) {
  return (
    <Box
      role="toolbar"
      aria-label="書式"
      sx={{
        display: "flex",
        flexShrink: 0,
        flexWrap: "wrap",
        px: 1,
        py: 0.5,
        borderBottom: "1px solid",
        borderColor: "divider",
        backgroundColor: "grey.50",
      }}
    >
      {ACTIONS.map((action) => (
        <Tooltip key={action.label} title={action.label}>
          <IconButton
            size="small"
            aria-label={action.label}
            onClick={() => {
              if (props.editorRef.current) {
                action.run(props.editorRef.current);
              }
            }}
          >
            {action.icon}
          </IconButton>
        </Tooltip>
      ))}
    </Box>
  );
}

export default EditorToolbar;
