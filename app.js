// ==========================================================================
// NUTRICART - CONTROLE DE DIETA & COMPRAS (CORE JAVASCRIPT)
// ==========================================================================

const PROFILE_META_KEY = "nutricart_profiles_meta_v1";

const PROFILE_CONFIGS = {
  me: {
    id: "me",
    storageKey: "nutricart_data_v1",
    workoutStorageKey: "nutricart_workout_me_v1",
    defaultName: "Perfil Homem",
    icon: "👨",
    defaultGoals: { calories: 1850, protein: 145 }
  },
  her: {
    id: "her",
    storageKey: "nutricart_data_her_v1",
    workoutStorageKey: "nutricart_workout_her_v1",
    defaultName: "Perfil Mulher",
    icon: "👩",
    defaultGoals: { calories: 1550, protein: 110 }
  }
};

const MEALS_CONFIG = [
  { id: "cafe", name: "Café da Manhã", icon: "☕" },
  { id: "almoco", name: "Almoço (Marmita)", icon: "🍱" },
  { id: "lanche", name: "Lanche da Tarde", icon: "🥪" },
  { id: "jantar", name: "Jantar", icon: "🍽️" }
];

let profileMeta = {
  activeProfile: "me",
  names: {
    me: "Perfil Homem",
    her: "Perfil Mulher"
  }
};

let currentProfile = "me";
let activeWorkoutProfile = "me";
let workoutProgressStore = {
  me: { selectedWorkout: "A", completedSets: {}, weights: {} },
  her: { selectedWorkout: "A1", completedSets: {}, weights: {} }
};

function getProfileBaseFoods(profileId = currentProfile) {
  if (profileId === "her") {
    return typeof INITIAL_FOODS_HER !== "undefined" ? [...INITIAL_FOODS_HER] : [];
  }
  return typeof INITIAL_FOODS !== "undefined" ? [...INITIAL_FOODS] : [];
}

function getProfileBaseRecipes(profileId = currentProfile) {
  if (profileId === "her") {
    return [];
  }
  return typeof INITIAL_RECIPES !== "undefined" ? [...INITIAL_RECIPES] : [];
}

function getDefaultStateForProfile(profileId = currentProfile) {
  const cfg = PROFILE_CONFIGS[profileId] || PROFILE_CONFIGS.me;
  const base = {
    goals: { ...cfg.defaultGoals },
    foods: getProfileBaseFoods(profileId),
    dailyLog: [],
    pantry: [],
    manualShoppingItems: [],
    shoppingChecked: {},
    shoppingCustomBuyQty: {},
    recipes: getProfileBaseRecipes(profileId),
    bodyProfile: {
      heightCm: null,
      startWeight: null,
      goalWeight: null,
      weightHistory: []
    }
  };
  if (profileId === "her") {
    base.herPantryCleanV2 = true;
  }
  return base;
}

function getActiveStorageKey() {
  return (PROFILE_CONFIGS[currentProfile] || PROFILE_CONFIGS.me).storageKey;
}

function loadProfileMeta() {
  try {
    const raw = localStorage.getItem(PROFILE_META_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      let nameMe = (parsed.names?.me || "").trim();
      let nameHer = (parsed.names?.her || "").trim();

      // Migra automaticamente os rótulos padrão antigos para Perfil Homem / Perfil Mulher
      if (!nameMe || nameMe === "Meu Acesso") nameMe = "Perfil Homem";
      if (!nameHer || nameHer === "Acesso Dela") nameHer = "Perfil Mulher";

      profileMeta = {
        activeProfile: parsed.activeProfile === "her" ? "her" : "me",
        names: {
          me: nameMe,
          her: nameHer
        }
      };
      saveProfileMeta();
    }
  } catch (e) {
    console.error("Erro ao carregar metadados de perfil:", e);
  }

  // Suporte a link direto via URL (?perfil=mulher ou ?perfil=homem, além de ?perfil=ela / ?perfil=eu)
  try {
    const params = new URLSearchParams(window.location.search);
    const paramPerfil = (params.get("perfil") || "").toLowerCase();
    if (paramPerfil === "mulher" || paramPerfil === "ela" || paramPerfil === "her") {
      profileMeta.activeProfile = "her";
      saveProfileMeta();
    } else if (paramPerfil === "homem" || paramPerfil === "eu" || paramPerfil === "me") {
      profileMeta.activeProfile = "me";
      saveProfileMeta();
    }
  } catch (e) {
    // Ignora caso URLSearchParams indisponível
  }

  currentProfile = profileMeta.activeProfile;
  activeWorkoutProfile = currentProfile;
}

function saveProfileMeta() {
  try {
    localStorage.setItem(PROFILE_META_KEY, JSON.stringify(profileMeta));
  } catch (e) {
    console.error("Erro ao salvar metadados de perfil:", e);
  }
}

let appState = null;
let currentSelectedDate = getTodayDateString();
let currentMeal = "cafe";
let currentSearchTerm = "";
let currentPantrySearchTerm = "";
let currentRecipeFilter = "all";

// ==========================================================================
// HELPERS DE DATA (YYYY-MM-DD)
// ==========================================================================

function getTodayDateString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDateString(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const targetDate = new Date(y, m - 1, d);
  const dToday = new Date();
  const todayOnly = new Date(dToday.getFullYear(), dToday.getMonth(), dToday.getDate());
  const diffDays = Math.round((targetDate - todayOnly) / (1000 * 60 * 60 * 24));

  const dayOfWeek = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"][targetDate.getDay()];
  const formattedBR = `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}`;

  if (diffDays === 0) return `Hoje (${dayOfWeek}, ${formattedBR})`;
  if (diffDays === 1) return `Amanhã (${dayOfWeek}, ${formattedBR})`;
  if (diffDays === -1) return `Ontem (${dayOfWeek}, ${formattedBR})`;

  return `${dayOfWeek}, ${formattedBR}`;
}

function getShiftedDateString(baseDateStr, days) {
  const [y, m, d] = baseDateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  const newY = date.getFullYear();
  const newM = String(date.getMonth() + 1).padStart(2, "0");
  const newD = String(date.getDate()).padStart(2, "0");
  return `${newY}-${newM}-${newD}`;
}

// ==========================================================================
// INICIALIZAÇÃO & PERSISTÊNCIA (localStorage)
// ==========================================================================

function getDefaultMinStock(food) {
  if (food.tipo === "unidade") {
    if (food.id.includes("ovo")) return 6;
    if (food.id.includes("pao")) return 4;
    if (food.id.includes("banana")) return 3;
    return 4;
  }
  if (food.unidadeMedida === "ml") return 500;
  if (food.id.includes("queijo") || food.id.includes("molho") || food.id.includes("ketchup")) return 200;
  return 500;
}

function syncPantryWithFoods() {
  if (!Array.isArray(appState.pantry)) appState.pantry = [];

  // No Acesso Dela, a despensa começa 100% zerada e só contém o que ela adicionar manualmente
  if (currentProfile === "her") {
    appState.pantry.forEach(item => {
      const food = appState.foods.find(f => f.id === item.foodId);
      if (food) {
        if (typeof item.minStock === "undefined") item.minStock = getDefaultMinStock(food);
        if (typeof item.currentQty === "undefined") item.currentQty = item.minStock * 2;
      }
    });
    return;
  }

  appState.foods.forEach(food => {
    let item = appState.pantry.find(p => p.foodId === food.id);
    if (!item) {
      const min = getDefaultMinStock(food);
      appState.pantry.push({
        foodId: food.id,
        currentQty: min,
        minStock: min
      });
    } else {
      if (typeof item.minStock === "undefined") {
        item.minStock = getDefaultMinStock(food);
      }
      if (typeof item.currentQty === "undefined") {
        item.currentQty = item.minStock;
      }
    }
  });
}

function syncRecipesWithInitial() {
  const baseRecipes = getProfileBaseRecipes(currentProfile);
  const customUserRecipes = (appState.recipes || []).filter(r => r.custom === true);
  appState.recipes = [...baseRecipes, ...customUserRecipes];
}

function loadWorkoutProgressForProfile(profileId) {
  const cfg = PROFILE_CONFIGS[profileId] || PROFILE_CONFIGS.me;
  const defaultWorkoutId = profileId === "her" ? "A1" : "A";
  let loaded = {
    selectedWorkout: defaultWorkoutId,
    completedSets: {},
    weights: {}
  };

  try {
    const raw = localStorage.getItem(cfg.workoutStorageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      loaded = {
        selectedWorkout: parsed.selectedWorkout || defaultWorkoutId,
        completedSets: parsed.completedSets || {},
        weights: parsed.weights || {}
      };
    } else if (profileId === "me") {
      // Migração transparente de progresso salvo anteriormente dentro de nutricart_data_v1
      const legacyRaw = localStorage.getItem(PROFILE_CONFIGS.me.storageKey);
      if (legacyRaw) {
        const legacyParsed = JSON.parse(legacyRaw);
        if (legacyParsed && legacyParsed.workoutProgress) {
          loaded = {
            selectedWorkout: legacyParsed.workoutProgress.selectedWorkout || "A",
            completedSets: legacyParsed.workoutProgress.completedSets || {},
            weights: legacyParsed.workoutProgress.weights || {}
          };
          localStorage.setItem(cfg.workoutStorageKey, JSON.stringify(loaded));
        }
      }
    }
  } catch (err) {
    console.error("Erro ao carregar progresso de treino:", err);
  }

  workoutProgressStore[profileId] = loaded;
  return loaded;
}

function saveWorkoutProgressForProfile(profileId = activeWorkoutProfile) {
  const cfg = PROFILE_CONFIGS[profileId] || PROFILE_CONFIGS.me;
  try {
    localStorage.setItem(cfg.workoutStorageKey, JSON.stringify(workoutProgressStore[profileId]));
  } catch (err) {
    console.error("Erro ao salvar progresso de treino:", err);
  }
}

function loadAllWorkoutProgress() {
  loadWorkoutProgressForProfile("me");
  loadWorkoutProgressForProfile("her");
}

function loadState() {
  const storageKey = getActiveStorageKey();
  const defaults = getDefaultStateForProfile(currentProfile);
  const baseFoods = getProfileBaseFoods(currentProfile);

  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      const mergedFoods = [...baseFoods];
      if (Array.isArray(parsed.foods)) {
        parsed.foods.forEach(f => {
          if (!mergedFoods.some(base => base.id === f.id)) {
            mergedFoods.push(f);
          }
        });
      }

      const migratedLogs = (Array.isArray(parsed.dailyLog) ? parsed.dailyLog : []).map(item => ({
        ...item,
        date: item.date || getTodayDateString(),
        meal: item.meal || "almoco"
      }));

      const isHerNeedsClean = currentProfile === "her" && !parsed.herPantryCleanV2;

      appState = {
        goals: { ...defaults.goals, ...(parsed.goals || {}) },
        foods: mergedFoods,
        dailyLog: migratedLogs,
        pantry: isHerNeedsClean ? [] : (Array.isArray(parsed.pantry) ? parsed.pantry : []),
        manualShoppingItems: Array.isArray(parsed.manualShoppingItems) ? parsed.manualShoppingItems : [],
        shoppingChecked: isHerNeedsClean ? {} : (parsed.shoppingChecked || {}),
        shoppingCustomBuyQty: isHerNeedsClean ? {} : (parsed.shoppingCustomBuyQty || {}),
        recipes: Array.isArray(parsed.recipes) ? parsed.recipes : getProfileBaseRecipes(currentProfile),
        bodyProfile: {
          heightCm: parsed.bodyProfile?.heightCm ?? null,
          startWeight: parsed.bodyProfile?.startWeight ?? null,
          goalWeight: parsed.bodyProfile?.goalWeight ?? null,
          weightHistory: Array.isArray(parsed.bodyProfile?.weightHistory) ? parsed.bodyProfile.weightHistory : []
        }
      };

      if (currentProfile === "her") {
        appState.herPantryCleanV2 = true;
      }
    } else {
      appState = JSON.parse(JSON.stringify(defaults));
    }
    syncPantryWithFoods();
    syncRecipesWithInitial();
    saveState();
  } catch (err) {
    console.error("Erro ao carregar estado do localStorage:", err);
    appState = JSON.parse(JSON.stringify(defaults));
    syncPantryWithFoods();
    syncRecipesWithInitial();
  }
}

function saveState() {
  try {
    localStorage.setItem(getActiveStorageKey(), JSON.stringify(appState));
  } catch (err) {
    console.error("Erro ao salvar no localStorage:", err);
  }
}

function updateProfileUI() {
  const chip = document.getElementById("btn-open-profile-switcher");
  const iconEl = document.getElementById("active-profile-icon");
  const nameEl = document.getElementById("active-profile-name");

  const cfg = PROFILE_CONFIGS[currentProfile] || PROFILE_CONFIGS.me;
  const displayName = profileMeta.names[currentProfile] || cfg.defaultName;

  if (iconEl) iconEl.textContent = cfg.icon;
  if (nameEl) nameEl.textContent = displayName;
  if (chip) chip.classList.toggle("profile-her", currentProfile === "her");

  // Atualiza modal de perfis
  const cardMe = document.getElementById("btn-select-profile-me");
  const cardHer = document.getElementById("btn-select-profile-her");
  const cardNameMe = document.getElementById("profile-card-name-me");
  const cardNameHer = document.getElementById("profile-card-name-her");

  if (cardMe) cardMe.classList.toggle("active", currentProfile === "me");
  if (cardHer) {
    cardHer.classList.toggle("active", currentProfile === "her");
    cardHer.classList.add("card-her");
  }
  if (cardNameMe) cardNameMe.textContent = profileMeta.names.me;
  if (cardNameHer) cardNameHer.textContent = profileMeta.names.her;
}

function openProfileSwitcherModal() {
  updateProfileUI();
  const inMe = document.getElementById("input-profile-name-me");
  const inHer = document.getElementById("input-profile-name-her");
  const linkInput = document.getElementById("input-her-direct-link");

  if (inMe) inMe.value = profileMeta.names.me;
  if (inHer) inHer.value = profileMeta.names.her;
  if (linkInput) {
    const baseUrl = window.location.origin + window.location.pathname;
    linkInput.value = `${baseUrl}?perfil=mulher`;
  }
  openModal("modal-profiles");
}

