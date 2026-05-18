import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface PiUser { uid: string; username: string; }
interface PiAuthState {
  patientId: number;
  user: PiUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: () => Promise<void>;
  logout: () => void;
}

const PiAuthContext = createContext<PiAuthState>({
  patientId: 1, user: null, isLoading: false, isAuthenticated: false,
  login: async () => {}, logout: () => {},
});

const STORAGE_KEY = "pimedic_patient_id";
const STORAGE_USER = "pimedic_pi_user";
const FALLBACK_ID = 1;

declare global {
  interface Window {
    Pi?: {
      init: (opts: { version: string; sandbox?: boolean }) => void;
      authenticate: (
        scopes: string[],
        opts: { onIncompletePaymentFound?: (p: unknown) => void } | ((p: unknown) => void)
      ) => Promise<{ user: PiUser; accessToken: string }>;
      createPayment: (
        paymentData: { amount: number; memo: string; metadata: Record<string, unknown> },
        callbacks: {
          onReadyForServerApproval: (paymentId: string) => void;
          onReadyForServerCompletion: (paymentId: string, txid: string) => void;
          onCancel: (paymentId?: string) => void;
          onError: (err: unknown, payment?: unknown) => void;
        }
      ) => void;
    };
  }
}

export function PiAuthProvider({ children }: { children: ReactNode }) {
  const [patientId, setPatientId] = useState<number>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? parseInt(stored, 10) : FALLBACK_ID;
  });
  const [user, setUser] = useState<PiUser | null>(() => {
    const stored = localStorage.getItem(STORAGE_USER);
    return stored ? JSON.parse(stored) : null;
  });
  const [isLoading, setIsLoading] = useState(false);

  const login = async () => {
    if (!window.Pi) return; // Pi SDK not available (non-Pi browser)
    setIsLoading(true);
    try {
      const auth = await window.Pi.authenticate(["payments"], {
        onIncompletePaymentFound: () => {},
      });
      const { user: piUser, accessToken: _token } = auth;

      // Exchange Pi UID for internal patient ID
      const res = await fetch("/api/auth/pi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: piUser.uid, username: piUser.username }),
      });
      if (res.ok) {
        const { patientId: id } = await res.json() as { patientId: number };
        setPatientId(id);
        setUser(piUser);
        localStorage.setItem(STORAGE_KEY, String(id));
        localStorage.setItem(STORAGE_USER, JSON.stringify(piUser));
      }
    } catch {
      // Pi auth failed or was cancelled — keep fallback
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setPatientId(FALLBACK_ID);
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_USER);
  };

  // Auto-authenticate on mount in Pi Browser
  useEffect(() => {
    if (window.Pi && !user) {
      login();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <PiAuthContext.Provider value={{ patientId, user, isLoading, isAuthenticated: !!user, login, logout }}>
      {children}
    </PiAuthContext.Provider>
  );
}

export function usePiAuth() { return useContext(PiAuthContext); }
