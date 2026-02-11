"use client";
import { useEffect, useRef } from "react";

export function useEngagementMetrics() {
  const metricsRef = useRef({
    lastMouseMove: Date.now(),
    lastScroll: Date.now(),
    lastKeypress: Date.now(),
    mouseMovements: [] as { x: number; y: number; time: number }[],
    keypresses: 0,
    scrolls: 0,
  });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      metricsRef.current.lastMouseMove = now;
      metricsRef.current.mouseMovements.push({ x: e.clientX, y: e.clientY, time: now });
      
      if (metricsRef.current.mouseMovements.length > 50) {
        metricsRef.current.mouseMovements.shift();
      }
    };

    const handleScroll = () => {
      metricsRef.current.lastScroll = Date.now();
      metricsRef.current.scrolls++;
    };

    const handleKeypress = () => {
      metricsRef.current.lastKeypress = Date.now();
      metricsRef.current.keypresses++;
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("scroll", handleScroll);
    window.addEventListener("keydown", handleKeypress);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("keydown", handleKeypress);
    };
  }, []);

  const getMetrics = () => {
    const now = Date.now();
    const idleTime = now - metricsRef.current.lastMouseMove;
    const scrollIdle = now - metricsRef.current.lastScroll;
    const typingIdle = now - metricsRef.current.lastKeypress;

    const movements = metricsRef.current.mouseMovements.slice(-20);
    let erraticScore = 0;
    if (movements.length > 5) {
      for (let i = 1; i < movements.length; i++) {
        const dx = movements[i].x - movements[i - 1].x;
        const dy = movements[i].y - movements[i - 1].y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance > 200) erraticScore++;
      }
    }

    return {
      cursorIdle: Math.min(idleTime / 10000, 1),
      scrollIdle: Math.min(scrollIdle / 30000, 1),
      typing: Math.min(metricsRef.current.keypresses / 100, 1),
      erraticMovement: Math.min(erraticScore / 10, 1),
    };
  };

  return { getMetrics };
}
