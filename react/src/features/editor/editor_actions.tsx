import MoreVertIcon from '@mui/icons-material/MoreVert';
import { Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Menu, MenuItem, Select, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { useState } from 'react';

import useTreeUpdate from '@/features/tree/use_tree_update';
import DownloadUtils from '@/lib/download_utils';
import RequestHandler from "@/lib/request_handler";
import TreeHandler from '@/lib/tree_handler';
import type { Tree } from '@/lib/types';
import userStore from '@/store/user_store';


const SAVE_STATUS = {
  saved: { label: "保存済み", color: "success" },
  unsaved: { label: "未保存", color: "warning" },
  saving: { label: "保存中…", color: "default" },
} as const;

function EditorHeader(props: {
  tree: Tree,
  nodeId: string,
  text: string,
  isPreview: boolean,
  saveStatus: keyof typeof SAVE_STATUS | null,
  /* eslint-disable no-unused-vars */
  onPreviewChange: (isPreview: boolean) => void,
  onSave: () => void,
  onTextSaved: (nodeId: string, text: string) => void,
  /* eslint-enable no-unused-vars */
}) {
  const { idToken } = userStore();

  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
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

  function closeDialog() {
    setLabelInput({ label: "", isInvalid: false, });
    setMoveInput({ parentId: "", isInvalid: false, });
    resetRequestError();
    setDialogKind("closed");
    setMenuAnchor(null);
  };

  async function updateNodeLabel() {
    if (!labelInput.label) {
      setLabelInput({ ...labelInput, isInvalid: true, });
      return;
    }

    // Renaming also sends the text, so it counts as saved.
    await updateTree(async () => {
      const res = await requests.put(
        `/api/nodes/${props.nodeId}`,
        { text: props.text, label: labelInput.label }
      );
      if (res.ok) {
        props.onTextSaved(props.nodeId, props.text);
      }
      return res;
    }, closeDialog);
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

        <IconButton
          aria-label="その他の操作"
          size="small"
          onClick={(event: React.MouseEvent<HTMLElement>) => {
            setMenuAnchor(event.currentTarget);
          }}
        >
          <MoreVertIcon />
        </IconButton>

        <Menu
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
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
              setMenuAnchor(null);
              setDialogKind("update-label");
            }}
          >
            ラベル更新
          </MenuItem>
          <MenuItem
            sx={{ fontSize: "80%" }}
            onClick={() => {
              setMenuAnchor(null);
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
