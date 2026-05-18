import { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react";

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

const STORAGE_KEY  = "pimedic_patient_id";
const STORAGE_USER = "pimedic_pi_user";
const FALLBACK_ID  = 1;

declare global {
  interface Window {
    Pi?: {
      init: (opts: { version: string; sandbox?: boolean }) => Promise<void>;
      authenticate: (
        scopes: string[],
        callbacks: { onIncompletePaymentFound?: (payment: unknown) => void }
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
    const s = localStorage.getItem(STORAGE_KEY);
    return s ? parseInt(s, 10) : FALLBACK_ID;
  });
  const [user, setUser] = useState<PiUser | null>(() => {
    const s = localStorage.getItem(STORAGE_USER);
    return s ? (JSON.parse(s) as PiUser) : null;
  });
  const [isLoading, setIsLoading] = useState(false);

  // Tracks whether Pi.init() has resolved so we never call authenticate() before it
  const initDoneRef = useRef(false);

  // Initialise the Pi SDK once on mount, then auto-authenticate
  useEffect(() => {
    if (!window.Pi) return; // Not running inside Pi Browser

    (async () => {
      // Step 1 — await Pi.init fully before doing anything else
      await window.Pi!.init({ version: "2.0", sandbox: true });
      initDoneRef.current = true;

      // Step 2 — auto-authenticate if the user isn't already signed in
      if (!user) {
        await _doAuthenticate();
      }
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const _doAuthenticate = async (): Promise<void> => {
    if (!window.Pi) return;
    setIsLoading(true);
    try {
      // Request only the "username" scope as specified
      const auth = await window.Pi.authenticate(["username"], {
        onIncompletePaymentFound: () => {
          // Silently handle any incomplete payment found during auth
        },
      });

      const { user: piUser, accessToken } = auth;

      // Step 3 — send the access token to the backend for server-side validation
      const res = await fetch("/api/auth/pi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken }),
      });

      if (res.ok) {
        const { patientId: id } = (await res.json()) as { patientId: number };
        setPatientId(id);
        setUser(piUser);
        localStorage.setItem(STORAGE_KEY, String(id));
        localStorage.setItem(STORAGE_USER, JSON.stringify(piUser));
      }
    } catch {
      // Auth was cancelled or failed — stay with fallback session
    } finally {
      setIsLoading(false);
    }
  };

  // Manual login: ensure init has already resolved before calling authenticate
  const login = async (): Promise<void> => {
    if (!window.Pi) return;
    if (!initDoneRef.current) {
      // init() not done yet — wait for it then proceed
      await window.Pi.init({ version: "2.0", sandbox: true });
      initDoneRef.current = true;
    }
    await _doAuthenticate();
  };

  const logout = () => {
    setPatientId(FALLBACK_ID);
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_USER);
  };

  return (
    <PiAuthContext.Provider value={{ patientId, user, isLoading, isAuthenticated: !!user, login, logout }}>
      {children}
    </PiAuthContext.Provider>
  );
}

export function usePiAuth() { return useContext(PiAuthContext); }
