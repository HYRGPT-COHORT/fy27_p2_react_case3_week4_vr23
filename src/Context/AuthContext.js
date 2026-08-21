import { createContext, useContext, useState } from "react";
import { loginUser } from "../Services/UserService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const userID = user?.userID ?? null;
  const isAuthenticated = userID !== null;

  const signIn = async (loginData) => {
    const response = await loginUser(loginData);
    const data = response.data;

    const loggedInUser = data?.user;

    if (
      !loggedInUser ||
      loggedInUser.userID === undefined ||
      loggedInUser.userID === null
    ) {
      throw new Error("Login response did not include user details.");
    }

    setUser(loggedInUser);

    return response;
  };

  const signOut = () => {
    setUser(null);
  };

  const contextValue = {
    user,
    userID,
    isAuthenticated,
    signIn,
    signOut,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
