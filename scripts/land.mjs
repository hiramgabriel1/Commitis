// Genera data/land.json: puntos [lat, lon] que caen sobre tierra firme.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { feature } from "topojson-client";
import { geoContains, geoBounds } from "d3-geo";
const topo = createRequire(import.meta.url)("world-atlas/land-110m.json");
const land = feature(topo, topo.objects.land);
const polys = (land.features ?? [land])
  .flatMap((f) => (f.geometry.type === "MultiPolygon" ? f.geometry.coordinates : [f.geometry.coordinates]))
  .map((coordinates) => {
    const g = { type: "Polygon", coordinates };
    return { g, b: geoBounds(g) };
  });
const out = [];
for (let lat = -56; lat <= 82; lat += 2) {
  const n = Math.round(180 * Math.cos((lat * Math.PI) / 180));
  for (let i = 0; i < n; i++) {
    const lon = -180 + (360 * i) / n;
    const hit = polys.some(({ g, b: [[w, s], [e, no]] }) =>
      lat >= s && lat <= no && (w <= e ? lon >= w && lon <= e : lon >= w || lon <= e) && geoContains(g, [lon, lat]));
    if (hit) out.push(lat, +lon.toFixed(1));
  }
}
writeFileSync(new URL("../data/land.json", import.meta.url), JSON.stringify(out));
console.log(out.length / 2, "puntos");
