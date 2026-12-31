import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, TextField } from "@mui/material";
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
          <TextField
            autoFocus
            fullWidth
            margin="normal"
            label={`確認のため「${props.confirmationText}」と入力してください`}
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
          />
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
