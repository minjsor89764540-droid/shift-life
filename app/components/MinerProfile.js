
"use client";

import { useEffect, useState } from "react";

export default function MinerProfile() {
  const [profile, setProfile] = useState({
    name: "",
    mine: "",
    job: "",
  });

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const savedProfile = localStorage.getItem("shift-life-profile");

    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    }
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSaved(false);
  }

  function handleSave(e) {
    e.preventDefault();

    localStorage.setItem(
      "shift-life-profile",
      JSON.stringify(profile)
    );

    setSaved(true);
  }

  return (
    <section className="w-full rounded-2xl bg-white p-5 sm:p-6 shadow-lg">
      <h2 className="text-xl font-bold text-slate-900">
        Уурхайчны бүртгэл
      </h2>

      <p className="mt-2 text-sm text-slate-500">
        Өөрийн мэдээллээ оруулж бүртгүүлээрэй.
      </p>

      <form onSubmit={handleSave} className="mt-5 space-y-4">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Таны нэр
          </label>
          <input
            name="name"
            value={profile.name}
            onChange={handleChange}
            placeholder="Нэрээ оруулна уу"
            required
            className="w-full rounded-xl border border-slate-200 p-3 text-slate-900 outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Ажиллаж буй уурхай
          </label>
          <input
            name="mine"
            value={profile.mine}
            onChange={handleChange}
            placeholder="Уурхайн нэр"
            className="w-full rounded-xl border border-slate-200 p-3 text-slate-900 outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Албан тушаал
          </label>
          <input
            name="job"
            value={profile.job}
            onChange={handleChange}
            placeholder="Жишээ: Экскаваторын оператор"
            className="w-full rounded-xl border border-slate-200 p-3 text-slate-900 outline-none focus:border-blue-500"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-xl bg-blue-600 p-3 font-semibold text-white transition hover:bg-blue-700"
        >
          Мэдээлэл хадгалах
        </button>

        {saved && (
          <p className="text-center text-sm font-medium text-green-600">
            Таны мэдээлэл амжилттай хадгалагдлаа!
          </p>
        )}
      </form>
    </section>
  );
}
