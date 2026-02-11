"use client";

import { useEffect, useState } from "react";
import LessonText from "@/components/LessonText";
import LessonGame from "@/components/LessonGame";
import EngagementBar from "@/components/EngagementBar";
import WebcamTracker from "@/components/WebcamTracker";
import { useEngagementMetrics } from "@/lib/useEngagementMetrics";

export default function Session() {
  const [mode, setMode] = useState("text");
  const [score, setScore] = useState(80);
  const [gaze, setGaze] = useState(1);
  const [blinkRate, setBlinkRate] = useState(0);
  const { getMetrics } = useEngagementMetrics();

  async function sendVector() {
    const metrics = getMetrics();
    
    const vector = {
      typing: 1 - metrics.cursorIdle,
      idle: metrics.cursorIdle,
      gaze: gaze,
      errors: metrics.erraticMovement,
      head: gaze,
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
      <WebcamTracker setGaze={setGaze} setBlinkRate={setBlinkRate} />
      <EngagementBar score={score} />
      {mode === "text" ? <LessonText /> : <LessonGame />}
    </div>
  );
}
