/**
 * ============================================================================
 * SERAFIM STORE — CAMADA DE PERSISTÊNCIA COMPARTILHADA (localStorage + fallback)
 * ============================================================================
 * Permite que o Painel Admin (admin.html) adicione, edite, exclua produtos
 * e altere configurações da loja em tempo real, refletindo na vitrine (index.html).
 */

(function (global) {
  "use strict";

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

  global.SerafimStore = {
    STORAGE_KEYS,
    getConfig,
    saveConfig,
    getProducts,
    saveProducts,
    getDefaultConfig,
    getDefaultProducts,
    resetAll,
  };
})(window);
