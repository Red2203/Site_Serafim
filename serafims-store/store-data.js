/**
 * ============================================================================
 * SERAFIM STORE — CAMADA DE PERSISTÊNCIA COMPARTILHADA (Supabase + localStorage)
 * ============================================================================
 * Sincroniza produtos e configurações com o Supabase para que alterações no
 * Painel Admin (admin.html) apareçam para todos os visitantes em index.html.
 * Mantém localStorage e products.js como cache instantâneo e fallback offline.
 */

(function (global) {
  "use strict";

  const SUPABASE_URL = "https://uqvwmczcnvmhpjcsfmct.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_1DQ_1D6A6dI7QDaEadbMSA_RoSYCIks";

  const STORAGE_KEYS = {
    products: "serafim_store_products_v2",
    config: "serafim_store_config_v1",
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getDefaultConfig() {
    return typeof STORE_CONFIG !== "undefined" ? clone(STORE_CONFIG) : {};
  }

  function getDefaultProducts() {
    return typeof PRODUCTS !== "undefined" && Array.isArray(PRODUCTS)
      ? clone(PRODUCTS)
      : [];
  }

  function getConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.config);
      if (raw) {
        return Object.assign(getDefaultConfig(), JSON.parse(raw));
      }
    } catch (_) {
      // Ignora erro de parse/storage e usa padrão
    }
    return getDefaultConfig();
  }

  function saveConfig(config) {
    localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(config));
  }

  function getProducts() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.products);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {
      // Ignora erro de parse/storage e usa padrão
    }
    return getDefaultProducts();
  }

  function saveProducts(products) {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
  }

  function resetAll() {
    localStorage.removeItem(STORAGE_KEYS.products);
    localStorage.removeItem(STORAGE_KEYS.config);
  }

  // ==========================================================================
  // INTEGRAÇÃO SUPABASE (REST API)
  // ==========================================================================
  async function supabaseRequest(path, options = {}) {
    const headers = Object.assign(
      {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json",
      },
      options.headers || {}
    );

    const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      method: options.method || "GET",
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      throw new Error(`Supabase error ${response.status}: ${errText}`);
    }

    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }

  function dbRowToProduct(row) {
    return {
      id: row.id,
      name: row.name,
      category: row.category,
      price: row.price,
      inStock: Boolean(row.in_stock),
      images: Array.isArray(row.images) ? row.images : [],
      description: row.description || "",
      sortOrder: typeof row.sort_order === "number" ? row.sort_order : 0,
    };
  }

  function productToDbRow(product, sortOrder) {
    return {
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      in_stock: Boolean(product.inStock),
      images: Array.isArray(product.images) ? product.images : [],
      description: product.description || "",
      sort_order: typeof sortOrder === "number" ? sortOrder : (product.sortOrder || 0),
      updated_at: new Date().toISOString(),
    };
  }

  function dbRowToConfig(row) {
    return Object.assign(getDefaultConfig(), {
      brandName: row.brand_name,
      storeFullName: row.store_full_name,
      instagramHandle: row.instagram_handle,
      instagramUrl: row.instagram_url,
      whatsappNumber: row.whatsapp_number,
      whatsappDisplay: row.whatsapp_display,
      email: row.email,
    });
  }

  function configToDbRow(cfg) {
    return {
      id: 1,
      brand_name: cfg.brandName || "Serafim",
      store_full_name: cfg.storeFullName || "Serafim Store",
      instagram_handle: cfg.instagramHandle || "",
      instagram_url: cfg.instagramUrl || "",
      whatsapp_number: cfg.whatsappNumber || "",
      whatsapp_display: cfg.whatsappDisplay || "",
      email: cfg.email || "",
      updated_at: new Date().toISOString(),
    };
  }

  async function seedProductsToCloud(list) {
    if (!Array.isArray(list) || list.length === 0) return [];
    const rows = list.map((p, idx) => productToDbRow(p, idx));
    const inserted = await supabaseRequest("products", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: rows,
    });
    return Array.isArray(inserted) ? inserted.map(dbRowToProduct) : list;
  }

  async function syncFromCloud() {
    try {
      const [prodRows, cfgRows] = await Promise.all([
        supabaseRequest("products?select=*&order=sort_order.asc,updated_at.desc"),
        supabaseRequest("store_config?id=eq.1&select=*"),
      ]);

      let products = getProducts();
      if (Array.isArray(prodRows)) {
        products = prodRows.map(dbRowToProduct);
        saveProducts(products);
      }

      let config = getConfig();
      if (Array.isArray(cfgRows) && cfgRows.length > 0) {
        config = dbRowToConfig(cfgRows[0]);
        saveConfig(config);
      }

      return { products, config, synced: true };
    } catch (err) {
      console.warn("[SerafimStore] Falha ao sincronizar com Supabase, usando cache local:", err);
      return { products: getProducts(), config: getConfig(), synced: false, error: err };
    }
  }

  async function upsertProductCloud(product, sortOrder) {
    const row = productToDbRow(product, sortOrder);
    await supabaseRequest("products", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: row,
    });
  }

  async function deleteProductCloud(productId) {
    await supabaseRequest(`products?id=eq.${encodeURIComponent(productId)}`, {
      method: "DELETE",
    });
  }

  async function saveConfigCloud(cfg) {
    saveConfig(cfg);
    await supabaseRequest("store_config", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: configToDbRow(cfg),
    });
  }

  async function resetAllCloud() {
    resetAll();
    const defaults = getDefaultProducts();
    const defaultCfg = getDefaultConfig();

    // Limpa produtos atuais e reinsere padrão
    await supabaseRequest("products?id=neq.__none__", { method: "DELETE" });
    await seedProductsToCloud(defaults);
    await saveConfigCloud(defaultCfg);
  }

  async function saveMessageCloud(msg) {
    return await supabaseRequest("store_messages", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: {
        type: msg.type || "suggestion",
        name: msg.name || "",
        contact: msg.contact || "",
        category: msg.category || "",
        message: msg.message || "",
      },
    });
  }

  async function getMessagesCloud() {
    const rows = await supabaseRequest("store_messages?select=*&order=created_at.desc");
    return Array.isArray(rows) ? rows : [];
  }

  async function deleteMessageCloud(id) {
    await supabaseRequest(`store_messages?id=eq.${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  }

  global.SerafimStore = {
    STORAGE_KEYS,
    getConfig,
    saveConfig,
    getProducts,
    saveProducts,
    getDefaultConfig,
    getDefaultProducts,
    resetAll,
    syncFromCloud,
    upsertProductCloud,
    deleteProductCloud,
    saveConfigCloud,
    resetAllCloud,
    saveMessageCloud,
    getMessagesCloud,
    deleteMessageCloud,
  };
})(window);
