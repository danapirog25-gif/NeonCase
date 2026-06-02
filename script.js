const rarityOrder = ["common", "industrial", "milspec", "restricted", "classified", "covert", "anomaly"];

const rarityMeta = {
  common: { label: "Стандартна", color: "#b7c0c8", score: 1 },
  industrial: { label: "Індустріальна", color: "#70d7ff", score: 2 },
  milspec: { label: "Мілітарна", color: "#6c8dff", score: 3 },
  restricted: { label: "Обмежена", color: "#b794ff", score: 4 },
  classified: { label: "Секретна", color: "#ff6bd6", score: 5 },
  covert: { label: "Ексклюзивна", color: "#ff765f", score: 6 },
  anomaly: { label: "Аномалія", color: "#ffd166", score: 7 }
};

const conditions = [
  { label: "Factory New", short: "FN", max: 0.07, multiplier: 1.44 },
  { label: "Minimal Wear", short: "MW", max: 0.15, multiplier: 1.20 },
  { label: "Field-Tested", short: "FT", max: 0.38, multiplier: 1.00 },
  { label: "Well-Worn", short: "WW", max: 0.45, multiplier: 0.86 },
  { label: "Battle-Scarred", short: "BS", max: 1, multiplier: 0.72 }
];

const cases = [
  {
    id: "inferno",
    name: "Inferno Archive",
    short: "IA",
    price: 95,
    volatility: "balanced",
    accent: "#ff765f",
    art: "#ff765f",
    description: "Тепла колекція з рівним балансом дешевих скінів і шансом на рідкісний flame-drop.",
    items: [
      item("glock-water-elemental", "Glock-18", "Water Elemental", "common", 26, 36, "#53c7ff"),
      item("deagle-blaze", "Desert Eagle", "Blaze", "industrial", 42, 24, "#ff765f"),
      item("ak-redline", "AK-47", "Redline", "milspec", 72, 16, "#d24c39"),
      item("awp-wildfire", "AWP", "Wildfire", "restricted", 126, 11, "#ff765f"),
      item("m4a4-howl", "M4A4", "Howl", "classified", 238, 7, "#ff3f32"),
      item("ak-fire-serpent", "AK-47", "Fire Serpent", "covert", 520, 4.5, "#2a1512"),
      item("awp-dragon-lore", "AWP", "Dragon Lore", "anomaly", 1320, 1.5, "#ffd166")
    ]
  },
  {
    id: "voltage",
    name: "Polar Voltage",
    short: "PV",
    price: 115,
    volatility: "high variance",
    accent: "#53c7ff",
    art: "#53c7ff",
    description: "Холодна лінійка з нижчим середнім шансом, але помітно дорожчим верхнім дропом.",
    items: [
      item("p90-asiimov", "P90", "Asiimov", "common", 22, 40, "#7bdcff"),
      item("m4a1s-printstream", "M4A1-S", "Printstream", "industrial", 38, 24, "#f7f1e8"),
      item("deagle-printstream", "Desert Eagle", "Printstream", "milspec", 84, 15, "#53c7ff"),
      item("awp-asiimov", "AWP", "Asiimov", "restricted", 158, 9, "#53c7ff"),
      item("ak-neon-rider", "AK-47", "Neon Rider", "classified", 310, 6, "#b794ff"),
      item("usp-kill-confirmed", "USP-S", "Kill Confirmed", "covert", 790, 4, "#152136"),
      item("glock-fade", "Glock-18", "Fade", "anomaly", 2100, 2, "#b794ff")
    ]
  },
  {
    id: "garden",
    name: "Toxic Garden",
    short: "TG",
    price: 75,
    volatility: "steady",
    accent: "#48e5b5",
    art: "#48e5b5",
    description: "Дешевший кейс із частішими середніми предметами, зручний для контрактів і місій.",
    items: [
      item("mp9-starlight-protector", "MP9", "Starlight Protector", "common", 18, 32, "#48e5b5"),
      item("famas-commemoration", "FAMAS", "Commemoration", "industrial", 34, 26, "#b7ef5f"),
      item("m4a1s-hyper-beast", "M4A1-S", "Hyper Beast", "milspec", 62, 18, "#48e5b5"),
      item("ak-the-empress", "AK-47", "The Empress", "restricted", 102, 12, "#b7ef5f"),
      item("m4a4-in-living-color", "M4A4", "In Living Color", "classified", 188, 8, "#d6ff8f"),
      item("usp-the-traitor", "USP-S", "The Traitor", "covert", 420, 3.2, "#243819"),
      item("awp-neo-noir", "AWP", "Neo-Noir", "anomaly", 980, 0.8, "#48e5b5")
    ]
  }
];

