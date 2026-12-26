const PT_TABLES = {
  "R-410A": [
    { p: 78, t: 20 }, { p: 93, t: 28 }, { p: 102, t: 32 }, { p: 110, t: 36 },
    { p: 118, t: 40 }, { p: 130, t: 45 }, { p: 143, t: 50 }, { p: 170, t: 60 },
    { p: 201, t: 70 }, { p: 236, t: 80 }, { p: 274, t: 90 }, { p: 317, t: 100 },
    { p: 365, t: 110 }, { p: 418, t: 120 }
  ],
  "R-454B": [
    { p: 71, t: 20 }, { p: 85, t: 28 }, { p: 93, t: 32 }, { p: 101, t: 36 },
    { p: 109, t: 40 }, { p: 120, t: 45 }, { p: 132, t: 50 }, { p: 158, t: 60 },
    { p: 187, t: 70 }, { p: 219, t: 80 }, { p: 255, t: 90 }, { p: 295, t: 100 },
    { p: 340, t: 110 }, { p: 389, t: 120 }
  ],
  "R-32": [
    { p: 80, t: 20 }, { p: 95, t: 28 }, { p: 104, t: 32 }, { p: 113, t: 36 },
    { p: 121, t: 40 }, { p: 133, t: 45 }, { p: 146, t: 50 }, { p: 174, t: 60 },
    { p: 206, t: 70 }, { p: 241, t: 80 }, { p: 280, t: 90 }, { p: 324, t: 100 },
    { p: 373, t: 110 }, { p: 427, t: 120 }
  ],
  "R-22": [
    { p: 43, t: 20 }, { p: 52, t: 28 }, { p: 58, t: 32 }, { p: 63, t: 36 },
    { p: 69, t: 40 }, { p: 76, t: 45 }, { p: 84, t: 50 }, { p: 102, t: 60 },
    { p: 121, t: 70 }, { p: 144, t: 80 }, { p: 168, t: 90 }, { p: 196, t: 100 },
    { p: 226, t: 110 }, { p: 260, t: 120 }
  ]
};

function getSatTemp(ref, psi) {
  const arr = PT_TABLES[ref];
  if (!arr || isNaN(psi)) return null;
  if (psi <= arr[0].p) return arr[0].t;
  if (psi >= arr[arr.length - 1].p) return arr[arr.length - 1].t;
  for (let i = 0; i < arr.length - 1; i++) {
    if (psi >= arr[i].p && psi <= arr[i + 1].p) {
      return arr[i].t + ((psi - arr[i].p) / (arr[i + 1].p - arr[i].p)) * (arr[i + 1].t - arr[i].t);
    }
  }
  return null;
}

function getDeltaT(mode, retTemp, supTemp) {
  if (isNaN(retTemp) || isNaN(supTemp)) return null;
  const dt = mode === "cool" ? retTemp - supTemp : supTemp - retTemp;
  const note = mode === "cool"
    ? (dt < 16 ? "Low split (<16°F) — Check charge/load" : dt > 22 ? "High split (>22°F) — Check filter/airflow" : "Normal Cooling Split (16–22°F)")
    : (dt < 30 ? "Low rise (<30°F) — Check gas/heat source" : dt > 65 ? "High rise (>65°F) — Check airflow/filter" : "Normal Heating Rise (35–65°F)");
  return { dt: dt.toFixed(1), note };
}

function getCycles(sysTds, makTds) {
  if (isNaN(sysTds) || isNaN(makTds) || makTds <= 0) return null;
  const cyc = sysTds / makTds;
  const note = cyc < 3 ? "Low cycles — Check bleed/blowdown valve" : cyc > 6 ? "High cycles — Scale risk; check blowdown" : "Normal operating range (3.0–6.0 cycles)";
  return { cyc: cyc.toFixed(2), note };
}

function getChlorineDose(gal, ppm) {
  if (isNaN(gal) || isNaN(ppm)) return null;
  return {
    oz8: (gal * ppm * 0.00155).toFixed(1),
    oz12: (gal * ppm * 0.00102).toFixed(1)
  };
}
