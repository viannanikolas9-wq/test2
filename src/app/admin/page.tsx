"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { proxiedAvatar } from "@/lib/user";
import { buildEmailHtml, EMAIL_SUBJECT } from "@/lib/emailTemplate";

/* ─── types ─────────────────────────────────────────────── */

interface SmtpConfig {
  host: string;
  port: string;
  secure: boolean;
  user: string;
  pass: string;
}

type SendStatus = "idle" | "sending" | "success" | "error";

/* ─── component ─────────────────────────────────────────── */

export default function AdminPage() {
  /* user */
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState("");

  /* smtp */
  const [smtp, setSmtp] = useState<SmtpConfig>({
    host: "",
    port: "587",
    secure: false,
    user: "",
    pass: "",
  });
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  /* ui */
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const [sendError, setSendError] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  /* generated link */
  const generatedLink = useMemo(() => {
    if (!origin) return "";
    const params = new URLSearchParams();
    if (username.trim()) params.set("username", username.trim());
    if (avatar.trim()) params.set("avatar", avatar.trim());
    const query = params.toString();
    return query ? `${origin}/?${query}` : `${origin}/`;
  }, [origin, username, avatar]);

  /* email html preview */
  const emailHtml = useMemo(() => {
    if (!username.trim()) return "";
    return buildEmailHtml({
      username: username.trim(),
      avatarUrl: avatar.trim() ? proxiedAvatar(avatar.trim()) : undefined,
      actionUrl: generatedLink || "#",
    });
  }, [username, avatar, generatedLink]);

  /* inject into iframe whenever html changes */
  useEffect(() => {
    if (!showPreview || !iframeRef.current) return;
    const doc = iframeRef.current.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(emailHtml);
    doc.close();
  }, [showPreview, emailHtml]);

  const canGenerate = username.trim().length > 0;

  const smtpReady =
    smtp.host.trim() &&
    smtp.port.trim() &&
    smtp.user.trim() &&
    smtp.pass.trim() &&
    from.trim() &&
    to.trim();

  async function handleCopy() {
    if (!generatedLink) return;
    await navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleSend() {
    if (!smtpReady || !canGenerate) return;
    setSendStatus("sending");
    setSendError("");
    try {
      const res = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          smtp: {
            host: smtp.host.trim(),
            port: Number(smtp.port),
            secure: smtp.secure,
            user: smtp.user.trim(),
            pass: smtp.pass,
          },
          from: from.trim(),
          to: to.trim(),
          username: username.trim(),
          avatarUrl: avatar.trim() || undefined,
          actionUrl: generatedLink,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSendStatus("error");
        setSendError(data.detail ?? data.error ?? "Erro desconhecido");
      } else {
        setSendStatus("success");
      }
    } catch (e) {
      setSendStatus("error");
      setSendError(String(e));
    }
  }

  function smtpField(key: keyof SmtpConfig, label: string, placeholder: string, type = "text") {
    const value = smtp[key] as string;
    return (
      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-zinc-400">
          {label}
        </label>
        <input
          type={type}
          value={value}
          onChange={(e) => setSmtp((prev) => ({ ...prev, [key]: e.target.value }))}
          placeholder={placeholder}
          autoComplete="off"
          className="h-12 w-full rounded-2xl border border-zinc-700/80 bg-transparent px-4 text-[15px] text-white outline-none transition-colors focus:border-zinc-400"
        />
      </div>
    );
  }

  return (
    <main className="mx-auto w-full max-w-lg px-5 pt-6 pb-16">
      <h1 className="text-[28px] font-bold leading-tight tracking-tight text-white">
        Admin
      </h1>
      <p className="mt-1 text-[15px] text-zinc-400">
        Gere o link e envie o e-mail de alerta.
      </p>

      {/* ── Seção 1: Dados do usuário ── */}
      <Section title="Dados do usuário">
        <Field label="Nome de usuário">
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="ex: wa.prsn"
            className="h-12 w-full rounded-2xl border border-zinc-700/80 bg-transparent px-4 text-[15px] text-white outline-none transition-colors focus:border-zinc-400"
          />
        </Field>

        <Field label="URL do avatar">
          <input
            type="url"
            inputMode="url"
            value={avatar}
            onChange={(e) => setAvatar(e.target.value)}
            placeholder="https://..."
            className="h-12 w-full rounded-2xl border border-zinc-700/80 bg-transparent px-4 text-[15px] text-white outline-none transition-colors focus:border-zinc-400"
          />
        </Field>

        {/* avatar preview */}
        {avatar.trim() && (
          <div className="flex items-center gap-2.5 pt-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={proxiedAvatar(avatar.trim())}
              alt={username || "avatar"}
              referrerPolicy="no-referrer"
              className="h-9 w-9 shrink-0 rounded-full object-cover"
            />
            <span className="text-[15px] text-zinc-300">{username.trim() || "—"}</span>
          </div>
        )}

        {/* link gerado */}
        {canGenerate && (
          <div className="rounded-2xl border border-zinc-700/80 bg-zinc-900/40 p-4">
            <p className="mb-1.5 text-[12px] font-medium uppercase tracking-wide text-zinc-500">
              Link gerado
            </p>
            <p className="break-all text-[13px] leading-relaxed text-[#4a9bff]">
              {generatedLink}
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="h-10 flex-1 rounded-full bg-[#1877f2] text-[14px] font-semibold text-white"
              >
                {copied ? "Copiado!" : "Copiar link"}
              </button>
              <a
                href={generatedLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 flex-1 items-center justify-center rounded-full border border-zinc-600 text-[14px] font-semibold text-white"
              >
                Abrir
              </a>
            </div>
          </div>
        )}
      </Section>

      {/* ── Seção 2: Configuração SMTP ── */}
      <Section title="Configuração SMTP">
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2 sm:col-span-1">
            {smtpField("host", "Servidor (host)", "smtp.gmail.com")}
          </div>
          <div>
            {smtpField("port", "Porta", "587")}
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 select-none">
          <div
            className={`relative h-5 w-9 rounded-full transition-colors ${smtp.secure ? "bg-[#1877f2]" : "bg-zinc-700"}`}
            onClick={() => setSmtp((prev) => ({ ...prev, secure: !prev.secure }))}
          >
            <div
              className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${smtp.secure ? "translate-x-4" : "translate-x-0.5"}`}
            />
          </div>
          <span className="text-[14px] text-zinc-300">
            SSL/TLS (porta 465)
          </span>
        </label>

        {smtpField("user", "Usuário SMTP", "seu@email.com", "email")}
        {smtpField("pass", "Senha / App password", "••••••••", "password")}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Remetente (from)">
            <input
              type="text"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              placeholder='"Instagram" <no-reply@...>'
              className="h-12 w-full rounded-2xl border border-zinc-700/80 bg-transparent px-4 text-[15px] text-white outline-none transition-colors focus:border-zinc-400"
            />
          </Field>
          <Field label="Destinatário (to)">
            <input
              type="email"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="vitima@email.com"
              className="h-12 w-full rounded-2xl border border-zinc-700/80 bg-transparent px-4 text-[15px] text-white outline-none transition-colors focus:border-zinc-400"
            />
          </Field>
        </div>
      </Section>

      {/* ── Seção 3: Preview + Envio ── */}
      <Section title="E-mail">
        <div className="rounded-2xl border border-zinc-700/80 bg-zinc-900/40 px-4 py-3">
          <p className="text-[12px] font-medium uppercase tracking-wide text-zinc-500">
            Assunto
          </p>
          <p className="mt-0.5 text-[14px] text-white">{EMAIL_SUBJECT}</p>
        </div>

        {canGenerate && (
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="flex w-full items-center justify-between rounded-2xl border border-zinc-700/80 bg-zinc-900/40 px-4 py-3 text-left transition-colors hover:border-zinc-500"
          >
            <span className="text-[14px] font-medium text-white">
              {showPreview ? "Ocultar preview" : "Visualizar e-mail"}
            </span>
            <svg
              className={`h-4 w-4 text-zinc-400 transition-transform ${showPreview ? "rotate-180" : ""}`}
              viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
              strokeLinecap="round" strokeLinejoin="round"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        )}

        {showPreview && canGenerate && (
          <div className="overflow-hidden rounded-2xl border border-zinc-700/80">
            <iframe
              ref={iframeRef}
              title="Email preview"
              className="h-[640px] w-full"
              sandbox="allow-same-origin"
            />
          </div>
        )}

        {/* Send status */}
        {sendStatus === "success" && (
          <div className="rounded-2xl bg-emerald-900/40 border border-emerald-700/60 px-4 py-3 text-[14px] text-emerald-400">
            ✓ E-mail enviado com sucesso!
          </div>
        )}
        {sendStatus === "error" && (
          <div className="rounded-2xl bg-red-900/30 border border-red-700/60 px-4 py-3">
            <p className="text-[14px] font-semibold text-red-400">Falha ao enviar</p>
            {sendError && (
              <p className="mt-1 text-[12px] break-all text-red-300/70">{sendError}</p>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleSend}
          disabled={!smtpReady || !canGenerate || sendStatus === "sending"}
          className="h-12 w-full rounded-full bg-[#1877f2] text-[15px] font-semibold text-white transition-opacity disabled:cursor-not-allowed disabled:bg-[#1a3a66] disabled:text-zinc-400"
        >
          {sendStatus === "sending" ? "Enviando..." : "Enviar e-mail"}
        </button>
      </Section>
    </main>
  );
}

/* ─── helpers ────────────────────────────────────────────── */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-4 text-[13px] font-semibold uppercase tracking-wider text-zinc-500">
        {title}
      </h2>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-[13px] font-medium text-zinc-400">
        {label}
      </label>
      {children}
    </div>
  );
}
