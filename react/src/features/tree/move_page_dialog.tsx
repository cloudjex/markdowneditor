import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Select } from '@mui/material';
import { useState } from 'react';

import useTreeUpdate from '@/features/tree/use_tree_update';
import { getMoveTargets } from '@/lib/tree';
import type { Tree } from '@/lib/types';


interface Props {
  tree: Tree;
  nodeId: string;
  onClose: () => void;
}

function MovePageForm(props: Props) {
  const [parentId, setParentId] = useState("");
  const [isInvalid, setIsInvalid] = useState(false);
  const { requestError, refreshFailed, updateTree } = useTreeUpdate();

  async function movePage() {
    if (!parentId) {
      setIsInvalid(true);
      return;
    }

    await updateTree((requests) => requests.put(
      `/api/nodes/move/${props.nodeId}`,
      { parent_id: parentId }
    ), props.onClose);
  }

  return (
    <>
      <DialogTitle>
        ページ移動
      </DialogTitle>

      <DialogContent>
        <Box sx={{ mb: 1, fontSize: "80%" }}>
          現在のページと配下のページを移動します。移動先を選択してください。
        </Box>

        <Select
          value={parentId}
          onChange={(e) => setParentId(e.target.value)}
          sx={{ width: 300 }}
        >
          {getMoveTargets(props.tree, props.nodeId).map((node) => (
            <MenuItem key={node.node_id} value={node.node_id}>
              {node.label}
            </MenuItem>
          ))}
        </Select>
      </DialogContent>

      {isInvalid && !parentId &&
        <Alert severity="error" sx={{ mx: 3 }}>
          移動先を選択してください。
        </Alert>
      }
      {requestError && <Alert severity="error" sx={{ mx: 3 }}>{requestError}</Alert>}

      <DialogActions>
        <Button autoFocus disabled={refreshFailed} onClick={movePage}>
          OK
        </Button>
      </DialogActions>
    </>
  );
}

function MovePageDialog(props: Props & { open: boolean }) {
  return (
    <Dialog onClose={props.onClose} open={props.open}>
      <MovePageForm tree={props.tree} nodeId={props.nodeId} onClose={props.onClose} />
    </Dialog>
  );
}

export default MovePageDialog;