const missions = [
  { id: "open3", title: "Перший сет", detail: "Відкрити 3 кейси", reward: 120, target: 3, progress: () => state.stats.openings },
  { id: "restricted", title: "Фіолетовий сигнал", detail: "Отримати предмет рівня Обмежена або вище", reward: 180, target: 1, progress: () => state.inventory.some((drop) => rarityMeta[drop.rarity].score >= 4) ? 1 : 0 },
  { id: "contract", title: "Алхімія інвентарю", detail: "Виконати 1 контракт апгрейду", reward: 220, target: 1, progress: () => state.stats.contracts },
  { id: "portfolio", title: "Портфель колекціонера", detail: "Зібрати інвентар на 600 CR", reward: 150, target: 600, progress: () => inventoryValue() }
];

const defaultState = {
  balance: 900,
  selectedCase: "inferno",
  inventory: [],
  history: [],
  claimedMissions: {},
  stats: {
    openings: 0,
    spent: 0,
    earned: 0,
    contracts: 0,
    best: null
  },
  seed: createSeed(),
  counter: 0,
  lastRoll: null,
  lastDrops: [],
  simulation: null
};

const storageKey = "neoncase-lab-state-v1";
const remoteModelsUrl = "https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/skins.json";
const remoteModelCacheKey = "neoncase-lab-remote-models-v1";
let state = loadState();
let selectedInventory = new Set();
let isOpening = false;
let toastTimer = null;
let modalReturnFocus = null;

const els = {
  balance: document.querySelector("#balanceValue"),
  activeCaseName: document.querySelector("#activeCaseName"),
  activeCasePrice: document.querySelector("#activeCasePrice"),
  activeCaseDescription: document.querySelector("#activeCaseDescription"),
  caseVolatility: document.querySelector("#caseVolatility"),
  caseExpected: document.querySelector("#caseExpected"),
  caseReturn: document.querySelector("#caseReturn"),
  caseVisual: document.querySelector("#caseVisual"),
  reelShell: document.querySelector("#reelShell"),
  reelTrack: document.querySelector("#reelTrack"),
  openBtn: document.querySelector("#openBtn"),
  openFiveBtn: document.querySelector("#openFiveBtn"),
  heroOpenBtn: document.querySelector("#heroOpenBtn"),
  caseModal: document.querySelector("#caseModal"),
  caseModalClose: document.querySelector("#caseModalClose"),
  simulateBtn: document.querySelector("#simulateBtn"),
  dropOutput: document.querySelector("#dropOutput"),
  caseGrid: document.querySelector("#caseGrid"),
  missionList: document.querySelector("#missionList"),
  contractBtn: document.querySelector("#contractBtn"),
  contractHint: document.querySelector("#contractHint"),
  contractCount: document.querySelector("#contractCount"),
  sellSelectedBtn: document.querySelector("#sellSelectedBtn"),
  inventoryGrid: document.querySelector("#inventoryGrid"),
  emptyInventory: document.querySelector("#emptyInventory"),
  inventorySearch: document.querySelector("#inventorySearch"),
  rarityFilter: document.querySelector("#rarityFilter"),
  sortMode: document.querySelector("#sortMode"),
  resetBtn: document.querySelector("#resetBtn"),
  oddsChart: document.querySelector("#oddsChart"),
  historyList: document.querySelector("#historyList"),
  simulationGrid: document.querySelector("#simulationGrid"),
  simulationSummary: document.querySelector("#simulationSummary"),
  auditSeed: document.querySelector("#auditSeed"),
  lastRoll: document.querySelector("#lastRoll"),
  toast: document.querySelector("#toast"),
  statOpenings: document.querySelector("#statOpenings"),
  statSpent: document.querySelector("#statSpent"),
  statInventory: document.querySelector("#statInventory"),
  statBest: document.querySelector("#statBest")
};

init();

function init() {
  fillFilters();
  bindEvents();
  renderAll();
  primeReel();
  loadRemoteModels();
}

