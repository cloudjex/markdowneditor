import type { APIResponse } from '@/lib/types';


class RequestHandler {
  public idToken: string;
  public apiHost: string;

  constructor(idToken: string = "", apiHost: string = "") {
    this.idToken = idToken;
    this.apiHost = apiHost ? apiHost : import.meta.env.VITE_API_HOST;
  }

  async get<T>(url: string, queryParams: Record<string, unknown> = {}): Promise<APIResponse<T>> {
    return this.send("GET", url, queryParams);
  }

  async put<T>(url: string, body: Record<string, unknown> = {}): Promise<APIResponse<T>> {
    return this.send("PUT", url, body);
  }

  async post<T>(url: string, params: Record<string, unknown> = {}): Promise<APIResponse<T>> {
    return this.send("POST", url, params);
  }

  async delete<T>(url: string, queryParams: Record<string, unknown> = {}): Promise<APIResponse<T>> {
    return this.send("DELETE", url, queryParams);
  }

  private async send<T>(
    method: string,
    url: string,
    params: Record<string, unknown> = {},
  ): Promise<APIResponse<T>> {

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "Accept": "application/json",
    };

    if (this.idToken) {
      headers["Authorization"] = `Bearer ${this.idToken}`;
    }

    let apiUrl = `${this.apiHost}${url}`;

    let detail: RequestInit;
    if (method === "GET" || method === "DELETE") {
      detail = {
        method,
        headers,
      };
      apiUrl = `${apiUrl}?${new URLSearchParams(params as Record<string, string>)}`;
    } else {
      detail = {
        method,
        headers,
        body: JSON.stringify(params),
      };
    }

    const res = await fetch(apiUrl, detail);
    const body: unknown = await res.json();
    const response = {
      status: res.status,
      headers: res.headers,
    };
    const result: APIResponse<T> = res.ok
      ? { ...response, ok: true, body: body as T }
      : { ...response, ok: false, body };

    // Responses contain tokens and note text, so log them only during development.
    // Request bodies are never logged because they contain passwords and OTPs.
    if (import.meta.env.DEV) {
      console.debug(`[${method}] ${apiUrl}`, { status: res.status, body });
    }
    return result;
  };
}

export default RequestHandler;
