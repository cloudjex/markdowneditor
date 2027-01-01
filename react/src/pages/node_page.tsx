import { Box, Container } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

import Header from "@/components/header";
import Editor from "@/features/editor/editor";
import userStore from '@/store/user_store';


function NodePage() {
  const { tree } = userStore();
  const nodeId = useParams<{ node_id: string }>().node_id || "";
  const navigate = useNavigate();

  return (
    <>
      <title>編集 | cloudjex.com</title>
      <Box display="flex" flexDirection="column" height="100dvh">
        <Header
          tree={tree}
          nodeId={nodeId}
          onOpenSettings={() => navigate("/settings", { state: { returnNodeId: nodeId } })}
        />

        <Container sx={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0, py: { xs: 1, sm: 2 } }}>
          <Editor tree={tree} nodeId={nodeId} />
        </Container>
      </Box>
    </>
  );
};

export default NodePage;
