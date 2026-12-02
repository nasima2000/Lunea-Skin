import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getCurrentUser, logoutUser } from "../services/api";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const authVersion = useRef(0);

  useEffect(() => {
    let isMounted = true;
    const requestVersion = authVersion.current;

    getCurrentUser()
      .then((currentUser) => {
        if (isMounted && authVersion.current === requestVersion) {
          setUser(currentUser);
        }
      })
      .catch((requestError) => {
        if (!isMounted || authVersion.current !== requestVersion) {
          return;
        }

        if (requestError.status !== 401) {
          console.error("Unable to restore authentication:", requestError);
          setError(requestError.message);
        }
        setUser(null);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const signIn = useCallback((authenticatedUser) => {
    authVersion.current += 1;
    setUser(authenticatedUser);
    setError("");
  }, []);

  const signOut = useCallback(async () => {
    authVersion.current += 1;
    setError("");
    try {
      await logoutUser();
      setUser(null);
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    }
  }, []);

  const value = useMemo(
    () => ({ user, isLoading, error, signIn, signOut }),
    [user, isLoading, error, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
