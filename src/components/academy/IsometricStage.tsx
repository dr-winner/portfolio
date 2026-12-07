"use client";

import { useEffect, useState, useMemo } from "react";
import { studioScenes } from "@/content/academy-studio-scenes";
import type { AcademyLesson, LessonStep } from "@/content/academy-lessons";

interface IsometricStageProps {
  step: LessonStep;
  lesson?: AcademyLesson;
  isPaused: boolean;
  zoomed: boolean;
}

const INK = "#211e1b";
const SHADOW_COLOR = "#1c1a17";

const COLOR_THEMES: Record<string, { top: [string, string]; side: [string, string] }> = {
  orange: { top: ["#fee6cc", "#fcd4ad"], side: ["#f9c697", "#f3b47f"] },
  green: { top: ["#e2f2d7", "#d1e9c2"], side: ["#c3e1b2", "#b3d79f"] },
  blue: { top: ["#dfebf9", "#cde0f5"], side: ["#bcd3ef", "#a9c5e8"] },
  yellow: { top: ["#fff3d6", "#fee7b8"], side: ["#fcdb9c", "#f6cd82"] },
  purple: { top: ["#f2eaf9", "#e6dbf4"], side: ["#d9cbef", "#cbbae6"] },
  slab: { top: ["#f7f0e7", "#f0e7dc"], side: ["#ece2d5", "#e3d7c8"] },
  attacker: { top: ["#3a3330", "#2d2724"], side: ["#221e1c", "#181514"] },
};

const round2 = (e: number) => Math.round(e * 100) / 100;

// Exact isometric projection from designed-to-scale.vercel.app
const projectIso = (x: number, y: number, z = 0): [number, number] => [
  round2(14 * (x + y)),
  round2(7 * (x - y) - z),
];

// Rounded polygon silhouette path generator
function roundPolygon(pts: [number, number][], rad: number | number[]) {
  const n = pts.length;
  const getRad = (idx: number) => (Array.isArray(rad) ? rad[idx] : rad);
  const lerp = (p1: [number, number], p2: [number, number], r: number): [number, number] => {
    const rx = p2[0] - p1[0],
      ry = p2[1] - p1[1],
      h = Math.hypot(rx, ry) || 1,
      factor = Math.min(r, h / 2) / h;
    return [p1[0] + rx * factor, p1[1] + ry * factor];
  };
  let d = "";
  for (let idx = 0; idx < n; idx++) {
    const prev = pts[(idx - 1 + n) % n],
      curr = pts[idx],
      next = pts[(idx + 1) % n],
      p1 = lerp(curr, prev, getRad(idx)),
      p2 = lerp(curr, next, getRad(idx));
    d += `${idx === 0 ? "M" : "L"}${round2(p1[0])},${round2(p1[1])} Q${round2(curr[0])},${round2(curr[1])} ${round2(p2[0])},${round2(p2[1])} `;
  }
  return d + "Z";
}

// Rounded corner path generator
function roundPath(pts: [number, number][], rad = 10) {
  if (pts.length < 2) return "";
  let d = `M${round2(pts[0][0])},${round2(pts[0][1])}`;
  for (let idx = 1; idx < pts.length - 1; idx++) {
    const [p0x, p0y] = pts[idx - 1],
      [cx, cy] = pts[idx],
      [p1x, p1y] = pts[idx + 1],
      d0 = Math.hypot(cx - p0x, cy - p0y),
      d1 = Math.hypot(p1x - cx, p1y - cy);
    if (d0 < 0.01 || d1 < 0.01) continue;
    const f = Math.min(rad, d0 / 2, d1 / 2),
      ax = cx + ((p0x - cx) / d0) * f,
      ay = cy + ((p0y - cy) / d0) * f,
      bx = cx + ((p1x - cx) / d1) * f,
      by = cy + ((p1y - cy) / d1) * f;
    d += ` L${round2(ax)},${round2(ay)} Q${round2(cx)},${round2(cy)} ${round2(bx)},${round2(by)}`;
  }
  const last = pts[pts.length - 1];
  return d + ` L${round2(last[0])},${round2(last[1])}`;
}

