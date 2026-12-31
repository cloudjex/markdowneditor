import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import { useState } from 'react';

import useTreeUpdate from '@/features/tree/use_tree_update';


interface Props {
  nodeId: string;
  currentLabel: string;
  text: string;
  /* eslint-disable no-unused-vars */
  onTextSaved: (nodeId: string, text: string) => void;
  onClose: () => void;
  /* eslint-enable no-unused-vars */
}

function RenamePageForm(props: Props) {
  const [label, setLabel] = useState(props.currentLabel);
  const [isInvalid, setIsInvalid] = useState(false);
  const { requestError, refreshFailed, updateTree } = useTreeUpdate();

  async function renamePage() {
    if (!label) {
      setIsInvalid(true);
      return;
    }

    // Renaming also sends the text, so it counts as saved.
    await updateTree(async (requests) => {
      const res = await requests.put(
        `/api/nodes/${props.nodeId}`,
        { text: props.text, label: label }
      );
      if (res.ok) {
        props.onTextSaved(props.nodeId, props.text);
      }
      return res;
    }, props.onClose);
  }

  return (
    <>
      <DialogTitle>
        ラベル更新
      </DialogTitle>

      <DialogContent>
        <TextField
          label="ラベルを入力してください"
          variant="standard"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          sx={{ width: 300 }}
        />
      </DialogContent>

      {isInvalid && !label &&
        <Alert severity="error" sx={{ mx: 3 }}>
          ラベルを入力してください。
        </Alert>
      }
      {requestError && <Alert severity="error" sx={{ mx: 3 }}>{requestError}</Alert>}

      <DialogActions>
        <Button autoFocus disabled={refreshFailed} onClick={renamePage}>
          OK
        </Button>
      </DialogActions>
    </>
  );
}

function RenamePageDialog(props: Props & { open: boolean }) {
  const { open, ...formProps } = props;

  return (
    <Dialog onClose={props.onClose} open={open}>
      <RenamePageForm {...formProps} />
    </Dialog>
  );
}

export default RenamePageDialog;
