
/* ---------- KONFIGURATION ----------
   Hier kannst du Jahr/Monat anpassen (Startwert).
   Wenn du ein spezielles Jahr/Monats-Layout brauchst,
   sag mir welches, ich trage es ein.
-------------------------------------*/
let currentYear = parseInt(localStorage.getItem("lastYear")) || 2025;
let currentMonth = parseInt(localStorage.getItem("lastMonth")) || 0;


function saveAll() {
  const allEntryRows = document.querySelectorAll(".entryRow");
  const newEntries = {};

  allEntryRows.forEach(row => {
    const dateKey = row.dataset.date;
    const amount = parseFloat(row.querySelector("input").value);
    const category = row.querySelector("select").value;

    if (!isNaN(amount) && amount !== 0) {
      if (!newEntries[dateKey]) newEntries[dateKey] = [];
      newEntries[dateKey].push({ amount, category });
    }
  });

  state.entries = newEntries;
  saveState(state);
  renderMonth();
}



/* Kategorien: key, symbol, label */
const categories = [
  { key: "income", symbol: "◆", label: "Einnahme" },
  { key: "food",   symbol: "🍽", label: "Essen" },
  { key: "dm",     symbol: "🛒", label: "dm" },
  { key: "uni",    symbol: "🎓", label: "Uni" },
  { key: "fun",    symbol: "🎉", label: "Freizeit" },
  { key: "train",  symbol: "🚆", label: "Zug" },
  { key: "other",  symbol: "…", label: "Rest" }
];

/* localStorage key */
const STORAGE_KEY = "financeApp_v1";