// 3D Isometric Prism Geometry
function buildPrism({
  x0,
  x1,
  y0,
  y1,
  h,
  radius = 9,
}: {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  h: number;
  radius?: number;
}) {
  const topN = projectIso(x0, y1, h),
    topE = projectIso(x1, y1, h),
    topS = projectIso(x1, y0, h),
    topW = projectIso(x0, y0, h),
    botE = projectIso(x1, y1, 0),
    botS = projectIso(x1, y0, 0),
    botW = projectIso(x0, y0, 0),
    cornerR = Math.max(1, Math.min(radius, h / 2 - 0.5)),
    midY = projectIso((x0 + x1) / 2, (y0 + y1) / 2, h)[1],
    outlinePts: [number, number][] = [topN, topE, botE, botS, botW, topW];

  return {
    T: topN,
    R: topE,
    B: topS,
    L: topW,
    Rd: botE,
    Bd: botS,
    Ld: botW,
    ty: midY,
    outline: outlinePts,
    sil: roundPolygon(outlinePts, [radius + 1, cornerR, cornerR, radius + 3, cornerR, cornerR]),
    top: roundPolygon([topN, topE, topS, topW], [radius + 1, cornerR, 6, cornerR]),
    sheen: roundPolygon(
      [topN, topE, topS, topW].map(([vx, vy]) => [vx, vy - 3 + (vy - midY) * -0.25]),
      [radius + 1, cornerR, 6, cornerR]
    ),
    right: roundPolygon([topS, topE, botE, botS], [6, cornerR, cornerR, radius + 3]),
    bevel: roundPath([topW, topS, topE], 8),
  };
}

// Render shaded 3D Prism SVG
function renderShadedPrism(
  prism: ReturnType<typeof buildPrism>,
  colorKey: string,
  { stroke = INK, sw = 1.9 } = {}
) {
  return `
    <path d="${prism.sil}" fill="url(#g-${colorKey}-side)"/>
    <path d="${prism.right}" fill="#3a2a14" opacity=".05"/>
    <path d="${prism.top}" fill="url(#g-${colorKey}-top)"/>
    <path d="${prism.sheen}" fill="#fff" opacity=".22" filter="url(#blur-sm)"/>
    <path d="${prism.bevel}" transform="translate(0 1.4)" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round"/>
    <path d="${prism.bevel}" transform="translate(0 3.4)" fill="none" stroke="#5a4123" stroke-opacity=".07" stroke-width="2.4" stroke-linecap="round"/>
    <path d="${prism.sil}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
  `;
}

// Prism Drop Shadow
function renderPrismShadow(prism: ReturnType<typeof buildPrism>, h: number, lift: number, opacity: number) {
  const offsetY = Math.min(9, 3 + h * 0.15);
  return `<path d="${prism.sil}" transform="translate(0 ${round2(offsetY + lift)})" fill="#6b5236" opacity="${round2(opacity)}" filter="url(#blur-sm)"/>`;
}

// Isometric Extruded Box
function renderIsoBox(
  {
    x0,
    x1,
    y0,
    y1,
    z0,
    z1,
  }: {
    x0: number;
    x1: number;
    y0: number;
    y1: number;
    z0: number;
    z1: number;
  },
  {
    top,
    front,
    left,
    sw = 1.5,
    r = 2,
  }: {
    top: string;
    front: string;
    left: string;
    sw?: number;
    r?: number;
  }
) {
  const topFace: [number, number][] = [projectIso(x0, y0, z1), projectIso(x0, y1, z1), projectIso(x1, y1, z1), projectIso(x1, y0, z1)],
    frontFace: [number, number][] = [projectIso(x1, y0, z1), projectIso(x1, y1, z1), projectIso(x1, y1, z0), projectIso(x1, y0, z0)],
    leftFace: [number, number][] = [projectIso(x0, y0, z1), projectIso(x1, y0, z1), projectIso(x1, y0, z0), projectIso(x0, y0, z0)],
    silhouette: [number, number][] = [
      projectIso(x0, y0, z1),
      projectIso(x0, y1, z1),
      projectIso(x1, y1, z1),
      projectIso(x1, y1, z0),
      projectIso(x1, y0, z0),
      projectIso(x0, y0, z0),
    ];
  return `
    <path d="${roundPolygon(leftFace, r)}" fill="${left}"/>
    <path d="${roundPolygon(frontFace, r)}" fill="${front}"/>
    <path d="${roundPolygon(topFace, r)}" fill="${top}"/>
    <path d="${roundPolygon(silhouette, r)}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>
  `;
}

// Matrix helper for screen rendering
const isoSideMatrix = (x: number, y: number, z: number) => {
  const [rx, ry] = projectIso(x, y, z);
  return `matrix(1 -0.5 0 1 ${rx} ${ry})`;
};
const isoTopMatrix = (x: number, y: number, z: number) => {
  const [rx, ry] = projectIso(x, y, z);
  return `matrix(1 -0.5 1 0.5 ${rx} ${ry})`;
};