function item(id, model, skin, rarity, baseValue, odds, art) {
  return { id, model, skin, catalogName: `${model} | ${skin}`, rarity, baseValue, odds, art, image: null };
}

function bindEvents() {
  document.querySelectorAll("[data-scroll]").forEach((button) => {
    button.addEventListener("click", () => document.querySelector(`#${button.dataset.scroll}`).scrollIntoView({ behavior: "smooth" }));
  });

  els.openBtn.addEventListener("click", () => openCases(1));
  els.heroOpenBtn.addEventListener("click", openCaseModal);
  els.caseModalClose.addEventListener("click", closeCaseModal);
  els.caseModal.addEventListener("click", (event) => {
    if (event.target.matches("[data-close-case-modal]")) closeCaseModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && els.caseModal.classList.contains("open")) closeCaseModal();
  });
  els.openFiveBtn.addEventListener("click", () => openCases(5));
  els.simulateBtn.addEventListener("click", runSimulation);

  els.caseGrid.addEventListener("click", (event) => {
    const card = event.target.closest("[data-case-id]");
    if (!card) return;
    state.selectedCase = card.dataset.caseId;
    selectedInventory.clear();
    saveState();
    renderAll();
    primeReel();
    openCaseModal();
  });

  els.missionList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-claim]");
    if (!button) return;
    claimMission(button.dataset.claim);
  });

  els.inventoryGrid.addEventListener("click", (event) => {
    const sellButton = event.target.closest("[data-sell-id]");
    if (sellButton) {
      sellOne(sellButton.dataset.sellId);
      return;
    }

    const card = event.target.closest("[data-drop-id]");
    if (!card) return;
    toggleInventorySelection(card.dataset.dropId);
  });

  els.contractBtn.addEventListener("click", runContract);
  els.sellSelectedBtn.addEventListener("click", sellSelected);
  els.inventorySearch.addEventListener("input", renderInventory);
  els.rarityFilter.addEventListener("change", renderInventory);
  els.sortMode.addEventListener("change", renderInventory);
  els.resetBtn.addEventListener("click", resetProgress);
}

function openCaseModal() {
  modalReturnFocus = document.activeElement;
  els.caseModal.classList.add("open");
  els.caseModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  window.setTimeout(() => els.openBtn.focus(), 0);
}

function closeCaseModal() {
  els.caseModal.classList.remove("open");
  els.caseModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  if (modalReturnFocus && typeof modalReturnFocus.focus === "function") {
    modalReturnFocus.focus();
  }
}

async function openCases(times) {
  if (isOpening) return;
  const active = getActiveCase();
  const totalPrice = active.price * times;

  if (state.balance < totalPrice) {
    showToast("Недостатньо кредитів. Продайте предмети або заберіть винагороду за місії.");
    return;
  }

  isOpening = true;
  setOpeningButtons(false);
  state.balance -= totalPrice;
  state.stats.spent += totalPrice;
  state.stats.openings += times;

  const drops = Array.from({ length: times }, () => createDrop(active, "case"));
  const newestFirst = [...drops].reverse();
  state.inventory.unshift(...newestFirst);
  state.history.unshift(...newestFirst);
  state.history = state.history.slice(0, 12);

  drops.forEach(updateBestDrop);
  state.lastRoll = drops[drops.length - 1].audit;
  state.lastDrops = drops;
  selectedInventory.clear();

  renderStats();
  await playReel(drops[drops.length - 1]);
  saveState();
  renderAll();
  setOpeningButtons(true);
  isOpening = false;
}

function createDrop(caseDef, source) {
  state.counter += 1;
  const roll = randomBetween(0, 100);
  const picked = pickItem(caseDef, roll);
  const float = randomBetween(0, 1);
  const condition = conditions.find((entry) => float <= entry.max);
  const statTrack = randomBetween(0, 1) < 0.1;
  const conditionNoise = 0.92 + randomBetween(0, 0.18);
  const value = Math.max(1, Math.round(picked.item.baseValue * condition.multiplier * conditionNoise * (statTrack ? 1.55 : 1)));

  return {
    uid: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    caseId: caseDef.id,
    source,
    openedAt: Date.now(),
    model: picked.item.model,
    skin: picked.item.skin,
    itemId: picked.item.id,
    rarity: picked.item.rarity,
    art: picked.item.art,
    baseValue: picked.item.baseValue,
    value,
    condition: condition.label,
    conditionShort: condition.short,
    float: Number(float.toFixed(5)),
    statTrack,
    image: picked.item.image,
    audit: {
      seed: state.seed,
      counter: state.counter,
      roll: Number(roll.toFixed(4)),
      range: `${picked.from.toFixed(2)}-${picked.to.toFixed(2)}`
    }
  };
}

