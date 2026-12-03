
"use client";

import { useEffect, useState } from "react";

const quotes = [
  "Монголын хөгжилд өөрийн бие, сэтгэлээ зориулж яваа уурхайчин танд баярлалаа!",
  "Хүнд хөдөлмөрийн ард бахархам амжилт байдаг.",
  "Өнөөдрийн хичээл зүтгэл маргаашийн амжилтын үндэс.",
  "Гэр бүл тань таныг хүлээж байгаа. Өөрийгөө сайн хамгаалаарай.",
  "Таны хөдөлмөр үнэ цэнтэй. Өдөр бүр өөрөөрөө бахархаарай.",
  "Аюулгүй ажиллаж, эрүүл энх гэртээ харих нь хамгийн чухал.",
  "Таны тэсвэр, хатуужил гэр бүлийн тань бахархал юм.",
];

function getDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) return null;

  return date;
}

function getDayDifference(firstDate, secondDate) {
  const first = new Date(
    firstDate.getFullYear(),
    firstDate.getMonth(),
    firstDate.getDate()
  );

  const second = new Date(
    secondDate.getFullYear(),
    secondDate.getMonth(),
    secondDate.getDate()
  );

  return Math.round((second - first) / 86400000);
}

function addDays(date, days) {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + days
  );
}

