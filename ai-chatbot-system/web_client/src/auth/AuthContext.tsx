import { createContext, useContext, useMemo, useState } from "react";
import type { AuthContextType, AuthUser, Props } from "../components/helpers/types";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({children}: Props) => {

  const [user, setUser] = useState<AuthUser | null>(() => {
    const token = localStorage.getItem("token");
    const username = localStorage.getItem("username");
    const role = localStorage.getItem("role");

    if (token && username && role) {
      return {
        token,
        username,
        role,
      };
    }
    return null;
  });

  const loginSuccess = (authUser: AuthUser) => {
    setUser(authUser);
  }

  const logoutSuccess = () => {
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    localStorage.removeItem("token");
    setUser(null);
  }

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      loginSuccess,
      logoutSuccess,
    }), [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if(!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;

};