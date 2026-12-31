import { useState } from "react";

import RequestHandler from "@/lib/request_handler";
import type { APIResponse, Tree } from "@/lib/types";
import { withLoading } from "@/store/loading_store";
import userStore from "@/store/user_store";


// Runs a page operation and then refreshes the tree.
function useTreeUpdate() {
  const { idToken, setTree } = userStore();
  const [requestError, setRequestError] = useState("");
  const [refreshFailed, setRefreshFailed] = useState(false);
  const requests = new RequestHandler(idToken);

  async function updateTree(
    /* eslint-disable no-unused-vars */
    action: (requests: RequestHandler) => Promise<APIResponse<unknown>>,
    onSuccess: () => void,
    /* eslint-enable no-unused-vars */
  ): Promise<boolean> {
    setRequestError("");
    // avoid retrying an operation that succeeded when only the tree refresh failed.
    let updated = false;

    try {
      await withLoading(async () => {
        const result = await action(requests);
        if (!result.ok) {
          throw new Error("page update failed");
        }
        updated = true;

        const res = await requests.get<Tree>("/api/tree");
        if (!res.ok) {
          throw new Error("tree refresh failed");
        }
        setTree(res.body);
        onSuccess();
      });
      return true;

    } catch (error) {
      console.error("page update error", error);
      setRequestError(updated
        ? "操作は完了しましたが、ページ一覧を更新できませんでした。サインインし直してください。"
        : "操作に失敗しました。もう一度お試しください。");
      setRefreshFailed(updated);
      return false;
    }
  }

  return { requestError, refreshFailed, updateTree };
}

export default useTreeUpdate;