// SVG Definitions
function renderDefs(cx: number, cy: number, radius: number) {
  let s = "";
  for (const [name, colors] of Object.entries(COLOR_THEMES)) {
    s += `
      <linearGradient id="g-${name}-top" x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0" stop-color="${colors.top[0]}"/>
        <stop offset="1" stop-color="${colors.top[1]}"/>
      </linearGradient>
      <linearGradient id="g-${name}-side" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${colors.side[0]}"/>
        <stop offset="1" stop-color="${colors.side[1]}"/>
      </linearGradient>`;
  }
  return `
    ${s}
    <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#E3D6F3"/>
      <stop offset="1" stop-color="#C9B5E6"/>
    </linearGradient>
    <linearGradient id="screen-glare" x1="0" y1="0" x2="1" y2="0.6">
      <stop offset="0" stop-color="#fff" stop-opacity=".35"/>
      <stop offset=".45" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="screen-red" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fca5a5"/>
      <stop offset="1" stop-color="#ef4444"/>
    </linearGradient>
    <filter id="blur-sm" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
    <filter id="blur-md" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
    <marker id="arrow" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto-start-reverse" markerUnits="strokeWidth">
      <path d="M1,1.2 L9,5 L1,8.8 Z" fill="${INK}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>
    </marker>
    <marker id="arrow-muted" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto-start-reverse" markerUnits="strokeWidth">
      <path d="M1,1.2 L9,5 L1,8.8 Z" fill="#a59c90" stroke="#a59c90" stroke-width="1" stroke-linejoin="round"/>
    </marker>
    <marker id="arrow-red" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto-start-reverse" markerUnits="strokeWidth">
      <path d="M1,1.2 L9,5 L1,8.8 Z" fill="#dc2626" stroke="#dc2626" stroke-width="1" stroke-linejoin="round"/>
    </marker>
    <pattern id="iso-grid" patternUnits="userSpaceOnUse" x="0" y="-7" width="28" height="14">
      <path d="M0 7 L14 0 L28 7 L14 14 Z" fill="none" stroke="#a8916f" stroke-opacity=".3" stroke-width=".8"/>
    </pattern>
    <radialGradient id="grid-fade" gradientUnits="userSpaceOnUse" cx="${round2(cx)}" cy="${round2(cy)}" r="${round2(radius)}" gradientTransform="translate(${round2(cx)} ${round2(cy)}) scale(1 0.6) translate(${round2(-cx)} ${round2(-cy)})">
      <stop offset="0" stop-color="#fff"/>
      <stop offset=".45" stop-color="#fff" stop-opacity=".95"/>
      <stop offset=".80" stop-color="#fff" stop-opacity=".35"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <mask id="grid-mask" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000">
      <rect x="-5000" y="-5000" width="10000" height="10000" fill="url(#grid-fade)"/>
    </mask>
    <style>
      @keyframes dropIn {
        0% { transform: translateY(-24px); opacity: 0; }
        65% { transform: translateY(2px); opacity: 1; }
        100% { transform: translateY(0); opacity: 1; }
      }
      @keyframes popPill {
        0% { transform: scale(0.85); opacity: 0; }
        70% { transform: scale(1.04); opacity: 1; }
        100% { transform: scale(1); opacity: 1; }
      }
      .anim-drop { animation: dropIn 0.38s cubic-bezier(0.34, 1.4, 0.64, 1) both; }
      .anim-pop { animation: popPill 0.32s cubic-bezier(0.34, 1.4, 0.64, 1) both; }
    </style>
  `;
}

