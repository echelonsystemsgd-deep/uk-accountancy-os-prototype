"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccounting } from "@/lib/store";
import { ambientSynth } from "@/lib/audioSynth";
import { Volume2, VolumeX, X, ArrowUpRight, ChevronRight } from "lucide-react";

export default function PublicSiteHeader() {
  const pathname = usePathname();
  const { isAuthenticated } = useAccounting();
  const portalHref = isAuthenticated ? "/dashboard" : "/login";
  const [menuOpen, setMenuOpen] = useState(false);
  const [audioActive, setAudioActive] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Prevent background scrolling when menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const toggleAudio = () => {
    if (ambientSynth) {
      const state = ambientSynth.toggle();
      setAudioActive(state);
    }
  };

  const navLinks = [
    { label: "Software", href: "/custom-software" },
    { label: "Work", href: "/work" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  const drawerLinks = [
    { num: "01", label: "Home", href: "/" },
    { num: "02", label: "Custom Software", href: "/custom-software" },
    { num: "03", label: "Work & Systems", href: "/work" },
    { num: "04", label: "About", href: "/about" },
    { num: "05", label: "Section 24 Simulator", href: "/simulator" },
    { num: "06", label: "Contact", href: "/contact" },
    { num: "07", label: "Client Portal", href: portalHref },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 h-[64px] sm:h-[80px] px-4 sm:px-12 flex md:grid md:grid-cols-[1fr_auto_1fr] items-center justify-between transition-all duration-300 pointer-events-auto ${
          isScrolled
            ? "bg-black md:bg-black/95 md:backdrop-blur-2xl border-b border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.95)]"
            : "bg-black md:bg-black/40 md:backdrop-blur-md border-b border-white/[0.08]"
        }`}
      >
        {/* Brand / Logo */}
        <div className="flex items-center">
          <Link
            href="/"
            className="pointer-events-auto flex items-center space-x-3 group"
            aria-label="Mercian Wealth Accounting Home"
          >
            <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all">
              <span className="font-cinzel font-bold text-sm">M</span>
            </div>
            <span className="font-display tracking-[0.14em] text-sm text-white font-light">
              <b className="font-bold">MERCIAN</b> <span className="text-emerald-400 font-normal">WEALTH</span>
            </span>
          </Link>
        </div>

        {/* Center Navigation Links (Desktop) */}
        <nav className="pointer-events-auto hidden md:flex items-center space-x-8 font-mono text-[11.5px] uppercase tracking-[0.12em] text-neutral-400 justify-self-center">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-colors py-1 relative ${
                  isActive ? "text-white font-semibold" : "hover:text-white"
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-emerald-400" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="pointer-events-auto flex items-center space-x-2 sm:space-x-4 justify-self-end">
          {/* Audio Synthesizer Toggle */}
          <button
            onClick={toggleAudio}
            className="inline-flex items-center justify-center p-2 sm:px-3 sm:py-1.5 rounded-full text-[11px] font-mono tracking-wider text-neutral-400 hover:text-white border border-white/10 bg-white/5 hover:bg-white/10 transition-all"
            aria-label="Toggle ambient audio"
            title="Toggle ambient atmospheric synthesizer"
          >
            {audioActive ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                <span className="hidden sm:inline ml-1.5 text-emerald-400">AUDIO ON</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-neutral-500" />
                <span className="hidden sm:inline ml-1.5">AUDIO OFF</span>
              </>
            )}
          </button>

          {/* Client Portal Link (The Single Portal Access Button on Desktop) */}
          <Link
            href={portalHref}
            className="cerbo-pill !hidden md:!inline-flex"
          >
            <span>Client Portal</span>
            <span className="cerbo-pill__dot" />
          </Link>

          {/* Menu Drawer Toggle */}
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`cerbo-burger md:hidden flex-shrink-0 ${menuOpen ? "is-open" : ""}`}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      {/* Full-Screen Cerbo-Grade Drawer Menu */}
      <div
        className={`cerbo-mobile-menu ${menuOpen ? "is-open" : ""}`}
        aria-hidden={!menuOpen}
      >
        <div className="max-w-4xl mx-auto flex flex-col justify-between min-h-[85vh] py-6 px-4">
          {/* Drawer Top Header */}
          <div className="flex items-center justify-between pb-6 border-b border-white/10">
            <div className="flex items-center space-x-3">
              <div className="w-7 h-7 rounded bg-white/10 border border-white/20 flex items-center justify-center">
                <span className="font-cinzel font-bold text-xs">M</span>
              </div>
              <span className="font-mono text-xs tracking-widest text-neutral-400 uppercase">
                Mercian Wealth Index
              </span>
            </div>
            <button
              onClick={() => setMenuOpen(false)}
              className="p-2 text-neutral-400 hover:text-white rounded-full bg-white/5 border border-white/10 transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Chapter Links */}
          <nav className="flex flex-col space-y-4 my-8">
            {drawerLinks.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`group flex items-center justify-between py-2 border-b border-white/[0.04] transition-all ${
                    isActive ? "text-emerald-400" : "text-neutral-300 hover:text-white"
                  }`}
                >
                  <div className="flex items-baseline space-x-4">
                    <span className="font-mono text-xs text-neutral-500 group-hover:text-emerald-400 transition-colors">
                      {item.num}
                    </span>
                    <span className="font-cinzel text-xl sm:text-2xl tracking-wider">
                      {item.label}
                    </span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-neutral-600 group-hover:text-white transition-all transform group-hover:translate-x-1" />
                </Link>
              );
            })}
          </nav>

          {/* Drawer Footer Telemetry */}
          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-xs text-neutral-500">
            <div>
              <p className="text-white font-sans text-sm font-light">Direct Correspondence</p>
              <a
                href="mailto:office@mercianwealth.com"
                className="text-emerald-400 hover:underline tracking-wide"
              >
                office@mercianwealth.com
              </a>
            </div>
            <div className="text-right sm:text-left">
              <p>Specialist SPV Property & Trading Accounting</p>
              <p className="text-neutral-400">Berkshire & West Midlands · United Kingdom</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
