
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "/api/auth/signout",
        {
          method: "POST",
        },
      );

      if (!response.ok) {
        throw new Error("ログアウトに失敗しました。");
      }

      router.replace("/signin");
      router.refresh();
    } catch {
      setError(
        "ログアウトできませんでした。もう一度お試しください。",
      );
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        className="rounded-xl border-2 border-[#10283f] bg-white px-6 py-3 font-bold text-[#10283f] disabled:opacity-50"
      >
        {loading ? "ログアウト中..." : "ログアウト"}
      </button>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
