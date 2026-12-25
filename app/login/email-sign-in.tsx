"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { Banner } from "@/components/ts/banner";
import { FieldError, helpClass, inputClass, labelClass } from "@/components/ts/field";
import { Key } from "@/components/ts/key";
import { Logo } from "@/components/ts/logo";
import { pinDigits } from "@/components/ts/pin-pad";
import { unreachable } from "@/lib/client/unreachable";
import { maskEmail } from "@/lib/util/mask-email";
import { enterCode, sendEmail } from "./email-actions";

/** Supabase sends one address at most one email a minute. */
const RESEND_AFTER_S = 60;

/** H2 and H3 (HD2 on the laptop). The email always has a link; it has a code too once the project has its own template. */
export function EmailSignIn({ linkFailed }: { linkFailed: boolean }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [wait, setWait] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (wait === 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const send = () =>
    startTransition(async () => {
      setError(null);
      const result = await sendEmail(email).catch(() => null);
      if (!result?.ok) return setError(result?.error.message ?? unreachable("send the email"));
      setCode("");
      setSent(true);
      setWait(RESEND_AFTER_S);
    });
  const enter = () =>
    startTransition(async () => {
      setError(null);
      try {
        const result = await enterCode(email, code);
        if (!result.ok) setError(result.error.message);
      } catch {
        setError(unreachable("check that"));
      }
    });

  const title = "text-[28px] leading-[1.2] font-bold text-ink-strong lg:font-display lg:text-4xl lg:leading-[1.1] lg:tracking-[-0.9px]";
  return (
    <div className="flex min-h-dvh flex-col lg:bg-field">
      <header className="hidden border-b-2 border-hairline bg-surface lg:block">
        <div className="mx-auto flex min-h-17.5 max-w-274 items-center gap-2.5 px-4">
          <Logo />
        </div>
      </header>
      <main className="flex flex-1 justify-center px-4 pt-[max(60px,env(safe-area-inset-top))] pb-[max(34px,env(safe-area-inset-bottom))] lg:items-start lg:py-12">
        <section aria-labelledby="sign-in-title" className="flex w-full max-w-100 flex-col gap-6 lg:max-w-130 lg:rounded-lg lg:border-2 lg:border-hairline lg:bg-surface lg:p-9">
          <div className="flex items-center gap-2.5 lg:hidden">
            <Logo />
          </div>
          {!sent ? (
            <form
              noValidate
              className="flex flex-col gap-6"
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <div className="flex flex-col gap-1.5">
                <h1 id="sign-in-title" className={title}>
                  Sign in
                </h1>
                <p className="text-[17px] leading-normal text-muted-foreground">New here? The same steps create your account.</p>
              </div>
              {linkFailed && !error && <Banner variant="caution">That link didn&apos;t work. It opens once, in the browser you asked from. Ask for a new one here.</Banner>}
              <div className="flex flex-col gap-2">
                <label htmlFor="sign-in-email" className={labelClass}>
                  Email address
                </label>
                <input
                  id="sign-in-email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={error !== null}
                  aria-describedby={error ? "sign-in-msg" : "sign-in-help"}
                  className={inputClass(error !== null)}
                />
                {error && <FieldError id="sign-in-msg">{error}</FieldError>}
                <span id="sign-in-help" className={helpClass}>
                  We&apos;ll email you a link to sign in with. No password to remember.
                </span>
              </div>
              <Key type="submit" size="big" disabled={pending || !email.trim()}>
                {pending ? "Sending…" : "Email me a link"}
              </Key>
              <p className="text-center text-sm leading-[1.45] text-muted-foreground">
                We use your email only to sign you in.{" "}
                <Link href="/privacy" className="font-bold text-ocean underline">
                  Privacy notice
                </Link>
              </p>
            </form>
          ) : (
            <form
              noValidate
              className="flex flex-col gap-6"
              onSubmit={(e) => {
                e.preventDefault();
                if (code.length === 6) enter();
              }}
            >
              <div className="flex flex-col gap-1.5">
                <h1 id="sign-in-title" className={title}>
                  Check your email
                </h1>
                <p className="text-[17px] leading-normal text-muted-foreground">
                  We sent a sign-in email to <strong className="font-bold text-ink-strong">{maskEmail(email)}</strong>. Open its link in this browser. If it shows a 6-digit code, you can type that here instead.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="sign-in-code" className={labelClass}>
                  Sign-in code, if there is one
                </label>
                <input
                  id="sign-in-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={code}
                  onChange={(e) => setCode(pinDigits(e.target.value))}
                  aria-invalid={error !== null}
                  aria-describedby={error ? "sign-in-msg" : undefined}
                  className={`${inputClass(error !== null)} tracking-[6px]`}
                />
                {error && <FieldError id="sign-in-msg">{error}</FieldError>}
              </div>
              <Key type="submit" size="big" disabled={pending || code.length < 6}>
                {pending ? "Checking…" : "Continue"}
              </Key>
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <Key variant="text" onClick={send} disabled={pending || wait > 0} className="border-0 bg-transparent px-1">
                  {wait > 0 ? `Resend in ${Math.floor(wait / 60)}:${String(wait % 60).padStart(2, "0")}` : "Send another email"}
                </Key>
                <Key
                  variant="text"
                  onClick={() => {
                    setSent(false);
                    setError(null);
                  }}
                >
                  Use a different email
                </Key>
              </div>
              <p className={helpClass}>Nothing yet? Check spam or promotions.</p>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
