import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from "@mui/material";
import { useState } from "react";

import RequestHandler from "@/lib/request_handler";
import { withLoading } from "@/store/loading_store";

const OTP_ATTEMPTS_EXCEEDED_ERROR = "OTPの認証に5回失敗しました。もう一度サインアップしてください。";
const OTP_VERIFICATION_ERROR = "メール認証に失敗しました";


function VerifyOtpForm(props: { email: string, onVerified: () => void }) {
  const [otp, setOtp] = useState("");
  const [verifyError, setVerifyError] = useState("");

  async function verifyEmail() {
    if (!otp) {
      setVerifyError(OTP_VERIFICATION_ERROR);
      return;
    }

    setVerifyError("");

    try {
      const res = await withLoading(() => new RequestHandler().post(
        `/api/signup/verify`,
        { otp: otp, email: props.email }
      ));

      if (!res.ok) {
        setVerifyError(
          res.status === 403
            ? OTP_ATTEMPTS_EXCEEDED_ERROR
            : OTP_VERIFICATION_ERROR
        );
        return;
      }

      props.onVerified();
      window.location.reload();

    } catch (error) {
      console.error("verify email error", error);
      setVerifyError(OTP_VERIFICATION_ERROR);
    }
  }

  return (
    <>
      <DialogTitle
        sx={{ fontSize: "1rem" }}
      >
        メールアドレスに送信されたOTPを入力してください
      </DialogTitle>

      <DialogContent>
        <TextField
          label="OTP"
          fullWidth
          margin="normal"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
        />

        {verifyError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {verifyError}
          </Alert>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={verifyEmail}>OK</Button>
      </DialogActions>
    </>
  );
}

function VerifyOtpDialog(props: { open: boolean, email: string, onClose: () => void }) {
  return (
    <Dialog open={props.open} onClose={props.onClose}>
      <VerifyOtpForm email={props.email} onVerified={props.onClose} />
    </Dialog>
  );
}

export default VerifyOtpDialog;
