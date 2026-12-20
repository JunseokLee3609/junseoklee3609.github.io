"use strict";

const themeStyles = getComputedStyle(document.documentElement);
const readInk = () => Object.fromEntries(Object.entries({
  cyan: "beam-one",
  amber: "amber",
  white: "text",
  muted: "muted",
  line: "diagram-structure",
  rail: "diagram-rail-bed",
  surface: "diagram-bg",
  active: "diagram-signal-surface",
  core: "diagram-core",
  ion: "ion",
  field: "detector-field",
  muon: "detector-muon",
  steel: "detector-steel",
  outer: "detector-outer",
  measurement: "measurement",
}).map(([role, token]) => [role, themeStyles.getPropertyValue(`--${token}`).trim()]));
const ink = readInk();
function refreshInk(){
  Object.assign(ink, readInk());
  window.dispatchEvent(new Event("inkchange"));
}
window.addEventListener("palettechange", refreshInk);
document.addEventListener("DOMContentLoaded", refreshInk);
window.addEventListener("load", refreshInk);
const tau = Math.PI * 2;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const mix = (from, to, weight) => from + (to - from) * weight;
const byId = id => document.getElementById(id);

function drawing(canvas, width, height) {
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return null;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const pixelsWide = Math.round(bounds.width * ratio);
  const pixelsHigh = Math.round(bounds.height * ratio);
  if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
    canvas.width = pixelsWide;
    canvas.height = pixelsHigh;
  }
  const context = canvas.getContext("2d");
  const scale = Math.min(pixelsWide / width, pixelsHigh / height);
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, pixelsWide, pixelsHigh);
  context.setTransform(scale, 0, 0, scale, (pixelsWide - width * scale) / 2, (pixelsHigh - height * scale) / 2);
  context.lineCap = "round";
  context.lineJoin = "round";
  return { context, cssScale: scale / ratio, visibleWidth: pixelsWide / scale, visibleHeight: pixelsHigh / scale };
}

function traced(context, points, color, width = 1, close = false) {
  context.beginPath();
  points.forEach(([x, y], index) => index === 0 ? context.moveTo(x, y) : context.lineTo(x, y));
  if (close) context.closePath();
  context.strokeStyle = color;
  context.lineWidth = width;
  context.stroke();
}

function disc(context, x, y, radius, color) {
  context.beginPath();
  context.arc(x, y, radius, 0, tau);
  context.fillStyle = color;
  context.fill();
}

function label(context, text, x, y, { color = ink.muted, size = 12, align = "left", bold = false } = {}) {
  context.fillStyle = color;
  context.font = `${bold ? 700 : 400} ${size}px "IBM Plex Mono", Menlo, Pretendard, monospace`;
  context.textAlign = align;
  context.textBaseline = "middle";
  context.fillText(text, x, y);
}

function particle(context, x, y, radius, color) {
  disc(context, x, y, radius, color);
  disc(context, x, y, radius * .36, ink.core);
}

function arrow(context, x, y, angle, color, size = 6) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  traced(context, [[-size, -size / 2], [0, 0], [-size, size / 2]], color, 1.5);
  context.restore();
}
