import { useNavigate } from "react-router-dom";

import ConfirmDeleteDialog from "@/features/account/confirm_delete_dialog";
import RequestHandler from "@/lib/request_handler";
import type { Group } from "@/lib/types";
import { withLoading } from "@/store/loading_store";
import userStore from '@/store/user_store';


const DELETE_ERROR = "User Groupを削除できませんでした。もう一度お試しください。";

function DeleteGroupDialog(props: { open: boolean, group: Group | undefined, onClose: () => void }) {
  const navigate = useNavigate();
  const { idToken, groups, setGroups } = userStore();

  async function deleteGroup() {
    const group = props.group;
    if (!group) {
      return "ログイン中のUser Groupが見つかりません。";
    }

    try {
      const res = await withLoading(() => new RequestHandler(idToken).delete(
        `/api/groups/${group.group_id}`,
      ));

      if (!res.ok) {
        return DELETE_ERROR;
      }

    } catch (error) {
      console.error("delete user group error", error);
      return DELETE_ERROR;
    }

    setGroups(groups.filter((item) => item.group_id !== group.group_id));
    props.onClose();
    navigate("/");
  }

  return (
    <ConfirmDeleteDialog
      open={props.open}
      title="User Groupを削除"
      message={`「${props.group?.group_name ?? ""}」と配下のページをすべて削除します。この操作は取り消せません。削除しますか？`}
      disabled={!props.group}
      confirmationText="Delete UserGroup"
      onConfirm={deleteGroup}
      onClose={props.onClose}
    />
  );
}

export default DeleteGroupDialog;
