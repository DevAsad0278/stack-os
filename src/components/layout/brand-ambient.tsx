'use client';

import React from 'react';

export function AmbientBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div
        className="absolute -left-20 -top-16 h-72 w-72 rounded-full opacity-20 blur-3xl animate-pulse"
        style={{ background: 'radial-gradient(circle, #F20B87 0%, transparent 70%)' }}
      />
      <div
        className="absolute -right-24 top-1/3 h-64 w-64 rounded-full opacity-15 blur-3xl animate-pulse"
        style={{
          background: 'radial-gradient(circle, #BD078F 0%, transparent 70%)',
          animationDelay: '1.2s',
        }}
      />
      <div
        className="absolute -bottom-16 -left-16 h-72 w-72 rounded-full opacity-20 blur-3xl animate-pulse"
        style={{
          background: 'radial-gradient(circle, #70005F 0%, transparent 70%)',
          animationDelay: '2.2s',
        }}
      />
    </div>
  );
}

export function TopRightWave() {
  return (
    <div className="pointer-events-none absolute right-0 top-0 z-0 w-[56%]" aria-hidden="true">
      <svg viewBox="0 0 220 110" className="h-[110px] w-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id="webTopGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F20B87" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#70005F" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <path d="M45,0 C95,38 150,42 220,95 L220,0 Z" fill="url(#webTopGrad)" />
        <path d="M15,0 C80,55 135,70 220,78 L220,0 Z" fill="#F20B87" fillOpacity="0.22" />
      </svg>
    </div>
  );
}

export function BottomWave() {
  return (
    <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-0" aria-hidden="true">
      <svg viewBox="0 0 400 155" className="h-[155px] w-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id="webBotGrad1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F20B87" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#BD078F" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#70005F" stopOpacity="0.92" />
          </linearGradient>
          <linearGradient id="webBotGrad2" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#70005F" stopOpacity="0.92" />
            <stop offset="60%" stopColor="#BD078F" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#F20B87" stopOpacity="0.78" />
          </linearGradient>
        </defs>
        <path
          d="M0,58 C95,52 175,112 265,100 C325,92 365,45 400,14 L400,155 L0,155 Z"
          fill="#F20B87"
          fillOpacity="0.22"
        />
        <path
          d="M0,88 C105,112 215,126 305,72 C350,45 380,28 400,22 L400,155 L0,155 Z"
          fill="url(#webBotGrad1)"
        />
        <path
          d="M0,78 C95,122 205,142 315,105 C355,92 382,78 400,66 L400,155 L0,155 Z"
          fill="url(#webBotGrad2)"
        />
      </svg>
    </div>
  );
}
