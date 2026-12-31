import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "@mui/material";
import { useState } from 'react';


interface Props {
  title: string;
  message: string;
  disabled?: boolean;
  // Returns an error message to show, or nothing when the deletion succeeded.
  onConfirm: () => Promise<string | void>;
  onClose: () => void;
}

function ConfirmDelete(props: Props) {
  const [error, setError] = useState("");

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
        <Button color="error" autoFocus onClick={confirm} disabled={props.disabled}>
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
      <ConfirmDelete {...contentProps} />
    </Dialog>
  );
}

export default ConfirmDeleteDialog;
