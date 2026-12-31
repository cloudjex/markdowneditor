import { Alert, Button, Container, Dialog, DialogActions, DialogTitle, MenuItem, Select } from "@mui/material";

import type { Group } from "@/lib/types";


function SelectGroupDialog(props: {
  open: boolean,
  groups: Group[],
  selectedGroupId: string,
  error: string,
  /* eslint-disable no-unused-vars */
  onSelect: (groupId: string) => void,
  onSubmit: () => void,
  onCreate: () => void,
  onClose: () => void,
  /* eslint-enable no-unused-vars */
}) {
  const hasGroups = props.groups.length > 0;

  return (
    <Dialog onClose={props.onClose} open={props.open}>
      <DialogTitle>
        {hasGroups
          ? "User Groupを選択してください"
          : "User Groupを作成してください"}
      </DialogTitle>

      {hasGroups && (
        <Container>
          <Select
            value={props.selectedGroupId}
            label="User Group"
            onChange={(e) => props.onSelect(e.target.value)}
            sx={{ width: "100%" }}
          >
            {props.groups.map((group) => (
              <MenuItem key={group.group_id} value={group.group_id}>{group.group_name}</MenuItem>
            ))}
          </Select>

          {props.error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {props.error}
            </Alert>
          )}
        </Container>
      )}

      <DialogActions>
        <Button onClick={props.onCreate}>
          新しいUser Groupを作成
        </Button>
        {hasGroups && (
          <Button autoFocus onClick={props.onSubmit}>
            OK
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}

export default SelectGroupDialog;