function pickItem(caseDef, roll) {
  let cursor = 0;
  for (const caseItem of caseDef.items) {
    const from = cursor;
    cursor += caseItem.odds;
    if (roll <= cursor) {
      return { item: caseItem, from, to: cursor };
    }
  }

  const fallback = caseDef.items[caseDef.items.length - 1];
  return { item: fallback, from: 100 - fallback.odds, to: 100 };
}

function randomBetween(min, max) {
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return min + (buffer[0] / 4294967295) * (max - min);
}

function playReel(finalDrop) {
  return new Promise((resolve) => {
    const active = getActiveCase();
    const filler = Array.from({ length: 38 }, () => previewDrop(randomCaseItem(active)));
    const finalIndex = 32;
    filler.splice(finalIndex, 0, finalDrop);

    els.reelTrack.style.transition = "none";
    els.reelTrack.style.transform = "translateX(0)";
    els.reelTrack.innerHTML = filler.map(renderReelCard).join("");

    requestAnimationFrame(() => {
      const finalCard = els.reelTrack.children[finalIndex];
      const shellRect = els.reelShell.getBoundingClientRect();
      const offset = finalCard.offsetLeft + finalCard.offsetWidth / 2 - shellRect.width / 2;
      els.reelTrack.style.transition = "transform 2500ms cubic-bezier(0.08, 0.78, 0.13, 1)";
      els.reelTrack.style.transform = `translateX(-${offset}px)`;
    });

    window.setTimeout(resolve, 2650);
  });
}

function randomCaseItem(caseDef) {
  return pickItem(caseDef, randomBetween(0, 100)).item;
}

function previewDrop(caseItem) {
  return {
    model: caseItem.model,
    skin: caseItem.skin,
    rarity: caseItem.rarity,
    art: caseItem.art,
    image: caseItem.image,
    value: caseItem.baseValue,
    conditionShort: "?"
  };
}

function primeReel() {
  const active = getActiveCase();
  els.reelTrack.style.transition = "none";
  els.reelTrack.style.transform = "translateX(0)";
  els.reelTrack.innerHTML = Array.from({ length: 18 }, () => renderReelCard(previewDrop(randomCaseItem(active)))).join("");
}

function renderReelCard(drop) {
  const rarity = rarityMeta[drop.rarity];
  return `
    <article class="reel-card" style="--rarity-color: ${rarity.color}">
      ${renderSkinArt(drop)}
      <div class="mini-info">
        <strong>${drop.model} | ${drop.skin}</strong>
        <span>${rarity.label} · ${drop.conditionShort || ""}</span>
      </div>
    </article>
  `;
}

function renderSkinArt(entry) {
  const image = getEntryImage(entry);
  const imageClass = image ? " has-image" : "";
  const alt = escapeAttribute(`${entry.model} | ${entry.skin}`);
  const src = escapeAttribute(image || "");

  return `
    <div class="skin-art${imageClass}" style="--skin-art: ${entry.art}">
      ${image ? `<img src="${src}" alt="${alt}" loading="lazy" decoding="async" onerror="this.closest('.skin-art').classList.remove('has-image'); this.remove();">` : ""}
    </div>
  `;
}

function getEntryImage(entry) {
  if (entry.image) return entry.image;
  const catalogItem = findCatalogItem(entry);
  return catalogItem?.image || null;
}

function findCatalogItem(entry) {
  const catalogName = entry.catalogName || `${entry.model} | ${entry.skin}`;
  return cases.flatMap((caseDef) => caseDef.items).find((caseItem) => caseItem.id === entry.itemId || caseItem.catalogName === catalogName);
}

function renderAll() {
  renderCaseDetails();
  renderCases();
  renderStats();
  renderMissions();
  renderInventory();
  renderAnalytics();
  renderDropOutput();
}

