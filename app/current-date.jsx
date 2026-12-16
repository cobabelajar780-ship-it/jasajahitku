"use client";

import { useEffect, useState } from "react";

export default function CurrentDate() {
  const [today, setToday] = useState("Memuat tanggal...");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setToday(new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Jakarta",
      }).format(new Date()));
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  return today;
}