function switchAppProfile(profileId) {
  if (profileId !== "me" && profileId !== "her") return;
  if (navigator.vibrate) navigator.vibrate(15);

  currentProfile = profileId;
  profileMeta.activeProfile = profileId;
  activeWorkoutProfile = profileId;
  saveProfileMeta();

  // Limpa campos de busca ao alternar
  currentSearchTerm = "";
  currentPantrySearchTerm = "";
  currentRecipeFilter = "all";
  const foodSearch = document.getElementById("food-search-input");
  const pantrySearch = document.getElementById("pantry-search-input");
  if (foodSearch) foodSearch.value = "";
  if (pantrySearch) pantrySearch.value = "";

  // Restaura filtro visual de receitas
  document.querySelectorAll("[data-recipe-filter]").forEach(b => b.classList.remove("active"));
  const filterAllBtn = document.getElementById("btn-recipe-filter-all");
  if (filterAllBtn) filterAllBtn.classList.add("active");

  loadState();
  loadAllWorkoutProgress();
  updateProfileUI();
  populateFoodSelect();
  renderMeals();
  updateDashboard();
  renderPantry();
  renderShoppingList();
  renderRecipes();
  renderWorkout();
  renderBodyProfile();

  closeModal("modal-profiles");
}

function handleSaveProfileNames() {
  const inMe = document.getElementById("input-profile-name-me");
  const inHer = document.getElementById("input-profile-name-her");

  const nameMe = (inMe?.value || "").trim() || "Perfil Homem";
  const nameHer = (inHer?.value || "").trim() || "Perfil Mulher";

  profileMeta.names.me = nameMe;
  profileMeta.names.her = nameHer;
  saveProfileMeta();
  updateProfileUI();
  alert("Nomes dos perfis atualizados!");
}

function handleCopyHerDirectLink() {
  const linkInput = document.getElementById("input-her-direct-link");
  if (!linkInput) return;

  const url = linkInput.value;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(() => {
      alert("Link direto copiado! Basta enviar para o celular dela e abrir no navegador.");
    }).catch(() => {
      linkInput.select();
      document.execCommand("copy");
      alert("Link direto copiado!");
    });
  } else {
    linkInput.select();
    document.execCommand("copy");
    alert("Link direto copiado!");
  }
}

// ==========================================================================
// DASHBOARD DE METAS
// ==========================================================================

function updateDashboard() {
  const goalKcal = Number(appState.goals.calories) || 1850;
  const goalProt = Number(appState.goals.protein) || 145;

  const dateLogs = appState.dailyLog.filter(item => item.date === currentSelectedDate);

  const totals = dateLogs.reduce(
    (acc, item) => {
      acc.calories += Number(item.calories) || 0;
      acc.protein += Number(item.protein) || 0;
      return acc;
    },
    { calories: 0, protein: 0 }
  );

  document.getElementById("kcal-consumed").textContent = Math.round(totals.calories);
  document.getElementById("kcal-goal-display").textContent = goalKcal;
  document.getElementById("prot-consumed").textContent = totals.protein.toFixed(1);
  document.getElementById("prot-goal-display").textContent = goalProt;

  const remKcal = goalKcal - totals.calories;
  const remProt = goalProt - totals.protein;

  const kcalRemEl = document.getElementById("kcal-remaining");
  if (remKcal >= 0) {
    kcalRemEl.textContent = `${Math.round(remKcal)} kcal`;
    kcalRemEl.style.color = "var(--accent-kcal)";
  } else {
    kcalRemEl.textContent = `+${Math.abs(Math.round(remKcal))} kcal (excedeu)`;
    kcalRemEl.style.color = "var(--accent-danger)";
  }

  const protRemEl = document.getElementById("prot-remaining");
  if (remProt >= 0) {
    protRemEl.textContent = `${remProt.toFixed(1)} g`;
    protRemEl.style.color = "var(--accent-prot)";
  } else {
    protRemEl.textContent = `+${Math.abs(remProt).toFixed(1)} g (atingida!)`;
    protRemEl.style.color = "var(--accent-prot)";
  }

  const kcalPct = Math.min(100, Math.max(0, (totals.calories / goalKcal) * 100));
  const protPct = Math.min(100, Math.max(0, (totals.protein / goalProt) * 100));

  document.getElementById("kcal-progress-bar").style.width = `${kcalPct}%`;
  document.getElementById("prot-progress-bar").style.width = `${protPct}%`;
}

// ==========================================================================
// ABA 1: NAVEGAÇÃO DE DIAS & REFEIÇÕES
// ==========================================================================

function updateDateDisplay() {
  document.getElementById("current-date-label").textContent = formatDateString(currentSelectedDate);
}

function changeDate(delta) {
  currentSelectedDate = getShiftedDateString(currentSelectedDate, delta);
  updateDateDisplay();
  renderMeals();
  updateDashboard();
}

function setDateToday() {
  currentSelectedDate = getTodayDateString();
  updateDateDisplay();
  renderMeals();
  updateDashboard();
}

function setMeal(mealId) {
  if (navigator.vibrate) navigator.vibrate(10);
  currentMeal = mealId;
  document.querySelectorAll(".meal-pill-btn").forEach(btn => {
    btn.classList.toggle("active", btn.getAttribute("data-meal") === mealId);
  });
}

function filterFoods() {
  const searchInput = document.getElementById("food-search-input");
  currentSearchTerm = (searchInput.value || "").trim().toLowerCase();
  populateFoodSelect();
}

function populateFoodSelect(selectedFoodId = null) {
  const select = document.getElementById("food-select");
  if (!select) return;
  select.innerHTML = "";

  const filtered = appState.foods.filter(food => {
    if (!currentSearchTerm) return true;
    const nameMatch = food.nome.toLowerCase().includes(currentSearchTerm);
    const catMatch = (food.categoria || "").toLowerCase().includes(currentSearchTerm);
    return nameMatch || catMatch;
  });

  if (filtered.length === 0) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "Nenhum alimento encontrado com esse nome.";
    select.appendChild(opt);
    handleFoodSelectionChange();
    return;
  }

  const groups = {};
  filtered.forEach(food => {
    const cat = food.categoria || "Outros";
    if (!groups[cat]) groups[cat] = [];
    groups[cat].push(food);
  });

  Object.keys(groups).sort().forEach(category => {
    const optgroup = document.createElement("optgroup");
    optgroup.label = category;

    groups[category].forEach(food => {
      const option = document.createElement("option");
      option.value = food.id;
      const unitDesc = food.tipo === "unidade" ? `(1 ${food.unidadeMedida})` : "(100g)";
      option.textContent = `${food.nome} ${unitDesc} - ${food.calorias} kcal / ${food.proteinas}g prot`;
      optgroup.appendChild(option);
    });

    select.appendChild(optgroup);
  });

  if (selectedFoodId) {
    select.value = selectedFoodId;
  }
  handleFoodSelectionChange();
}

function getSelectedFood() {
  const select = document.getElementById("food-select");
  const id = select.value;
  if (!id) return null;
  return appState.foods.find(f => f.id === id) || null;
}

function handleFoodSelectionChange() {
  const food = getSelectedFood();
  const label = document.getElementById("food-quantity-label");
  const unitTag = document.getElementById("food-unit-tag");
  const qtyInput = document.getElementById("food-quantity");

  if (!food) {
    unitTag.textContent = "-";
    calculateScalePreview();
    return;
  }

  if (food.tipo === "unidade") {
    label.textContent = `Quantidade (${food.unidadeMedida}s):`;
    unitTag.textContent = food.unidadeMedida || "unid";
    qtyInput.placeholder = "Ex: 2";
    qtyInput.step = "1";
  } else {
    label.textContent = "Peso na balança (gramas ou ml):";
    unitTag.textContent = food.unidadeMedida || "g";
    qtyInput.placeholder = "Ex: 150";
    qtyInput.step = "any";
  }

  renderScaleChips(food);
  calculateScalePreview();
}

function renderScaleChips(food) {
  const chipsRow = document.getElementById("scale-chips-row");
  if (!chipsRow) return;

  if (food.tipo === "unidade") {
    chipsRow.innerHTML = `
      <button type="button" class="chip-btn" onclick="addQuickWeight(1)">+1 ${food.unidadeMedida}</button>
      <button type="button" class="chip-btn" onclick="addQuickWeight(2)">+2 ${food.unidadeMedida}s</button>
      <button type="button" class="chip-btn" onclick="addQuickWeight(3)">+3 ${food.unidadeMedida}s</button>
      <button type="button" class="chip-btn" onclick="addQuickWeight(4)">+4 ${food.unidadeMedida}s</button>
      <button type="button" class="chip-btn" onclick="clearQuickWeight()" style="color: var(--accent-danger);">✕</button>
    `;
  } else {
    chipsRow.innerHTML = `
      <button type="button" class="chip-btn" onclick="addQuickWeight(50)">+50g</button>
      <button type="button" class="chip-btn" onclick="addQuickWeight(100)">+100g</button>
      <button type="button" class="chip-btn" onclick="addQuickWeight(150)">+150g</button>
      <button type="button" class="chip-btn" onclick="addQuickWeight(180)">+180g</button>
      <button type="button" class="chip-btn" onclick="addQuickWeight(200)">+200g</button>
      <button type="button" class="chip-btn" onclick="clearQuickWeight()" style="color: var(--accent-danger);">✕</button>
    `;
  }
}

window.addQuickWeight = function(amount) {
  const qtyInput = document.getElementById("food-quantity");
  const current = parseFloat(qtyInput.value) || 0;
  qtyInput.value = current + amount;
  if (navigator.vibrate) navigator.vibrate(12);
  calculateScalePreview();
};

window.clearQuickWeight = function() {
  const qtyInput = document.getElementById("food-quantity");
  qtyInput.value = "";
  if (navigator.vibrate) navigator.vibrate(8);
  calculateScalePreview();
};

function calculateScalePreview() {
  const food = getSelectedFood();
  const qtyInput = document.getElementById("food-quantity");
  const qty = parseFloat(qtyInput.value) || 0;

  if (!food || qty <= 0) {
    document.getElementById("preview-kcal").textContent = "0 kcal";
    document.getElementById("preview-prot").textContent = "0.0 g";
    return { calories: 0, protein: 0 };
  }

  let calories = 0;
  let protein = 0;

  if (food.tipo === "unidade") {
    calories = qty * food.calorias;
    protein = qty * food.proteinas;
  } else {
    calories = (qty / 100) * food.calorias;
    protein = (qty / 100) * food.proteinas;
  }

  document.getElementById("preview-kcal").textContent = `${Math.round(calories)} kcal`;
  document.getElementById("preview-prot").textContent = `${protein.toFixed(1)} g`;

  return { calories, protein, qty, food };
}

function deductFromPantry(foodId, amount) {
  let pantryItem = appState.pantry.find(p => p.foodId === foodId);
  if (!pantryItem) {
    pantryItem = {
      foodId: foodId,
      currentQty: 0,
      minStock: 500
    };
    appState.pantry.push(pantryItem);
  }

  pantryItem.currentQty = Math.max(0, Number((pantryItem.currentQty - amount).toFixed(1)));
}

function addFoodToDailyLog() {
  const { calories, protein, qty, food } = calculateScalePreview();
  const qtyInput = document.getElementById("food-quantity");
  const isMarmitaDuplicated = document.getElementById("check-duplicate-marmita").checked;

  if (!food) {
    alert("Selecione um alimento válido da lista.");
    return;
  }

  if (!qty || qty <= 0) {
    alert("Por favor, digite o peso ou a quantidade pesada na balança.");
    qtyInput.focus();
    return;
  }

  const baseId = "log_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4);
  const unit = food.tipo === "unidade" ? food.unidadeMedida : (food.unidadeMedida || "g");
  const timeNow = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const currentEntry = {
    id: baseId,
    date: currentSelectedDate,
    meal: currentMeal,
    foodId: food.id,
    name: food.nome,
    category: food.categoria,
    quantity: qty,
    unit: unit,
    calories: Math.round(calories),
    protein: Number(protein.toFixed(1)),
    timestamp: timeNow,
    hasMarmitaTomorrow: isMarmitaDuplicated
  };

  appState.dailyLog.unshift(currentEntry);

  if (isMarmitaDuplicated) {
    const tomorrowStr = getShiftedDateString(currentSelectedDate, 1);
    const marmitaEntry = {
      id: "marmita_" + baseId,
      date: tomorrowStr,
      meal: "almoco",
      foodId: food.id,
      name: food.nome,
      category: food.categoria,
      quantity: qty,
      unit: unit,
      calories: Math.round(calories),
      protein: Number(protein.toFixed(1)),
      timestamp: "Agendado (Marmita)",
      isScheduledMarmita: true,
      originMealId: baseId
    };

    appState.dailyLog.push(marmitaEntry);
  }

  // Persistência sem baixa automática de estoque (estoque é 100% manual)
  saveState();

  qtyInput.value = "";
  document.getElementById("check-duplicate-marmita").checked = false;
  calculateScalePreview();
  renderMeals();
  updateDashboard();

  if (isMarmitaDuplicated) {
    alert(`✅ Registrado no ${MEALS_CONFIG.find(m => m.id === currentMeal)?.name || "Diário"}!\n🍱 Porção idêntica agendada para o Almoço de Amanhã.\n(Despensa intacta: controle 100% manual).`);
  }
}

