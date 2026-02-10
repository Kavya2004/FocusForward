"use client";

import { useEffect, useState } from "react";
import LessonText from "@/components/LessonText";
import LessonGame from "@/components/LessonGame";
import EngagementBar from "@/components/EngagementBar";
import WebcamTracker from "@/components/WebcamTracker";

export default function Session() {
  const [mode, setMode] = useState("text");
  const [score, setScore] = useState(80);
  const [gaze, setGaze] = useState(1);

  async function sendVector() {
    const vector = {
      typing: Math.random(),
      idle: Math.random(),
      gaze: gaze,
      errors: Math.random(),
      head: Math.random(),
    };

    const res = await fetch("http://localhost:8000/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(vector),
    });

    const data = await res.json();
    setScore(data.score);
    setMode(data.mode);
  }

  useEffect(() => {
    const interval = setInterval(sendVector, 3000);
    return () => clearInterval(interval);
  }, [gaze]);

  return (
    <div className="p-6 space-y-4">
      <WebcamTracker setGaze={setGaze} />
      <EngagementBar score={score} />
      {mode === "text" ? <LessonText /> : <LessonGame />}
    </div>
  );
}