// High-fidelity Floating Pill Badge
function renderPill(
  cx: number,
  cy: number,
  text: string,
  {
    icon = null,
    tone = "paper",
  }: {
    icon?: "globe" | "user" | "skull" | "arrow" | "shield" | null;
    tone?: "paper" | "amber" | "red" | "green";
  } = {}
) {
  const fg =
    tone === "amber"
      ? "#6d4a0c"
      : tone === "red"
        ? "#8f2a22"
        : tone === "green"
          ? "#14532d"
          : INK;
  const bg =
    tone === "amber"
      ? "#fbe5bd"
      : tone === "red"
        ? "#f8d5cf"
        : tone === "green"
          ? "#dcfce7"
          : "#fbf6ef";
  const charWidth = 7.1;
  const iconPad = icon ? 16 : 0;
  const width = Math.max(52, text.length * charWidth + 24 + iconPad);
  const height = 23;
  const x = cx - width / 2;
  const y = cy - height / 2;

  let iconSvg = "";
  if (icon === "globe") {
    iconSvg = `
      <g transform="translate(${x + 12}, ${cy}) scale(0.65)" fill="none" stroke="${fg}" stroke-width="2.2">
        <circle cx="0" cy="0" r="9"/>
        <path d="M-9 0h18 M0 -9a12 12 0 0 0 0 18 M0 -9a12 12 0 0 1 0 18"/>
      </g>
    `;
  } else if (icon === "user") {
    iconSvg = `
      <g transform="translate(${x + 12}, ${cy}) scale(0.65)" fill="none" stroke="${fg}" stroke-width="2.2">
        <circle cx="0" cy="-3.5" r="3.5"/>
        <path d="M-6 7c0-3.3 2.7-6 6-6s6 2.7 6 6"/>
      </g>
    `;
  } else if (icon === "skull") {
    iconSvg = `
      <g transform="translate(${x + 12}, ${cy}) scale(0.6)" fill="${fg}">
        <circle cx="0" cy="-3" r="6"/>
        <rect x="-3" y="1" width="6" height="5" rx="1"/>
        <circle cx="-2" cy="-3" r="1.5" fill="${bg}"/>
        <circle cx="2" cy="-3" r="1.5" fill="${bg}"/>
      </g>
    `;
  } else if (icon === "arrow") {
    iconSvg = `
      <g transform="translate(${x + 11}, ${cy}) scale(0.7)" fill="none" stroke="${fg}" stroke-width="2.5" stroke-linecap="round">
        <path d="M-4 0h8 M0 -3.5l3.5 3.5-3.5 3.5"/>
      </g>
    `;
  } else if (icon === "shield") {
    iconSvg = `
      <g transform="translate(${x + 12}, ${cy}) scale(0.6)" fill="none" stroke="${fg}" stroke-width="2.2">
        <path d="M-6 -7h12v7c0 5 -6 8 -6 8s-6 -3 -6 -8z"/>
      </g>
    `;
  }

  const textX = icon ? x + 24 + (width - 24) / 2 : cx;

  return `
    <g class="anim-pop">
      <rect x="${x}" y="${y + 2}" width="${width}" height="${height}" rx="11.5" fill="${SHADOW_COLOR}" />
      <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="11.5" fill="${bg}" stroke="${INK}" stroke-width="1.4" />
      ${iconSvg}
      <text x="${textX}" y="${cy + 4}" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="11" font-weight="700" fill="${fg}">${text}</text>
    </g>
  `;
}

