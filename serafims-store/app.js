/**
 * ============================================================================
 * SERAFIM STORE — LÓGICA DA LOJA (FILTROS, CARDS, MODAL E FORMULÁRIOS)
 * ============================================================================
 */

(function () {
  "use strict";

  const productGrid = document.getElementById("productGrid");
  const productCount = document.getElementById("productCount");
  const filterBar = document.getElementById("filterBar");

  // Modal de Encomenda
  const orderModal = document.getElementById("orderModal");
  const modalClose = document.getElementById("modalClose");
  const modalProductName = document.getElementById("modalProductName");
  const modalProductPrice = document.getElementById("modalProductPrice");
  const modalDeliveryTime = document.getElementById("modalDeliveryTime");
  const modalMessagePreview = document.getElementById("modalMessagePreview");
  const modalIgBtn = document.getElementById("modalIgBtn");

  // Lightbox (Imagem Ampliada)
  const lightboxModal = document.getElementById("lightboxModal");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxPrice = document.getElementById("lightboxPrice");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const lightboxCategory = document.getElementById("lightboxCategory");
  const lightboxStock = document.getElementById("lightboxStock");
  const lightboxDesc = document.getElementById("lightboxDesc");
  const lightboxThumbs = document.getElementById("lightboxThumbs");
  const lightboxActionBtn = document.getElementById("lightboxActionBtn");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  let lightboxState = { gallery: [], index: 0, product: null };

  // Menu mobile
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");

  let activeCategory = "Todos";

  function getActiveConfig() {
    if (typeof SerafimStore !== "undefined") return SerafimStore.getConfig();
    return typeof STORE_CONFIG !== "undefined" ? STORE_CONFIG : {};
  }

  function getActiveProducts() {
    if (typeof SerafimStore !== "undefined") return SerafimStore.getProducts();
    return typeof PRODUCTS !== "undefined" ? PRODUCTS : [];
  }

  // Preenche links de contato a partir de STORE_CONFIG
  function hydrateStoreConfig() {
    const cfg = getActiveConfig();
    if (!cfg || !cfg.instagramUrl) return;

    const igLink = document.getElementById("contactIgLink");
    const igText = document.getElementById("contactIgText");
    const waLink = document.getElementById("contactWaLink");
    const waText = document.getElementById("contactWaText");
    const emailLink = document.getElementById("contactEmailLink");
    const emailText = document.getElementById("contactEmailText");

    if (igLink) igLink.href = cfg.instagramUrl;
    if (igText) igText.textContent = cfg.instagramHandle;

    if (waLink) {
      waLink.href = `https://wa.me/${cfg.whatsappNumber}`;
    }
    if (waText) waText.textContent = cfg.whatsappDisplay;

    if (emailLink) emailLink.href = `mailto:${cfg.email}`;
    if (emailText) emailText.textContent = cfg.email;

    const yearEl = document.getElementById("currentYear");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  // SVG discreto para produtos sem imagem anexada ainda
  function createPlaceholderMarkup(category) {
    return `
      <div class="product-placeholder">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3">
          <path d="M12 2L14.8 8.5L22 9.3L16.5 14L18.2 21L12 17.3L5.8 21L7.5 14L2 9.3L9.2 8.5L12 2Z"></path>
        </svg>
        <span>Foto em breve &bull; ${escapeHtml(category)}</span>
      </div>
    `;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Renderiza a grade de produtos
  function renderProducts(category) {
    const products = getActiveProducts();
    if (!productGrid) return;

    const filtered =
      category === "Todos"
        ? products
        : products.filter((item) => item.category === category);

    productCount.textContent =
      filtered.length === 1
        ? "1 peça encontrada"
        : `${filtered.length} peças encontradas`;

    if (filtered.length === 0) {
      productGrid.innerHTML =
        '<p class="catalog-meta">Nenhuma peça encontrada nesta categoria.</p>';
      return;
    }

    productGrid.innerHTML = filtered
      .map((product) => {
        const stockClass = product.inStock ? "in-stock" : "out-stock";
        const stockLabel = product.inStock ? "Em estoque" : "Fora de estoque";
        const cardStateClass = product.inStock ? "" : "out-of-stock";

        const gallery = Array.isArray(product.images) && product.images.length
          ? product.images
          : product.image
            ? [product.image]
            : [];

        const hasMultiple = gallery.length > 1;
        const mediaContent = gallery.length
          ? `<img src="${escapeHtml(gallery[0])}" alt="${escapeHtml(product.name)}" class="product-img" loading="lazy" />`
          : createPlaceholderMarkup(product.category);

        const carouselControls = hasMultiple
          ? `
            <button type="button" class="carousel-btn carousel-prev" aria-label="Foto anterior">&#8249;</button>
            <button type="button" class="carousel-btn carousel-next" aria-label="Próxima foto">&#8250;</button>
            <div class="carousel-dots" aria-label="Selecionar foto">
              ${gallery
                .map(
                  (_, idx) =>
                    `<button type="button" class="carousel-dot ${idx === 0 ? "active" : ""}" data-index="${idx}" aria-label="Foto ${idx + 1}"></button>`
                )
                .join("")}
            </div>
          `
          : "";

        const actionBtn = product.inStock
          ? `<button type="button" class="btn btn-primary btn-full order-btn" data-id="${escapeHtml(product.id)}">
               Encomendar
             </button>`
          : `<button type="button" class="btn btn-restock btn-full restock-btn" data-id="${escapeHtml(product.id)}">
               Avise-me quando voltar
             </button>`;

        return `
          <article class="product-card ${cardStateClass}" data-id="${escapeHtml(product.id)}" data-slide="0">
            <div class="product-media">
              <span class="stock-badge ${stockClass}">${stockLabel}</span>
              ${mediaContent}
              ${carouselControls}
            </div>
            <div class="product-body">
              <span class="product-category">${escapeHtml(product.category)}</span>
              <h3 class="product-title">${escapeHtml(product.name)}</h3>
              <p class="product-desc">${escapeHtml(product.description || "")}</p>
              <div class="product-footer">
                <span class="product-price">${escapeHtml(product.price)}</span>
                ${actionBtn}
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // Abre modal de encomenda
  function openOrderModal(product) {
    const cfg = getActiveConfig();
    modalProductName.textContent = product.name;
    modalProductPrice.textContent = product.price;

    const handle = (cfg.instagramHandle || "serafimsstore").replace(/^@/, "");

    function updateOrderMessage() {
      const timeVal = modalDeliveryTime && modalDeliveryTime.value ? modalDeliveryTime.value : "";
      const timePart = timeVal ? ` Horário da entrega: ${timeVal}.` : "";
      const rawMessage = `Oi! Quero encomendar: ${product.name} (${product.price}). Entrega em Canindé - CE.${timePart}`;
      if (modalMessagePreview) modalMessagePreview.textContent = rawMessage;
      modalIgBtn.href = `https://ig.me/m/${handle}?text=${encodeURIComponent(rawMessage)}`;
      modalIgBtn.onclick = () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(rawMessage).catch(() => {});
        }
      };
    }

    if (modalDeliveryTime) {
      modalDeliveryTime.onchange = updateOrderMessage;
      modalDeliveryTime.oninput = updateOrderMessage;
    }
    updateOrderMessage();

    orderModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeOrderModal() {
    orderModal.hidden = true;
    document.body.style.overflow = "";
  }

  // Lightbox: abre imagem ampliada do produto
  function getProductGallery(product) {
    if (Array.isArray(product.images) && product.images.length) return product.images;
    if (product.image) return [product.image];
    return [];
  }

  function updateLightboxView() {
    const { gallery, index } = lightboxState;
    if (!gallery.length) return;
    lightboxImg.src = gallery[index];
    const hasMultiple = gallery.length > 1;
    lightboxPrev.hidden = !hasMultiple;
    lightboxNext.hidden = !hasMultiple;
    lightboxCounter.textContent = hasMultiple ? `${index + 1} / ${gallery.length}` : "";
    if (lightboxThumbs) {
      lightboxThumbs.querySelectorAll(".lightbox-thumb").forEach((btn, idx) => {
        btn.classList.toggle("is-active", idx === index);
      });
    }
  }

  function openLightbox(product, startIndex) {
    const gallery = getProductGallery(product);
    if (!gallery.length || !lightboxModal) return;

    lightboxState = {
      gallery,
      index: Math.max(0, Math.min(startIndex || 0, gallery.length - 1)),
      product,
    };

    lightboxImg.alt = product.name;
    lightboxTitle.textContent = product.name;
    lightboxPrice.textContent = product.price;
    if (lightboxCategory) lightboxCategory.textContent = product.category || "";
    if (lightboxDesc) {
      lightboxDesc.textContent = product.description || "";
      lightboxDesc.hidden = !product.description;
    }
    if (lightboxStock) {
      lightboxStock.textContent = product.inStock ? "Em estoque" : "Fora de estoque";
      lightboxStock.className = `stock-badge ${product.inStock ? "in-stock" : "out-stock"}`;
    }
    if (lightboxActionBtn) {
      lightboxActionBtn.textContent = product.inStock ? "Encomendar" : "Avise-me";
      lightboxActionBtn.className = `btn ${product.inStock ? "btn-primary" : "btn-restock"}`;
    }
    if (lightboxThumbs) {
      if (gallery.length > 1) {
        lightboxThumbs.innerHTML = gallery
          .map(
            (src, idx) =>
              `<button type="button" class="lightbox-thumb${idx === lightboxState.index ? " is-active" : ""}" data-index="${idx}" aria-label="Ver foto ${idx + 1}"><img src="${escapeHtml(src)}" alt="" /></button>`
          )
          .join("");
        lightboxThumbs.hidden = false;
      } else {
        lightboxThumbs.innerHTML = "";
        lightboxThumbs.hidden = true;
      }
    }
    updateLightboxView();

    lightboxModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.hidden = true;
    document.body.style.overflow = "";
  }

  function stepLightbox(delta) {
    const total = lightboxState.gallery.length;
    if (total <= 1) return;
    lightboxState.index = (lightboxState.index + delta + total) % total;
    updateLightboxView();
  }

  // Direciona item esgotado para o formulário de sugestões/reposição
  function requestRestock(product) {
    const sugSection = document.getElementById("sugestoes");
    const sugCategory = document.getElementById("sugCategory");
    const sugMessage = document.getElementById("sugMessage");

    if (sugCategory) {
      if (product.category === "Colares") sugCategory.value = "Colar";
      else if (product.category === "Anéis") sugCategory.value = "Anel";
      else if (product.category === "Pulseiras/Braceletes") sugCategory.value = "Pulseira";
      else sugCategory.value = "Outro";
    }

    if (sugMessage) {
      sugMessage.value = `Gostaria de ser avisado(a) quando a peça "${product.name}" voltar ao estoque.`;
    }

    if (sugSection) {
      sugSection.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => {
        const contactInput = document.getElementById("sugContact");
        if (contactInput) contactInput.focus();
      }, 450);
    }
  }

  // Eventos de filtro
  if (filterBar) {
    filterBar.addEventListener("click", (event) => {
      const btn = event.target.closest(".filter-btn");
      if (!btn) return;

      activeCategory = btn.dataset.category;
      filterBar.querySelectorAll(".filter-btn").forEach((el) => {
        el.classList.remove("active");
        el.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      renderProducts(activeCategory);
    });
  }

  // Atualiza slide da galeria de um card
  function setCardSlide(card, nextIndex) {
    const product = getActiveProducts().find((p) => p.id === card.dataset.id);
    if (!product) return;
    const gallery = Array.isArray(product.images) && product.images.length
      ? product.images
      : product.image
        ? [product.image]
        : [];
    if (gallery.length <= 1) return;

    const total = gallery.length;
    const normalized = ((nextIndex % total) + total) % total;
    card.dataset.slide = String(normalized);

    const img = card.querySelector(".product-img");
    if (img) img.src = gallery[normalized];

    card.querySelectorAll(".carousel-dot").forEach((dot, idx) => {
      dot.classList.toggle("active", idx === normalized);
    });
  }

  // Eventos nos cards de produto (delegação)
  if (productGrid) {
    productGrid.addEventListener("click", (event) => {
      const prevBtn = event.target.closest(".carousel-prev");
      if (prevBtn) {
        const card = prevBtn.closest(".product-card");
        const current = Number(card.dataset.slide || 0);
        setCardSlide(card, current - 1);
        return;
      }

      const nextBtn = event.target.closest(".carousel-next");
      if (nextBtn) {
        const card = nextBtn.closest(".product-card");
        const current = Number(card.dataset.slide || 0);
        setCardSlide(card, current + 1);
        return;
      }

      const dotBtn = event.target.closest(".carousel-dot");
      if (dotBtn) {
        const card = dotBtn.closest(".product-card");
        setCardSlide(card, Number(dotBtn.dataset.index || 0));
        return;
      }

      const orderBtn = event.target.closest(".order-btn");
      if (orderBtn) {
        const product = getActiveProducts().find((p) => p.id === orderBtn.dataset.id);
        if (product) openOrderModal(product);
        return;
      }

      const restockBtn = event.target.closest(".restock-btn");
      if (restockBtn) {
        const product = getActiveProducts().find((p) => p.id === restockBtn.dataset.id);
        if (product) requestRestock(product);
        return;
      }

      const mediaBox = event.target.closest(".product-media");
      if (mediaBox) {
        const card = mediaBox.closest(".product-card");
        const product = getActiveProducts().find((p) => p.id === card.dataset.id);
        if (product) {
          openLightbox(product, Number(card.dataset.slide || 0));
        }
      }
    });
  }

  // Eventos do modal
  if (modalClose) modalClose.addEventListener("click", closeOrderModal);
  if (orderModal) {
    orderModal.addEventListener("click", (event) => {
      if (event.target === orderModal) closeOrderModal();
    });
  }

  // Eventos do lightbox
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", () => stepLightbox(-1));
  if (lightboxNext) lightboxNext.addEventListener("click", () => stepLightbox(1));
  if (lightboxThumbs) {
    lightboxThumbs.addEventListener("click", (e) => {
      const btn = e.target.closest(".lightbox-thumb");
      if (!btn) return;
      lightboxState.index = Number(btn.dataset.index) || 0;
      updateLightboxView();
    });
  }
  if (lightboxActionBtn) {
    lightboxActionBtn.addEventListener("click", () => {
      const product = lightboxState.product;
      if (!product) return;
      closeLightbox();
      if (product.inStock) openOrderModal(product);
      else requestRestock(product);
    });
  }
  if (lightboxModal) {
    lightboxModal.addEventListener("click", (event) => {
      if (event.target === lightboxModal) closeLightbox();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (lightboxModal && !lightboxModal.hidden) closeLightbox();
      else if (orderModal && !orderModal.hidden) closeOrderModal();
    } else if (lightboxModal && !lightboxModal.hidden) {
      if (event.key === "ArrowLeft") stepLightbox(-1);
      else if (event.key === "ArrowRight") stepLightbox(1);
    }
  });

  // Menu mobile
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Validação e feedback visual dos formulários
  function setupForm(formId, feedbackId, type, successMessage) {
    const form = document.getElementById(formId);
    const feedback = document.getElementById(feedbackId);
    if (!form || !feedback) return;

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!form.checkValidity()) {
        feedback.textContent = "Por favor, preencha todos os campos obrigatórios.";
        feedback.className = "form-feedback error";
        feedback.hidden = false;
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      try {
        const data = new FormData(form);
        await SerafimStore.saveMessageCloud({
          type,
          name: String(data.get("name") || "").trim(),
          contact: String(data.get("contact") || "").trim(),
          category: String(data.get("category") || "").trim(),
          message: String(data.get("message") || "").trim(),
        });

        feedback.textContent = successMessage;
        feedback.className = "form-feedback success";
        feedback.hidden = false;
        form.reset();
      } catch (err) {
        console.error(err);
        feedback.textContent = "Não foi possível enviar agora. Tente novamente em instantes.";
        feedback.className = "form-feedback error";
        feedback.hidden = false;
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  setupForm(
    "suggestionForm",
    "suggestionFeedback",
    "suggestion",
    "Sugestão registrada com sucesso! Agradecemos por ajudar a construir o catálogo da Serafim Store."
  );

  setupForm(
    "contactForm",
    "contactFeedback",
    "contact",
    "Mensagem enviada com sucesso! Retornaremos o mais breve possível pelo canal informado."
  );

  // Inicialização
  hydrateStoreConfig();
  renderProducts(activeCategory);

  // Sincroniza com o banco de dados na nuvem (Supabase) e atualiza a vitrine
  if (typeof SerafimStore !== "undefined" && typeof SerafimStore.syncFromCloud === "function") {
    SerafimStore.syncFromCloud().then((res) => {
      if (res && res.synced) {
        hydrateStoreConfig();
        renderProducts(activeCategory);
      }
    });
  }
})();
