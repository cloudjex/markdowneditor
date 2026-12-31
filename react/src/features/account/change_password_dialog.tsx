import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from "@mui/material";
import { useState } from 'react';
import { useForm } from "react-hook-form";

import RequestHandler from "@/lib/request_handler";
import type { UpdatePasswordForm } from "@/lib/types";
import { withLoading } from "@/store/loading_store";
import userStore from '@/store/user_store';


const UPDATE_ERROR = "パスワードを変更できませんでした。もう一度お試しください。";

function PasswordForm(props: { onClose: () => void }) {
  const { idToken } = userStore();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const {
    register,
    handleSubmit,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UpdatePasswordForm>();

  async function updatePassword(data: UpdatePasswordForm) {
    setError("");
    setSuccess("");

    try {
      const res = await withLoading(() => new RequestHandler(idToken).put(
        `/api/users/me/password`,
        {
          old_password: data.oldPassword,
          new_password: data.newPassword,
        },
      ));

      if (!res.ok) {
        setError(res.status === 401 ? "現在のパスワードが正しくありません。" : UPDATE_ERROR);
        return;
      }

      reset();
      setSuccess("パスワードを変更しました。");

    } catch (error) {
      console.error("update password error", error);
      setError(UPDATE_ERROR);
    }
  }

  return (
    <form onSubmit={handleSubmit(updatePassword)}>
      <DialogTitle>
        パスワードを変更
      </DialogTitle>

      <DialogContent>
        <TextField
          label="現在のパスワード"
          type="password"
          autoComplete="current-password"
          fullWidth
          margin="normal"
          {...register("oldPassword", {
            required: "現在のパスワードを入力してください",
            minLength: { value: 4, message: "4文字以上で入力してください" },
          })}
          error={!!errors.oldPassword}
          helperText={errors.oldPassword?.message}
        />
        <TextField
          label="新しいパスワード"
          type="password"
          autoComplete="new-password"
          fullWidth
          margin="normal"
          {...register("newPassword", {
            required: "新しいパスワードを入力してください",
            minLength: { value: 4, message: "4文字以上で入力してください" },
          })}
          error={!!errors.newPassword}
          helperText={errors.newPassword?.message}
        />
        <TextField
          label="新しいパスワード（確認用）"
          type="password"
          autoComplete="new-password"
          fullWidth
          margin="normal"
          {...register("newPasswordConfirm", {
            required: "新しいパスワード（確認用）を入力してください",
            validate: (value) =>
              value === getValues("newPassword") || "パスワードが一致しません",
          })}
          error={!!errors.newPasswordConfirm}
          helperText={errors.newPasswordConfirm?.message}
        />

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" sx={{ mt: 2 }}>
            {success}
          </Alert>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={props.onClose}>
          閉じる
        </Button>
        <Button type="submit" autoFocus disabled={isSubmitting}>
          変更
        </Button>
      </DialogActions>
    </form>
  );
}

function ChangePasswordDialog(props: { open: boolean, onClose: () => void }) {
  return (
    <Dialog open={props.open} onClose={props.onClose}>
      <PasswordForm onClose={props.onClose} />
    </Dialog>
  );
}

export default ChangePasswordDialog;
