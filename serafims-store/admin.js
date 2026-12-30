/**
 * ============================================================================
 * SERAFIM STORE — LÓGICA DO PAINEL ADMIN
 * ============================================================================
 */

(function () {
  "use strict";

  // ==========================================================================
  // AUTENTICAÇÃO DO PAINEL ADMIN
  // ==========================================================================
  const AUTH_STORAGE_KEY = "serafim_admin_pwd_hash_v2";
  const AUTH_SESSION_KEY = "serafim_admin_unlocked_v2";
  const DEFAULT_PASSWORD = "naii0709";

  const authOverlay = document.getElementById("authOverlay");
  const adminMain = document.getElementById("adminMain");
  const lockAdminBtn = document.getElementById("lockAdminBtn");
  const authForm = document.getElementById("authForm");
  const authPassword = document.getElementById("authPassword");
  const authError = document.getElementById("authError");
  const passwordForm = document.getElementById("passwordForm");
  const currentPwdInput = document.getElementById("currentPwd");
  const newPwdInput = document.getElementById("newPwd");

  async function hashPassword(text) {
    if (window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode(text);
      const digest = await window.crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    // Fallback simples caso WebCrypto não esteja disponível (ex: file://)
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = (hash << 5) - hash + text.charCodeAt(i);
      hash |= 0;
    }
    return `fb_${hash}`;
  }

  async function getStoredHash() {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    if (saved) return saved;
    const defaultHash = await hashPassword(DEFAULT_PASSWORD);
    localStorage.setItem(AUTH_STORAGE_KEY, defaultHash);
    return defaultHash;
  }

  function unlockPanel() {
    sessionStorage.setItem(AUTH_SESSION_KEY, "1");
    if (authOverlay) authOverlay.hidden = true;
    if (adminMain) adminMain.hidden = false;
    if (lockAdminBtn) lockAdminBtn.hidden = false;
    if (authError) authError.hidden = true;
  }

  function lockPanel() {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    if (adminMain) adminMain.hidden = true;
    if (lockAdminBtn) lockAdminBtn.hidden = true;
    if (authOverlay) authOverlay.hidden = false;
    if (authPassword) {
      authPassword.value = "";
      authPassword.focus();
    }
  }

  if (authForm) {
    authForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const entered = authPassword.value;
      if (!entered) return;

      const expectedHash = await getStoredHash();
      const enteredHash = await hashPassword(entered);

      if (enteredHash === expectedHash) {
        unlockPanel();
      } else {
        authError.textContent = "Senha incorreta. Tente novamente.";
        authError.hidden = false;
        authPassword.select();
      }
    });
  }

  if (lockAdminBtn) {
    lockAdminBtn.addEventListener("click", lockPanel);
  }

  if (sessionStorage.getItem(AUTH_SESSION_KEY) === "1") {
    unlockPanel();
  } else {
    getStoredHash();
    if (authPassword) authPassword.focus();
  }

  const productForm = document.getElementById("productForm");
  const formHeading = document.getElementById("formHeading");
  const submitProductBtn = document.getElementById("submitProductBtn");
  const cancelEditBtn = document.getElementById("cancelEditBtn");

  const prodIdInput = document.getElementById("prodId");
  const prodNameInput = document.getElementById("prodName");
  const prodCategoryInput = document.getElementById("prodCategory");
  const prodPriceInput = document.getElementById("prodPrice");
  const prodInStockInput = document.getElementById("prodInStock");
  const prodDescInput = document.getElementById("prodDesc");

  const uploadDropzone = document.getElementById("uploadDropzone");
  const prodImageFiles = document.getElementById("prodImageFiles");
  const pickImagesBtn = document.getElementById("pickImagesBtn");
  const prodImageUrlInput = document.getElementById("prodImageUrl");
  const addImageUrlBtn = document.getElementById("addImageUrlBtn");
  const galleryPreview = document.getElementById("galleryPreview");

  const adminProductList = document.getElementById("adminProductList");
  const adminSearch = document.getElementById("adminSearch");
  const adminCategoryFilter = document.getElementById("adminCategoryFilter");
  const adminStats = document.getElementById("adminStats");
  const adminToast = document.getElementById("adminToast");

  const configForm = document.getElementById("configForm");
  const cfgIgHandle = document.getElementById("cfgIgHandle");
  const cfgIgUrl = document.getElementById("cfgIgUrl");
  const cfgWaNumber = document.getElementById("cfgWaNumber");
  const cfgWaDisplay = document.getElementById("cfgWaDisplay");
  const cfgEmail = document.getElementById("cfgEmail");

  const exportJsBtn = document.getElementById("exportJsBtn");
  const resetStoreBtn = document.getElementById("resetStoreBtn");

  let currentImages = [];
  let toastTimer = null;

  function showToast(message, type) {
    if (!adminToast) return;
    adminToast.textContent = message;
    adminToast.className = `form-feedback ${type === "error" ? "error" : "success"}`;
    adminToast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      adminToast.hidden = true;
    }, 4500);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function slugify(text) {
    return (
      String(text)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "produto"
    );
  }

  function getGallery(product) {
    if (Array.isArray(product.images) && product.images.length) return product.images;
    if (product.image) return [product.image];
    return [];
  }

  // Otimiza imagem enviada para caber com folga no localStorage
  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Falha ao ler arquivo."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Imagem inválida."));
        img.onload = () => {
          const maxSize = 900;
          let { width, height } = img;
          if (width > maxSize || height > maxSize) {
            const ratio = Math.min(maxSize / width, maxSize / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function handleFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;

    for (const file of files) {
      try {
        const dataUrl = await compressImageFile(file);
        currentImages.push(dataUrl);
      } catch (err) {
        showToast(`Erro ao processar "${file.name}": ${err.message}`, "error");
      }
    }
    renderGalleryPreview();
  }

  function renderGalleryPreview() {
    if (!galleryPreview) return;
    if (!currentImages.length) {
      galleryPreview.innerHTML =
        '<p class="gallery-empty">Nenhuma foto adicionada ainda.</p>';
      return;
    }

    galleryPreview.innerHTML = currentImages
      .map(
        (src, idx) => `
        <div class="gallery-thumb" data-index="${idx}">
          <img src="${escapeHtml(src)}" alt="Prévia ${idx + 1}" />
          ${idx === 0 ? '<span class="thumb-cover">Capa</span>' : ""}
          <div class="thumb-actions">
            <button type="button" class="thumb-btn" data-action="left" title="Mover para esquerda" ${idx === 0 ? "disabled" : ""}>&#8249;</button>
            <button type="button" class="thumb-btn" data-action="right" title="Mover para direita" ${idx === currentImages.length - 1 ? "disabled" : ""}>&#8250;</button>
            <button type="button" class="thumb-btn thumb-remove" data-action="remove" title="Remover foto">&times;</button>
          </div>
        </div>
      `
      )
      .join("");
  }

  function resetProductForm() {
    productForm.reset();
    prodIdInput.value = "";
    prodPriceInput.value = "R$ 00,00";
    prodInStockInput.checked = true;
    currentImages = [];
    renderGalleryPreview();
    formHeading.textContent = "Adicionar Novo Produto";
    submitProductBtn.textContent = "Adicionar Produto";
    cancelEditBtn.hidden = true;
  }

  function startEditProduct(productId) {
    const product = SerafimStore.getProducts().find((p) => p.id === productId);
    if (!product) return;

    prodIdInput.value = product.id;
    prodNameInput.value = product.name || "";
    prodCategoryInput.value = product.category || "Colares";
    prodPriceInput.value = product.price || "R$ 00,00";
    prodInStockInput.checked = Boolean(product.inStock);
    prodDescInput.value = product.description || "";
    currentImages = [...getGallery(product)];
    renderGalleryPreview();

    formHeading.textContent = "Editar Produto";
    submitProductBtn.textContent = "Salvar Alterações";
    cancelEditBtn.hidden = false;

    window.scrollTo({ top: 0, behavior: "smooth" });
    prodNameInput.focus();
  }

  function renderAdminList() {
    const products = SerafimStore.getProducts();
    const query = (adminSearch.value || "").trim().toLowerCase();
    const cat = adminCategoryFilter.value;

    const inStockCount = products.filter((p) => p.inStock).length;
    adminStats.innerHTML = `
      <span class="stat-pill">${products.length} peças</span>
      <span class="stat-pill stat-in">${inStockCount} em estoque</span>
      <span class="stat-pill stat-out">${products.length - inStockCount} fora</span>
    `;

    const filtered = products.filter((p) => {
      const matchCat = cat === "Todos" || p.category === cat;
      const matchQuery =
        !query ||
        (p.name || "").toLowerCase().includes(query) ||
        (p.category || "").toLowerCase().includes(query);
      return matchCat && matchQuery;
    });

    if (!filtered.length) {
      adminProductList.innerHTML =
        '<p class="gallery-empty">Nenhum produto encontrado com esses filtros.</p>';
      return;
    }

    adminProductList.innerHTML = filtered
      .map((product) => {
        const gallery = getGallery(product);
        const thumb = gallery[0]
          ? `<img src="${escapeHtml(gallery[0])}" alt="${escapeHtml(product.name)}" class="admin-item-thumb" />`
          : `<div class="admin-item-thumb admin-item-empty">Sem foto</div>`;

        const stockClass = product.inStock ? "in-stock" : "out-stock";
        const stockText = product.inStock ? "Em estoque" : "Fora de estoque";

        return `
          <div class="admin-item-row" data-id="${escapeHtml(product.id)}">
            ${thumb}
            <div class="admin-item-info">
              <div class="admin-item-top">
                <span class="admin-item-cat">${escapeHtml(product.category)}</span>
                <span class="admin-item-photos">${gallery.length} foto(s)</span>
              </div>
              <h3 class="admin-item-name">${escapeHtml(product.name)}</h3>
              <p class="admin-item-price">${escapeHtml(product.price)}</p>
            </div>
            <div class="admin-item-actions">
              <button type="button" class="stock-toggle-btn ${stockClass}" data-action="toggle-stock" title="Clique para alternar estoque">
                ${stockText}
              </button>
              <button type="button" class="btn btn-outline btn-sm" data-action="edit">Editar</button>
              <button type="button" class="btn btn-restock btn-sm" data-action="delete">Excluir</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function hydrateConfigForm() {
    const cfg = SerafimStore.getConfig();
    cfgIgHandle.value = cfg.instagramHandle || "";
    cfgIgUrl.value = cfg.instagramUrl || "";
    cfgWaNumber.value = cfg.whatsappNumber || "";
    cfgWaDisplay.value = cfg.whatsappDisplay || "";
    cfgEmail.value = cfg.email || "";
  }

  // Eventos de upload
  pickImagesBtn.addEventListener("click", () => prodImageFiles.click());
  prodImageFiles.addEventListener("change", (e) => {
    handleFiles(e.target.files);
    prodImageFiles.value = "";
  });

  uploadDropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    uploadDropzone.classList.add("drag-over");
  });
  uploadDropzone.addEventListener("dragleave", () => {
    uploadDropzone.classList.remove("drag-over");
  });
  uploadDropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    uploadDropzone.classList.remove("drag-over");
    handleFiles(e.dataTransfer.files);
  });

  addImageUrlBtn.addEventListener("click", () => {
    const url = (prodImageUrlInput.value || "").trim();
    if (!url) return;
    currentImages.push(url);
    prodImageUrlInput.value = "";
    renderGalleryPreview();
  });

  galleryPreview.addEventListener("click", (e) => {
    const btn = e.target.closest(".thumb-btn");
    if (!btn) return;
    const thumb = btn.closest(".gallery-thumb");
    const idx = Number(thumb.dataset.index);
    const action = btn.dataset.action;

    if (action === "remove") {
      currentImages.splice(idx, 1);
    } else if (action === "left" && idx > 0) {
      [currentImages[idx - 1], currentImages[idx]] = [currentImages[idx], currentImages[idx - 1]];
    } else if (action === "right" && idx < currentImages.length - 1) {
      [currentImages[idx + 1], currentImages[idx]] = [currentImages[idx], currentImages[idx + 1]];
    }
    renderGalleryPreview();
  });

  // Salvar produto (Adicionar ou Editar)
  productForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = prodNameInput.value.trim();
    const price = prodPriceInput.value.trim();
    if (!name || !price) {
      showToast("Preencha o nome e o preço do produto.", "error");
      return;
    }

    const products = SerafimStore.getProducts();
    const editingId = prodIdInput.value;

    const existingIdx = editingId ? products.findIndex((p) => p.id === editingId) : -1;
    const minSort = products.reduce((min, p, i) => {
      const s = typeof p.sortOrder === "number" ? p.sortOrder : i;
      return Math.min(min, s);
    }, 0);
    const sortOrder =
      existingIdx !== -1
        ? (typeof products[existingIdx].sortOrder === "number" ? products[existingIdx].sortOrder : existingIdx)
        : minSort - 1;

    const payload = {
      id: editingId || `${slugify(name)}-${Date.now().toString(36)}`,
      name,
      category: prodCategoryInput.value,
      price,
      inStock: prodInStockInput.checked,
      images: [...currentImages],
      description: prodDescInput.value.trim(),
      sortOrder,
    };

    try {
      if (editingId) {
        if (existingIdx !== -1) products[existingIdx] = payload;
        else products.unshift(payload);
        SerafimStore.saveProducts(products);
      } else {
        products.unshift(payload);
        SerafimStore.saveProducts(products);
      }
      resetProductForm();
      renderAdminList();

      await SerafimStore.upsertProductCloud(payload, sortOrder);
      showToast(
        editingId
          ? `Produto "${name}" atualizado no banco de dados!`
          : `Produto "${name}" adicionado ao banco de dados!`
      );
    } catch (err) {
      console.error(err);
      showToast("Salvo localmente, mas houve erro ao sincronizar com o Supabase.", "error");
    }
  });

  cancelEditBtn.addEventListener("click", resetProductForm);

  // Ações na lista de produtos
  adminProductList.addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const row = btn.closest(".admin-item-row");
    const productId = row.dataset.id;
    const action = btn.dataset.action;

    const products = SerafimStore.getProducts();
    const idx = products.findIndex((p) => p.id === productId);
    if (idx === -1) return;

    if (action === "toggle-stock") {
      products[idx].inStock = !products[idx].inStock;
      SerafimStore.saveProducts(products);
      renderAdminList();
      try {
        const sortOrder = typeof products[idx].sortOrder === "number" ? products[idx].sortOrder : idx;
        await SerafimStore.upsertProductCloud(products[idx], sortOrder);
        showToast(
          `"${products[idx].name}" marcado como ${products[idx].inStock ? "Em estoque" : "Fora de estoque"} no banco.`
        );
      } catch (err) {
        console.error(err);
        showToast("Alterado localmente, mas falhou ao salvar no Supabase.", "error");
      }
    } else if (action === "edit") {
      startEditProduct(productId);
    } else if (action === "delete") {
      const targetName = products[idx].name;
      if (!window.confirm(`Tem certeza que deseja excluir "${targetName}"?`)) return;
      products.splice(idx, 1);
      SerafimStore.saveProducts(products);
      if (prodIdInput.value === productId) resetProductForm();
      renderAdminList();
      try {
        await SerafimStore.deleteProductCloud(productId);
        showToast(`Produto "${targetName}" excluído do banco de dados.`);
      } catch (err) {
        console.error(err);
        showToast("Excluído localmente, mas falhou ao excluir no Supabase.", "error");
      }
    }
  });

  adminSearch.addEventListener("input", renderAdminList);
  adminCategoryFilter.addEventListener("change", renderAdminList);

  // Configurações da loja
  configForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const cfg = SerafimStore.getConfig();
    cfg.instagramHandle = cfgIgHandle.value.trim();
    cfg.instagramUrl = cfgIgUrl.value.trim();
    cfg.whatsappNumber = cfgWaNumber.value.replace(/\D/g, "");
    cfg.whatsappDisplay = cfgWaDisplay.value.trim();
    cfg.email = cfgEmail.value.trim();
    try {
      await SerafimStore.saveConfigCloud(cfg);
      showToast("Configurações de contato salvas no banco de dados!");
    } catch (err) {
      console.error(err);
      showToast("Salvo localmente, mas falhou ao salvar no Supabase.", "error");
    }
  });

  // Exportar products.js pronto
  exportJsBtn.addEventListener("click", () => {
    const cfg = SerafimStore.getConfig();
    const products = SerafimStore.getProducts();
    const content =
      `// Gerado pelo Painel Admin da Serafim Store\n\n` +
      `const STORE_CONFIG = ${JSON.stringify(cfg, null, 2)};\n\n` +
      `const PRODUCTS = ${JSON.stringify(products, null, 2)};\n`;

    const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "products.js";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Arquivo products.js baixado!");
  });

  // Restaurar padrão original
  resetStoreBtn.addEventListener("click", async () => {
    if (!window.confirm("Isso vai restaurar os produtos e configurações originais do arquivo products.js no banco de dados. Continuar?")) {
      return;
    }
    try {
      await SerafimStore.resetAllCloud();
      resetProductForm();
      hydrateConfigForm();
      renderAdminList();
      showToast("Catálogo e configurações restaurados no banco de dados.");
    } catch (err) {
      console.error(err);
      SerafimStore.resetAll();
      resetProductForm();
      hydrateConfigForm();
      renderAdminList();
      showToast("Restaurado localmente, mas falhou ao restaurar no Supabase.", "error");
    }
  });

  // Alterar senha do painel
  if (passwordForm) {
    passwordForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const currentVal = currentPwdInput.value;
      const newVal = newPwdInput.value.trim();

      if (newVal.length < 4) {
        showToast("A nova senha deve ter pelo menos 4 caracteres.", "error");
        return;
      }

      const expectedHash = await getStoredHash();
      const currentHash = await hashPassword(currentVal);
      if (currentHash !== expectedHash) {
        showToast("A senha atual está incorreta.", "error");
        return;
      }

      const newHash = await hashPassword(newVal);
      localStorage.setItem(AUTH_STORAGE_KEY, newHash);
      passwordForm.reset();
      showToast("Senha do Painel Admin alterada com sucesso!");
    });
  }

  const adminMessagesList = document.getElementById("adminMessagesList");
  const refreshMessagesBtn = document.getElementById("refreshMessagesBtn");

  async function renderAdminMessages() {
    if (!adminMessagesList || typeof SerafimStore.getMessagesCloud !== "function") return;
    try {
      const msgs = await SerafimStore.getMessagesCloud();
      if (!msgs.length) {
        adminMessagesList.innerHTML = '<p class="gallery-empty">Nenhuma sugestão ou mensagem recebida ainda.</p>';
        return;
      }
      adminMessagesList.innerHTML = msgs
        .map((m) => {
          const badge = m.type === "contact" ? "Contato" : "Sugestão";
          const cat = m.category ? ` • ${escapeHtml(m.category)}` : "";
          const date = m.created_at ? new Date(m.created_at).toLocaleString("pt-BR") : "";
          return `
            <div class="admin-item-row" data-msg-id="${escapeHtml(m.id)}">
              <div class="admin-item-info">
                <div class="admin-item-top">
                  <span class="admin-item-cat">${badge}${cat}</span>
                  <span class="admin-item-photos">${escapeHtml(date)}</span>
                </div>
                <h3 class="admin-item-name">${escapeHtml(m.name)} (${escapeHtml(m.contact)})</h3>
                <p class="admin-item-price" style="font-weight:400; color: var(--text-muted);">${escapeHtml(m.message)}</p>
              </div>
              <div class="admin-item-actions">
                <button type="button" class="btn btn-restock btn-sm" data-action="delete-msg">Excluir</button>
              </div>
            </div>
          `;
        })
        .join("");
    } catch (err) {
      adminMessagesList.innerHTML = '<p class="gallery-empty">Erro ao carregar mensagens do Supabase.</p>';
    }
  }

  if (refreshMessagesBtn) {
    refreshMessagesBtn.addEventListener("click", renderAdminMessages);
  }

  if (adminMessagesList) {
    adminMessagesList.addEventListener("click", async (e) => {
      const btn = e.target.closest('button[data-action="delete-msg"]');
      if (!btn) return;
      const row = btn.closest("[data-msg-id]");
      const id = row && row.dataset.msgId;
      if (!id) return;
      try {
        await SerafimStore.deleteMessageCloud(id);
        renderAdminMessages();
        showToast("Mensagem excluída.");
      } catch (err) {
        showToast("Erro ao excluir mensagem.", "error");
      }
    });
  }

  // Inicialização
  renderGalleryPreview();
  hydrateConfigForm();
  renderAdminList();
  renderAdminMessages();

  if (typeof SerafimStore.syncFromCloud === "function") {
    SerafimStore.syncFromCloud().then((res) => {
      if (res && res.synced) {
        hydrateConfigForm();
        renderAdminList();
      }
    });
  }
})();