// 3D Isometric Laptop on Rounded Slab
function renderLaptop(
  x: number,
  y: number,
  {
    label = "you",
    urlTag = "https://shop.example",
    isAttacker = false,
    isNew = false,
  }: {
    label?: string;
    urlTag?: string | null;
    isAttacker?: boolean;
    isNew?: boolean;
  } = {}
) {
  const d = 6,
    w = 6;
  const x0 = x - d / 2,
    x1 = x + d / 2,
    y0 = y - w / 2,
    y1 = y + w / 2;
  const prism = buildPrism({ x0, x1, y0, y1, h: 16, radius: 9 });
  const screenBox = {
    x0: x0 + 0.7,
    x1: x0 + 1.05,
    y0: y0 + 0.9,
    y1: y1 - 0.9,
    z0: 19,
    z1: 66,
  };
  const keyboardBox = { x0: screenBox.x1, x1: screenBox.x1 + 2.7, y0: screenBox.y0, y1: screenBox.y1, z0: 16, z1: 19 };
  const screenWidth = (screenBox.y1 - screenBox.y0) * 14,
    screenHeight = screenBox.z1 - screenBox.z0;

  let keys = "";
  const cols = Math.floor((screenWidth - 6) / 4.7);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < cols; col++) {
      keys += `<rect x="${round2(3 + col * 4.7)}" y="${round2(2.5 + row * 4.3)}" width="3.8" height="3.3" rx=".7"/>`;
    }
  }
  const f = screenWidth - 6.8,
    p = screenHeight - 8;
  const screenFace = isAttacker
    ? `
    <rect x="3.4" y="3.4" width="${round2(f)}" height="${round2(p)}" rx="1.5" fill="#2d1515"/>
    <rect x="3.4" y="3.4" width="${round2(f)}" height="7" rx="1.5" fill="#451a1a"/>
    <circle cx="6.6" cy="6.9" r="1" fill="#ef4444"/><circle cx="9.6" cy="6.9" r="1" fill="#f59e0b"/><circle cx="12.6" cy="6.9" r="1" fill="#10b981"/>
    <rect x="7" y="14.5" width="${round2(f - 7.2)}" height="12" rx="1.5" fill="url(#screen-red)"/>
    <rect x="7" y="29.5" width="${round2((f - 7.2) * 0.7)}" height="2.6" rx="1.3" fill="#f87171"/>
    <rect x="7" y="34" width="${round2((f - 7.2) * 0.5)}" height="2.6" rx="1.3" fill="#f87171"/>
    <rect x="3.4" y="3.4" width="${round2(f)}" height="${round2(p)}" rx="1.5" fill="url(#screen-glare)"/>
  `
    : `
    <rect x="3.4" y="3.4" width="${round2(f)}" height="${round2(p)}" rx="1.5" fill="#FBF8F4"/>
    <rect x="3.4" y="3.4" width="${round2(f)}" height="7" rx="1.5" fill="#E4D9CB"/>
    <circle cx="6.6" cy="6.9" r="1" fill="#E5534B"/><circle cx="9.6" cy="6.9" r="1" fill="#EFB041"/><circle cx="12.6" cy="6.9" r="1" fill="#7FC278"/>
    <rect x="16" y="5" width="${round2(f - 16)}" height="3.8" rx="1.9" fill="#FBF8F4"/>
    <rect x="7" y="14.5" width="${round2(f - 7.2)}" height="12" rx="1.5" fill="url(#screen)"/>
    <rect x="7" y="29.5" width="${round2((f - 7.2) * 0.62)}" height="2.6" rx="1.3" fill="#D6CCBF"/>
    <rect x="7" y="34" width="${round2((f - 7.2) * 0.8)}" height="2.6" rx="1.3" fill="#D6CCBF"/>
    <rect x="3.4" y="3.4" width="${round2(f)}" height="${round2(p)}" rx="1.5" fill="url(#screen-glare)"/>
  `;

  const [labelX, labelY] = projectIso(x1, y0, 0);
  const [tagX, tagY] = projectIso(screenBox.x0, (screenBox.y0 + screenBox.y1) / 2, screenBox.z1);
  const slabColor = isAttacker ? "attacker" : "slab";

  return {
    ent: `
      <g class="${isNew ? "anim-drop" : ""}">
        ${renderPrismShadow(prism, 16, 0, 0.2)}
        <g>
          ${renderShadedPrism(prism, slabColor, { stroke: "#3b3631", sw: 1.5 })}
          <path d="${roundPolygon([projectIso(screenBox.x0 - 0.3, screenBox.y0 - 0.3, 16), projectIso(screenBox.x0 - 0.3, screenBox.y1 + 0.3, 16), projectIso(keyboardBox.x1 + 0.3, keyboardBox.y1 + 0.3, 16), projectIso(keyboardBox.x1 + 0.3, keyboardBox.y0 - 0.3, 16)], 6)}" fill="#6b5236" opacity=".14" filter="url(#blur-sm)"/>
          ${renderIsoBox(
            keyboardBox,
            isAttacker
              ? { top: "#38322e", front: "#262220", left: "#2d2825", r: 2.5, sw: 1.4 }
              : { top: "#efeae4", front: "#cfc8c0", left: "#ddd6ce", r: 2.5, sw: 1.4 }
          )}
          <g transform="${isoTopMatrix(keyboardBox.x0 + 0.15, keyboardBox.y0, keyboardBox.z1)}" fill="${isAttacker ? "#4a423d" : "#fbf8f4"}" stroke="${isAttacker ? "#221e1c" : "#b9b1a7"}" stroke-width=".55">
            ${keys}
            <rect x="${round2(screenWidth / 2 - 10)}" y="21.5" width="20" height="9" rx="1.6"/>
          </g>
          ${renderIsoBox(
            screenBox,
            isAttacker
              ? { top: "#2e2825", front: "#1a1715", left: "#221e1b", r: 3, sw: 1.5 }
              : { top: "#8B8580", front: "#3D3935", left: "#6E6862", r: 3, sw: 1.5 }
          )}
          <g transform="${isoSideMatrix(screenBox.x1, screenBox.y0, screenBox.z1)}">${screenFace}</g>
        </g>
      </g>
    `,
    over: `
      ${
        urlTag
          ? `<g transform="translate(${tagX}, ${tagY - 24})">
              ${renderPill(0, 0, urlTag, { icon: isAttacker ? "skull" : "globe", tone: isAttacker ? "red" : "paper" })}
            </g>`
          : isAttacker && label
            ? `<g transform="translate(${tagX}, ${tagY - 24})">
                ${renderPill(0, 0, label, { icon: "skull", tone: "red" })}
              </g>`
            : ""
      }
      ${
        !isAttacker && label
          ? `<g transform="translate(${labelX}, ${labelY + 24})">
              ${renderPill(0, 0, label, { icon: "user", tone: "paper" })}
            </g>`
          : ""
      }
    `,
  };
}

