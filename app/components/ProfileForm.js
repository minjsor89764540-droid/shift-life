
"use client";

import { useState } from "react";

export default function ProfileForm({ onSave }) {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    mine: "",
    position: ""
  });

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.mine.trim() ||
      !form.position.trim()
    ) {
      alert("Бүх мэдээллийг бүрэн оруулна уу.");
      return;
    }

    onSave(form);
  }

  const inputStyle =
    "w-full rounded-xl border border-slate-700 bg-slate-800 p-3 text-white outline-none focus:border-orange-500";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080f1c] px-4 py-8 text-white">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-3xl border border-slate-700 bg-slate-900 p-6 sm:p-8"
      >
        <h1 className="text-3xl font-black">
          SHIFT <span className="text-orange-500">LIFE.</span>
        </h1>

        <h2 className="mt-6 text-2xl font-bold">
          Тавтай морилно уу!
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-400">
          Өөрийн мэдээллээ оруулж бүртгэлээ үүсгээрэй.
        </p>

        <div className="mt-7 space-y-5">
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Овог
            </label>
            <input
              name="lastName"
              value={form.lastName}
              onChange={handleChange}
              placeholder="Овгоо оруулна уу"
              className={inputStyle}
              maxLength={50}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Нэр
            </label>
            <input
              name="firstName"
              value={form.firstName}
              onChange={handleChange}
              placeholder="Нэрээ оруулна уу"
              className={inputStyle}
              maxLength={50}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Ажилладаг уурхай
            </label>
            <input
              name="mine"
              value={form.mine}
              onChange={handleChange}
              placeholder="Уурхайн нэр"
              className={inputStyle}
              maxLength={100}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Албан тушаал
            </label>
            <input
              name="position"
              value={form.position}
              onChange={handleChange}
              placeholder="Жишээ: Жолооч, оператор..."
              className={inputStyle}
              maxLength={100}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className="mt-8 w-full rounded-xl bg-orange-500 py-4 font-bold text-white transition hover:bg-orange-600"
        >
          Бүртгэл үүсгэх →
        </button>

        <p className="mt-4 text-center text-xs text-slate-500">
          Таны мэдээлэл энэ төхөөрөмжид хадгалагдана.
        </p>
      </form>
    </main>
  );
}
