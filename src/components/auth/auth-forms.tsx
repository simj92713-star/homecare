"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Field, inputClass } from "@/components/ui/form";
import { LoadingOverlay } from "@/components/ui/loading";
import { createBrowserSupabase } from "@/lib/supabase/browser";

function authMessage(message: string) {
  if (message.includes("Invalid login credentials")) {
    return "이메일 또는 비밀번호가 올바르지 않습니다.";
  }
  if (message.includes("Email not confirmed")) {
    return "이메일 인증을 마친 뒤에 로그인해 주세요.";
  }
  if (message.toLowerCase().includes("password")) {
    return "비밀번호를 다시 확인해 주세요.";
  }
  return "요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";
}

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        setError("");
        const form = new FormData(event.currentTarget);
        const supabase = createBrowserSupabase();
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: String(form.get("email") ?? ""),
          password: String(form.get("password") ?? ""),
        });
        if (signInError) {
          setPending(false);
          setError(authMessage(signInError.message));
          return;
        }
        router.push("/dashboard");
        router.refresh();
      }}
    >
      {pending ? <LoadingOverlay label="로그인 중" /> : null}
      {error ? <Alert>{error}</Alert> : null}
      <Field label="이메일">
        <input className={inputClass} name="email" type="email" required autoComplete="email" />
      </Field>
      <Field label="비밀번호">
        <input className={inputClass} name="password" type="password" required autoComplete="current-password" />
      </Field>
      <Button pending={pending} pendingLabel="로그인 중" className="w-full" type="submit">
        로그인
      </Button>
      <p className="text-base text-muted">
        <Link className="font-semibold text-brand-dark underline" href="/signup">
          회원가입
        </Link>
        {" · "}
        <Link className="font-semibold text-brand-dark underline" href="/reset-password">
          비밀번호 재설정
        </Link>
      </p>
    </form>
  );
}

export function SignupForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        setError("");
        const form = new FormData(event.currentTarget);
        const email = String(form.get("email") ?? "");
        const supabase = createBrowserSupabase();
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password: String(form.get("password") ?? ""),
          options: {
            emailRedirectTo: `${window.location.origin}/login`,
            data: {
              name: String(form.get("name") ?? ""),
              organization_name: String(form.get("organizationName") ?? ""),
              business_phone: String(form.get("businessPhone") ?? ""),
            },
          },
        });
        if (signUpError) {
          setPending(false);
          setError(authMessage(signUpError.message));
          return;
        }
        if (data.session) {
          router.push("/dashboard");
          router.refresh();
          return;
        }
        setPending(false);
        setNotice("가입 메일을 확인해 주세요. 인증 후 로그인하면 업체가 준비되어 있습니다.");
      }}
    >
      {pending ? <LoadingOverlay label="가입 처리 중" /> : null}
      {error ? <Alert>{error}</Alert> : null}
      {notice ? <p className="rounded-xl bg-brand-soft px-4 py-3 text-base text-brand-dark">{notice}</p> : null}
      <Field label="이메일">
        <input className={inputClass} name="email" type="email" required />
      </Field>
      <Field label="비밀번호">
        <input className={inputClass} name="password" type="password" minLength={6} required />
      </Field>
      <Field label="사용자명">
        <input className={inputClass} name="name" required />
      </Field>
      <Field label="업체명">
        <input className={inputClass} name="organizationName" required />
      </Field>
      <Field label="업체 연락처">
        <input className={inputClass} name="businessPhone" />
      </Field>
      <Button pending={pending} pendingLabel="가입 중" className="w-full" type="submit">
        계정 만들기
      </Button>
      <p className="text-base">
        <Link className="font-semibold text-brand-dark underline" href="/login">
          로그인
        </Link>
      </p>
      <p className="text-base text-muted">
        가입 전에{" "}
        <Link className="font-semibold text-brand-dark underline" href="/terms">
          이용약관
        </Link>
        과{" "}
        <Link className="font-semibold text-brand-dark underline" href="/privacy">
          개인정보 처리방침
        </Link>
        을 확인해 주세요. 유료 구독 전에는{" "}
        <Link className="font-semibold text-brand-dark underline" href="/refund">
          환불 정책
        </Link>
        도 확인해 주세요.
      </p>
    </form>
  );
}

export function ResetPasswordForm() {
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <div className="space-y-8">
      {pending ? <LoadingOverlay label="처리 중" /> : null}
      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setPending(true);
          setError("");
          const form = new FormData(event.currentTarget);
          const supabase = createBrowserSupabase();
          const { error: resetError } = await supabase.auth.resetPasswordForEmail(
            String(form.get("email") ?? ""),
            { redirectTo: `${window.location.origin}/reset-password` },
          );
          setPending(false);
          if (resetError) {
            setError(authMessage(resetError.message));
            return;
          }
          setNotice("비밀번호 재설정 링크를 이메일로 보냈습니다.");
        }}
      >
        <h2 className="text-lg font-bold text-ink">재설정 메일 받기</h2>
        {error ? <Alert>{error}</Alert> : null}
        {notice ? <p className="rounded-xl bg-brand-soft px-4 py-3 text-base text-brand-dark">{notice}</p> : null}
        <Field label="이메일">
          <input className={inputClass} name="email" type="email" required />
        </Field>
        <Button pending={pending} pendingLabel="메일 보내는 중" type="submit">
          재설정 메일 보내기
        </Button>
      </form>
      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setPending(true);
          setError("");
          const form = new FormData(event.currentTarget);
          const supabase = createBrowserSupabase();
          const { error: updateError } = await supabase.auth.updateUser({
            password: String(form.get("password") ?? ""),
          });
          setPending(false);
          if (updateError) {
            setError(authMessage(updateError.message));
            return;
          }
          setNotice("비밀번호를 변경했습니다. 로그인해 주세요.");
        }}
      >
        <h2 className="text-lg font-bold text-ink">메일 링크로 들어온 뒤 새 비밀번호 저장</h2>
        <Field label="새 비밀번호">
          <input className={inputClass} name="password" type="password" minLength={6} required />
        </Field>
        <Button pending={pending} pendingLabel="저장 중" type="submit" variant="secondary">
          새 비밀번호 저장
        </Button>
      </form>
    </div>
  );
}
