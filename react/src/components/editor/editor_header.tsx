import MoreVertIcon from '@mui/icons-material/MoreVert';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Menu, MenuItem, Select, TextField } from '@mui/material';
import { useState } from 'react';

import DownloadUtils from '@/lib/download_utils';
import RequestHandler from "@/lib/request_handler";
import TreeHandler from '@/lib/tree_handler';
import type { Tree } from '@/lib/types';
import useTreeUpdate from '@/lib/use_tree_update';
import loadingState from "@/store/loading_store";
import userStore from '@/store/user_store';


function EditorHeader(props: { tree: Tree, nodeId: string, text: string }) {
  const { idToken, setPreviewText } = userStore();
  const { setLoading } = loadingState();

  const [isMenuOpen, setIsMenuOpen] = useState<null | HTMLElement>(null);
  const [dialogKind, setDialogKind] = useState<"closed" | "update-label" | "move-page">("closed");

  const [labelInput, setLabelInput] = useState({
    label: "",
    isInvalid: false,
  });
  const [moveInput, setMoveInput] = useState({
    parentId: "",
    isInvalid: false,
  });

  const requests = new RequestHandler(idToken);
  const { requestError, refreshFailed, resetRequestError, updateTree } = useTreeUpdate(requests);
  const treeHandler = new TreeHandler(props.tree);
  const nodeList = treeHandler.moveNodeList(props.nodeId);
  const label = treeHandler.getNode(props.nodeId)?.label;

  async function upload() {
    setLoading(true);

    await requests.put(
      `/api/nodes/${props.nodeId}`,
      { text: props.text, label: label }
    );

    setLoading(false);
  };

  function closeDialog() {
    setLabelInput({ label: "", isInvalid: false, });
    setMoveInput({ parentId: "", isInvalid: false, });
    resetRequestError();
    setDialogKind("closed");
    setIsMenuOpen(null);
  };

  async function updateNodeLabel() {
    if (!labelInput.label) {
      setLabelInput({ ...labelInput, isInvalid: true, });
      return;
    }

    await updateTree(() => requests.put(
      `/api/nodes/${props.nodeId}`,
      { text: props.text, label: labelInput.label }
    ), closeDialog);
  }

  async function updateMoveNode() {
    if (!moveInput.parentId) {
      setMoveInput({ ...moveInput, isInvalid: true });
      return;
    }

    await updateTree(() => requests.put(
      `/api/nodes/move/${props.nodeId}`,
      { parent_id: moveInput.parentId }
    ), closeDialog);
  }

  return (
    <>
      <Box
        sx={{ mb: 1 }}
      >
        <Button
          variant='outlined'
          size='small'
          onClick={() => {
            setPreviewText(props.text);
            window.open("/preview/state", '_blank');
          }}
        >
          プレビュー
        </Button>

        <Button
          variant='outlined'
          size='small'
          sx={{ ml: 1 }}
          onClick={upload}
        >
          保存
        </Button>

        <IconButton
          color="info"
          sx={{ ml: 1 }}
          onClick={(event: React.MouseEvent<HTMLElement>) => {
            setIsMenuOpen(event.currentTarget);
          }}
        >
          <MoreVertIcon />
        </IconButton>

        <Menu
          anchorEl={isMenuOpen}
          open={Boolean(isMenuOpen)}
          onClose={() => {
            closeDialog();
          }}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
          slotProps={{
            list: {
              'aria-labelledby': 'basic-button',
            },
          }}
        >

          <MenuItem
            sx={{ fontSize: "80%" }}
            onClick={() => {
              const filename = `${label ?? "untitled"}.md`;
              new DownloadUtils().writeMd(filename, props.text);
              closeDialog();
            }}
          >
            エクスポート
          </MenuItem>
          <MenuItem
            sx={{ fontSize: "80%" }}
            onClick={() => {
              setLabelInput({ label: label ?? "", isInvalid: false });
              setIsMenuOpen(null);
              setDialogKind("update-label");
            }}
          >
            ラベル更新
          </MenuItem>
          <MenuItem
            sx={{ fontSize: "80%" }}
            onClick={() => {
              setIsMenuOpen(null);
              setDialogKind("move-page");
            }}
            disabled={props.nodeId === props.tree.node_id}
          >
            ページ移動
          </MenuItem>

        </Menu>

      </Box>

      <Dialog
        onClose={closeDialog}
        open={dialogKind === "update-label"}
      >
        <DialogTitle>
          ラベル更新
        </DialogTitle>

        <DialogContent>
          <TextField
            label="ラベルを入力してください"
            variant="standard"
            value={labelInput.label}
            onChange={(e) => setLabelInput({ ...labelInput, label: e.target.value })}
            sx={{ width: 300 }}
          />
        </DialogContent>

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
            onClick={() => updateNodeLabel()}
          >
            OK
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        onClose={closeDialog}
        open={dialogKind === "move-page"}
      >
        <DialogTitle>
          ページ移動
        </DialogTitle>

        <DialogContent>
          <Box sx={{ mb: 1, fontSize: "80%" }}>
            現在のページと配下のページを移動します。移動先を選択してください。
          </Box>

          <Select
            value={moveInput.parentId}
            onChange={(e) => setMoveInput({ ...moveInput, parentId: e.target.value })}
            sx={{ width: 300 }}
          >
            {nodeList.map((node) => (
              <MenuItem key={node.node_id} value={node.node_id}>
                {node.label}
              </MenuItem>
            ))}
          </Select>
        </DialogContent>

        {moveInput.isInvalid &&
          <Alert severity="error" sx={{ mx: 3 }}>
            移動先を選択してください。
          </Alert>
        }
        {requestError && <Alert severity="error" sx={{ mx: 3 }}>{requestError}</Alert>}

        <DialogActions>
          <Button
            autoFocus
            disabled={refreshFailed}
            onClick={() => updateMoveNode()}
          >
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default EditorHeader;
