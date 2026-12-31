import {
  Alert, Button, Container, Dialog, DialogActions, DialogContent, DialogTitle, TextField
} from "@mui/material";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import useTreeUpdate from "@/features/tree/use_tree_update";
import RequestHandler from "@/lib/request_handler";
import TreeHandler from '@/lib/tree_handler';
import type { Tree } from "@/lib/types";
import userStore from '@/store/user_store';


function TreeUpdate(props: { nodeId: string, tree: Tree }) {
  const navigate = useNavigate();
  const { idToken } = userStore();

  const [labelInput, setLabelInput] = useState({
    label: "",
    isInvalid: false,
  });
  const [dialogKind, setDialogKind] = useState<"closed" | "create" | "delete">("closed");

  const requests = new RequestHandler(idToken);
  const { requestError, refreshFailed, resetRequestError, updateTree } = useTreeUpdate(requests);
  const treeHandler = new TreeHandler(props.tree);

  function closeDialog() {
    setLabelInput({ label: "", isInvalid: false, });
    resetRequestError();
    setDialogKind("closed");
  };

  async function clickCreateNewContent(label: string) {
    if (!label) {
      setLabelInput({ ...labelInput, isInvalid: true });
      return;
    };

    await updateTree(() => requests.post(
      `/api/nodes/${props.nodeId}`,
      { label: label, text: "" }
    ), closeDialog);
  };

  async function clickDeleteContent() {
    const deletedNodeId = props.nodeId;
    // choose the destination before removing the current node from the tree.
    const parentNode = treeHandler.getParentNode(deletedNodeId);
    const nextNodeId = parentNode?.node_id || props.tree.node_id;

    const updated = await updateTree(() => requests.delete(
      `/api/nodes/${deletedNodeId}`,
    ), closeDialog);
    if (updated) navigate(`/node/${nextNodeId}`);
  };

  return (
    <>
      <Container sx={{
        my: 2,
        display: "flex",
        justifyContent: "center"
      }}>

        <Button
          onClick={() => setDialogKind("create")}
          size="small"
          variant="outlined"
          sx={{ mr: 1 }}
        >
          追加
        </Button>

        <Button
          onClick={() => setDialogKind("delete")}
          size="small"
          disabled={props.nodeId === props.tree.node_id}
          variant="outlined"
          color="error"
        >
          削除
        </Button>

      </Container>

      <Dialog onClose={closeDialog} open={dialogKind === "create"}>
        <DialogTitle>
          ページを作成
        </DialogTitle>

        <Container
          component="form"
          sx={{ '& > :not(style)': { m: 2, width: '25ch' } }}
          noValidate
        >
          <TextField
            id="outlined-basic"
            label="親ラベル"
            variant="standard"
            disabled
            value={treeHandler.getNode(props.nodeId)?.label}
          />
          <TextField
            id="outlined-basic"
            label="ラベルを入力してください"
            variant="standard"
            value={labelInput.label}
            onChange={(e) => setLabelInput({ ...labelInput, label: e.target.value })}
          />
        </Container>

        {labelInput.isInvalid &&
          <Alert severity="error" sx={{ mx: 3 }}>
            ラベルを入力してください。
          </Alert>
        }
        {requestError && <Alert severity="error" sx={{ mx: 3 }}>{requestError}</Alert>}

        <DialogActions>
          <Button
            autoFocus
            disabled={refreshFailed}
            onClick={() => clickCreateNewContent(labelInput.label)}
          >
            OK
          </Button>
        </DialogActions>

      </Dialog>

      <Dialog onClose={closeDialog} open={dialogKind === "delete"}>
        <DialogTitle>
          ページを削除
        </DialogTitle>

        <DialogContent
          sx={{ fontSize: "80%" }}
        >
          現在のページとその配下のページを削除します。よろしいですか？
        </DialogContent>

        {requestError && <Alert severity="error" sx={{ mx: 3 }}>{requestError}</Alert>}

        <DialogActions>
          <Button autoFocus onClick={clickDeleteContent} disabled={refreshFailed} sx={{ color: "red" }}>OK</Button>
        </DialogActions>

      </Dialog>
    </>
  );
};

export default TreeUpdate;
