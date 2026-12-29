// Response
interface APIResponseBase {
  status: number;
  headers: Headers;
}

export type APIResponse<T> = APIResponseBase & (
  | { ok: true; body: T }
  | { ok: false; body: unknown }
);

// Form
export interface SigninForm {
  email: string;
  password: string;
};

export interface SignupForm {
  email: string;
  password: string;
  passwordConfirm: string;
};

export interface UpdatePasswordForm {
  oldPassword: string;
  newPassword: string;
  newPasswordConfirm: string;
};

// Object
export interface IdToken {
  id_token: string;
};

export interface User {
  email: string;
  password: string;
  groups: string[];
  options: {
    enabled: boolean;
    otp: string;
  }
};

export interface Group {
  group_id: string;
  group_name: string;
  users: {
    email: string;
    role: string;
  }[];
};

export interface Node {
  group_id: string;
  node_id: string;
  label: string;
  text: string;
  children_ids: string[];
};

export interface Tree {
  node_id: string;
  label: string;
  children: Tree[];
};