/* Helper: load/save state */
function loadState(){
  try{
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  }catch(e){ return {}; }
}
function saveState(state){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/* DOM */
const calendarDiv = document.getElementById("calendar");
const monthLabel = document.getElementById("monthLabel");
const prevBtn = document.getElementById("prevMonth");
const nextBtn = document.getElementById("nextMonth");
const legendBtn = document.getElementById("legendBtn");
const legendBox = document.getElementById("legend");
const catList = document.getElementById("catList");
const targetsDiv = document.getElementById("targets");
const saveTargetsBtn = document.getElementById("saveTargets");
const closeLegendBtn = document.getElementById("closeLegend");
const monthSummary = document.getElementById("monthSummary");

let state = loadState(); // stored entries + targets

/* Initialize legend UI */
function renderLegend(){
  // Die Zielwerte werden separat gerendert, daher hier kein Kategorienblock mehr.
}


  targetsDiv.innerHTML = "";
  categories.filter(c=>c.key !== "income").forEach(c=>{

    const row = document.createElement("div");
    row.style.display="flex";
    row.style.justifyContent="space-between";
    row.style.marginBottom="6px";
    row.innerHTML = `<label>${c.symbol} ${c.label} (10 Tage)</label><input data-key="${c.key}" class="target10" type="number" placeholder="z.B. 50">`;
    targetsDiv.appendChild(row);
    // month target
    const row2 = document.createElement("div");
    row2.style.display="flex";
    row2.style.justifyContent="space-between";
    row2.style.marginBottom="6px";
    row2.innerHTML = `<label>${c.symbol} ${c.label} (Monat)</label><input data-key="${c.key}" class="targetMonth" type="number" placeholder="z.B. 150">`;
    targetsDiv.appendChild(row2);
  });

  // prefill if present
  if(state.targets){
    document.querySelectorAll("input.target10").forEach(inp=>{
      const key = inp.dataset.key;
      inp.value = state.targets[key] ? state.targets[key].t10 || "" : "";
    });
    document.querySelectorAll("input.targetMonth").forEach(inp=>{
      const key = inp.dataset.key;
      inp.value = state.targets[key] ? state.targets[key].tMonth || "" : "";
    });
  }


/* save targets */
saveTargetsBtn.onclick = ()=>{
  state.targets = state.targets || {};
  document.querySelectorAll("input.target10").forEach(inp=>{
    const k = inp.dataset.key;
    const v = parseFloat(inp.value);
    state.targets[k] = state.targets[k] || {};
    if(!isNaN(v)) state.targets[k].t10 = v;
  });
  document.querySelectorAll("input.targetMonth").forEach(inp=>{
    const k = inp.dataset.key;
    const v = parseFloat(inp.value);
    state.targets[k] = state.targets[k] || {};
    if(!isNaN(v)) state.targets[k].tMonth = v;
  });
  saveState(state);
  renderLegend();
  alert("Ziele gespeichert.");
};

/* show/hide legend */
legendBtn.onclick = ()=>{ legendBox.classList.toggle("hidden"); renderLegend(); };
closeLegendBtn.onclick = ()=>{ legendBox.classList.add("hidden"); };

/* month navigation */
prevBtn.onclick = ()=>{
  currentMonth--;
  if(currentMonth<0){ currentMonth=11; currentYear--; }
  // speichern
  localStorage.setItem("lastMonth", currentMonth);
  localStorage.setItem("lastYear", currentYear);
  renderMonth();
};
nextBtn.onclick = ()=>{
  currentMonth++;
  if(currentMonth>11){ currentMonth=0; currentYear++; }
  // speichern
  localStorage.setItem("lastMonth", currentMonth);
  localStorage.setItem("lastYear", currentYear);
  renderMonth();
};

/* utility: weekday names */
const wk = ["So","Mo","Di","Mi","Do","Fr","Sa"];

/* render month */
function renderMonth(){
  calendarDiv.innerHTML = "";
  const d = new Date(currentYear, currentMonth);
  monthLabel.textContent = d.toLocaleString("de-DE",{month:"long", year:"numeric"});

  const daysInMonth = new Date(currentYear, currentMonth+1, 0).getDate();
  const entries = state.entries || {}; // key: "YYYY-MM-DD" -> { amount, category }

  // iterate days, build day rows
  let blockAcc = null; // accum per block
  function startBlock(){ blockAcc = {}; categories.forEach(c=>blockAcc[c.key]=0); blockAcc.total=0; }
  startBlock();

  for(let day=1; day<=daysInMonth; day++){
    const dateKey = `${currentYear}-${String(currentMonth+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
    const row = document.createElement("div");
    row.className = "dayRow";
    const wrap = document.createElement("div");
    wrap.className = "inputWrap"; // optional, damit es gleich aussieht
    row.appendChild(wrap);


    const dateDiv = document.createElement("div");
    dateDiv.className = "date";
    const wd = new Date(currentYear, currentMonth, day).getDay();
    dateDiv.innerHTML = `<div>${day}. </div><div class="weekday">${wk[wd]}</div>`;
    row.appendChild(dateDiv);

    function createEntry(wrap, dateKey, amount = "", category = "other") {
  const entryDiv = document.createElement("div");
  entryDiv.className = "entryRow";
  entryDiv.dataset.date = dateKey;


  const select = document.createElement("select");
  categories.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.key;
    opt.textContent = `${c.symbol}`;
    select.appendChild(opt);
  });
  select.value = category;

  const input = document.createElement("input");
  input.type = "number";
  input.placeholder = "€";
  input.value = amount;

  input.onchange = saveAll;
  select.onchange = saveAll;

  entryDiv.appendChild(select);
  entryDiv.appendChild(input);
  const delBtn = document.createElement("button");
    delBtn.textContent = "×";
    delBtn.style.marginLeft = "6px";
    delBtn.onclick = () => {
  wrap.removeChild(entryDiv); // Zeile löschen
  saveAll();                  // Änderungen speichern
};

entryDiv.appendChild(delBtn);

  wrap.appendChild(entryDiv);
}

if (entries[dateKey]) {
  entries[dateKey].forEach(e => createEntry(wrap, dateKey, e.amount, e.category));
} else {
  createEntry(wrap, dateKey);
}

// ➕ Button „neuen Betrag hinzufügen“
const addBtn = document.createElement("button");
addBtn.textContent = "+";
addBtn.onclick = () => createEntry(wrap, dateKey);
wrap.appendChild(addBtn);


    const select = document.createElement("select");
    categories.forEach(c=>{
      const opt = document.createElement("option");
      opt.value = c.key;
      opt.textContent = `${c.symbol} ${c.label}`;
      select.appendChild(opt);
    });
    if(entries[dateKey]) select.value = entries[dateKey].category || "other";

    const input = document.createElement("input");
    input.type = "number";
    input.step = "0.01";
    input.placeholder = "0.00";
    input.value = entries[dateKey] ? entries[dateKey].amount : "";

    // when changed: save and recalc
    function onChange(){
      const amt = parseFloat(input.value);
      if(!input.value || isNaN(amt)){
        delete entries[dateKey];
      } else {
        if (!entries[dateKey]) entries[dateKey] = [];
entries[dateKey].push({ amount: amt, category: select.value });

      }
      state.entries = entries;
      saveState(state);
      renderMonth(); // re-render to update summaries live
    }
    input.onchange = onChange;
    input.oninput = ()=>{}; // avoid too many renders while typing

    select.onchange = onChange;

    wrap.appendChild(select);
    wrap.appendChild(input);
    row.appendChild(wrap);
    calendarDiv.appendChild(row);

    // accumulate to block
    const dayEntries = entries[dateKey] || [];
    dayEntries.forEach(e => {
        let amount = parseFloat(e.amount) || 0;
        const cat = e.category;

        // Einnahmen NEGATIV rechnen
        if (cat === "income") amount = -Math.abs(amount);

        // Summen im Block akkumulieren
        blockAcc[cat] += amount;
        blockAcc.total += amount;
    });



    // if block end (every 10 days) OR last day -> print summary
    if(day % 10 === 0 || day === daysInMonth){
      const summary = document.createElement("div");
      summary.className = "summary";
      // per category: symbol + sum
      const parts = categories.map(c=> `${c.symbol} ${c.label}: ${blockAcc[c.key].toFixed(2)} €`);
      summary.innerHTML = `<div>Zusammenfassung Tage ${day - ((day%10===0)?9:(day%10-1))}-${day}</div><div style="font-weight:500;margin-top:6px">${parts.join(" | ")}</div><div style="margin-top:6px">Block gesamt: ${blockAcc.total.toFixed(2)} €</div>`;
      calendarDiv.appendChild(summary);
      startBlock();
    }
  } // end days loop

  // month total
    let monthTotals = {};
    categories.forEach(c => monthTotals[c.key] = 0);
    let monthTotal = 0;

    Object.keys(entries).forEach(k => {
    // nur Einträge des aktuellen Monats berücksichtigen
    if(k.startsWith(`${currentYear}-${String(currentMonth+1).padStart(2,"0")}`)){
        const dayEntries = entries[k] || [];
        dayEntries.forEach(e => {
            let amount = parseFloat(e.amount) || 0; // NaN vermeiden
            const cat = e.category;

            // Einnahmen negativ rechnen
            if(cat === "income") amount = -Math.abs(amount);

            // Summen pro Kategorie und Gesamt
            monthTotals[cat] += amount;
            monthTotal += amount;
    });
  }
});

// Monatssumme anzeigen
const lines = categories.map(c => `${c.symbol} ${c.label}: ${monthTotals[c.key].toFixed(2)} €`);
monthSummary.innerHTML = `<div>Monatssumme: ${monthTotal.toFixed(2)} €</div><div style="margin-top:6px">${lines.join(" | ")}</div>`;
}

/* initial render */
renderMonth();
