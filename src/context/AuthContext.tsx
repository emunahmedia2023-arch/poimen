import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "../services/supabaseClient";

export type Profile = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  role: "user" | "admin";
  account_status?: "active" | "banned" | "deleted";
  banned_reason?: string | null;
};

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  isAdmin: boolean;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const user = session?.user ?? null;

  const loadProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, phone, role, account_status, banned_reason")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      console.error("Profile load error:", error.message);
      setProfile(null);
      return;
    }

    const loadedProfile = data as Profile | null;

    if (
      loadedProfile?.account_status === "banned" ||
      loadedProfile?.account_status === "deleted"
    ) {
      setProfile(loadedProfile);
      await supabase.auth.signOut();
      return;
    }

    setProfile(loadedProfile);
  }, []);

  const refreshProfile = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    const currentUser = data.session?.user;

    if (!currentUser) {
      setProfile(null);
      return;
    }

    await loadProfile(currentUser.id);
  }, [loadProfile]);

  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      const { data } = await supabase.auth.getSession();

      if (!mounted) return;

      setSession(data.session);
      setLoading(false);

      if (data.session?.user) {
        window.setTimeout(() => {
          if (!mounted) return;
          void loadProfile(data.session!.user.id);
        }, 0);
      } else {
        setProfile(null);
      }
    }

    void initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!mounted) return;

      setSession(newSession);
      setLoading(false);

      if (!newSession?.user) {
        setProfile(null);
        return;
      }

      window.setTimeout(() => {
        if (!mounted) return;
        void loadProfile(newSession.user.id);
      }, 0);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      profile,
      loading,
      isAdmin: profile?.role === "admin",
      refreshProfile,
    }),
    [session, user, profile, loading, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}