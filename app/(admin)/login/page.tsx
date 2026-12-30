"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { FiArrowLeft, FiAlertCircle, FiLock } from "react-icons/fi";
import { auth } from "@/lib/firebase";
import { isAllowedAdminEmail } from "@/lib/authConstants";

function GoogleIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function getSafeNextPath(nextParam: string | null): string {
  if (
    typeof nextParam === "string" &&
    (nextParam === "/admin" || nextParam.startsWith("/admin/"))
  ) {
    return nextParam;
  }
  return "/admin";
}

function LoginForm() {
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeNextPath(searchParams.get("next"));

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!active) return;

      if (!currentUser) {
        setCheckingSession(false);
        return;
      }

      if (
        !currentUser.emailVerified ||
        !isAllowedAdminEmail(currentUser.email)
      ) {
        await signOut(auth).catch(() => {});
        await fetch("/api/auth/session", { method: "DELETE" }).catch(() => {});
        if (active) {
          setCheckingSession(false);
        }
        return;
      }

      try {
        const idToken = await currentUser.getIdToken();
        const res = await fetch("/api/auth/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken }),
        });

        if (res.ok && active) {
          router.replace(nextPath);
          return;
        }
      } catch {
        // Fall through to showing login button
      }

      if (active) {
        setCheckingSession(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [router, nextPath]);

  const handleGoogleLogin = async () => {
    setError("");
    setLoading(true);

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        prompt: "select_account",
      });

      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      if (!user.emailVerified || !isAllowedAdminEmail(user.email)) {
        await signOut(auth);
        await fetch("/api/auth/session", { method: "DELETE" }).catch(() => {});
        setError(
          `Akses ditolak. Akun (${user.email || "tidak dikenal"}) tidak memiliki izin untuk mengakses panel admin.`
        );
        return;
      }

      const idToken = await user.getIdToken(true);
      const response = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        await signOut(auth);
        setError(
          data.error || "Gagal memverifikasi sesi admin. Silakan coba lagi."
        );
        return;
      }

      router.replace(nextPath);
      router.refresh();
    } catch (err) {
      const firebaseErr = err as { code?: string; message?: string };
      if (firebaseErr?.code === "auth/popup-closed-by-user") {
        setError("Login dibatalkan.");
      } else if (firebaseErr?.code === "auth/popup-blocked") {
        setError(
          "Popup login diblokir oleh browser. Izinkan popup lalu coba lagi."
        );
      } else if (firebaseErr?.code === "auth/unauthorized-domain") {
        setError(
          "Domain ini belum diizinkan di Firebase Authentication (Authorized Domains)."
        );
      } else if (firebaseErr?.code === "auth/operation-not-allowed") {
        setError(
          "Google Sign-In belum diaktifkan di Firebase Console (Authentication → Sign-in method)."
        );
      } else {
        setError(
          "Login gagal: " + (firebaseErr?.message || "Terjadi kesalahan.")
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-sm p-8">
        <div className="flex flex-col items-center text-center mb-8">
          <Image
            src="/logos/image.png"
            alt="Hanmeini logo"
            width={48}
            height={48}
            className="mb-4"
          />
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-medium mb-3">
            <FiLock className="w-3.5 h-3.5" />
            Restricted Access
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Login</h1>
          <p className="text-sm text-gray-500 mt-2">
            Masuk menggunakan akun Google admin yang terdaftar untuk mengelola
            konten portofolio.
          </p>
        </div>

        {checkingSession ? (
          <div className="py-6 text-center text-sm text-gray-500">
            Memeriksa sesi login...
          </div>
        ) : (
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 px-4 py-3.5 rounded-xl border border-gray-300 bg-white text-gray-800 font-semibold hover:bg-gray-50 hover:border-gray-400 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            <GoogleIcon />
            <span>
              {loading ? "Memverifikasi akun..." : "Sign in with Google"}
            </span>
          </button>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm"
          >
            <FiAlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors"
          >
            <FiArrowLeft className="w-4 h-4" />
            <span>Kembali ke Portfolio</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50 text-sm text-gray-500">
          Memuat halaman login...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
