import { useNavigate } from "react-router-dom";

import ConfirmDeleteDialog from "@/features/account/confirm_delete_dialog";
import RequestHandler from "@/lib/request_handler";
import { withLoading } from "@/store/loading_store";
import userStore from '@/store/user_store';


const DELETE_ERROR = "アカウントを削除できませんでした。もう一度お試しください。";

function DeleteAccountDialog(props: { open: boolean, onClose: () => void }) {
  const navigate = useNavigate();
  const { idToken, resetUserState } = userStore();

  async function deleteAccount() {
    try {
      const res = await withLoading(() => new RequestHandler(idToken).delete(
        `/api/users/me`,
      ));

      if (res.status === 409) {
        return "共有グループの唯一の管理者であるため削除できません。先に管理者権限を他のメンバーへ移譲してください。";
      }

      if (!res.ok) {
        return DELETE_ERROR;
      }

    } catch (error) {
      console.error("delete user account error", error);
      return DELETE_ERROR;
    }

    resetUserState();
    props.onClose();
    navigate("/");
  }

  return (
    <ConfirmDeleteDialog
      open={props.open}
      title="アカウントを削除"
      message="アカウントを削除します。自分だけが所属するUser Groupと配下のページは削除され、共有User Groupからは自分のメンバー情報が削除されます。この操作は取り消せません。"
      confirmationText="Delete Account"
      onConfirm={deleteAccount}
      onClose={props.onClose}
    />
  );
}

export default DeleteAccountDialog;