function renderMeals() {
  const container = document.getElementById("meals-container");
  const dateLogs = appState.dailyLog.filter(item => item.date === currentSelectedDate);

  if (dateLogs.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🥣</div>
        <p>Nenhum alimento registrado em <strong>${formatDateString(currentSelectedDate)}</strong>.</p>
        <p style="font-size: 0.8rem; margin-top: 4px;">Pese seu alimento na balança acima e adicione à refeição!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = MEALS_CONFIG.map(meal => {
    const mealItems = dateLogs.filter(item => item.meal === meal.id);
    const subtotalKcal = Math.round(mealItems.reduce((acc, it) => acc + (Number(it.calories) || 0), 0));
    const subtotalProt = mealItems.reduce((acc, it) => acc + (Number(it.protein) || 0), 0).toFixed(1);

    return `
      <div class="meal-section-card">
        <div class="meal-section-header">
          <div class="meal-section-title">
            <span>${meal.icon}</span> ${meal.name}
          </div>
          <div class="meal-section-subtotals">
            <span class="text-kcal">${subtotalKcal} kcal</span>
            <span class="text-prot">${subtotalProt}g prot</span>
          </div>
        </div>

        <div class="meal-items-list">
          ${mealItems.length === 0 ? `
            <div style="padding: 10px; text-align: center; color: var(--text-dim); font-size: 0.8rem;">
              Nenhum item nesta refeição ainda.
            </div>
          ` : mealItems.map(item => `
            <div class="log-item" id="item-${item.id}">
              <div class="log-item-info">
                <div class="log-item-name">
                  ${escapeHtml(item.name)}
                  ${item.hasMarmitaTomorrow ? `<span class="tag-marmita">🍱 Marmita amanhã</span>` : ""}
                  ${item.isScheduledMarmita ? `<span class="tag-marmita">🍱 Marmita do Jantar</span>` : ""}
                </div>
                <div class="log-item-meta">
                  <span>⚖️ <strong>${item.quantity} ${item.unit}</strong></span>
                  <span>🕒 ${item.timestamp || ""}</span>
                </div>
              </div>
              <div class="log-item-right">
                <div class="log-item-badges">
                  <div class="badge-kcal">${item.calories} kcal</div>
                  <div class="badge-prot">${item.protein}g prot</div>
                </div>
                <button class="btn-item-action" onclick="openEditWeightModal('${item.id}')" title="Editar peso">✏️</button>
                <button class="btn-item-action btn-item-delete" onclick="removeLogItem('${item.id}')" title="Excluir">✕</button>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }).join("");
}

// Edição de Peso
window.openEditWeightModal = function(id) {
  const item = appState.dailyLog.find(it => it.id === id);
  if (!item) return;

  const food = appState.foods.find(f => f.id === item.foodId) || {
    id: item.foodId,
    nome: item.name,
    calorias: (item.calories / (item.quantity || 1)) * 100,
    proteinas: (item.protein / (item.quantity || 1)) * 100,
    tipo: item.unit === "g" || item.unit === "ml" ? "peso" : "unidade"
  };

  document.getElementById("edit-item-id").value = item.id;
  document.getElementById("edit-item-name").textContent = `${item.name} (${item.meal ? MEALS_CONFIG.find(m => m.id === item.meal)?.name : ""})`;
  document.getElementById("edit-item-unit-tag").textContent = item.unit || "g";
  document.getElementById("edit-item-qty").value = item.quantity;

  updateEditWeightPreview(food, item.unit);

  const qtyInput = document.getElementById("edit-item-qty");
  qtyInput.oninput = () => updateEditWeightPreview(food, item.unit);

  openModal("modal-edit-weight");
};

function updateEditWeightPreview(food, unit) {
  const qty = parseFloat(document.getElementById("edit-item-qty").value) || 0;
  let calories = 0;
  let protein = 0;

  if (food.tipo === "unidade") {
    calories = qty * food.calorias;
    protein = qty * food.proteinas;
  } else {
    calories = (qty / 100) * food.calorias;
    protein = (qty / 100) * food.proteinas;
  }

  document.getElementById("edit-preview-kcal").textContent = `${Math.round(calories)} kcal`;
  document.getElementById("edit-preview-prot").textContent = `${protein.toFixed(1)} g`;
}

function handleSaveEditWeight() {
  const id = document.getElementById("edit-item-id").value;
  const newQty = parseFloat(document.getElementById("edit-item-qty").value);

  if (isNaN(newQty) || newQty <= 0) {
    alert("Informe um peso ou quantidade válida maior que zero.");
    return;
  }

  const itemIndex = appState.dailyLog.findIndex(it => it.id === id);
  if (itemIndex === -1) return;

  const item = appState.dailyLog[itemIndex];
  const food = appState.foods.find(f => f.id === item.foodId);

  let newCalories = 0;
  let newProtein = 0;

  if (food) {
    if (food.tipo === "unidade") {
      newCalories = Math.round(newQty * food.calorias);
      newProtein = Number((newQty * food.proteinas).toFixed(1));
    } else {
      newCalories = Math.round((newQty / 100) * food.calorias);
      newProtein = Number(((newQty / 100) * food.proteinas).toFixed(1));
    }
  } else {
    const ratio = newQty / (item.quantity || 1);
    newCalories = Math.round(item.calories * ratio);
    newProtein = Number((item.protein * ratio).toFixed(1));
  }

  item.quantity = newQty;
  item.calories = newCalories;
  item.protein = newProtein;

  saveState();
  closeModal("modal-edit-weight");
  renderMeals();
  updateDashboard();
  renderPantry();
  renderShoppingList();
}

window.removeLogItem = function(id) {
  const item = appState.dailyLog.find(it => it.id === id);
  if (!item) return;

  if (confirm(`Deseja remover "${item.name}" desta refeição?`)) {
    if (item.hasMarmitaTomorrow) {
      const linkedMarmitaId = "marmita_" + item.id;
      if (confirm("Este item gerou uma marmita agendada para amanhã. Deseja excluir a marmita de amanhã também?")) {
        appState.dailyLog = appState.dailyLog.filter(it => it.id !== linkedMarmitaId);
      }
    }

    appState.dailyLog = appState.dailyLog.filter(it => it.id !== id);
    saveState();
    renderMeals();
    updateDashboard();
  }
};

function resetDailyLog() {
  const dateFormatted = formatDateString(currentSelectedDate);
  if (confirm(`Deseja realmente resetar todos os registros de refeições de ${dateFormatted}?`)) {
    appState.dailyLog = appState.dailyLog.filter(it => it.date !== currentSelectedDate);
    saveState();
    renderMeals();
    updateDashboard();
  }
}

// ==========================================================================
// ABA 2: DESPENSA & CONTROLE DE ESTOQUE
// ==========================================================================

function filterPantry() {
  const input = document.getElementById("pantry-search-input");
  currentPantrySearchTerm = (input.value || "").trim().toLowerCase();
  renderPantry();
}

function getPantryItemStatus(pItem) {
  if (pItem.manualStatus) return pItem.manualStatus;
  if (pItem.currentQty === 0) return "acabou";
  if (pItem.currentQty <= pItem.minStock) return "acabando";
  return "tenho";
}

function populatePantryAddSelect() {
  const addBox = document.getElementById("pantry-add-box");
  const select = document.getElementById("pantry-add-food-select");
  if (!addBox || !select) return;

  if (currentProfile !== "her") {
    addBox.style.display = "none";
    return;
  }

  addBox.style.display = "block";
  const available = appState.foods.filter(f => !appState.pantry.some(p => p.foodId === f.id));
  if (available.length === 0) {
    select.innerHTML = `<option value="">Todos os alimentos já estão na despensa</option>`;
    return;
  }

  select.innerHTML = available.map(f => `<option value="${f.id}">${escapeHtml(f.nome)}</option>`).join("");
}

function handleAddFoodToPantry() {
  const select = document.getElementById("pantry-add-food-select");
  if (!select || !select.value) return;

  const food = appState.foods.find(f => f.id === select.value);
  if (!food) return;

  if (appState.pantry.some(p => p.foodId === food.id)) return;

  const min = getDefaultMinStock(food);
  appState.pantry.unshift({
    foodId: food.id,
    currentQty: min * 2,
    minStock: min,
    manualStatus: "tenho"
  });

  saveState();
  renderPantry();
  renderShoppingList();
}

window.removeFromPantry = function(foodId) {
  appState.pantry = appState.pantry.filter(p => p.foodId !== foodId);
  delete appState.shoppingChecked["auto_" + foodId];
  saveState();
  renderPantry();
  renderShoppingList();
};

function renderPantry() {
  const container = document.getElementById("pantry-items-list");
  if (!container) return;

  syncPantryWithFoods();
  populatePantryAddSelect();

  const filteredPantry = appState.pantry.map(pItem => {
    const food = appState.foods.find(f => f.id === pItem.foodId);
    return { ...pItem, food };
  }).filter(item => {
    if (!item.food) return false;
    if (!currentPantrySearchTerm) return true;
    const nameMatch = item.food.nome.toLowerCase().includes(currentPantrySearchTerm);
    const catMatch = (item.food.categoria || "").toLowerCase().includes(currentPantrySearchTerm);
    return nameMatch || catMatch;
  });

  let countZerados = 0;
  let countAcabando = 0;
  appState.pantry.forEach(p => {
    const status = getPantryItemStatus(p);
    if (status === "acabou") countZerados++;
    else if (status === "acabando") countAcabando++;
  });

  const summaryBadge = document.getElementById("pantry-summary-badge");
  if (summaryBadge) {
    if (appState.pantry.length === 0) {
      summaryBadge.textContent = "0 itens";
    } else {
      summaryBadge.innerHTML = `
        <span style="color: ${countZerados > 0 ? 'var(--accent-danger)' : 'var(--text-muted)'}; font-weight: bold;">
          ${countZerados} acabaram
        </span> • 
        <span style="color: ${countAcabando > 0 ? 'var(--accent-warning)' : 'var(--text-muted)'}; font-weight: bold;">
          ${countAcabando} acabando
        </span>
      `;
    }
  }

  if (filteredPantry.length === 0) {
    if (currentProfile === "her" && appState.pantry.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📦</div>
          <p><strong>Sua despensa está zerada!</strong></p>
          <p style="font-size: 0.8rem; margin-top: 6px;">
            Adicione acima apenas os itens que você quiser controlar no estoque de casa. Para contar calorias, todos os alimentos padrão já estão disponíveis na aba Diário!
          </p>
        </div>
      `;
    } else {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📦</div>
          <p>Nenhum item na despensa encontrado.</p>
        </div>
      `;
    }
    return;
  }

  container.innerHTML = filteredPantry.map((pItem) => {
    const { foodId, currentQty, minStock, food } = pItem;
    const unit = food.tipo === "unidade" ? food.unidadeMedida : (food.unidadeMedida || "g");
    const status = getPantryItemStatus(pItem);

    let statusClass = "status-normal";
    let badgeHtml = `<span class="pantry-status-badge badge-normal">✅ Tenho</span>`;

    if (status === "acabou") {
      statusClass = "status-zerado";
      badgeHtml = `<span class="pantry-status-badge badge-zerado">🚨 Acabou</span>`;
    } else if (status === "acabando") {
      statusClass = "status-acabando";
      badgeHtml = `<span class="pantry-status-badge badge-acabando">⚠️ Acabando</span>`;
    }

    const isUnit = food.tipo === "unidade";
    const stepVal = isUnit ? 1 : 500;
    const stepLabel = isUnit ? "1 un" : "500g";

    return `
      <div class="pantry-card ${statusClass}">
        <div class="pantry-header-row">
          <div>
            <div class="pantry-title">${escapeHtml(food.nome)}</div>
            <div class="pantry-subtitle">${escapeHtml(food.categoria)}</div>
          </div>
          <div>${badgeHtml}</div>
        </div>

        <!-- Seletor Rápido de Status (Manual) -->
        <div class="pantry-status-toggles">
          <button type="button" class="btn-status-pill ${status === 'tenho' ? 'active-tenho' : ''}"
                  onclick="setPantryManualStatus('${foodId}', 'tenho')">
            ✅ Tenho
          </button>
          <button type="button" class="btn-status-pill ${status === 'acabando' ? 'active-acabando' : ''}"
                  onclick="setPantryManualStatus('${foodId}', 'acabando')">
            ⚠️ Acabando
          </button>
          <button type="button" class="btn-status-pill ${status === 'acabou' ? 'active-acabou' : ''}"
                  onclick="setPantryManualStatus('${foodId}', 'acabou')">
            🚨 Acabou
          </button>
        </div>

        <div class="pantry-values-row" style="margin-top: 6px;">
          <div>
            <span style="color: var(--text-dim); font-size: 0.75rem;">Estoque em Casa:</span><br>
            <span class="pantry-current-qty">${currentQty} ${unit}</span>
          </div>
          <div style="text-align: right;">
            <span style="color: var(--text-dim); font-size: 0.75rem;">Mínimo Alerta:</span><br>
            <span class="pantry-min-qty" style="font-weight: 600; color: var(--text-muted);">${minStock} ${unit}</span>
          </div>
        </div>

        <div class="pantry-actions-row">
          <div class="pantry-stepper-group">
            <button class="btn-stock-step" onclick="stepPantryStock('${foodId}', -${stepVal})" title="Diminuir ${stepLabel}">-${stepLabel}</button>
            <button class="btn-stock-step" onclick="stepPantryStock('${foodId}', ${stepVal})" title="Aumentar ${stepLabel}">+${stepLabel}</button>
          </div>
          <div style="display: flex; gap: 6px; align-items: center;">
            <button class="btn-stock-quick" onclick="openEditPantryModal('${foodId}')">✏️ Editar Qtd</button>
            ${currentProfile === "her" ? `<button class="btn-item-action btn-item-delete" onclick="removeFromPantry('${foodId}')" title="Remover da despensa">✕</button>` : ""}
          </div>
        </div>
      </div>
    `;
  }).join("");
}

// Alteração direta de status manual
window.setPantryManualStatus = function(foodId, newStatus) {
  let item = appState.pantry.find(p => p.foodId === foodId);
  if (!item) return;

  item.manualStatus = newStatus;
  if (newStatus === "acabou") {
    item.currentQty = 0;
  } else if (newStatus === "acabando") {
    if (item.currentQty > item.minStock || item.currentQty === 0) {
      item.currentQty = item.minStock;
    }
  } else if (newStatus === "tenho") {
    if (item.currentQty <= item.minStock) {
      item.currentQty = item.minStock * 2;
    }
  }

  if (navigator.vibrate) navigator.vibrate(12);
  saveState();
  renderPantry();
  renderShoppingList();
};

window.stepPantryStock = function(foodId, delta) {
  let item = appState.pantry.find(p => p.foodId === foodId);
  if (!item) return;

  item.currentQty = Math.max(0, Number((item.currentQty + delta).toFixed(1)));
  if (item.currentQty === 0) {
    item.manualStatus = "acabou";
  } else if (item.currentQty <= item.minStock) {
    item.manualStatus = "acabando";
  } else {
    item.manualStatus = "tenho";
  }

  if (navigator.vibrate) navigator.vibrate(10);
  saveState();
  renderPantry();
  renderShoppingList();
};

window.adjustPantryStock = function(foodId, amount) {
  stepPantryStock(foodId, amount);
};

window.zeroPantryStock = function(foodId) {
  setPantryManualStatus(foodId, "acabou");
};

window.openEditPantryModal = function(foodId) {
  const pItem = appState.pantry.find(p => p.foodId === foodId);
  const food = appState.foods.find(f => f.id === foodId);
  if (!pItem || !food) return;

  const unit = food.tipo === "unidade" ? food.unidadeMedida : (food.unidadeMedida || "g");

  document.getElementById("edit-pantry-food-id").value = foodId;
  document.getElementById("edit-pantry-food-name").textContent = food.nome;
  document.getElementById("edit-pantry-unit-tag1").textContent = unit;
  document.getElementById("edit-pantry-unit-tag2").textContent = unit;

  document.getElementById("edit-pantry-current-qty").value = pItem.currentQty;
  document.getElementById("edit-pantry-min-qty").value = pItem.minStock;

  openModal("modal-edit-pantry");
};

function handleSaveEditPantry() {
  const foodId = document.getElementById("edit-pantry-food-id").value;
  const newCurrent = parseFloat(document.getElementById("edit-pantry-current-qty").value);
  const newMin = parseFloat(document.getElementById("edit-pantry-min-qty").value);

  if (isNaN(newCurrent) || newCurrent < 0 || isNaN(newMin) || newMin < 0) {
    alert("Informe valores válidos maiores ou iguais a zero.");
    return;
  }

  let pItem = appState.pantry.find(p => p.foodId === foodId);
  if (pItem) {
    pItem.currentQty = Number(newCurrent.toFixed(1));
    pItem.minStock = Number(newMin.toFixed(1));

    if (pItem.currentQty === 0) pItem.manualStatus = "acabou";
    else if (pItem.currentQty <= pItem.minStock) pItem.manualStatus = "acabando";
    else pItem.manualStatus = "tenho";

    saveState();
    closeModal("modal-edit-pantry");
    renderPantry();
    renderShoppingList();
  }
}

// ==========================================================================
// ABA 3: LISTA DE COMPRAS INTELIGENTE & MODO SUPERMERCADO
// ==========================================================================

function getAutoShoppingItems() {
  syncPantryWithFoods();

  const needed = [];
  appState.pantry.forEach(pItem => {
    const status = getPantryItemStatus(pItem);

    // Entra na lista de compras apenas se estiver "Acabou" ou "Acabando"
    if (status === "acabou" || status === "acabando") {
      const food = appState.foods.find(f => f.id === pItem.foodId);
      if (!food) return;

      const unit = food.tipo === "unidade" ? food.unidadeMedida : (food.unidadeMedida || "g");
      const isUrgent = status === "acabou" || pItem.currentQty === 0;

      let suggestedQty;
      if (food.tipo === "unidade") {
        suggestedQty = Math.max(6, (pItem.minStock * 2) - pItem.currentQty);
      } else {
        const diff = (pItem.minStock * 2) - pItem.currentQty;
        suggestedQty = Math.max(500, Math.ceil(diff / 100) * 100);
      }

      const customQty = appState.shoppingCustomBuyQty[food.id];
      const buyQty = typeof customQty === "number" ? customQty : suggestedQty;

      needed.push({
        id: "auto_" + food.id,
        foodId: food.id,
        name: food.nome,
        category: food.categoria,
        currentQty: pItem.currentQty,
        minStock: pItem.minStock,
        unit: unit,
        isUrgent: isUrgent,
        buyQty: buyQty,
        isManual: false
      });
    }
  });

  return needed;
}

function renderShoppingList() {
  const container = document.getElementById("shopping-items-list");
  if (!container) return;

  const autoItems = getAutoShoppingItems();
  const manualItems = appState.manualShoppingItems || [];
  const allItems = [...autoItems, ...manualItems];

  let checkedCount = 0;
  allItems.forEach(it => {
    if (appState.shoppingChecked[it.id]) checkedCount++;
  });

  document.getElementById("checked-items-count").textContent = checkedCount;
  const finalizeBtn = document.getElementById("btn-finalize-purchase");
  if (finalizeBtn) {
    finalizeBtn.disabled = checkedCount === 0;
  }

  const summaryBadge = document.getElementById("shopping-summary-badge");
  if (summaryBadge) {
    summaryBadge.textContent = `${allItems.length} itens a comprar (${checkedCount} marcados no carrinho)`;
  }

  if (allItems.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🛒</div>
        <p>Sua despensa está abastecida e a lista de compras está vazia!</p>
        <p style="font-size: 0.8rem; margin-top: 4px;">Quando algum alimento atingir o estoque mínimo, ele aparecerá aqui automaticamente.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = allItems.map(item => {
    const isChecked = !!appState.shoppingChecked[item.id];

    let badgeHtml = "";
    let subHtml = "";
    let qtyInputHtml = "";

    if (!item.isManual) {
      if (item.isUrgent) {
        badgeHtml = `<span class="badge-urgent">🚨 URGENTE</span>`;
      } else {
        badgeHtml = `<span class="badge-low">⚠️ ACABANDO</span>`;
      }
      subHtml = `Estoque: <strong>${item.currentQty} ${item.unit}</strong> (Mínimo: ${item.minStock} ${item.unit})`;
      qtyInputHtml = `
        <div style="display: flex; align-items: center; gap: 4px;">
          <input type="number" class="shopping-buy-qty-input" value="${item.buyQty}" min="1" step="any"
                 onchange="updateShoppingBuyQty('${item.foodId}', this.value)" title="Quantidade a comprar">
          <span style="font-size: 0.8rem; color: var(--text-muted);">${item.unit}</span>
        </div>
      `;
    } else {
      badgeHtml = `<span class="badge-manual">📝 Avulso</span>`;
      subHtml = `Qtd desejada: <strong>${escapeHtml(item.qtyStr || "1 un")}</strong>`;
      qtyInputHtml = `
        <button class="btn-item-action btn-item-delete" onclick="removeManualShoppingItem('${item.id}')" title="Excluir item avulso">✕</button>
      `;
    }

    return `
      <div class="shopping-item ${isChecked ? 'checked' : ''}" id="shop-item-${item.id}"
           onclick="handleShoppingRowClick(event, '${item.id}')">
        <input type="checkbox" class="shopping-checkbox" ${isChecked ? 'checked' : ''}
               onclick="event.stopPropagation();"
               onchange="toggleShoppingItemCheck('${item.id}', this.checked)">
        <div class="shopping-item-content">
          <div class="shopping-item-title-row">
            <span class="shopping-item-title">${escapeHtml(item.name)}</span>
            ${badgeHtml}
          </div>
          <div class="shopping-item-sub">${subHtml}</div>
        </div>
        <div onclick="event.stopPropagation();">
          ${qtyInputHtml}
        </div>
      </div>
    `;
  }).join("");
}

window.handleShoppingRowClick = function(event, id) {
  if (event.target.tagName === "INPUT" || event.target.tagName === "BUTTON" || event.target.closest("button")) {
    return;
  }
  const isChecked = !appState.shoppingChecked[id];
  toggleShoppingItemCheck(id, isChecked);
  if (navigator.vibrate) navigator.vibrate(12);
};

window.toggleShoppingItemCheck = function(id, checked) {
  appState.shoppingChecked[id] = checked;
  saveState();
  renderShoppingList();
};

window.updateShoppingBuyQty = function(foodId, value) {
  const val = parseFloat(value);
  if (!isNaN(val) && val > 0) {
    appState.shoppingCustomBuyQty[foodId] = val;
    saveState();
  }
};

window.removeManualShoppingItem = function(id) {
  appState.manualShoppingItems = appState.manualShoppingItems.filter(it => it.id !== id);
  delete appState.shoppingChecked[id];
  saveState();
  renderShoppingList();
};

function addManualShoppingItem() {
  const nameInput = document.getElementById("manual-item-name");
  const qtyInput = document.getElementById("manual-item-qty");

  const name = nameInput.value.trim();
  const qtyStr = qtyInput.value.trim() || "1 un";

  if (!name) {
    alert("Informe o nome do item para adicionar à lista.");
    nameInput.focus();
    return;
  }

  const manualItem = {
    id: "manual_" + Date.now(),
    name: name,
    qtyStr: qtyStr,
    isManual: true
  };

  if (!Array.isArray(appState.manualShoppingItems)) appState.manualShoppingItems = [];
  appState.manualShoppingItems.push(manualItem);
  saveState();

  nameInput.value = "";
  qtyInput.value = "";
  renderShoppingList();
}

function finalizePurchaseAndRestock() {
  const autoItems = getAutoShoppingItems();
  const manualItems = appState.manualShoppingItems || [];
  const allItems = [...autoItems, ...manualItems];

  const checkedItems = allItems.filter(it => appState.shoppingChecked[it.id]);

  if (checkedItems.length === 0) {
    alert("Nenhum item está marcado no carrinho.");
    return;
  }

  let restockedCount = 0;
  let restockSummary = [];

  checkedItems.forEach(item => {
    if (!item.isManual) {
      let pItem = appState.pantry.find(p => p.foodId === item.foodId);
      if (pItem) {
        const addedQty = Number(item.buyQty) || (pItem.minStock * 2);
        pItem.currentQty = Number((pItem.currentQty + addedQty).toFixed(1));
        pItem.manualStatus = "tenho";
        restockedCount++;
        restockSummary.push(`• ${item.name}: +${addedQty} ${item.unit}`);
      }
      delete appState.shoppingChecked[item.id];
      delete appState.shoppingCustomBuyQty[item.foodId];
    } else {
      appState.manualShoppingItems = appState.manualShoppingItems.filter(m => m.id !== item.id);
      delete appState.shoppingChecked[item.id];
    }
  });

  saveState();
  renderPantry();
  renderShoppingList();

  alert(`🎉 Compra Finalizada com Sucesso!\n\n${restockedCount} alimentos tiveram seu estoque reposto na Despensa:\n${restockSummary.slice(0, 5).join("\n")}${restockSummary.length > 5 ? `\n... e mais ${restockSummary.length - 5} itens` : ""}`);
}

function uncheckAllShopping() {
  appState.shoppingChecked = {};
  saveState();
  renderShoppingList();
}

// ==========================================================================
// ABA 4: RECEITAS & MARMITA
// ==========================================================================

function computeRecipeMacros(recipe) {
  let calculatedKcal = 0;
  let calculatedProt = 0;
  const ingredientsDetails = [];

  (recipe.ingredientes || []).forEach(ing => {
    const food = appState.foods.find(f => f.id === ing.foodId);
    if (!food) return;

    let kcal = 0;
    let prot = 0;
    if (food.tipo === "unidade") {
      kcal = ing.quantidade * food.calorias;
      prot = ing.quantidade * food.proteinas;
    } else {
      kcal = (ing.quantidade / 100) * food.calorias;
      prot = (ing.quantidade / 100) * food.proteinas;
    }

    calculatedKcal += kcal;
    calculatedProt += prot;

    const unit = food.tipo === "unidade" ? food.unidadeMedida : (food.unidadeMedida || "g");
    ingredientsDetails.push({
      food,
      foodId: ing.foodId,
      name: food.nome,
      quantity: ing.quantidade,
      pesoDesc: ing.pesoDesc || `${ing.quantidade} ${unit}`,
      unit: unit,
      kcal: Math.round(kcal),
      prot: Number(prot.toFixed(1))
    });
  });

  const finalKcal = typeof recipe.caloriasEsperadas === "number" ? recipe.caloriasEsperadas : Math.round(calculatedKcal);
  const finalProt = typeof recipe.proteinasEsperadas === "number" ? recipe.proteinasEsperadas : Number(calculatedProt.toFixed(1));

  return {
    totalKcal: finalKcal,
    totalProt: finalProt,
    ingredients: ingredientsDetails
  };
}

function renderRecipes() {
  const container = document.getElementById("recipes-container");
  if (!container) return;

  syncRecipesWithInitial();

  const filtered = appState.recipes.filter(rec => {
    if (currentRecipeFilter === "all") return true;
    if (currentRecipeFilter === "snack") return rec.categoria === "Café / Lanche";
    if (currentRecipeFilter === "main") return rec.categoria === "Prato Principal";
    return true;
  });

  if (filtered.length === 0) {
    if (currentProfile === "her" && appState.recipes.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🍳</div>
          <p><strong>Monte suas receitas favoritas aqui!</strong></p>
          <p style="font-size: 0.82rem; margin: 6px 0 14px 0;">
            Crie seus próprios cafés, lanches, almoços e marmitas usando os alimentos da base padrão — tudo fica salvo para lançar com 1 clique.
          </p>
          <button type="button" class="btn-primary" onclick="openNewRecipeModal()" style="width: auto; margin: 0 auto; padding: 10px 18px;">
            <span>➕</span> Criar Minha Primeira Receita
          </button>
        </div>
      `;
    } else {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🍳</div>
          <p>Nenhuma receita encontrada nesta categoria.</p>
        </div>
      `;
    }
    return;
  }

  container.innerHTML = filtered.map(recipe => {
    const { totalKcal, totalProt, ingredients } = computeRecipeMacros(recipe);
    const icon = recipe.icone || "🍲";
    const numPrefix = recipe.numero ? `${recipe.numero}. ` : "";

    return `
      <div class="recipe-card" id="recipe-${recipe.id}">
        <div class="recipe-header">
          <div>
            <div class="recipe-title">
              <span>${icon}</span> ${numPrefix}${escapeHtml(recipe.nome)}
            </div>
            <div style="margin-top: 4px;">
              <span class="recipe-category-tag">${escapeHtml(recipe.categoria)}</span>
              ${recipe.custom ? `<span class="badge-manual" style="margin-left: 4px;">Personalizada</span>` : ""}
            </div>
          </div>
          <div class="recipe-macros-badge">
            <span class="text-kcal" style="font-weight: 700;">🔥 ${totalKcal} kcal</span>
            <span class="text-prot" style="font-weight: 700;">💪 ${totalProt}g prot</span>
          </div>
        </div>

        <!-- Ingredientes Pesados -->
        <div class="recipe-ingredients-box">
          <div class="recipe-ingredients-title">Ingredientes Pesados (1 porção):</div>
          <ul class="recipe-ingredients-list">
            ${ingredients.map(ing => `
              <li>
                <span>•</span>
                <span><strong>${escapeHtml(ing.pesoDesc)}</strong> de ${escapeHtml(ing.name)}</span>
                <span style="color: var(--text-dim); font-size: 0.75rem;">(${ing.kcal} kcal, ${ing.prot}g)</span>
              </li>
            `).join("")}
          </ul>
        </div>

        <!-- Modo de Preparo & Dicas de Marmita -->
        <div class="recipe-instructions-box">
          <div class="recipe-instructions-title">
            <span>👨‍🍳</span> Como Fazer Rápido:
          </div>
          <p style="margin-bottom: 6px;">${escapeHtml(recipe.modoPreparo || "Misture os ingredientes preparados.")}</p>
          
          <div class="recipe-instructions-title" style="color: #60a5fa; margin-top: 6px;">
            <span>🍱</span> Dica para a Marmita:
          </div>
          <p>${escapeHtml(recipe.dicaMarmita || "Mantenha em pote bem fechado na geladeira.")}</p>
        </div>

        <!-- Ações de Lançamento em 1 Clique -->
        <div class="recipe-actions-row">
          <button class="btn-launch-1x" onclick="openLaunchRecipeModal('${recipe.id}', '1x')">
            <span>⚡</span> Lançar 1 Porção
          </button>
          <button class="btn-launch-2x" onclick="openLaunchRecipeModal('${recipe.id}', '2x')">
            <span>🍱</span> Lançar Jantar + Marmita (2 porções)
          </button>
        </div>

        ${recipe.custom ? `
          <div style="text-align: right; margin-top: -4px;">
            <button class="btn-danger-outline" onclick="deleteCustomRecipe('${recipe.id}')" style="font-size: 0.7rem; padding: 2px 6px;">
              ✕ Excluir Receita
            </button>
          </div>
        ` : ""}
      </div>
    `;
  }).join("");
}

// Lançamento com 1 clique
window.openLaunchRecipeModal = function(recipeId, mode) {
  const recipe = appState.recipes.find(r => r.id === recipeId);
  if (!recipe) return;

  const { totalKcal, totalProt } = computeRecipeMacros(recipe);

  document.getElementById("launch-recipe-id").value = recipeId;
  document.getElementById("launch-recipe-mode").value = mode;

  document.getElementById("launch-recipe-title").textContent = `${recipe.icone || "🍲"} ${recipe.nome}`;
  document.getElementById("launch-recipe-kcal").textContent = `${totalKcal * (mode === "2x" ? 2 : 1)} kcal`;
  document.getElementById("launch-recipe-prot").textContent = `${(totalProt * (mode === "2x" ? 2 : 1)).toFixed(1)}g prot`;

  const descEl = document.getElementById("launch-recipe-mode-desc");
  const mealGroup = document.getElementById("launch-meal-select-group");
  const mealSelect = document.getElementById("launch-recipe-meal-select");

  if (mode === "1x") {
    descEl.textContent = `Lançará 1 porção completa no dia ${formatDateString(currentSelectedDate)} somando suas calorias e proteínas (sem alterar sua despensa manual).`;
    mealGroup.style.display = "block";
    mealSelect.value = recipe.categoria === "Café / Lanche" ? "cafe" : "almoco";
  } else {
    descEl.innerHTML = `
      <strong>Ciclo Jantar + Marmita Ativado!</strong><br>
      • Lança 1 porção no <strong>Jantar de hoje</strong> (${formatDateString(currentSelectedDate)}).<br>
      • Agenda 1 porção no <strong>Almoço de amanhã</strong> (${formatDateString(getShiftedDateString(currentSelectedDate, 1))}).<br>
      • Suas metas de hoje e amanhã são atualizadas (despensa manual intacta).
    `;
    mealGroup.style.display = "none";
  }

  openModal("modal-launch-recipe");
};

function handleConfirmLaunchRecipe() {
  const recipeId = document.getElementById("launch-recipe-id").value;
  const mode = document.getElementById("launch-recipe-mode").value;
  const recipe = appState.recipes.find(r => r.id === recipeId);
  if (!recipe) return;

  const { ingredients } = computeRecipeMacros(recipe);
  const timeNow = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  if (mode === "1x") {
    const meal = document.getElementById("launch-recipe-meal-select").value;

    ingredients.forEach(ing => {
      const entryId = "log_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4);
      appState.dailyLog.unshift({
        id: entryId,
        date: currentSelectedDate,
        meal: meal,
        foodId: ing.foodId,
        name: `${ing.name} (${recipe.nome})`,
        category: ing.food.categoria,
        quantity: ing.quantity,
        unit: ing.unit,
        calories: ing.kcal,
        protein: ing.prot,
        timestamp: timeNow
      });
    });

    saveState();
    closeModal("modal-launch-recipe");
    renderMeals();
    updateDashboard();

    alert(`✅ Receita "${recipe.nome}" (1 porção) lançada com sucesso no ${MEALS_CONFIG.find(m => m.id === meal)?.name || "Diário"}!\nCalorias e proteínas somadas no diário.`);
  } else {
    // Modo 2x: Jantar de hoje + Almoço de amanhã
    const tomorrowStr = getShiftedDateString(currentSelectedDate, 1);

    ingredients.forEach(ing => {
      const todayId = "log_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4);

      // Jantar de hoje
      appState.dailyLog.unshift({
        id: todayId,
        date: currentSelectedDate,
        meal: "jantar",
        foodId: ing.foodId,
        name: `${ing.name} (${recipe.nome})`,
        category: ing.food.categoria,
        quantity: ing.quantity,
        unit: ing.unit,
        calories: ing.kcal,
        protein: ing.prot,
        timestamp: timeNow,
        hasMarmitaTomorrow: true
      });

      // Almoço de amanhã
      appState.dailyLog.push({
        id: "marmita_" + todayId,
        date: tomorrowStr,
        meal: "almoco",
        foodId: ing.foodId,
        name: `${ing.name} (${recipe.nome})`,
        category: ing.food.categoria,
        quantity: ing.quantity,
        unit: ing.unit,
        calories: ing.kcal,
        protein: ing.prot,
        timestamp: "Agendado (Marmita)",
        isScheduledMarmita: true
      });
    });

    saveState();
    closeModal("modal-launch-recipe");
    renderMeals();
    updateDashboard();

    alert(`🎉 Ciclo Jantar + Marmita Lançado com Sucesso!\n\n• "${recipe.nome}" lançada no Jantar de hoje.\n• Porção idêntica agendada para o Almoço de amanhã.\n(Despensa intacta: controle 100% manual).`);
  }
}

// Modal Criar Nova Receita
function openNewRecipeModal() {
  document.getElementById("new-recipe-name").value = "";
  document.getElementById("new-recipe-instructions").value = "";
  document.getElementById("new-recipe-category").value = "Prato Principal";

  const rowsContainer = document.getElementById("recipe-ingredients-rows-container");
  rowsContainer.innerHTML = "";
  addRecipeIngredientRow();
  addRecipeIngredientRow();

  updateNewRecipeMacrosPreview();
  openModal("modal-new-recipe");
}

function addRecipeIngredientRow() {
  const rowsContainer = document.getElementById("recipe-ingredients-rows-container");
  const rowId = "ing_row_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4);

  const rowDiv = document.createElement("div");
  rowDiv.className = "ingredient-row";
  rowDiv.id = rowId;

  // Monta options de alimentos
  const optionsHtml = appState.foods.map(f => {
    const unitDesc = f.tipo === "unidade" ? `(${f.unidadeMedida})` : `(${f.unidadeMedida || "g"})`;
    return `<option value="${f.id}" data-type="${f.tipo}" data-unit="${f.unidadeMedida || 'g'}">${escapeHtml(f.nome)} ${unitDesc}</option>`;
  }).join("");

  rowDiv.innerHTML = `
    <select class="form-select ing-select-food" onchange="updateNewRecipeMacrosPreview()">
      ${optionsHtml}
    </select>
    <input type="number" class="form-input ing-input-qty" placeholder="Qtd" min="0" step="any"
           oninput="updateNewRecipeMacrosPreview()">
    <button type="button" class="btn-item-action btn-item-delete" onclick="document.getElementById('${rowId}').remove(); updateNewRecipeMacrosPreview();" title="Remover">✕</button>
  `;

  rowsContainer.appendChild(rowDiv);
}

function updateNewRecipeMacrosPreview() {
  const rows = document.querySelectorAll("#recipe-ingredients-rows-container .ingredient-row");
  let totalKcal = 0;
  let totalProt = 0;

  rows.forEach(row => {
    const foodId = row.querySelector(".ing-select-food")?.value;
    const qty = parseFloat(row.querySelector(".ing-input-qty")?.value) || 0;
    const food = appState.foods.find(f => f.id === foodId);

    if (food && qty > 0) {
      if (food.tipo === "unidade") {
        totalKcal += qty * food.calorias;
        totalProt += qty * food.proteinas;
      } else {
        totalKcal += (qty / 100) * food.calorias;
        totalProt += (qty / 100) * food.proteinas;
      }
    }
  });

  document.getElementById("new-recipe-preview-kcal").textContent = `${Math.round(totalKcal)} kcal`;
  document.getElementById("new-recipe-preview-prot").textContent = `${totalProt.toFixed(1)} g`;
}

function handleSaveNewRecipe() {
  const nameInput = document.getElementById("new-recipe-name");
  const catInput = document.getElementById("new-recipe-category");
  const instInput = document.getElementById("new-recipe-instructions");

  const name = nameInput.value.trim();
  const category = catInput.value;
  const instructions = instInput.value.trim();

  if (!name) {
    alert("Informe o nome da receita.");
    nameInput.focus();
    return;
  }

  const rows = document.querySelectorAll("#recipe-ingredients-rows-container .ingredient-row");
  const ingredientes = [];

  rows.forEach(row => {
    const foodId = row.querySelector(".ing-select-food")?.value;
    const qty = parseFloat(row.querySelector(".ing-input-qty")?.value) || 0;
    if (foodId && qty > 0) {
      ingredientes.push({ foodId, quantidade: qty });
    }
  });

  if (ingredientes.length === 0) {
    alert("Adicione pelo menos 1 ingrediente com quantidade válida maior que zero.");
    return;
  }

  const newRecipe = {
    id: "rec_custom_" + Date.now(),
    nome: name,
    categoria: category,
    icone: category === "Café / Lanche" ? "🥪" : "🍛",
    modoPreparo: instructions || "Preparo rápido combinado.",
    dicaMarmita: "Armazenar em pote bem fechado na geladeira por até 3 dias.",
    ingredientes: ingredientes,
    custom: true
  };

  appState.recipes.unshift(newRecipe);
  saveState();

  closeModal("modal-new-recipe");
  renderRecipes();
  alert(`Receita "${name}" criada com sucesso!`);
}

window.deleteCustomRecipe = function(recipeId) {
  if (confirm("Deseja realmente excluir esta receita personalizada?")) {
    appState.recipes = appState.recipes.filter(r => r.id !== recipeId);
    saveState();
    renderRecipes();
  }
};

// ==========================================================================
// ABA 5: TREINOS (FICHA DE TREINO, PERFIS INDEPENDENTES, VÍDEOS & TIMER)
// ==========================================================================

let restTimerInterval = null;
let restTimerRemaining = 0;
let restTimerRunning = false;
const openVideoState = {}; // { [exerciseId]: { open: boolean, useBackup: boolean } }

function ensureWorkoutState(profileId = activeWorkoutProfile) {
  const defaultWorkoutId = profileId === "her" ? "A1" : "A";
  if (!workoutProgressStore[profileId] || typeof workoutProgressStore[profileId] !== "object") {
    workoutProgressStore[profileId] = {
      selectedWorkout: defaultWorkoutId,
      completedSets: {},
      weights: {}
    };
  }
  const wp = workoutProgressStore[profileId];
  if (!wp.selectedWorkout) wp.selectedWorkout = defaultWorkoutId;
  if (!wp.completedSets) wp.completedSets = {};
  if (!wp.weights) wp.weights = {};
  return wp;
}

function getWorkoutsList(profileId = activeWorkoutProfile) {
  if (profileId === "her") {
    return typeof INITIAL_WORKOUTS_HER !== "undefined" ? INITIAL_WORKOUTS_HER : [];
  }
  return typeof INITIAL_WORKOUTS !== "undefined" ? INITIAL_WORKOUTS : [];
}

function getCurrentWorkout(profileId = activeWorkoutProfile) {
  const wp = ensureWorkoutState(profileId);
  const list = getWorkoutsList(profileId);
  return list.find(w => w.id === wp.selectedWorkout) || list[0] || null;
}

function getExerciseSetsState(exercise, profileId = activeWorkoutProfile) {
  const wp = ensureWorkoutState(profileId);
  const numSets = exercise.series || 3;
  let sets = wp.completedSets[exercise.id];
  if (!Array.isArray(sets) || sets.length !== numSets) {
    sets = Array(numSets).fill(false);
    wp.completedSets[exercise.id] = sets;
  }
  return sets;
}

function selectWorkoutProfile(profileId) {
  if (profileId !== "me" && profileId !== "her") return;
  activeWorkoutProfile = profileId;
  if (navigator.vibrate) navigator.vibrate(10);
  loadWorkoutProgressForProfile(profileId);
  renderWorkout();
}

window.selectWorkout = function(workoutId) {
  const wp = ensureWorkoutState(activeWorkoutProfile);
  wp.selectedWorkout = workoutId;
  if (navigator.vibrate) navigator.vibrate(10);
  saveWorkoutProgressForProfile(activeWorkoutProfile);
  renderWorkout();
};

function updateWorkoutProgressUI(workout) {
  if (!workout) return;

  let totalSets = 0;
  let doneSets = 0;

  workout.exercicios.forEach(ex => {
    const sets = getExerciseSetsState(ex, activeWorkoutProfile);
    totalSets += sets.length;
    doneSets += sets.filter(Boolean).length;
  });

  const pct = totalSets > 0 ? Math.round((doneSets / totalSets) * 100) : 0;

  const titleEl = document.getElementById("workout-progress-title");
  const textEl = document.getElementById("workout-progress-text");
  const barEl = document.getElementById("workout-progress-bar");

  if (titleEl) titleEl.textContent = `${workout.titulo} — ${workout.grupo} (${workout.dias})`;
  if (textEl) textEl.textContent = `${doneSets} / ${totalSets} séries (${pct}%)`;
  if (barEl) barEl.style.width = `${pct}%`;
}

function renderWorkout() {
  const container = document.getElementById("workout-exercises-container");
  const selectorContainer = document.getElementById("workout-selector");
  if (!container) return;

  // A aba Treinos segue diretamente o Acesso Geral selecionado
  activeWorkoutProfile = currentProfile;

  const headerTitleEl = document.getElementById("workout-header-title");
  if (headerTitleEl) {
    headerTitleEl.textContent = activeWorkoutProfile === "her"
      ? "🏋️ Ficha de Treino (AB 2x)"
      : "🏋️ Ficha de Treino (ABC+D)";
  }

  const workoutsList = getWorkoutsList(activeWorkoutProfile);
  const workout = getCurrentWorkout(activeWorkoutProfile);
  const wp = ensureWorkoutState(activeWorkoutProfile);
  if (!workout) return;

  // Renderiza dinamicamente os dias do perfil selecionado (A/B/C/D ou A1/B/A2)
  if (selectorContainer) {
    selectorContainer.classList.toggle("grid-3", workoutsList.length === 3);
    const themeClass = activeWorkoutProfile === "her" ? "theme-her" : "";
    selectorContainer.innerHTML = workoutsList.map(w => `
      <button type="button" class="workout-pill-btn ${themeClass} ${w.id === workout.id ? "active" : ""}"
              data-workout="${w.id}" onclick="selectWorkout('${w.id}')">
        <span class="workout-pill-title">${escapeHtml(w.titulo)}</span>
        <span class="workout-pill-sub">${escapeHtml(w.dias)} · ${escapeHtml(w.grupo)}</span>
      </button>
    `).join("");
  }

  updateWorkoutProgressUI(workout);

  container.innerHTML = workout.exercicios.map(ex => {
    const sets = getExerciseSetsState(ex, activeWorkoutProfile);
    const allDone = sets.every(Boolean);
    const savedWeight = wp.weights[ex.id] || "";
    const vidState = openVideoState[ex.id] || { open: false, useBackup: false };
    const activeVideoId = (vidState.useBackup && ex.backupVideoId) ? ex.backupVideoId : ex.videoId;

    const setsHtml = sets.map((isChecked, idx) => `
      <label class="set-check-label ${isChecked ? "checked" : ""}" id="label-set-${ex.id}-${idx}">
        <input type="checkbox" ${isChecked ? "checked" : ""}
               onchange="toggleWorkoutSet('${ex.id}', ${idx}, this.checked)">
        <span>S${idx + 1}</span>
      </label>
    `).join("");

    return `
      <div class="exercise-card ${allDone ? "exercise-done" : ""}" id="exercise-card-${ex.id}">
        <div class="exercise-header">
          <div>
            <div class="exercise-title">
              <span class="exercise-num">${ex.numero}.</span>${escapeHtml(ex.nome)}
            </div>
            <div class="exercise-meta-badges">
              <span class="exercise-reps-badge">${escapeHtml(ex.reps)}</span>
              <span class="exercise-done-badge" id="done-badge-${ex.id}" style="display: ${allDone ? "inline-block" : "none"};">✓ Concluído</span>
            </div>
          </div>
        </div>

        <div class="exercise-tip">
          💡 <strong>Dica:</strong> ${escapeHtml(ex.dica)}
        </div>

        <div class="exercise-controls-row">
          <div class="sets-group">
            ${setsHtml}
          </div>
          <div class="weight-input-group">
            <label class="weight-input-label" for="weight-${ex.id}">Carga:</label>
            <input type="number" id="weight-${ex.id}" class="workout-weight-input"
                   inputmode="decimal" min="0" step="any" placeholder="0"
                   value="${escapeHtml(String(savedWeight))}"
                   oninput="updateWorkoutWeight('${ex.id}', this.value)">
            <span class="weight-input-label">kg</span>
          </div>
        </div>

        <div class="exercise-video-actions">
          <button type="button" class="btn-watch-video ${vidState.open ? "open" : ""}" id="btn-video-${ex.id}"
                  onclick="toggleExerciseVideo('${ex.id}')">
            <span>${vidState.open ? "🔽" : "▶️"}</span>
            <span>${vidState.open ? "Ocultar Execução" : "Ver Execução"}</span>
          </button>
        </div>

        <div class="video-player-container ${vidState.open ? "open" : ""}" id="video-box-${ex.id}">
          ${vidState.open ? buildExerciseVideoInnerHtml(ex, activeVideoId, vidState.useBackup) : ""}
        </div>
      </div>
    `;
  }).join("");
}

function buildExerciseVideoInnerHtml(ex, videoId, isBackup) {
  const embedUrl = `https://www.youtube.com/embed/${videoId}?rel=0`;
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;

  return `
    <div class="video-aspect-box">
      <iframe
        src="${embedUrl}"
        title="Execução: ${escapeHtml(ex.nome)}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
        loading="lazy">
      </iframe>
    </div>
    <div class="video-links-row">
      <a class="link-open-youtube" href="${watchUrl}" target="_blank" rel="noopener noreferrer">
        <span>📺</span> Abrir no YouTube ↗
      </a>
      ${ex.backupVideoId ? `
        <button type="button" class="btn-backup-video" onclick="switchExerciseVideo('${ex.id}')">
          ${isBackup ? "↩️ Vídeo Principal" : "🔁 Vídeo Backup"}
        </button>
      ` : ""}
    </div>
  `;
}

function findExerciseById(exerciseId, profileId = activeWorkoutProfile) {
  const list = getWorkoutsList(profileId);
  for (const w of list) {
    const found = w.exercicios.find(ex => ex.id === exerciseId);
    if (found) return found;
  }
  return null;
}

window.toggleWorkoutSet = function(exerciseId, setIdx, checked) {
  const ex = findExerciseById(exerciseId, activeWorkoutProfile);
  if (!ex) return;

  const sets = getExerciseSetsState(ex, activeWorkoutProfile);
  sets[setIdx] = !!checked;
  saveWorkoutProgressForProfile(activeWorkoutProfile);

  if (navigator.vibrate) navigator.vibrate(12);

  // Atualiza UI sem recarregar o iframe de vídeo caso esteja aberto
  const labelEl = document.getElementById(`label-set-${exerciseId}-${setIdx}`);
  if (labelEl) labelEl.classList.toggle("checked", !!checked);

  const allDone = sets.every(Boolean);
  const cardEl = document.getElementById(`exercise-card-${exerciseId}`);
  const badgeEl = document.getElementById(`done-badge-${exerciseId}`);
  if (cardEl) cardEl.classList.toggle("exercise-done", allDone);
  if (badgeEl) badgeEl.style.display = allDone ? "inline-block" : "none";

  updateWorkoutProgressUI(getCurrentWorkout(activeWorkoutProfile));
};

window.updateWorkoutWeight = function(exerciseId, value) {
  const wp = ensureWorkoutState(activeWorkoutProfile);
  wp.weights[exerciseId] = String(value).trim();
  saveWorkoutProgressForProfile(activeWorkoutProfile);
};

window.toggleExerciseVideo = function(exerciseId) {
  const ex = findExerciseById(exerciseId, activeWorkoutProfile);
  if (!ex) return;

  if (!openVideoState[exerciseId]) {
    openVideoState[exerciseId] = { open: false, useBackup: false };
  }

  const nextOpen = !openVideoState[exerciseId].open;
  openVideoState[exerciseId].open = nextOpen;

  const videoBox = document.getElementById(`video-box-${exerciseId}`);
  const btn = document.getElementById(`btn-video-${exerciseId}`);

  if (videoBox) {
    if (nextOpen) {
      const activeId = (openVideoState[exerciseId].useBackup && ex.backupVideoId) ? ex.backupVideoId : ex.videoId;
      videoBox.innerHTML = buildExerciseVideoInnerHtml(ex, activeId, openVideoState[exerciseId].useBackup);
      videoBox.classList.add("open");
    } else {
      videoBox.classList.remove("open");
      videoBox.innerHTML = "";
    }
  }

  if (btn) {
    btn.classList.toggle("open", nextOpen);
    btn.innerHTML = `<span>${nextOpen ? "🔽" : "▶️"}</span><span>${nextOpen ? "Ocultar Execução" : "Ver Execução"}</span>`;
  }
};

window.switchExerciseVideo = function(exerciseId) {
  const ex = findExerciseById(exerciseId, activeWorkoutProfile);
  if (!ex || !ex.backupVideoId) return;

  if (!openVideoState[exerciseId]) {
    openVideoState[exerciseId] = { open: true, useBackup: true };
  } else {
    openVideoState[exerciseId].open = true;
    openVideoState[exerciseId].useBackup = !openVideoState[exerciseId].useBackup;
  }

  const activeId = openVideoState[exerciseId].useBackup ? ex.backupVideoId : ex.videoId;
  const videoBox = document.getElementById(`video-box-${exerciseId}`);
  if (videoBox) {
    videoBox.innerHTML = buildExerciseVideoInnerHtml(ex, activeId, openVideoState[exerciseId].useBackup);
    videoBox.classList.add("open");
  }
};

function resetCurrentWorkout() {
  const workout = getCurrentWorkout(activeWorkoutProfile);
  if (!workout) return;

  const profileLabel = activeWorkoutProfile === "her" ? "Treino Dela (AB 2x)" : "Meu Treino (ABC+D)";
  if (confirm(`Deseja zerar todas as séries marcadas do ${workout.titulo} — ${profileLabel}?\n\nSuas cargas (kg) salvas serão mantidas para a próxima semana.`)) {
    const wp = ensureWorkoutState(activeWorkoutProfile);
    workout.exercicios.forEach(ex => {
      wp.completedSets[ex.id] = Array(ex.series || 3).fill(false);
    });
    saveWorkoutProgressForProfile(activeWorkoutProfile);
    renderWorkout();
  }
}

// --- MINI TIMER DE DESCANSO (60s / 90s) ---
function formatTimerMMSS(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  const mins = String(Math.floor(s / 60)).padStart(2, "0");
  const secs = String(s % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function playRestTimerBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch (e) {
    // Silencioso caso áudio esteja bloqueado
  }
}

function updateRestTimerUI(statusText = "Descanso", stateClass = "") {
  const bar = document.getElementById("rest-timer-bar");
  const display = document.getElementById("rest-timer-display");
  const statusEl = document.getElementById("rest-timer-status");
  const btnToggle = document.getElementById("btn-timer-toggle");
  const btnStop = document.getElementById("btn-timer-stop");

  if (display) display.textContent = formatTimerMMSS(restTimerRemaining);
  if (statusEl) statusEl.textContent = statusText;

  if (bar) {
    bar.classList.remove("timer-running", "timer-done");
    if (stateClass) bar.classList.add(stateClass);
  }

  const hasActive = restTimerRemaining > 0 || stateClass === "timer-done";
  if (btnToggle) {
    btnToggle.style.display = restTimerRemaining > 0 ? "inline-flex" : "none";
    btnToggle.textContent = restTimerRunning ? "⏸️" : "▶️";
  }
  if (btnStop) {
    btnStop.style.display = hasActive ? "inline-flex" : "none";
  }
}

function startRestTimer(seconds) {
  if (restTimerInterval) {
    clearInterval(restTimerInterval);
    restTimerInterval = null;
  }

  restTimerRemaining = seconds;
  restTimerRunning = true;
  if (navigator.vibrate) navigator.vibrate(15);

  updateRestTimerUI(`Descansando (${seconds}s)`, "timer-running");

  restTimerInterval = setInterval(() => {
    if (!restTimerRunning) return;
    restTimerRemaining -= 1;

    if (restTimerRemaining <= 0) {
      restTimerRemaining = 0;
      restTimerRunning = false;
      clearInterval(restTimerInterval);
      restTimerInterval = null;

      updateRestTimerUI("Descanso concluído!", "timer-done");
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      playRestTimerBeep();
    } else {
      updateRestTimerUI("Descansando...", "timer-running");
    }
  }, 1000);
}

function toggleRestTimer() {
  if (restTimerRemaining <= 0) return;
  restTimerRunning = !restTimerRunning;
  updateRestTimerUI(restTimerRunning ? "Descansando..." : "Pausado", restTimerRunning ? "timer-running" : "");
}

function stopRestTimer() {
  if (restTimerInterval) {
    clearInterval(restTimerInterval);
    restTimerInterval = null;
  }
  restTimerRemaining = 0;
  restTimerRunning = false;
  updateRestTimerUI("Descanso", "");
}

// ==========================================================================
// CADASTRO DE NOVO ALIMENTO PERSONALIZADO
// ==========================================================================

function handleSaveNewFood() {
  const nameInput = document.getElementById("new-food-name");
  const catInput = document.getElementById("new-food-category");
  const typeInput = document.getElementById("new-food-type");
  const kcalInput = document.getElementById("new-food-kcal");
  const protInput = document.getElementById("new-food-prot");

  const name = nameInput.value.trim();
  const category = catInput.value;
  const tipo = typeInput.value;
  const kcal = parseFloat(kcalInput.value);
  const prot = parseFloat(protInput.value);

  if (!name) {
    alert("Informe o nome do alimento.");
    nameInput.focus();
    return;
  }

  if (isNaN(kcal) || kcal < 0 || isNaN(prot) || prot < 0) {
    alert("Informe valores válidos para calorias e proteínas.");
    return;
  }

  const newId = "custom_" + Date.now();
  const newFood = {
    id: newId,
    nome: name,
    categoria: category,
    tipo: tipo,
    porcaoReferencia: tipo === "unidade" ? 1 : 100,
    unidadeMedida: tipo === "unidade" ? "unid" : "g",
    calorias: Math.round(kcal),
    proteinas: Number(prot.toFixed(1)),
    padrao: false
  };

  appState.foods.push(newFood);
  syncPantryWithFoods();
  saveState();

  closeModal("modal-new-food");
  nameInput.value = "";
  kcalInput.value = "";
  protInput.value = "";

  populateFoodSelect(newId);
  renderPantry();
  renderShoppingList();
  alert(currentProfile === "her"
    ? `Alimento "${name}" cadastrado na sua base de calorias com sucesso!`
    : `Alimento "${name}" cadastrado e adicionado à despensa com sucesso!`);
}

// ==========================================================================
// METAS DIÁRIAS (EDIÇÃO)
// ==========================================================================

function openGoalsModal() {
  document.getElementById("input-goal-kcal").value = appState.goals.calories || 1850;
  document.getElementById("input-goal-prot").value = appState.goals.protein || 145;
  openModal("modal-goals");
}

function handleSaveGoals() {
  const kcal = parseInt(document.getElementById("input-goal-kcal").value, 10);
  const prot = parseFloat(document.getElementById("input-goal-prot").value);

  if (!kcal || kcal <= 0 || !prot || prot <= 0) {
    alert("Por favor, preencha metas válidas maiores que zero.");
    return;
  }

  appState.goals.calories = kcal;
  appState.goals.protein = prot;
  saveState();
  updateDashboard();
  closeModal("modal-goals");
}

// ==========================================================================
// BACKUP & RESTAURAÇÃO (JSON)
// ==========================================================================

function exportBackupJSON() {
  const payload = {
    profile: currentProfile,
    ...appState,
    workoutProgress: workoutProgressStore[currentProfile]
  };
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(payload, null, 2));
  const dateStr = new Date().toISOString().split("T")[0];
  const suffix = currentProfile === "her" ? "_ela" : "";
  const downloadAnchor = document.createElement("a");
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `nutricart_backup${suffix}_${dateStr}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function handleImportJSON(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const imported = JSON.parse(e.target.result);
      if (!imported || typeof imported !== "object") {
        throw new Error("Formato JSON inválido");
      }

      const activeName = profileMeta.names[currentProfile] || "Acesso Atual";
      if (confirm(`Importar este backup substituirá os dados de "${activeName}". Continuar?`)) {
        const baseFoods = getProfileBaseFoods(currentProfile);
        if (Array.isArray(imported.foods)) {
          imported.foods.forEach(f => {
            if (!baseFoods.some(b => b.id === f.id)) {
              baseFoods.push(f);
            }
          });
        }

        const defaults = getDefaultStateForProfile(currentProfile);
        appState = {
          goals: imported.goals || defaults.goals,
          foods: baseFoods,
          dailyLog: Array.isArray(imported.dailyLog) ? imported.dailyLog : [],
          pantry: Array.isArray(imported.pantry) ? imported.pantry : [],
          manualShoppingItems: Array.isArray(imported.manualShoppingItems) ? imported.manualShoppingItems : [],
          shoppingChecked: imported.shoppingChecked || {},
          shoppingCustomBuyQty: imported.shoppingCustomBuyQty || {},
          recipes: Array.isArray(imported.recipes) ? imported.recipes : getProfileBaseRecipes(currentProfile),
          bodyProfile: {
            heightCm: imported.bodyProfile?.heightCm ?? null,
            startWeight: imported.bodyProfile?.startWeight ?? null,
            goalWeight: imported.bodyProfile?.goalWeight ?? null,
            weightHistory: Array.isArray(imported.bodyProfile?.weightHistory) ? imported.bodyProfile.weightHistory : []
          }
        };

        if (imported.workoutProgress) {
          const defaultW = currentProfile === "her" ? "A1" : "A";
          workoutProgressStore[currentProfile] = {
            selectedWorkout: imported.workoutProgress.selectedWorkout || defaultW,
            completedSets: imported.workoutProgress.completedSets || {},
            weights: imported.workoutProgress.weights || {}
          };
          saveWorkoutProgressForProfile(currentProfile);
        }

        syncPantryWithFoods();
        syncRecipesWithInitial();
        saveState();
        populateFoodSelect();
        renderMeals();
        updateDashboard();
        renderPantry();
        renderShoppingList();
        renderRecipes();
        renderWorkout();
        renderBodyProfile();
        closeModal("modal-backup");
        alert("Backup restaurado com sucesso!");
      }
    } catch (err) {
      alert("Falha ao importar o arquivo: " + err.message);
    }
  };
  reader.readAsText(file);
}

function resetAllData() {
  const activeName = profileMeta.names[currentProfile] || "Acesso Atual";
  if (confirm(`ATENÇÃO: Isso apagará TODOS os dados, receitas, treino e histórico de "${activeName}", voltando ao estado original (o outro acesso permanece intacto). Tem certeza?`)) {
    const cfg = PROFILE_CONFIGS[currentProfile] || PROFILE_CONFIGS.me;
    localStorage.removeItem(cfg.storageKey);
    localStorage.removeItem(cfg.workoutStorageKey);
    loadState();
    loadWorkoutProgressForProfile(currentProfile);
    populateFoodSelect();
    renderMeals();
    updateDashboard();
    renderPantry();
    renderShoppingList();
    renderRecipes();
    renderWorkout();
    renderBodyProfile();
    closeModal("modal-backup");
    alert(`"${activeName}" restaurado para as configurações de fábrica.`);
  }
}

// ==========================================================================
// ABA 6: PERFIL CORPORAL (ALTURA, PESO INICIAL, PESO ATUAL & EVOLUÇÃO)
// ==========================================================================

function ensureBodyProfile() {
  if (!appState.bodyProfile || typeof appState.bodyProfile !== "object") {
    appState.bodyProfile = {
      heightCm: null,
      startWeight: null,
      goalWeight: null,
      weightHistory: []
    };
  }
  if (!Array.isArray(appState.bodyProfile.weightHistory)) {
    appState.bodyProfile.weightHistory = [];
  }
  return appState.bodyProfile;
}

function getSortedWeightHistoryAsc() {
  const bp = ensureBodyProfile();
  return [...bp.weightHistory].sort((a, b) => {
    const cmp = String(a.date).localeCompare(String(b.date));
    if (cmp !== 0) return cmp;
    return (a.createdAt || 0) - (b.createdAt || 0);
  });
}

function getLatestBodyWeight() {
  const bp = ensureBodyProfile();
  const sorted = getSortedWeightHistoryAsc();
  if (sorted.length > 0) {
    return Number(sorted[sorted.length - 1].weight);
  }
  if (typeof bp.startWeight === "number" && bp.startWeight > 0) {
    return bp.startWeight;
  }
  return null;
}

function formatBRDateFull(dateStr) {
  if (!dateStr || !dateStr.includes("-")) return dateStr || "";
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
}

function formatWeightKg(val) {
  return `${Number(val).toFixed(1).replace(".", ",")} kg`;
}

function getBmiClassification(bmi) {
  if (bmi < 18.5) return { label: "Abaixo", cls: "bmi-warn" };
  if (bmi < 25) return { label: "Normal", cls: "bmi-ok" };
  if (bmi < 30) return { label: "Sobrepeso", cls: "bmi-warn" };
  return { label: "Obesidade", cls: "bmi-alert" };
}

function updateDashboardBodySummary() {
  const summaryEl = document.getElementById("dashboard-body-summary");
  if (!summaryEl) return;

  const bp = ensureBodyProfile();
  const currentW = getLatestBodyWeight();
  const hasHeight = typeof bp.heightCm === "number" && bp.heightCm > 0;
  const hasWeight = typeof currentW === "number" && currentW > 0;

  if (!hasHeight && !hasWeight) {
    summaryEl.textContent = "📏 Configurar altura e peso inicial";
    return;
  }

  const parts = [];
  if (hasHeight) {
    parts.push(`📏 ${(bp.heightCm / 100).toFixed(2).replace(".", ",")} m`);
  }
  if (hasWeight) {
    let weightPart = `⚖️ ${formatWeightKg(currentW)}`;
    if (typeof bp.startWeight === "number" && bp.startWeight > 0) {
      const diff = Number((currentW - bp.startWeight).toFixed(1));
      if (diff !== 0) {
        const sign = diff > 0 ? "+" : "";
        weightPart += ` (${sign}${diff.toFixed(1).replace(".", ",")} kg)`;
      }
    }
    parts.push(weightPart);
  }

  summaryEl.textContent = parts.join(" · ");
}

function renderWeightChart(sortedAsc) {
  const box = document.getElementById("weight-chart-box");
  if (!box) return;

  if (!sortedAsc || sortedAsc.length < 2) {
    box.style.display = "none";
    box.innerHTML = "";
    return;
  }

  // Mostra até os últimos 12 registros para manter o gráfico limpo no celular
  const points = sortedAsc.slice(-12);
  const weights = points.map(p => Number(p.weight));
  const minW = Math.min(...weights);
  const maxW = Math.max(...weights);
  const padW = Math.max(0.5, (maxW - minW) * 0.25);
  const yMin = minW - padW;
  const yMax = maxW + padW;

  const width = 320;
  const height = 110;
  const padL = 34;
  const padR = 14;
  const padT = 14;
  const padB = 22;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const coords = points.map((p, idx) => {
    const x = padL + (points.length === 1 ? plotW / 2 : (idx / (points.length - 1)) * plotW);
    const ratio = (Number(p.weight) - yMin) / (yMax - yMin || 1);
    const y = padT + (1 - ratio) * plotH;
    return { x, y, weight: Number(p.weight), date: p.date };
  });

  const linePoints = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const areaPoints = `${padL},${padT + plotH} ${linePoints} ${coords[coords.length - 1].x.toFixed(1)},${padT + plotH}`;
  const accentStroke = currentProfile === "her" ? "#ec4899" : "#10b981";
  const accentFill = currentProfile === "her" ? "rgba(236, 72, 153, 0.16)" : "rgba(16, 185, 129, 0.16)";

  const firstDateLabel = points[0].date.slice(5).split("-").reverse().join("/");
  const lastDateLabel = points[points.length - 1].date.slice(5).split("-").reverse().join("/");

  box.style.display = "block";
  box.innerHTML = `
    <svg class="weight-chart-svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
      <line x1="${padL}" y1="${padT}" x2="${width - padR}" y2="${padT}" stroke="#243048" stroke-dasharray="3,3" stroke-width="1"/>
      <line x1="${padL}" y1="${padT + plotH}" x2="${width - padR}" y2="${padT + plotH}" stroke="#243048" stroke-width="1"/>
      <text x="${padL - 4}" y="${padT + 4}" fill="#94a3b8" font-size="9" text-anchor="end">${maxW.toFixed(1)}</text>
      <text x="${padL - 4}" y="${padT + plotH + 3}" fill="#94a3b8" font-size="9" text-anchor="end">${minW.toFixed(1)}</text>
      <polygon points="${areaPoints}" fill="${accentFill}" />
      <polyline points="${linePoints}" fill="none" stroke="${accentStroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      ${coords.map(c => `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3.5" fill="${accentStroke}" stroke="#0b0f19" stroke-width="1.5" />`).join("")}
      <text x="${padL}" y="${height - 4}" fill="#64748b" font-size="9" text-anchor="start">${firstDateLabel}</text>
      <text x="${width - padR}" y="${height - 4}" fill="#64748b" font-size="9" text-anchor="end">${lastDateLabel}</text>
    </svg>
  `;
}

function renderBodyProfile() {
  const bp = ensureBodyProfile();
  updateDashboardBodySummary();

  const titleEl = document.getElementById("body-profile-title");
  if (titleEl) {
    const pName = profileMeta.names[currentProfile] || PROFILE_CONFIGS[currentProfile].defaultName;
    titleEl.textContent = `📏 Medidas — ${pName}`;
  }

  const currentW = getLatestBodyWeight();

  const statHeight = document.getElementById("stat-height");
  const statStart = document.getElementById("stat-start-weight");
  const statCurrent = document.getElementById("stat-current-weight");
  const statDiff = document.getElementById("stat-weight-diff");

  if (statHeight) {
    statHeight.textContent = bp.heightCm ? `${(bp.heightCm / 100).toFixed(2).replace(".", ",")} m` : "--";
  }
  if (statStart) {
    statStart.textContent = bp.startWeight ? formatWeightKg(bp.startWeight) : "--";
  }
  if (statCurrent) {
    statCurrent.textContent = currentW ? formatWeightKg(currentW) : "--";
  }
  if (statDiff) {
    if (bp.startWeight && currentW) {
      const diff = Number((currentW - bp.startWeight).toFixed(1));
      const sign = diff > 0 ? "+" : "";
      statDiff.textContent = `${sign}${diff.toFixed(1).replace(".", ",")} kg`;
      statDiff.style.color = diff < 0 ? "var(--accent-prot)" : (diff > 0 ? "var(--accent-kcal)" : "var(--text-main)");
    } else {
      statDiff.textContent = "--";
      statDiff.style.color = "var(--text-main)";
    }
  }

  // IMC
  const bmiBadge = document.getElementById("body-bmi-badge");
  if (bmiBadge) {
    if (bp.heightCm && currentW) {
      const hM = bp.heightCm / 100;
      const bmi = currentW / (hM * hM);
      const info = getBmiClassification(bmi);
      bmiBadge.style.display = "inline-block";
      bmiBadge.className = `bmi-badge ${info.cls}`;
      bmiBadge.textContent = `IMC ${bmi.toFixed(1).replace(".", ",")} · ${info.label}`;
    } else {
      bmiBadge.style.display = "none";
    }
  }

  // Barra de Meta de Peso
  const goalWrap = document.getElementById("body-goal-bar-wrap");
  if (goalWrap) {
    if (bp.goalWeight && currentW && bp.startWeight && bp.startWeight !== bp.goalWeight) {
      goalWrap.style.display = "block";
      const totalToChange = Math.abs(bp.goalWeight - bp.startWeight);
      const losing = bp.goalWeight < bp.startWeight;
      const progressDone = losing ? (bp.startWeight - currentW) : (currentW - bp.startWeight);
      const pct = Math.min(100, Math.max(0, Math.round((progressDone / totalToChange) * 100)));
      const remaining = Number(Math.abs(currentW - bp.goalWeight).toFixed(1));
      const reached = losing ? currentW <= bp.goalWeight : currentW >= bp.goalWeight;

      document.getElementById("body-goal-label").textContent = `Meta: ${formatWeightKg(bp.goalWeight)}`;
      document.getElementById("body-goal-remaining").textContent = reached
        ? "🎉 Meta atingida!"
        : `Faltam ${remaining.toFixed(1).replace(".", ",")} kg (${pct}%)`;
      document.getElementById("body-goal-progress-bar").style.width = `${reached ? 100 : pct}%`;
    } else if (bp.goalWeight && currentW) {
      goalWrap.style.display = "block";
      const remaining = Number(Math.abs(currentW - bp.goalWeight).toFixed(1));
      document.getElementById("body-goal-label").textContent = `Meta: ${formatWeightKg(bp.goalWeight)}`;
      document.getElementById("body-goal-remaining").textContent = remaining === 0
        ? "🎉 Meta atingida!"
        : `Diferença: ${remaining.toFixed(1).replace(".", ",")} kg`;
      document.getElementById("body-goal-progress-bar").style.width = remaining === 0 ? "100%" : "0%";
    } else {
      goalWrap.style.display = "none";
    }
  }

  // Preenche inputs de medidas base
  const inH = document.getElementById("input-body-height");
  const inSW = document.getElementById("input-body-start-weight");
  const inGW = document.getElementById("input-body-goal-weight");
  const inDate = document.getElementById("input-weighin-date");

  if (inH && document.activeElement !== inH) inH.value = bp.heightCm ?? "";
  if (inSW && document.activeElement !== inSW) inSW.value = bp.startWeight ?? "";
  if (inGW && document.activeElement !== inGW) inGW.value = bp.goalWeight ?? "";
  if (inDate && !inDate.value) inDate.value = getTodayDateString();

  // Histórico de pesagens + Gráfico
  const sortedAsc = getSortedWeightHistoryAsc();
  renderWeightChart(sortedAsc);

  const countEl = document.getElementById("weight-history-count");
  if (countEl) {
    countEl.textContent = `${sortedAsc.length} ${sortedAsc.length === 1 ? "registro" : "registros"}`;
  }

  const listEl = document.getElementById("weight-history-list");
  if (!listEl) return;

  if (sortedAsc.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📈</div>
        <p>Nenhuma pesagem registrada ainda.</p>
        <p style="font-size: 0.8rem; margin-top: 4px;">Salve sua altura, peso inicial e acompanhe sua evolução por aqui!</p>
      </div>
    `;
    return;
  }

  // Monta variação em relação ao registro imediatamente anterior
  const enriched = sortedAsc.map((entry, idx) => {
    let delta = null;
    if (idx > 0) {
      delta = Number((Number(entry.weight) - Number(sortedAsc[idx - 1].weight)).toFixed(1));
    }
    return { ...entry, delta };
  }).reverse(); // Mais recente primeiro

  listEl.innerHTML = enriched.map(entry => {
    let diffHtml = "";
    if (entry.delta !== null) {
      const cls = entry.delta < 0 ? "diff-down" : (entry.delta > 0 ? "diff-up" : "diff-flat");
      const sign = entry.delta > 0 ? "+" : "";
      diffHtml = `<span class="weight-diff-pill ${cls}">${sign}${entry.delta.toFixed(1).replace(".", ",")} kg</span>`;
    }

    return `
      <div class="log-item">
        <div class="log-item-info">
          <div class="log-item-name">
            ⚖️ ${formatWeightKg(entry.weight)} ${diffHtml}
          </div>
          <div class="log-item-meta">
            <span>📅 ${formatBRDateFull(entry.date)}</span>
            ${entry.note ? `<span>📝 ${escapeHtml(entry.note)}</span>` : ""}
          </div>
        </div>
        <div class="log-item-right">
          <button class="btn-item-action btn-item-delete" onclick="removeWeightEntry('${entry.id}')" title="Excluir pesagem">✕</button>
        </div>
      </div>
    `;
  }).join("");
}

function handleSaveBodyBase() {
  const bp = ensureBodyProfile();
  const hVal = parseFloat(document.getElementById("input-body-height").value);
  const swVal = parseFloat(document.getElementById("input-body-start-weight").value);
  const gwVal = parseFloat(document.getElementById("input-body-goal-weight").value);

  if (!isNaN(hVal) && hVal > 0) {
    if (hVal < 100 || hVal > 250) {
      alert("Informe a altura em centímetros (ex: 165 ou 178).");
      return;
    }
    bp.heightCm = Math.round(hVal);
  } else {
    bp.heightCm = null;
  }

  if (!isNaN(swVal) && swVal > 0) {
    bp.startWeight = Number(swVal.toFixed(1));
    // Se ainda não existe histórico, registra automaticamente como primeira pesagem
    if (bp.weightHistory.length === 0) {
      bp.weightHistory.push({
        id: "w_" + Date.now(),
        date: getTodayDateString(),
        weight: bp.startWeight,
        note: "Peso inicial",
        createdAt: Date.now()
      });
    }
  } else {
    bp.startWeight = null;
  }

  bp.goalWeight = (!isNaN(gwVal) && gwVal > 0) ? Number(gwVal.toFixed(1)) : null;

  if (navigator.vibrate) navigator.vibrate(12);
  saveState();
  renderBodyProfile();
  alert("✅ Medidas iniciais salvas com sucesso!");
}

function handleSaveWeighIn() {
  const bp = ensureBodyProfile();
  const wInput = document.getElementById("input-weighin-weight");
  const dInput = document.getElementById("input-weighin-date");
  const nInput = document.getElementById("input-weighin-note");

  const weight = parseFloat(wInput.value);
  const date = (dInput.value || "").trim() || getTodayDateString();
  const note = (nInput.value || "").trim();

  if (isNaN(weight) || weight < 20 || weight > 350) {
    alert("Informe um peso válido em kg (ex: 78.5).");
    wInput.focus();
    return;
  }

  const roundedWeight = Number(weight.toFixed(1));

  // Se ainda não há peso inicial definido, define automaticamente com esta primeira pesagem
  if (!bp.startWeight) {
    bp.startWeight = roundedWeight;
  }

  bp.weightHistory.push({
    id: "w_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
    date: date,
    weight: roundedWeight,
    note: note,
    createdAt: Date.now()
  });

  if (navigator.vibrate) navigator.vibrate(15);
  saveState();

  wInput.value = "";
  nInput.value = "";
  dInput.value = getTodayDateString();
  renderBodyProfile();
}

window.removeWeightEntry = function(entryId) {
  const bp = ensureBodyProfile();
  if (confirm("Deseja remover esta pesagem do histórico?")) {
    bp.weightHistory = bp.weightHistory.filter(e => e.id !== entryId);
    saveState();
    renderBodyProfile();
  }
};

// ==========================================================================
// MODAIS & NAVEGAÇÃO ENTRE ABAS
// ==========================================================================

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add("active");
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove("active");
}

function activateTab(targetId) {
  const tabButtons = document.querySelectorAll(".nav-tab-btn");
  tabButtons.forEach(b => {
    b.classList.toggle("active", b.getAttribute("data-tab") === targetId);
  });

  document.querySelectorAll(".tab-pane").forEach(pane => {
    pane.classList.remove("active");
  });

  const targetPane = document.getElementById(targetId);
  if (targetPane) {
    targetPane.classList.add("active");
    if (targetId === "tab-diario") {
      renderMeals();
      updateDashboard();
    }
    if (targetId === "tab-despensa") renderPantry();
    if (targetId === "tab-compras") renderShoppingList();
    if (targetId === "tab-receitas") renderRecipes();
    if (targetId === "tab-treinos") renderWorkout();
    if (targetId === "tab-perfil") renderBodyProfile();
  }
}

function setupTabs() {
  const tabButtons = document.querySelectorAll(".nav-tab-btn");
  tabButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      if (navigator.vibrate) navigator.vibrate(10);
      activateTab(btn.getAttribute("data-tab"));
    });
  });
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ==========================================================================
// EVENT LISTENERS & INICIALIZAÇÃO GERAL
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
  loadProfileMeta();
  loadState();
  loadAllWorkoutProgress();
  updateProfileUI();
  setupTabs();
  updateDateDisplay();
  populateFoodSelect();
  renderMeals();
  updateDashboard();
  renderPantry();
  renderShoppingList();
  renderRecipes();
  renderWorkout();
  renderBodyProfile();

  // Atalho corporal no card Metas de Hoje -> abre a aba Perfil
  const btnDashBodyStrip = document.getElementById("btn-dashboard-body-strip");
  if (btnDashBodyStrip) {
    btnDashBodyStrip.addEventListener("click", () => {
      if (navigator.vibrate) navigator.vibrate(10);
      activateTab("tab-perfil");
    });
  }

  // Aba 6: Perfil Corporal (Medidas Iniciais & Pesagens)
  const btnSaveBodyBase = document.getElementById("btn-save-body-base");
  if (btnSaveBodyBase) btnSaveBodyBase.addEventListener("click", handleSaveBodyBase);

  const btnSaveWeighIn = document.getElementById("btn-save-weighin");
  if (btnSaveWeighIn) btnSaveWeighIn.addEventListener("click", handleSaveWeighIn);

  // Troca de Acesso / Perfis Separados
  const btnOpenProfiles = document.getElementById("btn-open-profile-switcher");
  if (btnOpenProfiles) btnOpenProfiles.addEventListener("click", openProfileSwitcherModal);

  document.querySelectorAll("[data-switch-profile]").forEach(btn => {
    btn.addEventListener("click", () => {
      switchAppProfile(btn.getAttribute("data-switch-profile"));
    });
  });

  const btnSaveNames = document.getElementById("btn-save-profile-names");
  if (btnSaveNames) btnSaveNames.addEventListener("click", handleSaveProfileNames);

  const btnCopyHerLink = document.getElementById("btn-copy-her-link");
  if (btnCopyHerLink) btnCopyHerLink.addEventListener("click", handleCopyHerDirectLink);

  // Navegação de Dias
  document.getElementById("btn-prev-day").addEventListener("click", () => changeDate(-1));
  document.getElementById("btn-next-day").addEventListener("click", () => changeDate(1));
  document.getElementById("btn-today").addEventListener("click", setDateToday);

  // Seleção de Refeição
  document.querySelectorAll(".meal-pill-btn[data-meal]").forEach(btn => {
    btn.addEventListener("click", () => {
      setMeal(btn.getAttribute("data-meal"));
    });
  });

  // Busca de Alimento na Balança
  document.getElementById("food-search-input").addEventListener("input", filterFoods);

  // Balança / Calculadora
  const foodSelect = document.getElementById("food-select");
  const qtyInput = document.getElementById("food-quantity");
  foodSelect.addEventListener("change", handleFoodSelectionChange);
  qtyInput.addEventListener("input", calculateScalePreview);

  document.getElementById("btn-add-to-daily-log").addEventListener("click", addFoodToDailyLog);
  document.getElementById("btn-reset-day").addEventListener("click", resetDailyLog);

  // Modal Edição de Peso
  document.getElementById("btn-save-edit-weight").addEventListener("click", handleSaveEditWeight);

  // Aba 2: Despensa
  document.getElementById("pantry-search-input").addEventListener("input", filterPantry);
  document.getElementById("btn-save-edit-pantry").addEventListener("click", handleSaveEditPantry);
  const btnAddToPantry = document.getElementById("btn-add-to-pantry");
  if (btnAddToPantry) btnAddToPantry.addEventListener("click", handleAddFoodToPantry);

  // Aba 3: Compras
  document.getElementById("btn-add-manual-item").addEventListener("click", addManualShoppingItem);
  document.getElementById("manual-item-name").addEventListener("keypress", e => {
    if (e.key === "Enter") addManualShoppingItem();
  });
  document.getElementById("btn-finalize-purchase").addEventListener("click", finalizePurchaseAndRestock);
  document.getElementById("btn-uncheck-all").addEventListener("click", uncheckAllShopping);

  // Aba 4: Receitas
  const setRecipeFilter = (filter, btnId) => {
    currentRecipeFilter = filter;
    document.querySelectorAll("[data-recipe-filter]").forEach(b => b.classList.remove("active"));
    document.getElementById(btnId).classList.add("active");
    renderRecipes();
  };

  document.getElementById("btn-recipe-filter-all").addEventListener("click", () => setRecipeFilter("all", "btn-recipe-filter-all"));
  document.getElementById("btn-recipe-filter-snack").addEventListener("click", () => setRecipeFilter("snack", "btn-recipe-filter-snack"));
  document.getElementById("btn-recipe-filter-main").addEventListener("click", () => setRecipeFilter("main", "btn-recipe-filter-main"));

  document.getElementById("btn-open-new-recipe-modal").addEventListener("click", openNewRecipeModal);
  document.getElementById("btn-add-recipe-ingredient-row").addEventListener("click", addRecipeIngredientRow);
  document.getElementById("btn-save-new-recipe").addEventListener("click", handleSaveNewRecipe);
  document.getElementById("btn-confirm-launch-recipe").addEventListener("click", handleConfirmLaunchRecipe);

  // Aba 5: Treinos (Reset e Mini Timer de Descanso — segue o Acesso Geral)
  const btnResetWorkout = document.getElementById("btn-reset-workout");
  if (btnResetWorkout) btnResetWorkout.addEventListener("click", resetCurrentWorkout);

  const btnTimer60 = document.getElementById("btn-timer-60");
  const btnTimer90 = document.getElementById("btn-timer-90");
  const btnTimerToggle = document.getElementById("btn-timer-toggle");
  const btnTimerStop = document.getElementById("btn-timer-stop");

  if (btnTimer60) btnTimer60.addEventListener("click", () => startRestTimer(60));
  if (btnTimer90) btnTimer90.addEventListener("click", () => startRestTimer(90));
  if (btnTimerToggle) btnTimerToggle.addEventListener("click", toggleRestTimer);
  if (btnTimerStop) btnTimerStop.addEventListener("click", stopRestTimer);

  // Modais - Metas
  document.getElementById("btn-open-goals-modal").addEventListener("click", openGoalsModal);
  document.getElementById("btn-save-goals").addEventListener("click", handleSaveGoals);

  // Modais - Novo Alimento
  const openNewFood = () => openModal("modal-new-food");
  document.getElementById("btn-open-new-food").addEventListener("click", openNewFood);
  document.getElementById("btn-add-food-shortcut").addEventListener("click", openNewFood);
  document.getElementById("btn-save-new-food").addEventListener("click", handleSaveNewFood);

  // Modais - Backup
  document.getElementById("btn-open-backup").addEventListener("click", () => openModal("modal-backup"));
  document.getElementById("btn-export-json").addEventListener("click", exportBackupJSON);
  document.getElementById("file-import-json").addEventListener("change", handleImportJSON);
  document.getElementById("btn-reset-all-data").addEventListener("click", resetAllData);

  // Fechamento de Modais
  document.querySelectorAll("[data-close]").forEach(el => {
    el.addEventListener("click", () => {
      const modalId = el.getAttribute("data-close");
      closeModal(modalId);
    });
  });

  document.querySelectorAll(".modal-overlay").forEach(overlay => {
    overlay.addEventListener("click", e => {
      if (e.target === overlay) {
        overlay.classList.remove("active");
      }
    });
  });
});
