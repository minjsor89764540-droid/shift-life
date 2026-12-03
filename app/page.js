
"use client";

import { useEffect, useState } from "react";
import ShiftDashboard from "./components/ShiftDashboard";
import MinerRegistration from "./components/MinerRegistration";

export default function Home() {
  const [profile, setProfile] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem("shift-life-profile");

      if (savedProfile) {
        setProfile(JSON.parse(savedProfile));
      }
    } catch (error) {
      console.error("Бүртгэлийн мэдээлэл уншихад алдаа гарлаа:", error);
      localStorage.removeItem("shift-life-profile");
    }

    setLoaded(true);
  }, []);

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Түр хүлээнэ үү...
      </div>
    );
  }

  if (!profile) {
    return <MinerRegistration onComplete={setProfile} />;
  }

  return <ShiftDashboard />;
}
