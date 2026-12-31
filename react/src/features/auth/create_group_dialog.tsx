import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from "@mui/material";
import { useState } from "react";

import RequestHandler from "@/lib/request_handler";
import type { Group } from "@/lib/types";
import { withLoading } from "@/store/loading_store";
import userStore from '@/store/user_store';


interface Props {
  /* eslint-disable no-unused-vars */
  onCreated: (group: Group) => void;
  onClose: () => void;
  /* eslint-enable no-unused-vars */
}

// Rendered inside the Dialog, so its state is discarded when the dialog closes.
function CreateGroupForm(props: Props) {
  const { idToken } = userStore();
  const [groupName, setGroupName] = useState("");
  const [error, setError] = useState("");

  async function createUserGroup() {
    const name = groupName.trim();
    if (!name) {
      setError("User Group名を入力してください。");
      return;
    }

    setError("");

    try {
      const res = await withLoading(() => new RequestHandler(idToken).post<Group>(
        `/api/groups`,
        { group_name: name }
      ));

      if (!res.ok) {
        setError("User Groupを作成できませんでした。入力内容を確認してください。");
        return;
      }

      props.onCreated(res.body);

    } catch (error) {
      console.error("create user group error", error);
      setError("User Groupを作成できませんでした。もう一度お試しください。");
    }
  }

  return (
    <>
      <DialogTitle>
        User Groupを作成
      </DialogTitle>

      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          margin="dense"
          label="User Group名"
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
        />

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
        <Button autoFocus onClick={createUserGroup}>
          作成して開く
        </Button>
      </DialogActions>
    </>
  );
}

function CreateGroupDialog(props: Props & { open: boolean }) {
  return (
    <Dialog onClose={props.onClose} open={props.open} fullWidth>
      <CreateGroupForm onCreated={props.onCreated} onClose={props.onClose} />
    </Dialog>
  );
}

export default CreateGroupDialog;
