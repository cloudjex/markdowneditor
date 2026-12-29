import { useState } from "react";

import type RequestHandler from "@/lib/request_handler";
import type { APIResponse, Tree } from "@/lib/types";
import loadingState from "@/store/loading_store";
import userStore from "@/store/user_store";


function useTreeUpdate(requests: RequestHandler) {
  const { setTree } = userStore();
  const { setLoading } = loadingState();
  const [requestError, setRequestError] = useState("");
  const [refreshFailed, setRefreshFailed] = useState(false);

  function resetRequestError() {
    setRequestError("");
    setRefreshFailed(false);
  }

  async function updateTree(
    action: () => Promise<APIResponse<unknown>>,
    onSuccess: () => void,
  ): Promise<boolean> {
    setLoading(true);
    setRequestError("");
    // avoid retrying an operation that succeeded when only the tree refresh failed.
    let updated = false;

    try {
      const result = await action();
      if (result.status !== 200) {
        throw new Error("page update failed");
      }
      updated = true;

      const res = await requests.get<Tree>("/api/tree");
      if (res.status !== 200) {
        throw new Error("tree refresh failed");
      }
      setTree(res.body);
      onSuccess();
      return true;
    } catch (error) {
      console.error("page update error", error);
      setRequestError(updated
        ? "操作は完了しましたが、ページ一覧を更新できませんでした。画面をリロードしてください。"
        : "操作に失敗しました。もう一度お試しください。");
      setRefreshFailed(updated);
      return false;
    } finally {
      setLoading(false);
    }
  }

  return { requestError, refreshFailed, resetRequestError, updateTree };
}

export default useTreeUpdate;
