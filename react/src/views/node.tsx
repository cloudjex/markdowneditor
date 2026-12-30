import { Container } from "@mui/material";
import { useParams } from "react-router-dom";

import Editor from "@/components/editor/editor";
import Header from "@/components/header/header";
import userStore from '@/store/user_store';


function Node() {
  const { tree } = userStore();
  const nodeId = useParams<{ node_id: string }>().node_id || "";

  return (
    <>
      <title>編集 | cloudjex.com</title>
      <Header tree={tree} nodeId={nodeId} />

      <Container sx={{ mt: 2 }}>
        <Editor tree={tree} nodeId={nodeId} />
      </Container>
    </>
  );
};

export default Node;
