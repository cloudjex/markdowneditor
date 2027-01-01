import { Box, Button, Chip, ToggleButton, ToggleButtonGroup } from '@mui/material';


const SAVE_STATUS = {
  saved: { label: "保存済み", color: "success" },
  unsaved: { label: "未保存", color: "warning" },
  saving: { label: "保存中…", color: "default" },
} as const;

function EditorHeader(props: {
  isPreview: boolean,
  saveStatus: keyof typeof SAVE_STATUS | null,
  /* eslint-disable no-unused-vars */
  onPreviewChange: (isPreview: boolean) => void,
  onSave: () => void,
  /* eslint-enable no-unused-vars */
}) {
  return (
    <Box
      display="flex"
      alignItems="center"
      gap={1}
      ml="auto"
    >
      {props.saveStatus &&
        <Chip
          role="status"
          size="small"
          variant="outlined"
          label={SAVE_STATUS[props.saveStatus].label}
          color={SAVE_STATUS[props.saveStatus].color}
        />
      }

      <ToggleButtonGroup
        exclusive
        size="small"
        value={props.isPreview ? "preview" : "edit"}
        onChange={(_, value) => {
          // value is null when the selected button is clicked again.
          if (value) props.onPreviewChange(value === "preview");
        }}
      >
        <ToggleButton value="edit" sx={{ py: 0.5 }}>編集</ToggleButton>
        <ToggleButton value="preview" sx={{ py: 0.5 }}>プレビュー</ToggleButton>
      </ToggleButtonGroup>

      <Button
        variant='contained'
        size='small'
        disableElevation
        disabled={!props.saveStatus || props.saveStatus === "saving"}
        onClick={props.onSave}
        title="Ctrl+S"
      >
        保存
      </Button>
    </Box>
  );
}

export default EditorHeader;