// 3D Isometric Server / Service Cube
function renderCube(
  x: number,
  y: number,
  labelTop: string,
  labelBottom: string,
  {
    color = "yellow",
    glyph = "globe",
    tag = null,
    cpu = null,
    isNew = false,
  }: {
    color?: string;
    glyph?: "globe" | "server" | "balancer" | "brain" | "shield";
    tag?: { text: string; tone?: "paper" | "amber" | "red" | "green"; icon?: "globe" | "user" | "skull" | "arrow" | "shield" } | null;
    cpu?: number | null;
    isNew?: boolean;
  } = {}
) {
  const s = 4,
    h = 46;
  const t = s / 2;
  const prism = buildPrism({ x0: x - t, x1: x + t, y0: y - t, y1: y + t, h, radius: 9 });
  const [topX] = prism.T;
  const ty = prism.ty;

  let glyphSvg = "";
  if (glyph === "globe") {
    glyphSvg = `
      <g transform="translate(${topX}, ${ty - 2}) scale(1)" fill="none" stroke="${INK}" stroke-width="1.9">
        <circle cx="0" cy="0" r="10"/>
        <path d="M-10 0h20 M0 -10a14 14 0 0 0 0 20 M0 -10a14 14 0 0 1 0 20"/>
      </g>
    `;
  } else if (glyph === "server") {
    glyphSvg = `
      <g transform="translate(${topX}, ${ty - 2}) scale(1)" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round">
        <rect x="-11" y="-10" width="22" height="8.5" rx="2.2" fill="#fff" fill-opacity="0.2"/>
        <rect x="-11" y="1.5" width="22" height="8.5" rx="2.2" fill="#fff" fill-opacity="0.2"/>
        <circle cx="-6.5" cy="-5.75" r="1" fill="${INK}"/>
        <circle cx="-6.5" cy="5.75" r="1" fill="${INK}"/>
        <path d="M1 -5.75h5.5 M1 5.75h5.5"/>
      </g>
    `;
  } else if (glyph === "balancer") {
    glyphSvg = `
      <g transform="translate(${topX}, ${ty - 2}) scale(1)" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round">
        <circle cx="0" cy="-6" r="3.5" fill="#fff" fill-opacity="0.2"/>
        <path d="M-8 6h16 M0 -2.5v8.5 M-8 6l-3 -3 M8 6l3 -3"/>
      </g>
    `;
  } else if (glyph === "brain") {
    glyphSvg = `
      <g transform="translate(${topX}, ${ty - 2}) scale(1)" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round">
        <circle cx="0" cy="0" r="9"/>
        <path d="M-5 -2h10 M-7 3h14 M0 -9v18"/>
      </g>
    `;
  } else if (glyph === "shield") {
    glyphSvg = `
      <g transform="translate(${topX}, ${ty - 2}) scale(1)" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round">
        <path d="M-8 -9h16v8c0 6 -8 10 -8 10s-8 -4 -8 -10z" fill="#fff" fill-opacity="0.2"/>
        <path d="M-3 0l2 2l4 -4"/>
      </g>
    `;
  }

  const l = ty + (s * 14 * 0.5 + h) * 0.4;
  const labels = `
    <text x="${topX}" y="${l + 2}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="13.5" font-weight="800" fill="${INK}">${labelTop}</text>
    <text x="${topX}" y="${l + 16}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10.5" font-weight="600" fill="${INK}">${labelBottom}</text>
  `;

  let tagPill = "";
  if (tag) {
    tagPill = `
      <g transform="translate(${topX}, ${ty - 34})">
        ${renderPill(0, 0, tag.text, { icon: tag.icon || "arrow", tone: tag.tone || "amber" })}
      </g>
    `;
  }

  let cpuPill = "";
  if (cpu !== null && cpu !== undefined) {
    cpuPill = `
      <g transform="translate(${topX + 58}, ${ty - 22})">
        <g class="anim-pop">
          <rect x="-38" y="-9" width="76" height="21" rx="10.5" fill="${SHADOW_COLOR}" />
          <rect x="-38" y="-11" width="76" height="21" rx="10.5" fill="#fbf6ef" stroke="${INK}" stroke-width="1.3" />
          <circle cx="-25" cy="-0.5" r="4" fill="none" stroke="${INK}" stroke-width="1.4"/>
          <rect x="-16" y="-4" width="26" height="6.5" rx="3.2" fill="#ede5d8" />
          <rect x="-16" y="-4" width="${26 * cpu}" height="6.5" rx="3.2" fill="#10b981" />
          <text x="21" y="2.5" font-family="monospace" font-size="9.5" font-weight="700" fill="${INK}">${Math.round(cpu * 100)}%</text>
        </g>
      </g>
    `;
  }

  return {
    ent: `
      <g class="${isNew ? "anim-drop" : ""}">
        ${renderPrismShadow(prism, h, 0, 0.26)}
        <g>
          ${renderShadedPrism(prism, color)}
          ${glyphSvg}
          ${labels}
        </g>
      </g>
    `,
    over: `
      ${tagPill}
      ${cpuPill}
    `,
  };
}

