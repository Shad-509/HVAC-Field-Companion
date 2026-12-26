document.getElementById("themeBtn").onclick = () => document.body.classList.toggle("light");
document.querySelectorAll(".nBtn").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".nBtn, .tab").forEach(el => el.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.t).classList.add("active");
  };
});

function updateRefrig() {
  const ref = document.getElementById("refSel").value;
  const sPsi = parseFloat(document.getElementById("sPsi").value);
  const sTmp = parseFloat(document.getElementById("sTmp").value);
  const satS = getSatTemp(ref, sPsi);
  document.getElementById("shOut").innerHTML = (satS !== null && !isNaN(sTmp))
    ? `<span>Sat: <b>${satS.toFixed(1)} °F</b></span><span>Superheat: <b>${(sTmp - satS).toFixed(1)} °F</b></span>`
    : `<span>Sat: <b>-- °F</b></span><span>Superheat: <b>-- °F</b></span>`;

  const lPsi = parseFloat(document.getElementById("lPsi").value);
  const lTmp = parseFloat(document.getElementById("lTmp").value);
  const satL = getSatTemp(ref, lPsi);
  document.getElementById("scOut").innerHTML = (satL !== null && !isNaN(lTmp))
    ? `<span>Sat: <b>${satL.toFixed(1)} °F</b></span><span>Subcooling: <b>${(satL - lTmp).toFixed(1)} °F</b></span>`
    : `<span>Sat: <b>-- °F</b></span><span>Subcooling: <b>-- °F</b></span>`;
}
["refSel", "sPsi", "sTmp", "lPsi", "lTmp"].forEach(id => document.getElementById(id).oninput = updateRefrig);

let airMode = "cool";
document.querySelectorAll(".mBtn").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".mBtn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    airMode = btn.dataset.m;
    updateAir();
  };
});
function updateAir() {
  const res = getDeltaT(airMode, parseFloat(document.getElementById("rTmp").value), parseFloat(document.getElementById("supTmp").value));
  if (res) {
    document.getElementById("dtOut").innerHTML = `<div>Delta-T: <b>${res.dt} °F</b></div><div class="sub">${res.note}</div>`;
  }
}
["rTmp", "supTmp"].forEach(id => document.getElementById(id).oninput = updateAir);

function updateWater() {
  const cyc = getCycles(parseFloat(document.getElementById("sysTds").value), parseFloat(document.getElementById("makTds").value));
  if (cyc) {
    document.getElementById("cycOut").innerHTML = `<div>Cycles of Conc.: <b>${cyc.cyc}x</b></div><div class="sub">${cyc.note}</div>`;
  }
  const dose = getChlorineDose(parseFloat(document.getElementById("galIn").value), parseFloat(document.getElementById("ppmIn").value));
  if (dose) {
    document.getElementById("dosOut").innerHTML = `<div>Bleach (8.25%): <b>${dose.oz8} fl oz</b></div><div class="sub">12.5% Liquid Chlorine: <b>${dose.oz12} fl oz</b></div>`;
  }
}
["sysTds", "makTds", "galIn", "ppmIn"].forEach(id => document.getElementById(id).oninput = updateWater);

const PM_LISTS = {
  ac: ["Inspect/replace air filter", "Clear condensate drain & float switch", "Check contactor points", "Test run capacitor (µF)", "Check compressor & fan amp draws", "Rinse outdoor coil", "Verify Delta-T & pressures"],
  furn: ["Inspect/replace air filter", "Inspect heat exchanger & flue", "Clean flame sensor (µA)", "Check hot surface igniter (ohms)", "Verify manifold gas pressure", "Check blower amp draw", "Verify temp rise vs. data plate"],
  h2o: ["Test makeup & system pH / TDS", "Verify blowdown / bleed controller operation", "Check chemical feed pump prime & injection", "Inspect strainer baskets & differential pressure", "Check glycol concentration & freeze point", "Verify backflow preventer & pressure relief"]
};
let pmTab = "ac";
let pmState = JSON.parse(localStorage.getItem("pmState") || "{}");

function renderPm() {
  const ul = document.getElementById("pmList");
  ul.innerHTML = "";
  PM_LISTS[pmTab].forEach((txt, i) => {
    const key = pmTab + i;
    const li = document.createElement("li");
    li.innerHTML = `<input type="checkbox" id="${key}" ${pmState[key] ? "checked" : ""}><label for="${key}" style="margin:0;color:var(--text)">${txt}</label>`;
    li.querySelector("input").onchange = e => {
      pmState[key] = e.target.checked;
      localStorage.setItem("pmState", JSON.stringify(pmState));
    };
    ul.appendChild(li);
  });
}
document.querySelectorAll(".pmBtn").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".pmBtn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    pmTab = btn.dataset.pm;
    renderPm();
  };
});
document.getElementById("copyBtn").onclick = () => {
  const done = PM_LISTS[pmTab].filter((_, i) => pmState[pmTab + i]);
  const title = pmTab === "ac" ? "A/C PM" : pmTab === "furn" ? "Furnace PM" : "Water/Boiler PM";
  const text = `${title}:\n` + (done.length ? done.map(x => "- [x] " + x).join("\n") : "No items checked.");
  if (navigator.clipboard) navigator.clipboard.writeText(text);
  document.getElementById("msg").textContent = "Copied to clipboard!";
  setTimeout(() => document.getElementById("msg").textContent = "", 2000);
};
document.getElementById("rstBtn").onclick = () => {
  PM_LISTS[pmTab].forEach((_, i) => delete pmState[pmTab + i]);
  localStorage.setItem("pmState", JSON.stringify(pmState));
  renderPm();
};
renderPm();

let cat = "All";
let idx = 0;
let mastered = JSON.parse(localStorage.getItem("epaMast") || "[]");
const getFiltered = () => cat === "All" ? EPA_CARDS : EPA_CARDS.filter(x => x.c === cat);

function renderCard() {
  const list = getFiltered();
  if (idx >= list.length) idx = 0;
  const item = list[idx];
  document.getElementById("cCat").textContent = `${item.c} (${idx + 1}/${list.length})`;
  document.getElementById("cQ").textContent = item.q;
  const ans = document.getElementById("cA");
  ans.textContent = item.a;
  ans.classList.add("hide");
  document.getElementById("mastBtn").textContent = mastered.includes(item.id) ? "★ Mastered" : "✓ Mastered";
  document.getElementById("mCount").textContent = `${mastered.length}/${EPA_CARDS.length} Mastered`;
}
document.getElementById("cardBox").onclick = () => document.getElementById("cA").classList.toggle("hide");
document.getElementById("prevBtn").onclick = () => { const l = getFiltered(); idx = (idx - 1 + l.length) % l.length; renderCard(); };
document.getElementById("nextBtn").onclick = () => { const l = getFiltered(); idx = (idx + 1) % l.length; renderCard(); };
document.getElementById("mastBtn").onclick = () => {
  const id = getFiltered()[idx].id;
  mastered = mastered.includes(id) ? mastered.filter(x => x !== id) : [...mastered, id];
  localStorage.setItem("epaMast", JSON.stringify(mastered));
  renderCard();
};
document.querySelectorAll(".fBtn").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".fBtn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    cat = btn.dataset.c;
    idx = 0;
    renderCard();
  };
});
renderCard();
