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