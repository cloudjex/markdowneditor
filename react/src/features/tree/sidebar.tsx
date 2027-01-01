import MenuIcon from '@mui/icons-material/Menu';
import { Box, Container, Drawer, IconButton, Tooltip, Typography } from '@mui/material';
import { type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent,useRef, useState } from 'react';

import type { CurrentEditorNodeRef } from '@/features/editor/use_node_text';
import Explorer from '@/features/tree/explorer';
import type { Tree } from "@/lib/types";


const MIN_DRAWER_WIDTH = 240;
const MAX_DRAWER_WIDTH = 480;
const DRAWER_WIDTH_STEP = 24;

function Sidebar(props: { tree: Tree, nodeId: string, currentEditorNodeRef: CurrentEditorNodeRef }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerWidth, setDrawerWidth] = useState(300);
  const isResizing = useRef(false);

  function startResize(event: ReactPointerEvent<HTMLDivElement>) {
    isResizing.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function resizeDrawer(event: ReactPointerEvent<HTMLDivElement>) {
    if (!isResizing.current) {
      return;
    }

    const paper = event.currentTarget.parentElement;
    if (!paper) {
      return;
    }

    const width = event.clientX - paper.getBoundingClientRect().left;
    setDrawerWidth(Math.min(MAX_DRAWER_WIDTH, Math.max(MIN_DRAWER_WIDTH, width)));
  }

  function stopResize() {
    isResizing.current = false;
  }

  function handleResizeKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (direction === 0) {
      return;
    }

    event.preventDefault();
    setDrawerWidth((width) => Math.min(
      MAX_DRAWER_WIDTH,
      Math.max(MIN_DRAWER_WIDTH, width + direction * DRAWER_WIDTH_STEP)
    ));
  }

  return (
    <>
      <IconButton
        color="inherit"
        size='large'
        edge="start"
        onClick={() => {
          setDrawerOpen((prevState) => !prevState);
        }}
      >
        <Tooltip title="Menu">
          <MenuIcon
            sx={{ fontSize: 30 }}
          />
        </Tooltip>
      </IconButton>

      <Drawer
        open={drawerOpen}
        onClose={(_, reason) => {
          if (reason === 'backdropClick') {
            setDrawerOpen(false);
          }
        }}
        sx={{
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
        }}
      >

        <Container sx={{ textAlign: 'left' }}>

          <Typography variant="h5" sx={{ mt: 2, mb: 1.5 }}>
            Explorer
          </Typography>

          <Explorer tree={props.tree} nodeId={props.nodeId} currentEditorNodeRef={props.currentEditorNodeRef} />

        </Container>
        <Box
          role="separator"
          aria-label="Explorerの幅を変更"
          aria-orientation="vertical"
          aria-valuenow={drawerWidth}
          aria-valuemin={MIN_DRAWER_WIDTH}
          aria-valuemax={MAX_DRAWER_WIDTH}
          tabIndex={0}
          onPointerDown={startResize}
          onPointerMove={resizeDrawer}
          onPointerUp={stopResize}
          onPointerCancel={stopResize}
          onLostPointerCapture={stopResize}
          onKeyDown={handleResizeKeyDown}
          sx={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            width: 8,
            cursor: 'col-resize',
            touchAction: 'none',
            '&:hover': { backgroundColor: 'action.selected' },
            '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' },
          }}
        />
      </Drawer >
    </>
  );
}

export default Sidebar;
