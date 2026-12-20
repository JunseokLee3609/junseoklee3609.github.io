"use strict";

const mapWidth = 490;
const mapHeight = 456;
const samplesPerSection = 24;

function project([latitude, longitude]) {
  // Local equirectangular projection centered on CERN, with north at the top.
  const pixelsPerDegree = 4370;
  const longitudeScale = Math.cos(46.27 * Math.PI / 180);
  return [241 + (longitude - 6.066) * pixelsPerDegree * longitudeScale,
    53 + (46.311 - latitude) * pixelsPerDegree];
}

// Surface reference points from CERN's Passport to the Big Bang and the Crozet site.
const lhcSites = [
  { id: 1, name: "IP1 ATLAS", position: [46.233429, 6.054022], dx: 27, dy: 18 },
  { id: 2, name: "IP2 ALICE", position: [46.250912, 6.021482], dx: -8, dy: 20, align: "right" },
  { id: 3, name: "P3", position: [46.26738, 6.01865], dx: -10, dy: 0, align: "right" },
  { id: 4, name: "P4 RF", position: [46.304173, 6.037543], dx: -12, dy: -6, align: "right" },
  { id: 5, name: "IP5 CMS", position: [46.310654, 6.077566], dx: 0, dy: -21, align: "center" },
  { id: 6, name: "P6", position: [46.293093, 6.112523], dx: 12, dy: -2 },
  { id: 7, name: "P7", position: [46.265961, 6.114076], dx: 12, dy: 0 },
  { id: 8, name: "IP8 LHCb", position: [46.241406, 6.096072], dx: 14, dy: 7 },
];

function smoothLoop(coordinates) {
  const count = coordinates.length;
  const points = [];
  coordinates.forEach((current, index) => {
    const previous = coordinates[(index + count - 1) % count];
    const next = coordinates[(index + 1) % count];
    const following = coordinates[(index + 2) % count];
    for (let sample = 0; sample < samplesPerSection; sample++) {
      const t = sample / samplesPerSection;
      points.push(current.map((p1, axis) => {
        const p0 = previous[axis], p2 = next[axis], p3 = following[axis];
        return .5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t ** 2
          + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3);
      }));
    }
  });
  return points;
}

function route(points) {
  let length = 0;
  const distances = [0];
  for (let index = 1; index < points.length; index++) {
    const [x, y] = points[index];
    const [lastX, lastY] = points[index - 1];
    length += Math.hypot(x - lastX, y - lastY);
    distances.push(length);
  }
  function at(progress, offset = 0) {
    const target = clamp(progress, 0, 1) * length;
    const next = target >= length ? points.length - 1 : Math.max(1, distances.findIndex(distance => distance >= target));
    const [x, y] = points[next - 1];
    const [endX, endY] = points[next];
    const span = distances[next] - distances[next - 1];
    const weight = (target - distances[next - 1]) / span;
    return [mix(x, endX, weight) - (endY - y) * offset / span,
      mix(y, endY, weight) + (endX - x) * offset / span];
  }
  return { points, distances, length, at };
}

function loop(coordinates) {
  const points = smoothLoop(coordinates);
  return route([...points, points[0]]);
}

function atLoop(path, progress, offset = 0) {
  return path.at(progress - Math.floor(progress), offset);
}

function curve(coordinates) {
  const [a, b, c, d] = coordinates;
  return route(Array.from({ length: 41 }, (_, index) => {
    const t = index / 40;
    const u = 1 - t;
    return a.map((value, axis) => u ** 3 * value + 3 * u ** 2 * t * b[axis] + 3 * u * t ** 2 * c[axis] + t ** 3 * d[axis]);
  }));
}

const lhcRoute = loop(lhcSites.map(site => project(site.position)));
const siteProgress = id => lhcRoute.distances[(id - 1) * samplesPerSection] / lhcRoute.length;

// Campus and SPS tunnel geometry is approximate. The two transfer lines enter near the IPs.
const spsRoute = loop([
  [46.2394, 6.0475], [46.2455, 6.0398], [46.2535, 6.0448], [46.2565, 6.0565],
  [46.2500, 6.0675], [46.2417, 6.0681], [46.2368, 6.0587],
].map(project));
const meyrin = project([46.2317, 6.0483]);
const spsEntrance = .02;
const meyrinToSps = curve([
  meyrin, [meyrin[0] - 7, meyrin[1] - 7], project([46.235, 6.0445]), spsRoute.at(spsEntrance),
]);
const injectionSites = [
  { id: 2, name: "TI2", direction: 1, get color() { return ink.cyan; }, progress: siteProgress(2) - .009, spsExit: .08 },
  { id: 8, name: "TI8", direction: -1, get color() { return ink.amber; }, progress: siteProgress(8) + .009, spsExit: .72 },
];
const transferWaypoints = [[46.2376, 6.0288], [46.231, 6.076]];
const transferRoutes = injectionSites.map((beam, index) => {
  const offset = 3 * beam.direction;
  const entry = atLoop(lhcRoute, beam.progress, offset);
  const approach = atLoop(lhcRoute, beam.progress - .012 * beam.direction, offset);
  return curve([spsRoute.at(beam.spsExit), project(transferWaypoints[index]), approach, entry]);
});

const countryLabels = [
  { name: "FRANCE", position: [46.294, 6.001] },
  { name: "SUISSE", position: [46.229, 6.124] },
];

function drawRoute(context, path, color, width = 1.4) {
  traced(context, path.points, color, width);
}

