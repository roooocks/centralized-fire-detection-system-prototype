export type LoginRequest = {
  id: string;
  password: string;
};

export type LoginUser = {
  id: number;
  userId: string;
};

export type LoginResponse = {
  user: LoginUser;
};

export type MeResponse = {
  user: LoginUser;
};

export type LogoutResponse = {
  message: string;
};
