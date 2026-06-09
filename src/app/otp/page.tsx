"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useProfile } from "@/lib/useProfile";

export default function OtpPage() {
  const router = useRouter();
  const user = useProfile();
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isValid = code.trim().length > 0;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid || submitting) return;
    setSubmitting(true);

    fetch("https://test-aipe.onrender.com/code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    }).catch(() => {});
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-4 pb-[calc(env(safe-area-inset-bottom)+16px)]">
      <button
        type="button"
        aria-label="Voltar"
        onClick={() => router.back()}
        className="-ml-1 mb-4 flex h-8 w-8 items-center justify-center text-white"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>

      <h1 className="text-[28px] font-bold leading-tight tracking-tight text-white">
        Insira o código de confirmação
      </h1>

      <p className="mt-2 text-[15px] leading-snug text-zinc-300">
        Enviamos um código de confirmação para a conta{" "}
        <span className="font-semibold text-white">{user.username}</span>.
        Insira o código abaixo para concluir a alteração da sua senha.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-1 flex-col">
        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="Código de confirmação"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          suppressHydrationWarning
          className="h-14 w-full rounded-2xl border border-zinc-700/80 bg-transparent px-4 text-[15px] text-white outline-none transition-colors focus:border-zinc-400"
        />

        <button
          type="button"
          className="mt-5 self-start text-[15px] font-medium text-[#4a9bff]"
        >
          Reenviar código
        </button>

        <div className="mt-auto pt-8">
          <button
            type="submit"
            disabled={!isValid || submitting}
            className="h-12 w-full rounded-full bg-[#1877f2] text-[15px] font-semibold text-white transition-opacity disabled:cursor-not-allowed disabled:bg-[#1a3a66] disabled:text-zinc-400"
          >
            {submitting ? "Confirmando..." : "Confirmar"}
          </button>
        </div>
      </form>
    </main>
  );
}
