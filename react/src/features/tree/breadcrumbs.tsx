import { Breadcrumbs, Link } from '@mui/material';

import { getPath } from '@/lib/tree';
import type { Tree } from "@/lib/types";


function Breadcrumb(props: { tree: Tree, nodeId: string }) {
  const path = getPath(props.tree, props.nodeId);

  return (
    <Breadcrumbs separator="›" aria-label="breadcrumb">
      {path.map((node, index) => {
        const isCurrent = index === path.length - 1;
        return (
          <Link
            key={node.node_id}
            underline="none"
            color={isCurrent ? "textDisabled" : "textSecondary"}
            href={isCurrent ? undefined : `/node/${node.node_id}`}
            aria-current={isCurrent ? "page" : undefined}
          >
            {node.label}
          </Link>
        );
      })}
    </Breadcrumbs>
  );
}

export default Breadcrumb;
