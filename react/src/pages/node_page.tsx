import { Box, Container } from "@mui/material";
import { useCallback, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Header from "@/components/header";
import Editor from "@/features/editor/editor";
import type { CurrentEditorNode, CurrentEditorNodeRef } from "@/features/editor/use_node_text";
import userStore from '@/store/user_store';


function NodePage() {
  const { tree } = userStore();
  const nodeId = useParams<{ node_id: string }>().node_id || "";
  const navigate = useNavigate();
  const currentEditorNodeRef = useRef<CurrentEditorNodeRef["current"]>({
    nodeId,
    text: "",
    isLoaded: false,
  });
  const updateCurrentEditorNode = useCallback((node: CurrentEditorNode) => {
    currentEditorNodeRef.current = node;
  }, []);

  return (
    <>
      <title>編集 | cloudjex.com</title>
      <Box display="flex" flexDirection="column" height="100dvh">
        <Header
          tree={tree}
          nodeId={nodeId}
          currentEditorNodeRef={currentEditorNodeRef}
          onOpenSettings={() => navigate("/settings", { state: { returnNodeId: nodeId } })}
        />

        <Container sx={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0, py: { xs: 1, sm: 2 } }}>
          <Editor tree={tree} nodeId={nodeId} onCurrentEditorNodeChange={updateCurrentEditorNode} />
        </Container>
      </Box>
    </>
  );
};

export default NodePage;
