import { Button, Container } from "@mui/material";
import { useState } from 'react';

import CreatePageDialog from "@/features/tree/create_page_dialog";
import DeletePageDialog from "@/features/tree/delete_page_dialog";
import type { Tree } from "@/lib/types";


function TreeActions(props: { nodeId: string, tree: Tree }) {
  const [dialogKind, setDialogKind] = useState<"closed" | "create" | "delete">("closed");

  function closeDialog() {
    setDialogKind("closed");
  }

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

      <CreatePageDialog
        open={dialogKind === "create"}
        tree={props.tree}
        nodeId={props.nodeId}
        onClose={closeDialog}
      />
      <DeletePageDialog
        open={dialogKind === "delete"}
        tree={props.tree}
        nodeId={props.nodeId}
        onClose={closeDialog}
      />
    </>
  );
}

export default TreeActions;
