import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, IconButton, InputAdornment, TextField, Tooltip } from "@mui/material";
import { useState } from 'react';


interface Props {
  title: string;
  message: string;
  disabled?: boolean;
  confirmationText?: string;
  // Returns an error message to show, or nothing when the deletion succeeded.
  onConfirm: () => Promise<string | void>;
  onClose: () => void;
}

function ConfirmDelete(props: Props) {
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [copied, setCopied] = useState(false);

  async function copyConfirmationText() {
    if (!props.confirmationText) {
      return;
    }

    try {
      await navigator.clipboard.writeText(props.confirmationText);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  async function confirm() {
    setError("");
    setError(await props.onConfirm() ?? "");
  }

  return (
    <>
      <DialogTitle>
        {props.title}
      </DialogTitle>

      <DialogContent>
        <DialogContentText>
          {props.message}
        </DialogContentText>

        {props.confirmationText && (
          <>
            <TextField
              fullWidth
              margin="normal"
              label="確認文言"
              value={props.confirmationText}
              slotProps={{
                input: {
                  readOnly: true,
                  endAdornment: (
                    <InputAdornment position="end">
                      <Tooltip title={copied ? "コピーしました" : "確認文言をコピー"}>
                        <IconButton
                          aria-label="確認文言をコピー"
                          onClick={copyConfirmationText}
                          edge="end"
                        >
                          <ContentCopyIcon />
                        </IconButton>
                      </Tooltip>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <TextField
              autoFocus
              fullWidth
              margin="normal"
              label={`確認のため「${props.confirmationText}」と入力してください`}
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
            />
          </>
        )}

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={props.onClose}>
          キャンセル
        </Button>
        <Button
          color="error"
          onClick={confirm}
          disabled={props.disabled || Boolean(props.confirmationText && confirmation !== props.confirmationText)}
        >
          削除
        </Button>
      </DialogActions>
    </>
  );
}

function ConfirmDeleteDialog(props: Props & { open: boolean }) {
  const { open, ...contentProps } = props;

  return (
    <Dialog open={open} onClose={props.onClose}>
      <ConfirmDelete key={open ? "open" : "closed"} {...contentProps} />
    </Dialog>
  );
}

export default ConfirmDeleteDialog;
