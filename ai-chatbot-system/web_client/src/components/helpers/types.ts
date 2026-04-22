export type Props = {
  children: React.ReactNode;
}

// for Authentication
export type AuthUser = {
  username: string;
  role: string;
  token: string;
};

export type AuthContextType = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loginSuccess: (user: AuthUser) => void;
  logoutSuccess: () => void;
};

//for Login and Logout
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

//for Chat
export type Conversation = {
  id: string;
  title: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
};

export type SenderType = 'USER' | 'BOT' | 'SYSTEM';

export type ChatMessage = {
  id: number;
  senderType: SenderType;
  content: string;
  messageOrder: number;
  createdAt: string;
};

export type CreateConversationRequest = {
  title: string;
};

export type SendMessageRequest = {
  message: string;
};

export type ChatResponse = {
  conversationId: string;
  answer: string;
};