function formatDate(date) {
  return date.toLocaleDateString("mn-MN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function ShiftDashboard() {
  const [today, setToday] = useState(() => new Date());
  const [startDate, setStartDate] = useState(getDateString(new Date()));
  const [workDays, setWorkDays] = useState("14");
  const [restDays, setRestDays] = useState("14");

  const [profile, setProfile] = useState(null);
  const [editProfile, setEditProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: "",
    mine: "",
    job: "",
  });

  const [loaded, setLoaded] = useState(false);
  const [calendarDate, setCalendarDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem("shift-life-settings");

      if (savedSettings) {
        const settings = JSON.parse(savedSettings);

        if (parseDate(settings.startDate)) {
          setStartDate(settings.startDate);
        }

        if (
          Number.isInteger(settings.workDays) &&
          settings.workDays >= 1 &&
          settings.workDays <= 90
        ) {
          setWorkDays(String(settings.workDays));
        }

        if (
          Number.isInteger(settings.restDays) &&
          settings.restDays >= 1 &&
          settings.restDays <= 90
        ) {
          setRestDays(String(settings.restDays));
        }
      }

      const savedProfile = localStorage.getItem("shift-life-profile");

      if (savedProfile) {
        const data = JSON.parse(savedProfile);
        setProfile(data);
        setProfileForm({
          name: data.name || "",
          mine: data.mine || "",
          job: data.job || "",
        });
      }
    } catch (error) {
      console.error("Мэдээлэл уншихад алдаа гарлаа:", error);
    }

    setLoaded(true);
  }, []);

  const start = parseDate(startDate);
  const workNumber = Number(workDays);
  const restNumber = Number(restDays);
  const cycle = workNumber + restNumber;

  const settingsValid =
    loaded &&
    start !== null &&
    Number.isInteger(workNumber) &&
    Number.isInteger(restNumber) &&
    workNumber >= 1 &&
    workNumber <= 90 &&
    restNumber >= 1 &&
    restNumber <= 90;

  useEffect(() => {
    if (!settingsValid) return;

    try {
      localStorage.setItem(
        "shift-life-settings",
        JSON.stringify({
          startDate,
          workDays: workNumber,
          restDays: restNumber,
        })
      );
    } catch (error) {
      console.error("Тохиргоо хадгалахад алдаа гарлаа:", error);
    }
  }, [settingsValid, startDate, workNumber, restNumber]);

  const todayDifference = start
    ? getDayDifference(start, today)
    : -1;

  const hasStarted = settingsValid && todayDifference >= 0;
  const dayNumber = hasStarted ? (todayDifference % cycle) + 1 : 0;
  const isWorking = hasStarted && dayNumber <= workNumber;

  const remaining = hasStarted
    ? isWorking
      ? workNumber - dayNumber + 1
      : cycle - dayNumber + 1
    : 0;

  const daysUntilStart =
    settingsValid && todayDifference < 0
      ? Math.abs(todayDifference)
      : 0;

  // Дараагийн амралт болон ажил эхлэх хүртэлх хоног
  const daysUntilNextRest = !settingsValid
    ? 0
    : !hasStarted
    ? daysUntilStart + workNumber
    : isWorking
    ? workNumber - dayNumber + 1
    : cycle - dayNumber + 1 + workNumber;

  const daysUntilNextWork = !settingsValid
    ? 0
    : !hasStarted
    ? daysUntilStart
    : isWorking
    ? workNumber - dayNumber + 1 + restNumber
    : cycle - dayNumber + 1;

  const nextRestDate = settingsValid
    ? addDays(today, daysUntilNextRest)
    : null;

  const nextWorkDate = settingsValid
    ? addDays(today, daysUntilNextWork)
    : null;

  function handleProfileSave(e) {
    e.preventDefault();

    const updatedProfile = {
      name: profileForm.name.trim(),
      mine: profileForm.mine.trim(),
      job: profileForm.job.trim(),
    };

    if (!updatedProfile.name) {
      alert("Нэрээ оруулна уу.");
      return;
    }

    try {
      localStorage.setItem(
        "shift-life-profile",
        JSON.stringify(updatedProfile)
      );
      setProfile(updatedProfile);
      setEditProfile(false);
    } catch (error) {
      console.error("Профайл хадгалахад алдаа гарлаа:", error);
      alert("Мэдээлэл хадгалахад алдаа гарлаа.");
    }
  }

  const weekdays = [
    "Даваа",
    "Мягмар",
    "Лхагва",
    "Пүрэв",
    "Баасан",
    "Бямба",
    "Ням",
  ];

  const monthName = calendarDate.toLocaleDateString("mn-MN", {
    year: "numeric",
    month: "long",
  });

  const firstDay = new Date(
    calendarDate.getFullYear(),
    calendarDate.getMonth(),
    1
  );

  const offset = (firstDay.getDay() + 6) % 7;

  const daysInMonth = new Date(
    calendarDate.getFullYear(),
    calendarDate.getMonth() + 1,
    0
  ).getDate();

  function getDayInfo(day) {
    if (!settingsValid) {
      return { status: "unknown", number: 0 };
    }

    const date = new Date(
      calendarDate.getFullYear(),
      calendarDate.getMonth(),
      day
    );

    const difference = getDayDifference(start, date);

    if (difference < 0) {
      return { status: "unknown", number: 0 };
    }

    const number = (difference % cycle) + 1;

    return {
      status: number <= workNumber ? "work" : "rest",
      number,
    };
  }

  function changeMonth(amount) {
    setCalendarDate(
      new Date(
        calendarDate.getFullYear(),
        calendarDate.getMonth() + amount,
        1
      )
    );
    setSelectedDate(null);
  }

  function goToToday() {
    const currentDate = new Date();
    setToday(currentDate);
    setCalendarDate(currentDate);
    setSelectedDate(currentDate.getDate());
  }

  function selectDay(day) {
    setSelectedDate(day);
  }

  const selectedInfo = selectedDate
    ? getDayInfo(selectedDate)
    : null;

  const selectedFullDate = selectedDate
    ? new Date(
        calendarDate.getFullYear(),
        calendarDate.getMonth(),
        selectedDate
      )
    : null;

  const quote = quotes[today.getDate() % quotes.length];

  if (!loaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080f1c] text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-orange-500" />
          <p className="text-sm text-slate-400">Түр хүлээнэ үү...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080f1c] text-white">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8">

        {/* HEADER */}
        <header className="flex flex-col gap-4 border-b border-slate-800 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              SHIFT <span className="text-orange-500">LIFE.</span>
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Уурхайчдын ээлжийн амьдрал
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5">
              <p className="text-[10px] font-bold tracking-widest text-slate-500">
                ӨНӨӨДӨР
              </p>
              <p className="mt-1 text-sm font-semibold">
                {formatDate(today)}
              </p>
            </div>

            <button
              onClick={() => {
                setProfileForm({
                  name: profile?.name || "",
                  mine: profile?.mine || "",
                  job: profile?.job || "",
                });
                setEditProfile(true);
              }}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-semibold transition hover:border-orange-500 hover:text-orange-400"
            >
              ✏️ Мэдээлэл засах
            </button>
          </div>
        </header>

        {/* PROFILE */}
        {profile && (
          <section className="mt-6 rounded-2xl border border-slate-700 bg-gradient-to-r from-slate-900 to-slate-800 p-5 sm:p-7">
            <p className="text-xs font-bold tracking-widest text-orange-500">
              ТАВТАЙ МОРИЛНО УУ
            </p>

            <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold sm:text-3xl">
                  Сайн байна уу, {profile.name}! 👋
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  Таны хөдөлмөр үнэ цэнтэй.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {profile.mine && (
                  <span className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-300">
                    ⛏️ {profile.mine}
                  </span>
                )}
                {profile.job && (
                  <span className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-300">
                    👷 {profile.job}
                  </span>
                )}
              </div>
            </div>
          </section>
        )}

        {/* HERO */}
        <section className="relative mt-6 overflow-hidden rounded-3xl border border-slate-700 bg-gradient-to-br from-slate-800 via-slate-900 to-[#080f1c] p-6 sm:mt-8 sm:p-10">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-orange-500/10 blur-3xl" />

          <div className="relative">
            <p className="text-xs font-bold tracking-[3px] text-orange-500 sm:text-sm">
              УУРХАЙЧДАД ЗОРИУЛАВ
            </p>
            <h2 className="mt-4 max-w-2xl text-3xl font-black leading-tight sm:text-5xl">
              Таны ээлжийн амьдрал,
              <span className="text-orange-500"> нэг дор.</span>
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
              Ажил, амралтын хуваариа хянаж,
              гэр бүлдээ зориулах цагаа төлөвлөөрэй.
            </p>
          </div>
        </section>

        {/* ӨНӨӨДРИЙН МЭДЭЭЛЭЛ */}
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

          <div className="rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">Өнөөдрийн төлөв</p>
              <span className="text-xl">📍</span>
            </div>
            <h3 className={`mt-5 text-2xl font-black sm:text-3xl ${
              !settingsValid
                ? "text-slate-400"
                : !hasStarted
                ? "text-blue-400"
                : isWorking
                ? "text-orange-500"
                : "text-green-400"
            }`}>
              {!settingsValid
                ? "ТОХИРУУЛААГҮЙ"
                : !hasStarted
                ? "ЭХЛЭХЭД БЭЛДЭЖ БАЙНА"
                : isWorking
                ? "АЖИЛТАЙ"
                : "АМРАЛТТАЙ"}
            </h3>
            <p className="mt-3 text-sm text-slate-400">
              {!settingsValid
                ? "Ростерын мэдээллээ шалгана уу"
                : !hasStarted
                ? `Ростер эхлэхэд ${daysUntilStart} хоног`
                : `Ростерын ${dayNumber} дахь өдөр`}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">
                {hasStarted ? "Үлдсэн хугацаа" : "Эхлэх хугацаа"}
              </p>
              <span className="text-xl">⏳</span>
            </div>
            <h3 className="mt-5 text-4xl font-black">
              {settingsValid
                ? hasStarted
                  ? remaining
                  : daysUntilStart
                : "--"}
              <span className="ml-2 text-lg font-medium text-slate-400">
                хоног
              </span>
            </h3>
            <p className="mt-3 text-sm text-slate-400">
              {!settingsValid
                ? "Тохиргоо хийсний дараа харагдана"
                : !hasStarted
                ? "Ростер эхлэх хүртэл"
                : isWorking
                ? "Амралт эхлэх хүртэл"
                : "Ажил эхлэх хүртэл"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">Таны ростер</p>
              <span className="text-xl">🔄</span>
            </div>
            <h3 className="mt-5 text-4xl font-black text-orange-500">
              {settingsValid ? `${workNumber}/${restNumber}` : "--"}
            </h3>
            <p className="mt-3 text-sm text-slate-400">
              Ажиллах / Амрах хоног
            </p>
          </div>
        </section>

        {/* ДАРААГИЙН АМРАЛТ БА АЖИЛ */}
        <section className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">

          <div className="relative overflow-hidden rounded-2xl border border-green-500/20 bg-gradient-to-br from-green-500/10 to-slate-900 p-5 sm:p-6">
            <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-green-500/10 blur-2xl" />

            <div className="relative">
              <p className="text-sm font-bold tracking-wider text-green-400">
                🌿 ДАРААГИЙН АМРАЛТ
              </p>

              <h3 className="mt-5 text-4xl font-black text-white">
                {settingsValid ? daysUntilNextRest : "--"}
                <span className="ml-2 text-lg font-medium text-slate-400">
                  хоног
                </span>
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                {settingsValid
                  ? hasStarted && !isWorking
                    ? "Дараагийн амралт эхлэх хүртэл"
                    : "Амралт эхлэх хүртэл"
                  : "Ростерын тохиргоо хийнэ үү"}
              </p>

              {nextRestDate && (
                <div className="mt-5 border-t border-green-500/20 pt-4">
                  <p className="text-xs text-slate-500">
                    АМРАЛТ ЭХЛЭХ ОГНОО
                  </p>
                  <p className="mt-1 text-base font-bold text-green-300">
                    {formatDate(nextRestDate)}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-orange-500/20 bg-gradient-to-br from-orange-500/10 to-slate-900 p-5 sm:p-6">
            <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-orange-500/10 blur-2xl" />

            <div className="relative">
              <p className="text-sm font-bold tracking-wider text-orange-400">
                ⛏️ ДАРААГИЙН АЖИЛ
              </p>

              <h3 className="mt-5 text-4xl font-black text-white">
                {settingsValid ? daysUntilNextWork : "--"}
                <span className="ml-2 text-lg font-medium text-slate-400">
                  хоног
                </span>
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                {settingsValid
                  ? hasStarted && isWorking
                    ? "Дараагийн ажил эхлэх хүртэл"
                    : "Ажил эхлэх хүртэл"
                  : "Ростерын тохиргоо хийнэ үү"}
              </p>

              {nextWorkDate && (
                <div className="mt-5 border-t border-orange-500/20 pt-4">
                  <p className="text-xs text-slate-500">
                    АЖИЛ ЭХЛЭХ ОГНОО
                  </p>
                  <p className="mt-1 text-base font-bold text-orange-300">
                    {formatDate(nextWorkDate)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* РОСТЕРЫН ТОХИРГОО */}
        <section className="mt-6 rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-7">
          <div>
            <p className="text-xs font-bold tracking-widest text-orange-500">
              ТОХИРГОО
            </p>
            <h3 className="mt-2 text-xl font-bold">
              ⚙️ Ростерын тохиргоо
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Өөрийн ажил, амралтын хуваарийг оруулна уу.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Ростер эхэлсэн огноо
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full min-w-0 rounded-xl border border-slate-700 bg-slate-800 p-3 text-white outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Ажиллах хоног
              </label>
              <input
                type="number"
                min="1"
                max="90"
                value={workDays}
                onChange={(e) => setWorkDays(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 p-3 text-white outline-none transition focus:border-orange-500"
              />
              <p className="mt-1 text-xs text-slate-500">1–90 хоног</p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Амрах хоног
              </label>
              <input
                type="number"
                min="1"
                max="90"
                value={restDays}
                onChange={(e) => setRestDays(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 p-3 text-white outline-none transition focus:border-orange-500"
              />
              <p className="mt-1 text-xs text-slate-500">1–90 хоног</p>
            </div>
          </div>

          {!settingsValid && (
            <p className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
              Огноо болон ажиллах, амрах хоногийг зөв оруулна уу. Хоног 1–90 хооронд бүхэл тоо байх ёстой.
            </p>
          )}

          <p className="mt-4 text-xs leading-6 text-slate-500">
            Жишээ: 14 хоног ажиллаад 14 хоног амрах бол 14 / 14 гэж тохируулна.
            Зөв тохиргоо автоматаар хадгалагдана.
          </p>
        </section>

        {/* КАЛЕНДАРЬ */}
        <section className="mt-6 rounded-2xl border border-slate-700 bg-slate-900 p-4 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold tracking-widest text-orange-500">
                САРЫН ХУВААРЬ
              </p>
              <h3 className="mt-2 text-xl font-bold">
                📅 Ээлжийн календарь
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Өдөр дээр дарж тухайн өдрийн мэдээллийг хараарай.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 text-xs">
              <span className="text-orange-400">● Ажилтай</span>
              <span className="text-green-400">● Амралттай</span>
              <span className="text-slate-500">● Тодорхойгүй</span>
            </div>
          </div>

          <div className="my-5 flex items-center justify-between gap-2">
            <button
              onClick={() => changeMonth(-1)}
              aria-label="Өмнөх сар"
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 transition hover:border-orange-500 hover:text-orange-400"
            >
              ←
            </button>

            <div className="text-center">
              <h4 className="text-lg font-bold capitalize sm:text-xl">
                {monthName}
              </h4>
              <button
                onClick={goToToday}
                className="mt-1 text-xs font-semibold text-orange-400 transition hover:text-orange-300"
              >
                Өнөөдөр рүү буцах
              </button>
            </div>

            <button
              onClick={() => changeMonth(1)}
              aria-label="Дараагийн сар"
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 transition hover:border-orange-500 hover:text-orange-400"
            >
              →
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {weekdays.map((day) => (
              <div
                key={day}
                className="py-2 text-center text-[10px] font-semibold text-slate-400 sm:text-xs"
              >
                <span className="sm:hidden">{day.slice(0, 2)}</span>
                <span className="hidden sm:inline">{day}</span>
              </div>
            ))}

            {Array.from({ length: offset }).map((_, index) => (
              <div key={`empty-${index}`} />
            ))}

            {Array.from({ length: daysInMonth }).map((_, index) => {
              const day = index + 1;
              const info = getDayInfo(day);

              const isToday =
                day === today.getDate() &&
                calendarDate.getMonth() === today.getMonth() &&
                calendarDate.getFullYear() === today.getFullYear();

              const isSelected = selectedDate === day;

              return (
                <button
                  type="button"
                  key={day}
                  onClick={() => selectDay(day)}
                  aria-pressed={isSelected}
                  className={`flex aspect-square min-w-0 flex-col items-center justify-center rounded-lg border transition sm:rounded-xl ${
                    info.status === "work"
                      ? "border-orange-500/30 bg-orange-500/10 text-orange-400 hover:bg-orange-500/20"
                      : info.status === "rest"
                      ? "border-green-500/30 bg-green-500/10 text-green-400 hover:bg-green-500/20"
                      : "border-slate-800 bg-slate-800/50 text-slate-500 hover:bg-slate-700"
                  } ${
                    isToday ? "ring-2 ring-white ring-offset-2 ring-offset-slate-900" : ""
                  } ${
                    isSelected ? "scale-95 border-white bg-white/10" : ""
                  }`}
                >
                  <span className="text-xs font-bold sm:text-sm">{day}</span>
                  <span className="mt-0.5 text-[8px] sm:text-[10px]">
                    {info.status === "work"
                      ? "Ажил"
                      : info.status === "rest"
                      ? "Амралт"
                      : "—"}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedDate && selectedInfo && selectedFullDate && (
            <div className="mt-5 rounded-2xl border border-slate-700 bg-slate-800/80 p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-bold tracking-widest text-slate-500">
                    СОНГОСОН ӨДӨР
                  </p>
                  <h4 className="mt-1 text-lg font-bold">
                    {selectedFullDate.toLocaleDateString("mn-MN", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      weekday: "long",
                    })}
                  </h4>
                </div>

                <span className={`w-fit rounded-xl px-4 py-2 text-sm font-bold ${
                  selectedInfo.status === "work"
                    ? "bg-orange-500/15 text-orange-400"
                    : selectedInfo.status === "rest"
                    ? "bg-green-500/15 text-green-400"
                    : "bg-slate-700 text-slate-300"
                }`}>
                  {selectedInfo.status === "work"
                    ? "● АЖИЛТАЙ"
                    : selectedInfo.status === "rest"
                    ? "● АМРАЛТТАЙ"
                    : "● ТОХИРУУЛААГҮЙ"}
                </span>
              </div>

              {selectedInfo.status !== "unknown" && (
                <p className="mt-3 text-sm text-slate-400">
                  Ростерын <span className="font-bold text-white">{selectedInfo.number}</span> дахь өдөр
                </p>
              )}

              {selectedInfo.status === "unknown" && (
                <p className="mt-3 text-sm text-slate-400">
                  {!settingsValid
                    ? "Ростерын тохиргоогоо зөв оруулна уу."
                    : "Энэ өдөр ростер эхлэх огнооноос өмнө байна."}
                </p>
              )}
            </div>
          )}
        </section>

        {/* ӨДРИЙН УРАМ ЗОРИГ */}
        <section className="relative mt-6 overflow-hidden rounded-2xl border border-orange-500/20 bg-gradient-to-br from-orange-500/10 to-slate-900 p-6 sm:p-8">
          <div className="relative">
            <p className="text-xs font-bold tracking-[3px] text-orange-500">
              ӨДРИЙН УРАМ ЗОРИГ
            </p>
            <h3 className="mt-4 text-xl font-bold leading-relaxed sm:text-2xl">
              “{quote}”
            </h3>
            <p className="mt-4 text-sm leading-7 text-slate-400">
              Монголын хөгжилд өөрийн бие, сэтгэлээ зориулж яваа
              уурхайчин танд баярлалаа. 🇲🇳
            </p>
          </div>
        </section>

        {/* ПРОФАЙЛ ЗАСАХ */}
        {editProfile && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setEditProfile(false);
              }
            }}
          >
            <form
              onSubmit={handleProfileSave}
              className="my-auto w-full max-w-md rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold tracking-widest text-orange-500">
                    SHIFT LIFE
                  </p>
                  <h2 className="mt-2 text-xl font-bold">
                    Миний мэдээлэл
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setEditProfile(false)}
                  aria-label="Хаах"
                  className="rounded-lg bg-slate-800 px-3 py-2 text-slate-300 transition hover:bg-slate-700"
                >
                  ✕
                </button>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="mb-2 block text-sm text-slate-400">
                    Таны нэр
                  </label>
                  <input
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        name: e.target.value,
                      })
                    }
                    required
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 p-3 text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-400">
                    Ажиллаж буй уурхай
                  </label>
                  <input
                    value={profileForm.mine}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        mine: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 p-3 text-white outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-400">
                    Албан тушаал
                  </label>
                  <input
                    value={profileForm.job}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        job: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 p-3 text-white outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setEditProfile(false)}
                  className="flex-1 rounded-xl border border-slate-700 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800"
                >
                  Болих
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-orange-500 py-3 text-sm font-bold text-slate-950 transition hover:bg-orange-400"
                >
                  Хадгалах
                </button>
              </div>
            </form>
          </div>
        )}

        {/* FOOTER */}
        <footer className="border-t border-slate-800 py-8 text-center text-xs text-slate-500 sm:py-10 sm:text-sm">
          <p className="font-bold tracking-widest">
            SHIFT <span className="text-orange-500">LIFE.</span>
          </p>
          <p className="mt-2">© 2026 · Уурхайчин танд зориулав.</p>
          <p className="mt-2 text-slate-600">
            Аюулгүй ажиллаж, эрүүл энх гэртээ харьж яваарай.
          </p>
        </footer>
      </div>
    </main>
  );
}
