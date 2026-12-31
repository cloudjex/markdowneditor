import { Alert, Button, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import VerifyOtpDialog from "@/features/auth/verify_otp_dialog";
import RequestHandler from "@/lib/request_handler";
import type { SignupForm } from "@/lib/types";
import { withLoading } from "@/store/loading_store";
import userStore from '@/store/user_store';


function Signup() {
  const { resetUserState, email, setEmail } = userStore();
  const { register, handleSubmit, formState: { errors } } = useForm<SignupForm>();
  const [signupError, setSignupError] = useState(false);
  const [otpDialogOpen, setOtpDialogOpen] = useState(false);

  useEffect(() => {
    resetUserState();
  }, []);

  async function signup(data: SignupForm) {
    if (data.password !== data.passwordConfirm) {
      setSignupError(true);
      return;
    }

    setSignupError(false);

    try {
      const res = await withLoading(() => new RequestHandler().post(
        `/api/signup`,
        { email: data.email, password: data.password }
      ));

      if (!res.ok) {
        setSignupError(true);
        return;
      }

      setEmail(data.email);
      setOtpDialogOpen(true);

    } catch (error) {
      console.error("signup error", error);
      setSignupError(true);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit(signup)}>
        <TextField
          label="メールアドレス"
          fullWidth
          margin="normal"
          {...register("email", {
            required: "メールアドレスは必須です",
          })}
          error={!!errors.email}
          helperText={errors.email?.message}
        />

        <TextField
          label="パスワード"
          type="password"
          fullWidth
          margin="normal"
          {...register("password", {
            required: "パスワードは必須です",
          })}
          error={!!errors.password}
          helperText={errors.password?.message}
        />

        <TextField
          label="パスワード(確認用)"
          type="password"
          fullWidth
          margin="normal"
          {...register("passwordConfirm", {
            required: "パスワード(確認用)は必須です",
          })}
          error={!!errors.passwordConfirm}
          helperText={errors.passwordConfirm?.message}
        />

        <Button
          type="submit"
          fullWidth
          variant="contained"
          sx={{ mt: 3 }}
        >
          サインアップ
        </Button>

        {signupError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            サインアップに失敗しました
          </Alert>
        )}
      </form>

      <VerifyOtpDialog open={otpDialogOpen} email={email} onClose={() => setOtpDialogOpen(false)} />
    </>
  );
}

export default Signup;