function renderCaseDetails() {
  const active = getActiveCase();
  const expected = expectedValue(active);
  els.activeCaseName.textContent = active.name;
  els.activeCasePrice.textContent = formatCredits(active.price);
  els.activeCaseDescription.textContent = active.description;
  els.caseVolatility.textContent = active.volatility;
  els.caseExpected.textContent = `EV ${formatCredits(expected)}`;
  els.caseReturn.textContent = `RTP ${Math.round((expected / active.price) * 100)}%`;
  els.caseVisual.style.setProperty("--case-art", active.art);
  els.caseVisual.querySelector("span").textContent = active.short;
}

function renderCases() {
  els.caseGrid.innerHTML = cases.map((caseDef) => {
    const expected = expectedValue(caseDef);
    const activeClass = caseDef.id === state.selectedCase ? " active" : "";
    return `
      <button class="case-card${activeClass}" type="button" data-case-id="${caseDef.id}" style="--case-accent: ${caseDef.accent}">
        <div class="case-art" style="--case-art: ${caseDef.art}">
          <span>${caseDef.short}</span>
        </div>
        <div>
          <strong>${caseDef.name}</strong>
          <p>${caseDef.description}</p>
        </div>
        <footer>
          <span class="tag">${formatCredits(caseDef.price)}</span>
          <span class="tag">EV ${formatCredits(expected)}</span>
          <span class="tag">${caseDef.volatility}</span>
        </footer>
      </button>
    `;
  }).join("");
}

function renderStats() {
  els.balance.textContent = formatCredits(state.balance);
  els.statOpenings.textContent = state.stats.openings;
  els.statSpent.textContent = formatCredits(state.stats.spent);
  els.statInventory.textContent = formatCredits(inventoryValue());
  els.statBest.textContent = state.stats.best ? `${state.stats.best.model} ${formatCredits(state.stats.best.value)}` : "-";
}

function renderMissions() {
  els.missionList.innerHTML = missions.map((mission) => {
    const rawProgress = mission.progress();
    const progress = Math.min(rawProgress, mission.target);
    const done = progress >= mission.target;
    const claimed = Boolean(state.claimedMissions[mission.id]);
    const percent = Math.round((progress / mission.target) * 100);
    const buttonText = claimed ? "Отримано" : `+${mission.reward} CR`;

    return `
      <article class="mission-item">
        <div>
          <strong>${mission.title}</strong>
          <small>${mission.detail} · ${formatProgress(progress, mission.target)}</small>
          <div class="progress" aria-hidden="true"><span style="width: ${percent}%"></span></div>
        </div>
        <button class="${done && !claimed ? "primary-btn" : "ghost-btn"}" type="button" data-claim="${mission.id}" ${done && !claimed ? "" : "disabled"}>${buttonText}</button>
      </article>
    `;
  }).join("");
}

function formatProgress(value, target) {
  if (target >= 100) return `${formatCredits(value)} / ${formatCredits(target)}`;
  return `${value} / ${target}`;
}

function renderInventory() {
  const query = els.inventorySearch.value.trim().toLowerCase();
  const rarity = els.rarityFilter.value;
  const sort = els.sortMode.value;

  let drops = state.inventory.filter((drop) => {
    const matchesQuery = `${drop.model} ${drop.skin}`.toLowerCase().includes(query);
    const matchesRarity = rarity === "all" || drop.rarity === rarity;
    return matchesQuery && matchesRarity;
  });

  drops = sortDrops(drops, sort);
  els.inventoryGrid.innerHTML = drops.map(renderInventoryCard).join("");
  els.emptyInventory.classList.toggle("visible", state.inventory.length === 0);
  renderContractState();
}

function renderInventoryCard(drop) {
  const rarity = rarityMeta[drop.rarity];
  const selected = selectedInventory.has(drop.uid) ? " selected" : "";
  const statTrack = drop.statTrack ? "ST " : "";
  return `
    <article class="inventory-card${selected}" data-drop-id="${drop.uid}" style="--rarity-color: ${rarity.color}">
      ${renderSkinArt(drop)}
      <div class="item-body">
        <strong>${statTrack}${drop.model} | ${drop.skin}</strong>
        <div class="meta-row">
          <span class="rarity-badge">${rarity.label}</span>
          <span class="float-chip">${drop.conditionShort} · ${drop.float}</span>
        </div>
        <div class="value-line">
          <span>${drop.source === "contract" ? "Контракт" : getCaseById(drop.caseId).name}</span>
          <strong>${formatCredits(drop.value)}</strong>
        </div>
        <button class="mini-sell-btn" type="button" data-sell-id="${drop.uid}">Продати</button>
      </div>
    </article>
  `;
}