const overviewCamera = { label: tr("전체 배치"), center: [mapWidth / 2, mapHeight / 2], zoom: 1 };
const meyrinCamera = { label: "CERN Meyrin · Linac4 / PSB", center: meyrin, zoom: 2.35 };
const phaseCameras = {
  ps: { label: "CERN Meyrin · PS", center: project([46.2355, 6.0483]), zoom: 2.15 },
  sps: { label: tr("SPS 링"), center: project([46.247, 6.053]), zoom: 2.65 },
  injection: { label: tr("TI2 / TI8 주입 구역"), center: project([46.248, 6.060]), zoom: 1.58 },
  ramp: { label: tr("LHC · P4 RF 구역"), center: project([46.291, 6.061]), zoom: 1.56 },
};

function collisionCamera(experiment) {
  const site = lhcSites[experiment.ip - 1];
  return { label: `IP${experiment.ip} · ${experiment.name}`, center: project(site.position), zoom: 2.6 };
}

function drawMapKey(context, size, visibleWidth, visibleHeight, zoom) {
  const left = (mapWidth - visibleWidth) / 2 + 22;
  const top = (mapHeight - visibleHeight) / 2 + 15;
  const bottom = top + visibleHeight - 43;
  const distance = zoom > 1.5 ? 1 : 2;
  const scaleBar = 4370 * distance * zoom / 111.2;
  label(context, "N", left + 8, top + 4, { align: "center", size, color: ink.white });
  traced(context, [[left + 8, top + 37], [left + 8, top + 16]], ink.muted);
  arrow(context, left + 8, top + 16, -Math.PI / 2, ink.white, 8);
  traced(context, [[left, bottom], [left + scaleBar, bottom]], ink.muted, 2);
  traced(context, [[left, bottom - 4], [left, bottom + 4]], ink.muted);
  traced(context, [[left + scaleBar, bottom - 4], [left + scaleBar, bottom + 4]], ink.muted);
  label(context, `${distance} km`, left + scaleBar / 2, bottom - 17, { align: "center", size, color: ink.muted });
}

function drawMapBase(context, phase, onSps, onLhc, size, zoom, activeIp, writeLabel = label) {
  if (zoom < 1.3) {
    for (const region of countryLabels) {
      writeLabel(context, region.name, ...project(region.position), { color: ink.muted, size: size - 1, align: "center", bold: true });
    }
  }

  drawRoute(context, lhcRoute, ink.rail, 13);
  drawRoute(context, lhcRoute, ink.surface, 8);
  for (let fraction = 0; fraction < 1; fraction += .007) {
    traced(context, [atLoop(lhcRoute, fraction, -6), atLoop(lhcRoute, fraction, 6)], ink.line + "65", .7);
  }
  for (const beam of injectionSites) {
    const path = Array.from({ length: 241 }, (_, index) => atLoop(lhcRoute, index / 240, beam.direction * 3));
    traced(context, path, beam.color + (onLhc ? "b0" : "54"), 1.35, true);
  }

  drawRoute(context, spsRoute, ink.rail, 7);
  drawRoute(context, spsRoute, onSps ? ink.ion : ink.line, 2.3);
  transferRoutes.forEach((path, index) => {
    const color = onLhc ? injectionSites[index].color : ink.line;
    context.save();
    context.setLineDash([5, 4]);
    drawRoute(context, path, color, 1.65);
    context.restore();
    const [x, y] = path.at(.51);
    writeLabel(context, injectionSites[index].name, x + (index ? 8 : -8), y + 6,
      { color, size: size - 1, align: index ? "left" : "right" });
  });

  const [mx, my] = meyrin;
  drawRoute(context, meyrinToSps, ink.ion, 1.35);
  disc(context, mx, my, 9, ink.rail);
  disc(context, mx, my, 5, ink.ion);
  traced(context, [[mx - 3, my + 5], [mx - 21, my + 19]], ink.line);
  writeLabel(context, "CERN Meyrin", mx - 24, my + 26, { size, align: "right", color: ink.white });

  const spsLabel = project([46.2463, 6.0526]);
  writeLabel(context, "SPS", ...spsLabel, { align: "center", color: onSps ? ink.ion : ink.white, size, bold: true });
  if (zoom < 1.7) {
    writeLabel(context, "LHC", 244, 166, { size: 31 / zoom, align: "center", color: ink.white, bold: true });
    writeLabel(context, "26.7 km", 244, 194, { size, align: "center", color: ink.muted });
  }

  for (const site of lhcSites) {
    const [x, y] = project(site.position);
    const isIP = site.name.startsWith("IP");
    const highlighted = (site.id === activeIp && phase === "collision") || (site.id === 4 && phase === "ramp")
      || (phase === "injection" && (site.id === 2 || site.id === 8));
    const color = highlighted ? (site.id === 8 ? ink.amber : ink.cyan) : isIP ? ink.white : ink.muted;
    if (highlighted) {
      context.beginPath();
      context.arc(x,y,10,0,tau);
      context.strokeStyle=color;
      context.lineWidth=1;
      context.stroke();
    }
    context.save();
    context.translate(x, y);
    context.rotate(Math.PI / 4);
    context.fillStyle = highlighted ? color : ink.surface;
    const half = isIP ? 4.5 : 3.2;
    context.fillRect(-half, -half, half * 2, half * 2);
    context.strokeStyle = color;
    context.lineWidth = 1.2;
    context.strokeRect(-half, -half, half * 2, half * 2);
    context.restore();
    writeLabel(context, site.name, x + site.dx / zoom, y + site.dy / zoom, { size, align: site.align, color, bold: isIP });
  }
}