// 3D Isometric Database Cylinder
function renderDatabase(x: number, y: number, label = "database", isNew = false) {
  const [cx, cy] = projectIso(x, y, 0);
  const r = 26,
    h = 38;
  return {
    ent: `
      <g class="${isNew ? "anim-drop" : ""}">
        <ellipse cx="${cx}" cy="${cy + 6}" rx="${r}" ry="${r * 0.5}" fill="#6b5236" opacity="0.22" filter="url(#blur-sm)"/>
        <path d="M ${cx - r} ${cy} v ${-h} a ${r} ${r * 0.5} 0 0 0 ${r * 2} 0 v ${h} a ${r} ${r * 0.5} 0 0 1 ${-r * 2} 0 Z" fill="url(#g-purple-side)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <ellipse cx="${cx}" cy="${cy - h}" rx="${r}" ry="${r * 0.5}" fill="url(#g-purple-top)" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="${cx}" cy="${cy - h - 1.5}" rx="${r - 3}" ry="${(r - 3) * 0.48}" fill="#fff" opacity="0.25" filter="url(#blur-sm)"/>
        <path d="M ${cx - r} ${cy - h * 0.5} a ${r} ${r * 0.5} 0 0 0 ${r * 2} 0" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="3 3"/>
      </g>
    `,
    over: `
      <text x="${cx}" y="${cy + 22}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="11" font-weight="700" fill="${INK}">${label}</text>
    `,
  };
}

// 3D Isometric Security Shield Wall
function renderShieldWall(x: number, y: number, label = "Zero-Trust Gate", isNew = false) {
  const [cx, cy] = projectIso(x, y, 10);
  return {
    ent: `
      <g class="${isNew ? "anim-drop" : ""}">
        <ellipse cx="${cx}" cy="${cy + 18}" rx="24" ry="12" fill="#10b981" opacity="0.28" filter="url(#blur-sm)"/>
        <path d="M ${cx - 18} ${cy - 22} L ${cx + 18} ${cy - 22} L ${cx + 18} ${cy + 8} C ${cx + 18} ${cy + 20} ${cx} ${cy + 28} ${cx} ${cy + 28} C ${cx} ${cy + 28} ${cx - 18} ${cy + 20} ${cx - 18} ${cy + 8} Z"
          fill="#e2f2d7" fill-opacity="0.95" stroke="#1b4332" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="${cx}" cy="${cy - 2}" r="4" fill="none" stroke="#1b4332" stroke-width="1.8"/>
        <rect x="${cx - 5}" y="${cy - 2}" width="10" height="9" rx="1.8" fill="#1b4332"/>
      </g>
    `,
    over: `
      <g transform="translate(${cx}, ${cy - 34})">
        ${renderPill(0, 0, label, { icon: "shield", tone: "green" })}
      </g>
    `,
  };
}

