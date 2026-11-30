"use client";

import React, { useEffect, useState } from "react";

interface PublicSiteHUDProps {
  totalSections?: number;
  currentSection?: string;
}

export default function PublicSiteHUD({
  totalSections = 8,
  currentSection = "01",
}: PublicSiteHUDProps) {
  const [clockTime, setClockTime] = useState("12:00:00");
  const [hudFps, setHudFps] = useState(60);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hudPct, setHudPct] = useState("000");
  const [activeSec, setActiveSec] = useState(currentSection);
  const [activeTotal, setActiveTotal] = useState(totalSections);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setClockTime(
        now.toLocaleTimeString("en-GB", {
          timeZone: "Europe/London",
          hour12: false,
        })
      );
    }, 1000);

    let frameCount = 0;
    let lastTime = performance.now();
    let animId: number;

    const calcFps = (now: number) => {
      frameCount++;
      if (now - lastTime >= 1000) {
        setHudFps(Math.min(60, Math.round((frameCount * 1000) / (now - lastTime))));
        frameCount = 0;
        lastTime = now;
      }
      animId = requestAnimationFrame(calcFps);
    };
    animId = requestAnimationFrame(calcFps);

    const handleScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setScrollProgress(pct);
      setHudPct(String(Math.round(pct * 100)).padStart(3, "0"));

      // Dynamically detect active chapter from page sections
      const sections = document.querySelectorAll("main section");
      if (sections.length > 0) {
        let activeIdx = 0;
        const triggerY = window.innerHeight * 0.4;
        sections.forEach((sec, idx) => {
          const rect = sec.getBoundingClientRect();
          if (rect.top <= triggerY) {
            activeIdx = idx;
          }
        });
        setActiveSec(String(activeIdx + 1).padStart(2, "0"));
        setActiveTotal(sections.length);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      clearInterval(timer);
      cancelAnimationFrame(animId);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div className="hud" aria-hidden="true">
      {/* 4 Corner Reticles */}
      <span className="hud__corner hud__corner--tl" />
      <span className="hud__corner hud__corner--tr" />
      <span className="hud__corner hud__corner--bl" />
      <span className="hud__corner hud__corner--br" />

      {/* Crosshairs */}
      <span className="hud__cross hud__cross--a" />
      <span className="hud__cross hud__cross--b" />
      <span className="hud__cross hud__cross--c" />
      <span className="hud__cross hud__cross--d" />

      {/* Left Telemetry */}
      <p className="hud__read hud__read--l">
        <span>SEC</span> <b>{activeSec}</b>/<span>{String(activeTotal).padStart(2, "0")}</span> · <b>{hudPct}</b>%
      </p>

      {/* Right Telemetry */}
      <p className="hud__read hud__read--r">
        <span>LONDON</span> <b>{clockTime}</b> · <span>{hudFps}</span> FPS
      </p>

      {/* Scroll Bar */}
      <div className="hud__bar">
        <span style={{ transform: `scaleY(${scrollProgress})` }} />
      </div>
    </div>
  );
}
