"use client";
import { useEffect } from "react";

export default function WebcamTracker({ setGaze }: any) {
  useEffect(() => {
    const webgazer = (window as any).webgazer;
    if (!webgazer) return;

    webgazer.setGazeListener((data: any) => {
      if (!data) return;
      const focused = data.x > 0 && data.y > 0 ? 1 : 0;
      setGaze(focused);
    }).begin();

  }, []);

  return null;
}