function sortDrops(drops, mode) {
  const copy = [...drops];
  if (mode === "value") return copy.sort((a, b) => b.value - a.value);
  if (mode === "rarity") return copy.sort((a, b) => rarityMeta[b.rarity].score - rarityMeta[a.rarity].score || b.value - a.value);
  if (mode === "name") return copy.sort((a, b) => `${a.model} ${a.skin}`.localeCompare(`${b.model} ${b.skin}`, "uk"));
  return copy.sort((a, b) => b.openedAt - a.openedAt);
}

function renderContractState() {
  const drops = getSelectedDrops();
  const selectedRarities = new Set(drops.map((drop) => drop.rarity));
  const canContract = drops.length === 5 && selectedRarities.size === 1 && nextRarity(drops[0].rarity);
  const canSell = drops.length > 0;

  els.contractCount.textContent = `${drops.length} / 5`;
  els.contractBtn.disabled = !canContract;
  els.sellSelectedBtn.disabled = !canSell;

  if (!drops.length) {
    els.contractHint.textContent = "Оберіть 5 предметів однакової рідкості.";
    return;
  }

  if (selectedRarities.size > 1) {
    els.contractHint.textContent = "Для контракту потрібна однакова рідкість.";
    return;
  }

  if (!nextRarity(drops[0].rarity)) {
    els.contractHint.textContent = "Предмети найвищої рідкості можна тільки продати.";
    return;
  }

  const next = rarityMeta[nextRarity(drops[0].rarity)].label;
  els.contractHint.textContent = drops.length === 5 ? `Готово: шанс на ${next}.` : `Ще ${5 - drops.length} до апгрейду на ${next}.`;
}

function renderAnalytics() {
  const active = getActiveCase();
  els.auditSeed.textContent = `seed: ${state.seed}`;
  els.lastRoll.textContent = state.lastRoll ? `roll: ${state.lastRoll.roll}` : "roll: -";

  els.oddsChart.innerHTML = active.items.map((caseItem) => {
    const rarity = rarityMeta[caseItem.rarity];
    return `
      <article class="odd-row" style="--rarity-color: ${rarity.color}">
        <header>
          <strong>${caseItem.model} | ${caseItem.skin}</strong>
          <span>${caseItem.odds}%</span>
        </header>
        <div class="bar"><span style="width: ${caseItem.odds}%"></span></div>
      </article>
    `;
  }).join("");

  els.historyList.innerHTML = state.history.length
    ? state.history.slice(0, 6).map((drop) => {
      const rarity = rarityMeta[drop.rarity];
      return `
        <article class="history-item" style="--rarity-color: ${rarity.color}">
          <strong>${drop.model} | ${drop.skin}</strong>
          <span class="rarity-badge">${formatCredits(drop.value)}</span>
        </article>
      `;
    }).join("")
    : `<article class="history-item"><strong>Історія порожня</strong><span>-</span></article>`;

  if (!state.simulation) {
    els.simulationGrid.innerHTML = `<article class="simulation-item"><strong>Запустіть симуляцію</strong><span>x100</span></article>`;
    els.simulationSummary.textContent = "-";
    return;
  }

  els.simulationSummary.textContent = `${formatCredits(state.simulation.total)} за 100 відкриттів`;
  els.simulationGrid.innerHTML = [
    ["Середній дроп", formatCredits(Math.round(state.simulation.total / 100))],
    ["Найкращий предмет", state.simulation.best],
    ["Рідкісних 4+ рівня", state.simulation.rareHits],
    ["Порівняння з ціною", `${state.simulation.delta >= 0 ? "+" : ""}${formatCredits(state.simulation.delta)}`]
  ].map(([label, value]) => `
    <article class="simulation-item">
      <strong>${label}</strong>
      <span>${value}</span>
    </article>
  `).join("");
}

