import { Alert, Button, Container, Dialog, DialogActions, DialogTitle, TextField } from "@mui/material";
import { useState } from 'react';

import useTreeUpdate from "@/features/tree/use_tree_update";
import { findNode } from "@/lib/tree";
import type { Tree } from "@/lib/types";


interface Props {
  tree: Tree;
  nodeId: string;
  onClose: () => void;
}

function CreatePageForm(props: Props) {
  const [label, setLabel] = useState("");
  const [isInvalid, setIsInvalid] = useState(false);
  const { requestError, refreshFailed, updateTree } = useTreeUpdate();

  async function createPage() {
    if (!label) {
      setIsInvalid(true);
      return;
    }

    await updateTree((requests) => requests.post(
      `/api/nodes/${props.nodeId}`,
      { label: label, text: "" }
    ), props.onClose);
  }

  return (
    <>
      <DialogTitle>
        ページを作成
      </DialogTitle>

      <Container
        component="form"
        sx={{ '& > :not(style)': { m: 2, width: '25ch' } }}
        noValidate
      >
        <TextField
          label="親ラベル"
          variant="standard"
          disabled
          value={findNode(props.tree, props.nodeId)?.label}
        />
        <TextField
          label="ラベルを入力してください"
          variant="standard"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
      </Container>

      {isInvalid && !label &&
        <Alert severity="error" sx={{ mx: 3 }}>
          ラベルを入力してください。
        </Alert>
      }
      {requestError && <Alert severity="error" sx={{ mx: 3 }}>{requestError}</Alert>}

      <DialogActions>
        <Button autoFocus disabled={refreshFailed} onClick={createPage}>
          OK
        </Button>
      </DialogActions>
    </>
  );
}

function CreatePageDialog(props: Props & { open: boolean }) {
  return (
    <Dialog onClose={props.onClose} open={props.open}>
      <CreatePageForm tree={props.tree} nodeId={props.nodeId} onClose={props.onClose} />
    </Dialog>
  );
}

export default CreatePageDialog;
