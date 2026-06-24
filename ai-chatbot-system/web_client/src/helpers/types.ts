export type Props = {
  children: React.ReactNode;
};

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
  message: string;
  username: string;
  role: string;
  token: string;
};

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
  selectedDatasetId: string | null;
  selectedDatasetName: string | null;
};

export type SenderType = "USER" | "BOT" | "SYSTEM";

export type ChatMessage = {
  id: number | string;
  senderType: SenderType;
  content: string;
  messageOrder: number;
  createdAt: string;
  isThinking: boolean;
  isOptimistic?: boolean;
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

//for Admin
export type SalesDataset = {
  id: string;
  name: string;
  originalFileName: string;
  storedFileName: string;
  filePath: string;
  fileType: string;
  description?: string;
  ownerUsername: string;
  uploadedAt: string;
  updatedAt: string;
};

export type DatasetPreviewResponse = {
  headers: string[];
  rows: string[][];
};

export type UsersManagementResponse = {
  id: string;
  username: string;
  active: boolean;
  role: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateUserRequest = {
  username: string;
  password: string;
  role: string;
};

export type UpdateUserActiveRequest = {
  active: boolean;
};

export type ConversationsManagementResponse = {
  id: string;
  title: string;
  ownerUsername: string;
  selectedDatasetName: string | null;
  createdAt: string;
  updatedAt: string;
};

//for User Memory
export type UserMemoryManagementResponse = {
  id: number;
  username: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateUserMemoryByAdminRequest = {
  username: string;
  content: string;
};

export type UpdateUserMemoryByAdminRequest = {
  content: string;
};
