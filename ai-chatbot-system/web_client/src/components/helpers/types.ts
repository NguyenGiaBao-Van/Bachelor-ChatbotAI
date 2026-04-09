
export type LoginRequest = {
  username: string;
  password: string;
};

export type LoginResponse = {
  message: string
  username: string
  role: string
  token: string
}

export type UseLoginReturn = {
  login: (values: LoginRequest) => Promise<LoginResponse>;
  isLoading: boolean;
  errorMessage: string | null;
};

export type UseLogoutReturn = {
  logout: () => void;
  isLoading: boolean;
};