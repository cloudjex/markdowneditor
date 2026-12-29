import {
  Alert, Button, Container, Dialog, DialogActions, DialogContent, DialogTitle, InputLabel, MenuItem, Select, TextField
} from "@mui/material";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import RequestHandler from "@/lib/request_handler";
import type { Group, IdToken, SigninForm, Tree } from "@/lib/types";
import loadingState from "@/store/loading_store";
import userStore from '@/store/user_store';


function Signin() {
  const navigate = useNavigate();
  const { idToken, setIdToken, groups, setGroups, setEmail, resetUserState, setTree } = userStore();
  const { setLoading, resetLoadingState } = loadingState();
  const [signinError, setSigninError] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<SigninForm>();

  // 0: null, 1: user group select, 2: create group
  const [dialogKind, setDialogKind] = useState(0);
  const [stateGroupId, setStateGroupId] = useState("");
  const [signinWithGroupError, setSigninWithGroupError] = useState("");
  const [groupName, setGroupName] = useState("");
  const [createGroupError, setCreateGroupError] = useState("");

  useEffect(() => {
    resetUserState();
    resetLoadingState();
  }, []);

  async function onSubmit(data: SigninForm) {
    setLoading(true);
    setSigninError(false);

    const requests = new RequestHandler();
    const signinRes = await requests.post<IdToken>(
      `/api/signin`,
      { email: data.email, password: data.password }
    );

    if (signinRes.status != 200) {
      setSigninError(true);
      setLoading(false);
      throw new Error("signin error");
    };

    requests.idToken = signinRes.body.id_token;

    const userRes = await requests.get<Group[]>(
      `/api/groups`,
    );

    if (userRes.status != 200) {
      setSigninError(true);
      setLoading(false);
      throw new Error("get groups error");
    };

    setLoading(false);
    setGroups(userRes.body);
    setStateGroupId(userRes.body[0]?.group_id ?? "");
    setIdToken(signinRes.body.id_token);
    setEmail(data.email);
    setDialogKind(1);
  };

  async function signinWithUserGroup(groupId: string) {
    if (!groupId) {
      setSigninWithGroupError("User Groupを選択してください");
      return;
    }

    setSigninWithGroupError("");
    setDialogKind(0);
    setLoading(true);

    try {
      const requests = new RequestHandler(idToken);
      const signinRes = await requests.post<IdToken>(
        `/api/signin/group`,
        { group_id: groupId }
      );

      if (signinRes.status !== 200) {
        setSigninWithGroupError("User Groupを開けませんでした。もう一度お試しください。");
        setDialogKind(1);
        return;
      }

      requests.idToken = signinRes.body.id_token;
      const treeRes = await requests.get<Tree>(
        `/api/tree`,
      );

      if (treeRes.status !== 200) {
        setSigninWithGroupError("User Groupを開けませんでした。もう一度お試しください。");
        setDialogKind(1);
        return;
      }

      setIdToken(signinRes.body.id_token);
      setTree(treeRes.body);
      navigate(`/node/${treeRes.body.node_id}`);
    } catch (error) {
      console.error("signin with user group error", error);
      setSigninWithGroupError("User Groupを開けませんでした。もう一度お試しください。");
      setDialogKind(1);
    } finally {
      setLoading(false);
    }
  }

  async function createUserGroup() {
    const name = groupName.trim();
    if (!name) {
      setCreateGroupError("User Group名を入力してください。");
      return;
    }

    setCreateGroupError("");
    setDialogKind(0);
    setLoading(true);

    try {
      const requests = new RequestHandler(idToken);
      const res = await requests.post<Group>(
        `/api/groups`,
        { group_name: name }
      );

      if (res.status !== 200) {
        setCreateGroupError("User Groupを作成できませんでした。入力内容を確認してください。");
        setDialogKind(2);
        return;
      }

      setGroups([...groups, res.body]);
      setStateGroupId(res.body.group_id);
      await signinWithUserGroup(res.body.group_id);
    } catch (error) {
      console.error("create user group error", error);
      setCreateGroupError("User Groupを作成できませんでした。もう一度お試しください。");
      setDialogKind(2);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)}>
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

        <Button
          type="submit"
          fullWidth
          variant="contained"
          sx={{ mt: 3 }}
        >
          サインイン
        </Button>

        {signinError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            メールアドレスまたはパスワードが正しくありません
          </Alert>
        )}
      </form>

      <Dialog onClose={() => setDialogKind(0)} open={dialogKind == 1}>
        <DialogTitle>
          {groups.length > 0
            ? "User Groupを選択してください"
            : "User Groupを作成してください"}
        </DialogTitle>

        {groups.length > 0 && (
          <Container>
            <InputLabel>User Group</InputLabel>
            <Select
              value={stateGroupId}
              label="User Group"
              onChange={(e) => setStateGroupId(e.target.value)}
              sx={{ width: "100%" }}
            >
              {groups.map((group) => (
                <MenuItem key={group.group_id} value={group.group_id}>{group.group_name}</MenuItem>
              ))}
            </Select>

            {signinWithGroupError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {signinWithGroupError}
              </Alert>
            )}
          </Container>
        )}

        <DialogActions>
          <Button
            onClick={() => {
              setGroupName("");
              setCreateGroupError("");
              setDialogKind(2);
            }}
          >
            新しいUser Groupを作成
          </Button>
          {groups.length > 0 && (
            <Button
              autoFocus
              onClick={() => signinWithUserGroup(stateGroupId)}
            >
              OK
            </Button>
          )}
        </DialogActions>

      </Dialog>

      <Dialog onClose={() => setDialogKind(1)} open={dialogKind == 2} fullWidth>
        <DialogTitle>
          User Groupを作成
        </DialogTitle>

        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            margin="dense"
            label="User Group名"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
          />

          {createGroupError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {createGroupError}
            </Alert>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setDialogKind(1)}>
            キャンセル
          </Button>
          <Button autoFocus onClick={createUserGroup}>
            作成して開く
          </Button>
        </DialogActions>
      </Dialog>

    </>
  );
};

export default Signin;