export function IsometricStage({
  step,
  lesson,
  isPaused,
  zoomed,
}: IsometricStageProps) {
  const [replayCount, setReplayCount] = useState(0);

  useEffect(() => {
    function onCustomReplay() {
      setReplayCount((c) => c + 1);
    }
    window.addEventListener("scale-replay-step", onCustomReplay);
    return () => window.removeEventListener("scale-replay-step", onCustomReplay);
  }, []);

  const scene = useMemo(() => {
    const lessonId = lesson?.id ?? "lesson-1-1";
    const { nodes } = studioScenes[lessonId] ?? studioScenes["lesson-1-1"];
    const [input, check, outcome] = nodes.map((label) => label.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"));
    const active = step.kind === "setup" ? 0 : step.kind === "verification" ? 2 : 1;
    const risk = step.kind === "attack" || step.kind === "root-cause";
    const fix = step.kind === "remediation" || step.kind === "verification";
    const packetColor = risk ? "#d87745" : fix ? "#10b981" : "#4788cf";
    const client = renderLaptop(0, -12, { label: input, urlTag: null, isNew: active === 0 });
    const service = renderCube(9, 0, "", "", {
      color: risk ? "orange" : fix ? "green" : "blue",
      glyph: lessonId.startsWith("lesson-3") ? "brain" : "server",
      tag: { text: check, tone: risk ? "amber" : fix ? "green" : "paper" },
      isNew: active === 1,
    });
    const target = /database|record|tenant/i.test(outcome)
      ? renderDatabase(11, 12, outcome, active === 2)
      : renderCube(11, 12, "", "", {
          color: "purple", glyph: "globe", tag: { text: outcome, tone: active === 2 ? "green" : "paper" }, isNew: active === 2,
        });
    const gate = step.kind === "remediation" ? renderShieldWall(12, 5, "Control in place", true) : null;
    const points = [projectIso(0, -12), projectIso(9, 0), projectIso(11, 12)] as const;
    const first = roundPath([points[0], [-34, 133], points[1]], 12);
    const second = roundPath([points[1], [224, 104], points[2]], 12);
    const last = active === 2 ? second : first;
    return {
      viewBox: "-320 -155 805 365",
      camCenterX: 55,
      camCenterY: 42,
      camRadius: 440,
      linksSvg: [first, second].map((path, index) => `<path d="${path}" fill="none" stroke="${index === 1 && risk ? "#d87745" : INK}" stroke-width="2.2" ${index === 1 && risk ? 'stroke-dasharray="7 5"' : ""} marker-end="url(#arrow)"/>`).join(""),
      packetsSvg: isPaused ? "" : `<circle r="4.3" fill="${packetColor}" stroke="${INK}" stroke-width="1.3"><animateMotion dur="2.2s" repeatCount="indefinite" path="${last}"/></circle>`,
      entsSvg: `${client.ent} ${service.ent} ${gate?.ent ?? ""} ${target.ent}`,
      overSvg: `${client.over} ${service.over} ${gate?.over ?? ""} ${target.over}`,
    };
  }, [lesson, step, isPaused]);

  const [left, top, width, height] = scene.viewBox.split(/[\s,]+/).map(Number);
  const viewBox = zoomed && width > 0 && height > 0
    ? [left + width / 6, top + height / 6, width * 2 / 3, height * 2 / 3].join(" ")
    : scene.viewBox;

  return (
    <div className="academy-scene">
      <svg
        key={`stage-${step.id}-${replayCount}`}
        role="img"
        aria-label={`${lesson?.title ?? "System flow"}: ${step.title}`}
        viewBox={viewBox}
        className="h-full w-full object-contain"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs
          dangerouslySetInnerHTML={{
            __html: renderDefs(scene.camCenterX, scene.camCenterY, scene.camRadius),
          }}
        />
        {/* Layer 1: Floor Grid with Elliptical Vignette Mask */}
        <rect
          x="-5000"
          y="-5000"
          width="10000"
          height="10000"
          fill="url(#iso-grid)"
          mask="url(#grid-mask)"
        />
        {/* Layer 2: Network Connection Links */}
        <g
          className="layer-links"
          dangerouslySetInnerHTML={{ __html: scene.linksSvg }}
        />
        {/* Layer 3: Animated Packets */}
        <g
          className="layer-packets"
          dangerouslySetInnerHTML={{ __html: scene.packetsSvg }}
        />
        {/* Layer 4: 3D Hardware Entities */}
        <g
          className="layer-ents"
          dangerouslySetInnerHTML={{ __html: scene.entsSvg }}
        />
        {/* Layer 5: Floating Pills and Badges */}
        <g
          className="layer-over"
          dangerouslySetInnerHTML={{ __html: scene.overSvg }}
        />
      </svg>
    </div>
  );
}