function renderDropOutput() {
  const lastBatch = state.lastDrops || [];
  if (lastBatch.length > 1) {
    const total = lastBatch.reduce((sum, drop) => sum + drop.value, 0);
    els.dropOutput.innerHTML = `
      <span>Результат x${lastBatch.length} · сумарно ${formatCredits(total)}</span>
      <div class="drop-list">
        ${lastBatch.map(renderDropLine).join("")}
      </div>
    `;
    return;
  }

  const last = lastBatch[0] || state.history[0];
  if (!last) {
    els.dropOutput.innerHTML = `<span>Останній дроп</span><strong>Ще не було відкриттів</strong>`;
    return;
  }

  const rarity = rarityMeta[last.rarity];
  const statTrack = last.statTrack ? "StatTrack " : "";
  els.dropOutput.innerHTML = `
    <span>Останній дроп · ${rarity.label} · roll ${last.audit.roll}</span>
    <strong>${statTrack}${last.model} | ${last.skin} · ${formatCredits(last.value)}</strong>
  `;
}

function renderDropLine(drop) {
  const rarity = rarityMeta[drop.rarity];
  const statTrack = drop.statTrack ? "ST " : "";
  return `
    <article class="drop-line" style="--rarity-color: ${rarity.color}">
      <span>${rarity.label}</span>
      <strong>${statTrack}${drop.model} | ${drop.skin}</strong>
      <b>${formatCredits(drop.value)}</b>
    </article>
  `;
}

function fillFilters() {
  els.rarityFilter.innerHTML = [
    `<option value="all">Усі</option>`,
    ...rarityOrder.map((key) => `<option value="${key}">${rarityMeta[key].label}</option>`)
  ].join("");
}

function claimMission(id) {
  const mission = missions.find((entry) => entry.id === id);
  if (!mission || state.claimedMissions[id]) return;
  if (mission.progress() < mission.target) return;

  state.claimedMissions[id] = true;
  state.balance += mission.reward;
  saveState();
  renderAll();
  showToast(`Місію виконано: +${mission.reward} CR.`);
}

function toggleInventorySelection(uid) {
  if (selectedInventory.has(uid)) {
    selectedInventory.delete(uid);
  } else {
    selectedInventory.add(uid);
  }
  renderInventory();
}

function runContract() {
  const selected = getSelectedDrops();
  const rarity = selected[0]?.rarity;
  const upgradeRarity = nextRarity(rarity);
  if (selected.length !== 5 || !upgradeRarity) return;

  const active = getActiveCase();
  const pool = active.items.filter((caseItem) => caseItem.rarity === upgradeRarity);
  const fallbackPool = cases.flatMap((caseDef) => caseDef.items).filter((caseItem) => caseItem.rarity === upgradeRarity);
  const sourcePool = pool.length ? pool : fallbackPool;
  const pickedIndex = Math.min(sourcePool.length - 1, Math.floor(randomBetween(0, sourcePool.length)));
  const picked = sourcePool[pickedIndex];
  const syntheticCase = { ...active, items: [{ ...picked, odds: 100 }] };
  const drop = createDrop(syntheticCase, "contract");

  const ids = new Set(selected.map((entry) => entry.uid));
  state.inventory = state.inventory.filter((entry) => !ids.has(entry.uid));
  state.inventory.unshift(drop);
  state.history.unshift(drop);
  state.history = state.history.slice(0, 12);
  state.stats.contracts += 1;
  state.lastDrops = [drop];
  updateBestDrop(drop);
  selectedInventory.clear();
  saveState();
  renderAll();
  playReel(drop);
  showToast(`Контракт створив ${drop.model} | ${drop.skin}.`);
}

function sellSelected() {
  const selected = getSelectedDrops();
  if (!selected.length) return;
  sellDrops(selected);
}

function sellOne(uid) {
  const drop = state.inventory.find((entry) => entry.uid === uid);
  if (!drop) return;
  sellDrops([drop]);
}

function sellDrops(drops) {
  if (!drops.length) return;
  const ids = new Set(drops.map((entry) => entry.uid));
  const total = drops.reduce((sum, entry) => sum + entry.value, 0);

  state.inventory = state.inventory.filter((entry) => !ids.has(entry.uid));
  state.balance += total;
  state.stats.earned += total;
  ids.forEach((id) => selectedInventory.delete(id));
  saveState();
  renderAll();
  showToast(drops.length === 1
    ? `Продано ${drops[0].model} | ${drops[0].skin}. Баланс +${formatCredits(total)}.`
    : `Продано предметів: ${drops.length}. Баланс +${formatCredits(total)}.`);
}

