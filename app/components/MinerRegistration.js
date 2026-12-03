
"use client";

import { useState } from "react";

function today() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function MinerRegistration({ onComplete }) {
  const [form, setForm] = useState({
    name: "",
    mine: "",
    job: "",
    startDate: today(),
    workDays: "14",
    restDays: "14",
  });

  const [error, setError] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  }

  function handleSubmit(e) {
    e.preventDefault();

    const name = form.name.trim();

    if (!name) {
      setError("Нэрээ оруулна уу.");
      return;
    }

    const work = Number(form.workDays);
    const rest = Number(form.restDays);

    if (
      !Number.isInteger(work) ||
      !Number.isInteger(rest) ||
      work < 1 ||
      rest < 1 ||
      work > 90 ||
      rest > 90
    ) {
      setError("Ажиллах болон амрах хоног 1–90-ийн хооронд байна.");
      return;
    }

    const profile = {
      name,
      mine: form.mine.trim(),
      job: form.job.trim(),
    };

    const settings = {
      startDate: form.startDate,
      workDays: work,
      restDays: rest,
    };

    try {
      localStorage.setItem(
        "shift-life-profile",
        JSON.stringify(profile)
      );

      localStorage.setItem(
        "shift-life-settings",
        JSON.stringify(settings)
      );

      onComplete(profile);
    } catch (error) {
      setError("Мэдээлэл хадгалахад алдаа гарлаа. Дахин оролдоно уу.");
    }
  }

  const inputStyle =
    "w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/10";

  const labelStyle =
    "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080f1c] px-4 py-8 sm:px-6">
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl">

        {/* Толгой хэсэг */}
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 to-slate-800 px-6 py-9 text-white sm:px-10 sm:py-11">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-orange-500/10 blur-2xl" />

          <div className="relative">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-orange-400/20 bg-orange-500/10 text-3xl">
              ⛏️
            </div>

            <p className="text-xs font-bold tracking-[0.3em] text-orange-400">
              SHIFT LIFE
            </p>

            <h1 className="mt-3 text-3xl font-black sm:text-4xl">
              Тавтай морил!
            </h1>

            <p className="mt-3 max-w-md text-sm leading-7 text-slate-300">
              Уурхайчны өдөр тутмын амьдрал, ажил амралтын
              хуваариа нэг дороос удирдаарай.
            </p>

            <div className="mt-7 flex items-center gap-2">
              <span className="h-1.5 w-10 rounded-full bg-orange-500" />
              <span className="h-1.5 w-5 rounded-full bg-slate-600" />
              <span className="h-1.5 w-5 rounded-full bg-slate-600" />
            </div>
          </div>
        </div>

        {/* Бүртгэлийн форм */}
        <form
          onSubmit={handleSubmit}
          className="space-y-7 px-5 py-7 sm:px-10 sm:py-9"
        >
          <section>
            <div className="mb-5">
              <p className="text-xs font-bold tracking-widest text-orange-500">
                01 / ХУВИЙН МЭДЭЭЛЭЛ
              </p>

              <h2 className="mt-2 text-xl font-bold text-slate-900">
                Таны тухай
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Өөрийн мэдээллээ оруулна уу.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label className={labelStyle}>
                  Таны нэр *
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Нэрээ оруулна уу"
                  required
                  maxLength={60}
                  className={inputStyle}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelStyle}>
                    Ажиллаж буй уурхай
                  </label>

                  <input
                    name="mine"
                    value={form.mine}
                    onChange={handleChange}
                    placeholder="Уурхайн нэр"
                    maxLength={80}
                    className={inputStyle}
                  />
                </div>

                <div>
                  <label className={labelStyle}>
                    Албан тушаал
                  </label>

                  <input
                    name="job"
                    value={form.job}
                    onChange={handleChange}
                    placeholder="Жишээ: Оператор"
                    maxLength={80}
                    className={inputStyle}
                  />
                </div>
              </div>
            </div>
          </section>

          <div className="border-t border-slate-100" />

          <section>
            <div className="mb-5">
              <p className="text-xs font-bold tracking-widest text-orange-500">
                02 / РОСТЕРЫН МЭДЭЭЛЭЛ
              </p>

              <h2 className="mt-2 text-xl font-bold text-slate-900">
                Таны ээлжийн хуваарь
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Ажиллах болон амрах хоногоо тохируулна уу.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label className={labelStyle}>
                  Ростер эхэлсэн огноо *
                </label>

                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  required
                  className={inputStyle}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelStyle}>
                    Ажиллах хоног *
                  </label>

                  <input
                    type="number"
                    name="workDays"
                    min="1"
                    max="90"
                    value={form.workDays}
                    onChange={handleChange}
                    required
                    className={inputStyle}
                  />
                </div>

                <div>
                  <label className={labelStyle}>
                    Амрах хоног *
                  </label>

                  <input
                    type="number"
                    name="restDays"
                    min="1"
                    max="90"
                    value={form.restDays}
                    onChange={handleChange}
                    required
                    className={inputStyle}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Ростерын жишээ */}
          <div className="rounded-2xl border border-orange-100 bg-orange-50 p-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">📅</span>

              <div>
                <p className="text-sm font-bold text-slate-900">
                  Таны ростер
                </p>

                <p className="mt-1 text-sm text-slate-600">
                  {form.workDays || 0} хоног ажиллаад{" "}
                  {form.restDays || 0} хоног амарна.
                </p>
              </div>
            </div>
          </div>

          {/* Алдааны мэдээлэл */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              ⚠️ {error}
            </div>
          )}

          {/* Бүртгүүлэх товч */}
          <button
            type="submit"
            className="w-full rounded-xl bg-orange-500 px-5 py-4 font-bold text-slate-950 shadow-lg shadow-orange-500/20 transition hover:bg-orange-400 active:scale-[0.99]"
          >
            Бүртгэлээ дуусгах →
          </button>

          <p className="text-center text-xs leading-6 text-slate-400">
            Таны мэдээлэл энэ төхөөрөмжийн браузерт хадгалагдана.
          </p>
        </form>
      </div>
    </main>
  );
}
