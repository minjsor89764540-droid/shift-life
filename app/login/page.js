
"use client";

import { useState } from "react";
import { createClient } from "../../lib/supabase/client";

export default function LoginPage() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (isForgotPassword) {
        const { error } = await supabase.auth.resetPasswordForEmail(
          email,
          {
            redirectTo: `${window.location.origin}/reset-password`,
          }
        );

        if (error) throw error;

        setMessage("Нууц үг сэргээх холбоосыг таны имэйл рүү илгээлээ!");
      } else if (isRegister) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) throw error;

        setMessage("Бүртгэл амжилттай үүслээ. Имэйлээ шалгаарай!");
        setIsRegister(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        window.location.href = "/";
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-7 shadow-2xl sm:p-9">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500 text-2xl font-black">
            S
          </div>

          <h1 className="text-3xl font-black">
            Shift <span className="text-orange-500">Life</span>
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Уурхайчны амьдрал, ростерийн хуваарь
          </p>
        </div>

        <h2 className="mb-2 text-xl font-bold">
          {isForgotPassword
            ? "Нууц үг сэргээх"
            : isRegister
            ? "Шинэ бүртгэл үүсгэх"
            : "Тавтай морил"}
        </h2>

        <p className="mb-6 text-sm text-slate-400">
          {isForgotPassword
            ? "Бүртгэлтэй имэйлээ оруулна уу."
            : isRegister
            ? "Shift Life-д өөрийн бүртгэлээ үүсгээрэй."
            : "Өөрийн бүртгэлээр нэвтэрнэ үү."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Имэйл хаяг
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-orange-500"
            />
          </div>

          {!isForgotPassword && (
            <div>
              <label className="mb-2 block text-sm font-medium">
                Нууц үг
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Доод тал нь 6 тэмдэгт"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-orange-500"
              />
            </div>
          )}

          {message && (
            <p className="rounded-xl bg-slate-800 p-3 text-sm text-orange-300">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-orange-500 py-3.5 font-bold text-white transition hover:bg-orange-600 disabled:opacity-50"
          >
            {loading
              ? "Түр хүлээнэ үү..."
              : isForgotPassword
              ? "Сэргээх холбоос илгээх"
              : isRegister
              ? "Бүртгүүлэх"
              : "Нэвтрэх"}
          </button>
        </form>

        <div className="mt-5 text-center text-sm">
          {!isRegister && !isForgotPassword && (
            <button
              onClick={() => {
                setIsForgotPassword(true);
                setMessage("");
              }}
              className="font-semibold text-orange-400 hover:text-orange-300"
            >
              Нууц үг мартсан?
            </button>
          )}
        </div>

        <div className="mt-6 text-center text-sm text-slate-400">
          {isForgotPassword ? (
            <button
              onClick={() => {
                setIsForgotPassword(false);
                setMessage("");
              }}
              className="font-bold text-orange-400"
            >
              Нэвтрэх хэсэг рүү буцах
            </button>
          ) : (
            <>
              {isRegister ? "Өмнө нь бүртгэлтэй юу?" : "Бүртгэлгүй юу?"}
              <button
                type="button"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setMessage("");
                }}
                className="ml-2 font-bold text-orange-400"
              >
                {isRegister ? "Нэвтрэх" : "Бүртгэл үүсгэх"}
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
