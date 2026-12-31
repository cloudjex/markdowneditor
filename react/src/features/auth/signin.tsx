import { Alert, Button, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import CreateGroupDialog from "@/features/auth/create_group_dialog";
import SelectGroupDialog from "@/features/auth/select_group_dialog";
import RequestHandler from "@/lib/request_handler";
import type { Group, IdToken, SigninForm, Tree } from "@/lib/types";
import { withLoading } from "@/store/loading_store";
import userStore from '@/store/user_store';


const OPEN_GROUP_ERROR = "User Groupを開けませんでした。もう一度お試しください。";

function Signin() {
  const navigate = useNavigate();
  const { idToken, setIdToken, groups, setGroups, setEmail, resetUserState, setTree } = userStore();
  const { register, handleSubmit, formState: { errors } } = useForm<SigninForm>();
  const [signinError, setSigninError] = useState("");
  const [dialogKind, setDialogKind] = useState<"closed" | "select-group" | "create-group">("closed");
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [groupError, setGroupError] = useState("");

  useEffect(() => {
    resetUserState();
  }, []);

  async function signin(data: SigninForm) {
    setSigninError("");

    try {
      await withLoading(async () => {
        const requests = new RequestHandler();
        const signinRes = await requests.post<IdToken>(
          `/api/signin`,
          { email: data.email, password: data.password }
        );
        if (!signinRes.ok) {
          setSigninError(
            signinRes.status === 423
              ? "サインインに続けて失敗したため、アカウントを一時的にロックしました。しばらくしてからお試しください。"
              : "メールアドレスまたはパスワードが正しくありません"
          );
          return;
        }

        requests.idToken = signinRes.body.id_token;
        const groupsRes = await requests.get<Group[]>(`/api/groups`);
        if (!groupsRes.ok) {
          throw new Error("get groups error");
        }

        setGroups(groupsRes.body);
        setSelectedGroupId(groupsRes.body[0]?.group_id ?? "");
        setIdToken(signinRes.body.id_token);
        setEmail(data.email);
        setGroupError("");
        setDialogKind("select-group");
      });

    } catch (error) {
      console.error("signin error", error);
      setSigninError("サインインできませんでした。もう一度お試しください。");
    }
  }

  async function signinWithUserGroup(groupId: string) {
    if (!groupId) {
      setGroupError("User Groupを選択してください");
      return;
    }

    setGroupError("");

    try {
      await withLoading(async () => {
        const requests = new RequestHandler(idToken);
        const signinRes = await requests.post<IdToken>(
          `/api/signin/group`,
          { group_id: groupId }
        );
        if (!signinRes.ok) {
          setGroupError(OPEN_GROUP_ERROR);
          return;
        }

        requests.idToken = signinRes.body.id_token;
        const treeRes = await requests.get<Tree>(`/api/tree`);
        if (!treeRes.ok) {
          setGroupError(OPEN_GROUP_ERROR);
          return;
        }

        setIdToken(signinRes.body.id_token);
        setTree(treeRes.body);
        setDialogKind("closed");
        navigate(`/node/${treeRes.body.node_id}`);
      });

    } catch (error) {
      console.error("signin with user group error", error);
      setGroupError(OPEN_GROUP_ERROR);
    }
  }

  async function openCreatedGroup(group: Group) {
    setGroups([...groups, group]);
    setSelectedGroupId(group.group_id);
    setDialogKind("select-group");
    await signinWithUserGroup(group.group_id);
  }

  return (
    <>
      <form onSubmit={handleSubmit(signin)}>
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
            {signinError}
          </Alert>
        )}
      </form>

      <SelectGroupDialog
        open={dialogKind === "select-group"}
        groups={groups}
        selectedGroupId={selectedGroupId}
        error={groupError}
        onSelect={setSelectedGroupId}
        onSubmit={() => signinWithUserGroup(selectedGroupId)}
        onCreate={() => setDialogKind("create-group")}
        onClose={() => setDialogKind("closed")}
      />

      <CreateGroupDialog
        open={dialogKind === "create-group"}
        onCreated={openCreatedGroup}
        onClose={() => setDialogKind("select-group")}
      />
    </>
  );
}

export default Signin;
