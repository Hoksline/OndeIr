const API_BASE_URL = "http://localhost:3001";

const state = {
  quem: "Casal",
  local: "Comer",
  valor: "$$$"
};

let activeRole = null;

const filterView = document.getElementById("filterView");
const resultView = document.getElementById("resultView");
const routeModal = document.getElementById("routeModal");

// Marca os botões iniciais conforme o state
function syncInitialActiveButtons() {
  document.querySelectorAll(".card[data-group]").forEach((card) => {
    const group = card.dataset.group;
    const buttons = card.querySelectorAll(".option-btn");
    buttons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.value === state[group]);
    });
  });
}

syncInitialActiveButtons();

// Seleção dos botões de filtro
document.querySelectorAll(".card[data-group]").forEach((card) => {
  const group = card.dataset.group;
  const buttons = card.querySelectorAll(".option-btn");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const alreadyActive = btn.classList.contains("active");
      buttons.forEach((b) => b.classList.remove("active"));

      if (!alreadyActive) {
        btn.classList.add("active");
        state[group] = btn.dataset.value;
      } else {
        state[group] = null;
      }
    });
  });
});

async function buscarRoleNoBackend(excluirId = null) {
  const params = new URLSearchParams();
  params.set("categoria", state.quem || "Casal");
  params.set("tipo", state.local || "Comer");
  if (state.valor) params.set("valor", state.valor);
  if (excluirId) params.set("excluirId", String(excluirId));

  const response = await fetch(`${API_BASE_URL}/api/role?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`Erro HTTP: ${response.status}`);
  }
  return await response.json();
}

function renderRole(role) {
  if (!role || role.mensagem) {
    alert(role?.mensagem || "Nenhum lugar encontrado. Tente outros filtros.");
    return;
  }

  activeRole = role;

  document.getElementById("resultImage").src = role.imagem;
  document.getElementById("resultImage").alt = role.nome;
  document.getElementById("resultTitle").textContent = role.nome;
  document.getElementById("resultRating").textContent = `★ ${role.avaliacao || "4.8"}`;
  document.getElementById("resultDistance").textContent = `📍 ${role.distancia || "1,5 km"}`;
  document.getElementById("resultDesc").textContent = role.descricao;

  const tagQuem = state.quem || role.categoria;
  const tagLocal = state.local && state.local !== "Qualquer um" ? state.local : role.tipo;
  const tagValor = state.valor || role.valor || "$$$";

  document.getElementById("resultTagsLine").textContent =
    `• ${tagQuem} • ${tagLocal} • ${tagValor}`;

  const labelTipo = role.tipo
    ? role.tipo.charAt(0).toUpperCase() + role.tipo.slice(1)
    : "Local";
  document.getElementById("featCategory").textContent = `🍽️ ${labelTipo}`;
  document.getElementById("featVibe").textContent = `🔥 ${role.ambiente || "Ambiente agradável"}`;
  document.getElementById("featHours").textContent = `🕒 ${role.horario || "Aberto hoje"}`;

  const btnFav = document.getElementById("btnFavorite");
  btnFav.classList.remove("is-fav");
  btnFav.setAttribute("aria-pressed", "false");
}

document.getElementById("btnRole").addEventListener("click", async () => {
  const btn = document.getElementById("btnRole");
  btn.disabled = true;

  try {
    const role = await buscarRoleNoBackend();
    if (!role || role.mensagem) {
      alert(role?.mensagem || "Nenhum lugar encontrado.");
      return;
    }
    renderRole(role);
    filterView.classList.add("hidden");
    resultView.classList.remove("hidden");
  } catch (err) {
    console.error(err);
    alert("Não consegui falar com o backend em http://localhost:3001. Verifique se ele está rodando.");
  } finally {
    btn.disabled = false;
  }
});

document.getElementById("btnOutroRole").addEventListener("click", async () => {
  const btn = document.getElementById("btnOutroRole");
  btn.disabled = true;

  try {
    const role = await buscarRoleNoBackend(activeRole?.id);
    renderRole(role);
  } catch (err) {
    console.error(err);
    alert("Erro ao buscar outro rolê.");
  } finally {
    btn.disabled = false;
  }
});

document.getElementById("btnVoltarFiltros").addEventListener("click", () => {
  resultView.classList.add("hidden");
  filterView.classList.remove("hidden");
});

document.getElementById("btnFavorite").addEventListener("click", (e) => {
  const btn = e.currentTarget;
  const fav = btn.classList.toggle("is-fav");
  btn.setAttribute("aria-pressed", String(fav));
});

// Modal "Como chegar"
const btnComoChegar = document.getElementById("btnComoChegar");
const closeModal = document.getElementById("closeModal");
const btnCopyAddress = document.getElementById("btnCopyAddress");

btnComoChegar.addEventListener("click", () => {
  if (!activeRole) return;

  const endereco = activeRole.endereco || activeRole.nome;
  document.getElementById("modalPlaceName").textContent = activeRole.nome;
  document.getElementById("modalAddress").textContent = endereco;
  document.getElementById("modalDistance").textContent = activeRole.distancia || "1,5 km";
  document.getElementById("modalEta").textContent = activeRole.tempoChegada || "7 min de carro";

  const query = encodeURIComponent(`${activeRole.nome}, ${endereco}`);
  document.getElementById("modalMapsLink").href =
    `https://www.google.com/maps/search/?api=1&query=${query}`;

  btnCopyAddress.textContent = "Copiar endereço";
  routeModal.classList.remove("hidden");
});

closeModal.addEventListener("click", () => {
  routeModal.classList.add("hidden");
});

routeModal.addEventListener("click", (e) => {
  if (e.target === routeModal) {
    routeModal.classList.add("hidden");
  }
});

btnCopyAddress.addEventListener("click", async () => {
  if (!activeRole) return;
  const endereco = activeRole.endereco || activeRole.nome;
  try {
    await navigator.clipboard.writeText(endereco);
    btnCopyAddress.textContent = "Endereço copiado!";
  } catch {
    btnCopyAddress.textContent = endereco;
  }
});

// Alternar entre modo escuro (inicial) e modo claro
const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", () => {
  const isDark = themeToggle.classList.toggle("is-dark");
  document.body.classList.toggle("light-mode", !isDark);
  themeToggle.setAttribute("aria-pressed", String(!isDark));
});