function runSimulation() {
  const active = getActiveCase();
  let total = 0;
  let rareHits = 0;
  let best = null;

  for (let index = 0; index < 100; index += 1) {
    const picked = pickItem(active, randomBetween(0, 100)).item;
    const value = Math.round(picked.baseValue * averageConditionMultiplier());
    total += value;
    if (rarityMeta[picked.rarity].score >= 4) rareHits += 1;
    if (!best || value > best.value) best = { name: `${picked.model} | ${picked.skin}`, value };
  }

  state.simulation = {
    total,
    rareHits,
    best: `${best.name} (${formatCredits(best.value)})`,
    delta: total - active.price * 100
  };

  saveState();
  renderAnalytics();
  showToast("Симуляцію x100 оновлено.");
}

async function loadRemoteModels() {
  const cachedModels = readRemoteModelCache();
  if (Object.keys(cachedModels).length) {
    applyRemoteModelImages(cachedModels);
    renderAll();
    primeReel();
  }

  try {
    const response = await fetch(remoteModelsUrl, { cache: "force-cache" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const skins = await response.json();
    const imageLookup = new Map(skins.map((skin) => [skin.name, skin.image]));
    const selectedImages = {};

    cases.forEach((caseDef) => {
      caseDef.items.forEach((caseItem) => {
        const image = imageLookup.get(caseItem.catalogName);
        if (image) selectedImages[caseItem.catalogName] = image;
      });
    });

    if (!Object.keys(selectedImages).length) return;
    applyRemoteModelImages(selectedImages);
    localStorage.setItem(remoteModelCacheKey, JSON.stringify(selectedImages));
    renderAll();
    primeReel();
  } catch (error) {
    // CSS art remains as a fallback if the public image API is unavailable.
  }
}

function readRemoteModelCache() {
  try {
    return JSON.parse(localStorage.getItem(remoteModelCacheKey)) || {};
  } catch (error) {
    return {};
  }
}

function applyRemoteModelImages(imageMap) {
  cases.forEach((caseDef) => {
    caseDef.items.forEach((caseItem) => {
      if (imageMap[caseItem.catalogName]) {
        caseItem.image = imageMap[caseItem.catalogName];
      }
    });
  });
}

function resetProgress() {
  const confirmed = window.confirm("Скинути баланс, інвентар, місії та історію?");
  if (!confirmed) return;
  state = structuredClone(defaultState);
  state.seed = createSeed();
  state.counter = 0;
  selectedInventory.clear();
  saveState();
  renderAll();
  primeReel();
  showToast("Прогрес скинуто.");
}

function getSelectedDrops() {
  return state.inventory.filter((drop) => selectedInventory.has(drop.uid));
}

function nextRarity(rarity) {
  const index = rarityOrder.indexOf(rarity);
  return rarityOrder[index + 1] || null;
}

function getActiveCase() {
  return getCaseById(state.selectedCase) || cases[0];
}

function getCaseById(id) {
  return cases.find((caseDef) => caseDef.id === id);
}

function expectedValue(caseDef) {
  const statTrackMultiplier = 1.055;
  const averageCondition = averageConditionMultiplier();
  const raw = caseDef.items.reduce((sum, caseItem) => sum + caseItem.baseValue * (caseItem.odds / 100), 0);
  return Math.round(raw * averageCondition * statTrackMultiplier);
}

function averageConditionMultiplier() {
  return 1.03;
}

function inventoryValue() {
  return state.inventory.reduce((sum, drop) => sum + drop.value, 0);
}

function updateBestDrop(drop) {
  if (!state.stats.best || drop.value > state.stats.best.value) {
    state.stats.best = {
      model: drop.model,
      skin: drop.skin,
      value: drop.value
    };
  }
}

function setOpeningButtons(enabled) {
  els.openBtn.disabled = !enabled;
  els.openFiveBtn.disabled = !enabled;
  els.heroOpenBtn.disabled = !enabled;
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  els.toast.textContent = message;
  els.toast.classList.add("visible");
  toastTimer = window.setTimeout(() => els.toast.classList.remove("visible"), 2800);
}

function formatCredits(value) {
  return `${Number(value).toLocaleString("uk-UA")} CR`;
}

function escapeAttribute(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function createSeed() {
  const array = new Uint8Array(6);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved) return structuredClone(defaultState);
    return {
      ...structuredClone(defaultState),
      ...saved,
      stats: { ...structuredClone(defaultState).stats, ...saved.stats },
      claimedMissions: saved.claimedMissions || {}
    };
  } catch (error) {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}
