(function () {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  // TODO: preencher com o WhatsApp real da TecnoGlass (formato 55DDDNUMERO, só dígitos)
  const PHONE_NUMBER = "";
  const SALES_EMAIL = "comercial@tecnoglassbrasil.com.br";
  const DEFAULT_WHATSAPP_MESSAGE =
    "Olá, equipe TecnoGlass. Gostaria de solicitar uma avaliação técnica para uma solução em PRFV para meu projeto.";

  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  function buildWhatsAppUrl(message) {
    return `https://wa.me/${PHONE_NUMBER}?text=${encodeURIComponent(message || DEFAULT_WHATSAPP_MESSAGE)}`;
  }

  function buildMailtoUrl(data) {
    const subject = "Solicitação de avaliação técnica - Site TecnoGlass";
    const body = buildLeadMessage(data);
    return `mailto:${SALES_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  if (PHONE_NUMBER) {
    $$(`a[href^="https://wa.me/${PHONE_NUMBER}"]`).forEach((link) => {
      if (!link.href.includes("?text=")) {
        link.href = buildWhatsAppUrl(DEFAULT_WHATSAPP_MESSAGE);
      }
    });
  }

  function trackSiteEvent(payload) {
    const endpoint = "/api/click-log.php";
    const body = JSON.stringify({
      page: window.location.pathname,
      timestamp: new Date().toISOString(),
      ...payload
    });

    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon(endpoint, new Blob([body], { type: "application/json" }));
        return;
      }

      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true
      }).catch(() => {});
    } catch (_) {
      // O rastreamento nunca deve bloquear o clique do usuário.
    }
  }

  function trackContactClick(link) {
    trackSiteEvent({
      event: "contact_click",
      channel: link.getAttribute("data-track-channel") || "",
      person: link.getAttribute("data-track-person") || "",
      location: link.getAttribute("data-track-location") || "",
      href: link.getAttribute("href") || ""
    });
  }

  function trackFormSubmit(data) {
    trackSiteEvent({
      event: "form_submit",
      channel: "form",
      person: "Comercial",
      location: "formulario",
      model: data.model || "",
      state: data.state || "",
      city: data.city || ""
    });
  }

  $$("[data-track-click]").forEach((link) => {
    link.addEventListener("click", () => trackContactClick(link));
  });

  const header = $("[data-header]");
  const contactSection = $("#contato");
  function updateHeaderState() {
    if (!header) return;
    const hasScrolled = window.scrollY > 8;
    header.classList.toggle("is-scrolled", hasScrolled);
    document.body.classList.toggle("has-scrolled", window.scrollY > 260);
  }
  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });

  if (contactSection && "IntersectionObserver" in window) {
    const contactObserver = new IntersectionObserver(
      ([entry]) => {
        document.body.classList.toggle("in-contact", entry.isIntersecting);
      },
      { threshold: 0.12 }
    );
    contactObserver.observe(contactSection);
  }

  const navToggle = $("#navToggle");
  const siteNav = $("#siteNav");

  function closeNav() {
    if (!navToggle || !siteNav) return;
    siteNav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = siteNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      document.body.classList.toggle("nav-open", isOpen);
    });

    $$("a", siteNav).forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("click", (event) => {
      if (!siteNav.classList.contains("open")) return;
      if (siteNav.contains(event.target) || navToggle.contains(event.target)) return;
      closeNav();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNav();
    });
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  $$(".section").forEach((section) => {
    $$(".reveal", section).forEach((el, index) => {
      el.style.setProperty("--reveal-delay", `${Math.min(index, 7) * 70}ms`);
    });
  });

  const heroRevealEls = $$(".hero .reveal");
  heroRevealEls.forEach((el) => el.classList.add("visible"));
  const revealEls = $$(".reveal").filter((el) => !el.closest(".hero"));

  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add("visible"));
  } else if ("IntersectionObserver" in window && revealEls.length) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  const modelSelect = $("#model");
  $$("[data-model-link]").forEach((link) => {
    link.addEventListener("click", () => {
      if (!modelSelect) return;
      const model = link.getAttribute("data-model-link") || "";
      const option = $$("option", modelSelect).find((item) => item.value === model);
      if (option) modelSelect.value = model;
    });
  });

  const sizeCatalogText = `
HJ 1.0	1,00	1,05	800	45K
HJ 0.8	1,00	1,30	1000	40K
Hm 1.1	1,20	1,00	1100	50K
HN 1.0	1,15	1,00	1350	60K
HJ 1.5	1,00	2,00	1500	50K
Hm 1.6	1,20	1,50	1600	70K
HJ 1.9	1,00	2,50	1900	80K
HD 2.0	1,60	1,05	2000	100K
HJ 1.5	1,00	2,60	2000	60K
HN 2.0	1,15	1,50	2000	80K
Hm 2.2	1,20	2,00	2200	85K
HJ 2.3	1,00	3,00	2300	110K
HF 2.6	1,85	1,00	2600	100K
HJ 2.7	1,00	3,50	2700	129K
HN 2.7	1,15	2,00	2700	90K
Hm 2.8	1,20	2,50	2800	95K
HA 3.0	2,00	1,05	3000	70K
HD 3.0	1,60	1,50	3000	130K
HJ 3.1	1,00	4,00	3100	155K
Hm 3.3	1,20	3,00	3300	106K
HN 3.3	1,15	2,50	3300	120K
Hm 3.9	1,20	3,50	3900	130K
HA 4.0	2,00	1,30	4000	90K
HD 4.0	1,60	2,00	4000	150K
HE 4.0	2,25	1,05	4000	90K
HN 4.0	1,15	3,00	4000	150K
Hm 4.5	1,20	4,00	4500	150K
HN 4.7	1,15	3,50	4700	170K
HA 5.0	2,00	1,50	5000	120K
HB 5.0	2,50	1,05	5000	110K
HD 5.0	1,60	2,50	5000	170K
HF 5.0	1,85	1,85	5000	180K
HN 5.4	1,15	4,00	5400	190K
HA 6.0	2,00	2,00	6000	150K
HB 6.0	2,50	1,25	6000	130K
HD 6.0	1,60	3,00	6000	200K
HE 6.0	2,25	1,50	6000	120K
HH 6.0	2,75	1,05	6000	140K
HA 7.0	2,00	2,30	7000	180K
HC 7.0	3,00	1,05	7000	180K
HD 7.0	1,60	3,50	7000	230K
HB 7.3	2,50	1,50	7300	150K
HF 7.5	1,85	2,78	7500	220K
HA 8.0	2,00	2,60	8000	200K
HD 8.0	1,60	4,00	8000	260K
HE 8.0	2,25	2,00	8000	150K
HH 8.0	2,75	1,30	8000	180K
HG 8.5	3,30	1,05	8500	210K
HA 9.0	2,00	3,00	9000	220K
HC 9.0	3,00	1,30	9000	210K
HD 9.0	1,60	4,50	9000	290K
HH 9.0	2,75	1,53	9000	210K
HA 10	2,00	3,30	10000	250K
HB 10	2,50	2,05	10000	160K
HC 10	3,00	1,50	10000	240K
HD 10	1,60	5,00	10000	310K
HE 10	2,25	2,50	10000	180K
HF 10	1,85	3,70	10000	250K
HG 10	3,30	1,25	10000	250K
HI 10	3,60	1,00	10000	230K
HB 11	2,50	2,25	11000	200K
HA 12	2,00	4,00	12000	280K
HB 12	2,50	2,50	12000	250K
HD 12	1,60	6,00	12000	360K
HE 12	2,25	3,00	12000	200K
HH 12	2,75	2,05	12000	250K
HG 13	3,30	1,53	13000	280K
HI 13	3,60	1,30	13000	290K
HA 14	2,00	4,50	14000	300K
HC 14	3,00	2,05	14000	280K
HD 14	1,60	7,00	14000	430K
HE 14	2,25	3,50	14000	220K
HH 14	2,75	2,33	14000	280K
HA 15	2,00	5,00	15000	320K
HB 15	2,50	3,05	15000	280K
HF 15	1,85	5,55	15000	400K
HH 15	2,75	2,53	15000	320K
HI 15	3,60	1,50	15000	330K
HB 16	2,50	3,25	16000	320K
HC 16	3,00	2,30	16000	320K
HE 16	2,25	4,00	16000	250K
HA 17	2,00	5,50	17000	350K
HB 17	2,50	3,50	17000	380K
HC 17	3,00	2,50	17000	340K
HG 17	3,30	2,05	17000	330K
HA 18	2,00	6,00	18000	400K
HE 18	2,25	4,50	18000	280K
HH 18	2,75	3,05	18000	350K
HA 20	2,00	6,50	20000	450K
HB 20	2,50	4,05	20000	420K
HE 20	2,25	5,00	20000	300K
HF 20	1,85	7,40	20000	550K
HG 20	3,30	2,34	20000	400K
HI 20	3,60	2,00	20000	380K
HA 21	2,00	7,00	21000	500K
HC 21	3,00	3,05	21000	480K
HG 21	3,30	2,50	21000	450K
HH 21	2,75	3,33	21000	420K
HB 22	2,50	4,50	22000	450K
HE 22	2,25	5,50	22000	320K
HC 23	3,00	3,30	23000	510K
HI 23	3,60	2,30	23000	450K
HA 24	2,00	8,00	24000	600K
HE 24	2,25	6,00	24000	350K
HH 24	2,75	4,05	24000	480K
HB 25	2,50	5,05	25000	520K
HC 25	3,00	3,55	25000	560K
HI 25	3,60	2,50	25000	480K
HE 26	2,25	6,50	26000	400K
HG 26	3,30	3,05	26000	500K
HB 27	2,50	5,50	27000	550K
HH 27	2,75	4,53	27000	510K
HC 28	3,00	4,05	28000	600K
HE 28	2,25	7,00	28000	450K
HG 28	3,30	3,25	28000	560K
HB 30	2,50	6,05	30000	600K
HG 30	3,30	3,53	30000	600K
HH 30	2,75	5,05	30000	540K
HI 30	3,60	3,00	30000	540K
HB 32	2,50	6,50	32000	620K
HC 32	3,00	4,55	32000	630K
HE 30	2,25	8,00	32000	500K
HH 33	2,75	5,53	33000	580K
HI 33	3,60	3,30	33000	580K
HB 35	2,50	7,00	35000	650K
HC 35	3,00	5,05	35000	750K
HG 35	3,30	4,10	35000	680K
HI 35	3,60	3,50	35000	620K
HH 36	2,75	6,05	36000	650K
HG 38.5	3,30	4,55	38500	750K
HC 39	3,00	5,55	39000	800K
HH 39	2,75	6,53	39000	700K
HB 40	2,50	8,00	40000	700K
HI 40	3,60	4,00	40000	700K
HH 42	2,75	7,05	42000	730K
HC 43	3,00	6,05	43000	850K
HG 43	3,30	5,05	43000	850K
HI 45	3,60	4,50	45000	780K
HG 47	3,30	5,50	47000	980K
HH 48	2,75	8,05	48000	850K
HI 50	3,60	5,00	50000	890K
HG 52	3,30	6,10	52000	1120K
HG 55	3,30	6,50	55000	1250K
HI 55	3,60	5,50	55000	1100K
HG 60	3,30	7,00	60000	1400K
HI 60	3,60	6,00	60000	1200K
HI 65	3,60	6,50	65000	1400K
HG 68.5	3,30	8,00	68500	1750K
HI 70	3,60	7,00	70000	1600K
HI 80	3,60	8,00	80000	1750K
HI 90	3,60	9,00	90000	1950K
HI 100	3,60	10,00	100000	2200K
`.trim();

  function parseCatalogDecimal(value) {
    const text = String(value || "").trim().replace(/\s/g, "");
    if (!text) return NaN;
    const normalized = text.includes(",") ? text.replace(/\./g, "").replace(",", ".") : text;
    const number = Number(normalized);
    return Number.isFinite(number) ? number : NaN;
  }

  function parseCatalogLiters(value) {
    const digits = String(value || "").replace(/\D/g, "");
    if (!digits) return NaN;
    const number = Number(digits);
    return Number.isFinite(number) ? number : NaN;
  }

  const sizeCatalog = sizeCatalogText
    .split(/\r?\n/)
    .map((line) => {
      const [modelo, diametro, altura, litros, peso] = line.split("\t").map((item) => item.trim());
      return {
        modelo,
        diametro: parseCatalogDecimal(diametro),
        altura: parseCatalogDecimal(altura),
        litros: parseCatalogLiters(litros),
        peso: peso || "-"
      };
    })
    .filter(
      (item) =>
        item.modelo &&
        Number.isFinite(item.diametro) &&
        Number.isFinite(item.altura) &&
        Number.isFinite(item.litros)
    )
    .sort((a, b) => a.litros - b.litros || a.diametro - b.diametro || a.altura - b.altura);

  function escapeHtml(value) {
    const chars = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };
    return String(value).replace(/[&<>"']/g, (char) => chars[char]);
  }

  function formatDecimal(value, options = {}) {
    return value.toLocaleString("pt-BR", {
      minimumFractionDigits: options.minimumFractionDigits ?? 2,
      maximumFractionDigits: options.maximumFractionDigits ?? 2
    });
  }

  function formatLiters(value) {
    return value.toLocaleString("pt-BR", { maximumFractionDigits: 0 });
  }

  function formatM3(liters) {
    return `${(liters / 1000).toLocaleString("pt-BR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    })} m³`;
  }

  const sizeTableBody = $("#sizeTableBody");
  const sizeTableCount = $("#sizeTableCount");

  if (sizeTableBody) {
    sizeTableBody.innerHTML = sizeCatalog
      .map(
        (item) => `
          <tr>
            <td data-label="Modelo">${escapeHtml(item.modelo)}</td>
            <td data-label="Capacidade">${formatM3(item.litros)}</td>
            <td data-label="Volume">${formatLiters(item.litros)} L</td>
            <td data-label="Diâmetro">${formatDecimal(item.diametro)} m</td>
            <td data-label="Altura">${formatDecimal(item.altura)} m</td>
            <td data-label="Peso">${escapeHtml(item.peso)}</td>
          </tr>
        `
      )
      .join("");
  }

  if (sizeTableCount) sizeTableCount.textContent = String(sizeCatalog.length);

  const calcDiametro = $("#calcDiametro");
  const calcAltura = $("#calcAltura");
  const calcVolume = $("#calcVolume");
  const calcButton = $("#calcButton");
  const clearCalcButton = $("#clearCalcButton");
  const calcStatus = $("#calcStatus");
  const calcModelResult = $("#calcModelResult");
  let calcManualFields = [];
  let calcAutoField = null;

  function updateCalcMessage(message, html = "") {
    if (calcStatus) calcStatus.innerHTML = message;
    if (calcModelResult) calcModelResult.innerHTML = html;
  }

  function getCalculatorValues() {
    return {
      diametro: parseCatalogDecimal(calcDiametro?.value),
      altura: parseCatalogDecimal(calcAltura?.value),
      litros: parseCatalogLiters(calcVolume?.value)
    };
  }

  function getFilledCalculatorCount() {
    const { diametro, altura, litros } = getCalculatorValues();
    return [diametro, altura, litros].filter(Number.isFinite).length;
  }

  function getCalculatorFieldKey(fieldId = "") {
    const fieldMap = {
      calcDiametro: "diametro",
      calcAltura: "altura",
      calcVolume: "volume"
    };
    return fieldMap[fieldId] || "";
  }

  function rememberCalculatorField(fieldId = "") {
    const key = getCalculatorFieldKey(fieldId);
    if (!key) return;
    calcManualFields = calcManualFields.filter((field) => field !== key);
    calcManualFields.push(key);
    calcManualFields = calcManualFields.slice(-2);
  }

  function getPreferredMissingCalculatorField() {
    if (calcManualFields.length === 2) {
      return ["diametro", "altura", "volume"].find((field) => !calcManualFields.includes(field)) || "";
    }
    return calcAutoField || "";
  }

  function setCalculatorLoading(isLoading) {
    if (!calcButton) return;
    calcButton.disabled = isLoading;
    calcButton.textContent = isLoading ? "Calculando..." : "Calcular";
  }

  async function calculateSize(editedFieldId = "") {
    if (!calcDiametro || !calcAltura || !calcVolume) return;

    if (editedFieldId) rememberCalculatorField(editedFieldId);

    const { diametro, altura, litros } = getCalculatorValues();
    const filledCount = getFilledCalculatorCount();

    if (filledCount < 2) {
      updateCalcMessage("Preencha duas informações para calcular a terceira.");
      return;
    }

    updateCalcMessage("Consultando tabela técnica da TecnoGlass...");
    setCalculatorLoading(true);

    try {
      const response = await fetch("/api/calculadora.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          diametro: calcDiametro.value.trim(),
          altura: calcAltura.value.trim(),
          volume: calcVolume.value.trim(),
          preferredMissing: filledCount === 3 ? getPreferredMissingCalculatorField() : ""
        })
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        throw new Error(data.message || "Não foi possível calcular agora.");
      }

      calcDiametro.value = formatDecimal(data.diametro);
      calcAltura.value = formatDecimal(data.altura);
      calcVolume.value = formatLiters(Math.round(data.litros));
      calcAutoField = data.calculated || calcAutoField;

      const summary =
        data.source === "catalog"
          ? `Resultado pela tabela TecnoGlass: <strong>${formatDecimal(data.diametro)} m</strong> de diâmetro, <strong>${formatDecimal(
              data.altura
            )} m</strong> de altura e <strong>${formatLiters(Math.round(data.litros))} L</strong>.`
          : `Cálculo geométrico aproximado: <strong>${formatDecimal(data.diametro)} m</strong> de diâmetro, <strong>${formatDecimal(
              data.altura
            )} m</strong> de altura e <strong>${formatLiters(Math.round(data.litros))} L</strong>.`;

      if (data.item) {
        updateCalcMessage(
          summary,
          `<div class="calc-match">Modelo padrão encontrado: <strong>${escapeHtml(data.item.modelo)}</strong> (${formatM3(
            data.item.litros
          )} / ${formatLiters(data.item.litros)} L). Peso: ${escapeHtml(data.item.peso)}.</div>`
        );
        return;
      }

      updateCalcMessage(
        summary,
        '<div class="calc-match warn"><strong>Modelo personalizado.</strong> Não encontramos um modelo padrão para essas dimensões. Sem problemas, fabricamos reservatórios de acordo com o diâmetro, altura e necessidade do seu projeto.</div>'
      );
    } catch (error) {
      updateCalcMessage(
        "Não foi possível consultar a calculadora no servidor agora.",
        '<div class="calc-match warn">Verifique se o arquivo <strong>/api/calculadora.php</strong> foi enviado para a hospedagem e tente novamente.</div>'
      );
      console.error("Falha na calculadora TecnoGlass:", error);
    } finally {
      setCalculatorLoading(false);
    }
  }

  function clearCalculator() {
    if (calcDiametro) calcDiametro.value = "";
    if (calcAltura) calcAltura.value = "";
    if (calcVolume) calcVolume.value = "";
    calcAutoField = null;
    calcManualFields = [];
    updateCalcMessage("Preencha duas informações para calcular a terceira.");
  }

  let calcTimer = null;
  [calcDiametro, calcAltura, calcVolume].filter(Boolean).forEach((field) => {
    field.addEventListener("input", () => {
      rememberCalculatorField(field.id);
      window.clearTimeout(calcTimer);
      calcTimer = window.setTimeout(() => {
        if (getFilledCalculatorCount() >= 2) calculateSize(field.id);
        else updateCalcMessage("Preencha duas informações para calcular a terceira.");
      }, 180);
    });

    field.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      calculateSize(field.id);
    });
  });

  calcButton?.addEventListener("click", () => calculateSize());
  clearCalcButton?.addEventListener("click", clearCalculator);

  const gallery = $("#gallery");
  const filterButtons = $$(".filter-btn");
  const modal = $("#modal");
  const modalImg = $("#modalImg");
  const modalTitle = $("#modalTitle");
  const modalClose = $("#modalClose");
  const modalPrev = $("#modalPrev");
  const modalNext = $("#modalNext");
  const modalBackdrop = $("[data-modal-close]");
  let projectButtons = [];
  let visibleProjects = [];
  let currentProjectIndex = 0;
  let lastFocusedElement = null;

  function syncVisibleProjects() {
    projectButtons = $$(".project-card", gallery);
    visibleProjects = projectButtons.filter((button) => !button.classList.contains("is-hidden"));
  }

  function setActiveFilter(filter) {
    if (!gallery) return;

    filterButtons.forEach((button) => {
      button.classList.toggle("is-active", button.dataset.filter === filter);
    });

    $$(".project-card", gallery).forEach((card) => {
      const shouldShow = filter === "todos" || card.dataset.category === filter;
      card.classList.toggle("is-hidden", !shouldShow);
    });

    syncVisibleProjects();
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => setActiveFilter(button.dataset.filter || "todos"));
  });

  function updateModal() {
    const current = visibleProjects[currentProjectIndex];
    if (!current || !modalImg || !modalTitle) return;

    const img = $("img", current);
    const src = current.dataset.full || (img ? img.src : "");
    const title = current.dataset.title || (img ? img.alt : "Projeto TecnoGlass");

    modalImg.src = src;
    modalImg.alt = title;
    modalTitle.textContent = title;
  }

  function openModal(index) {
    if (!modal || !modalImg || !visibleProjects.length) return;
    currentProjectIndex = index;
    lastFocusedElement = document.activeElement;
    updateModal();
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    if (modalClose) modalClose.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (modalImg) modalImg.removeAttribute("src");
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function showProject(direction) {
    if (!visibleProjects.length) return;
    currentProjectIndex = (currentProjectIndex + direction + visibleProjects.length) % visibleProjects.length;
    updateModal();
  }

  if (gallery && modal && modalImg && modalClose && modalPrev && modalNext) {
    syncVisibleProjects();

    gallery.addEventListener("click", (event) => {
      const card = event.target.closest(".project-card");
      if (!card) return;
      syncVisibleProjects();
      const index = visibleProjects.indexOf(card);
      if (index >= 0) openModal(index);
    });

    modalClose.addEventListener("click", closeModal);
    modalBackdrop?.addEventListener("click", closeModal);
    modalPrev.addEventListener("click", () => showProject(-1));
    modalNext.addEventListener("click", () => showProject(1));

    document.addEventListener("keydown", (event) => {
      if (modal.getAttribute("aria-hidden") !== "false") return;

      if (event.key === "Escape") closeModal();
      if (event.key === "ArrowLeft") showProject(-1);
      if (event.key === "ArrowRight") showProject(1);

      if (event.key === "Tab") {
        const focusable = $$(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
          modal
        ).filter((el) => !el.hasAttribute("disabled"));

        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  const form = $("#contact-form");
  const statusEl = $("#form-status");
  const submitBtn = $("#submit-btn");
  const crmEndpointEl = $("#crmEndpoint");
  const emailFallback = $("#emailFallback");
  const phoneInput = $("#phone");

  function onlyDigits(value) {
    return (value || "").replace(/\D/g, "");
  }

  function formatBrazilPhone(value) {
    const digits = onlyDigits(value).slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  if (phoneInput) {
    phoneInput.addEventListener("input", () => {
      const positionFromEnd = phoneInput.value.length - phoneInput.selectionStart;
      phoneInput.value = formatBrazilPhone(phoneInput.value);
      const nextPosition = Math.max(0, phoneInput.value.length - positionFromEnd);
      phoneInput.setSelectionRange(nextPosition, nextPosition);
    });
  }

  function setStatus(type, message) {
    if (!statusEl) return;
    statusEl.classList.remove("ok", "err");
    if (type) statusEl.classList.add(type);
    statusEl.textContent = message || "";
  }

  function clearFieldErrors() {
    if (!form) return;
    $$("input, select, textarea", form).forEach((field) => {
      field.classList.remove("field-error");
      field.removeAttribute("aria-invalid");
    });
  }

  function markFieldError(field) {
    field.classList.add("field-error");
    field.setAttribute("aria-invalid", "true");
  }

  function validateForm() {
    if (!form) return false;
    clearFieldErrors();

    const requiredFields = $$("[required]", form);
    const invalid = [];

    requiredFields.forEach((field) => {
      if (!field.value.trim()) invalid.push(field);
    });

    const email = $("#email");
    if (email && email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      invalid.push(email);
    }

    const phone = $("#phone");
    if (phone && onlyDigits(phone.value).length < 10) {
      invalid.push(phone);
    }

    if (invalid.length) {
      invalid.forEach(markFieldError);
      invalid[0].focus();
      setStatus("err", "Revise os campos destacados antes de enviar.");
      return false;
    }

    return true;
  }

  function formDataToObject(fd) {
    return Object.fromEntries(Array.from(fd.entries()).map(([key, value]) => [key, String(value).trim()]));
  }

  function buildLeadMessage(data) {
    const stamp = new Date().toLocaleString("pt-BR", {
      dateStyle: "short",
      timeStyle: "short"
    });

    return [
      "Nova avaliação técnica pelo site TecnoGlass",
      `Data: ${stamp}`,
      "",
      `Nome: ${data.name || "-"}`,
      `Empresa: ${data.empresa || "-"}`,
      `E-mail: ${data.email || "-"}`,
      `WhatsApp/telefone: ${data.phone || "-"}`,
      `Estado: ${data.state || "-"}`,
      `Cidade: ${data.city || "-"}`,
      `Modelo de interesse: ${data.model || "-"}`,
      `Capacidade/volume: ${data.volume || "-"}`,
      `Aplicação: ${data.application || "-"}`,
      "",
      "Mensagem:",
      data.message || "-",
      "",
      "Enviado via site tecnoglassbrasil.com.br"
    ].join("\n");
  }

  function setSubmitLoading(isLoading) {
    if (!submitBtn) return;
    submitBtn.disabled = isLoading;
    const label = $("span", submitBtn);
    if (label) label.textContent = isLoading ? "Enviando solicitação..." : "Enviar solicitação para o comercial";
  }

  if (form) {
    form.addEventListener("input", (event) => {
      const field = event.target;
      if (!field.matches("input, select, textarea")) return;
      field.classList.remove("field-error");
      field.removeAttribute("aria-invalid");
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (emailFallback) {
        emailFallback.classList.add("hidden");
        emailFallback.removeAttribute("href");
      }

      if (!validateForm()) return;

      const endpoint = crmEndpointEl ? crmEndpointEl.value.trim() : "";
      if (!endpoint || !endpoint.includes("/exec")) {
        setStatus("err", "Endpoint do CRM inválido. Verifique a URL do Google Apps Script.");
        return;
      }

      const fd = new FormData(form);

      if ((fd.get("company") || "").toString().trim() !== "") {
        setStatus("ok", "Solicitação registrada.");
        form.reset();
        return;
      }

      fd.append("submittedAt", new Date().toISOString());
      const payload = formDataToObject(fd);
      const emailUrl = buildMailtoUrl(payload);

      setStatus("", "Enviando sua solicitação para a equipe comercial...");
      setSubmitLoading(true);

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          body: fd,
          headers: { Accept: "application/json" }
        });

        const responseText = await response.text();
        let json = null;
        try {
          json = JSON.parse(responseText);
        } catch (_) {
          json = null;
        }

        if (!response.ok || !json || json.ok !== true) {
          const message = json && json.error ? json.error : responseText || "Não foi possível registrar no CRM.";
          throw new Error(message);
        }

        setStatus("ok", "Solicitação enviada. A equipe comercial da TecnoGlass retornará pelos dados informados.");
        trackFormSubmit(payload);

        form.reset();
      } catch (error) {
        setStatus(
          "err",
          "Não foi possível enviar pelo formulário agora. Use o botão abaixo para enviar a solicitação por e-mail."
        );
        if (emailFallback) {
          emailFallback.href = emailUrl;
          emailFallback.classList.remove("hidden");
        }
        console.error("Falha ao enviar formulário TecnoGlass:", error);
      } finally {
        setSubmitLoading(false);
      }
    });
  }
})();
