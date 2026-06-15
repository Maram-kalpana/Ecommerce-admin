import {
  defaultCategories,
  defaultProducts,
  defaultOrders,
  defaultCustomers,
  defaultReviews,
  defaultBanners,
  defaultCoupons,
  defaultSettings,
} from "@/data/defaultData";

// import { getProducts, addProduct } from "@/utils/localStorage";

const KEYS = {
  products: "lm_products",
  categories: "lm_categories",
  orders: "lm_orders",
  customers: "lm_customers",
  reviews: "lm_reviews",
  banners: "lm_banners",
  coupons: "lm_coupons",
  settings: "lm_settings",
  initialized: "lm_initialized",
};

export function generateId(prefix = "id") {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function getItem(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function setItem(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function initializeStorage() {
  if (localStorage.getItem(KEYS.initialized)) return;

  setItem(KEYS.categories, defaultCategories);
  setItem(KEYS.products, defaultProducts);
  setItem(KEYS.orders, defaultOrders);
  setItem(KEYS.customers, defaultCustomers);
  setItem(KEYS.reviews, defaultReviews);
  setItem(KEYS.banners, defaultBanners);
  setItem(KEYS.coupons, defaultCoupons);
  setItem(KEYS.settings, defaultSettings);
  localStorage.setItem(KEYS.initialized, "true");
}

export function getProducts() {
  initializeStorage();
  return getItem(KEYS.products, []);
}

export function saveProducts(products) {
  setItem(KEYS.products, products);
}

export function addProduct(product) {
  const products = getProducts();
  const newProduct = {
    ...product,
    id: generateId("prod"),
    createdAt: new Date().toISOString().split("T")[0],
    sales: 0,
    sold: 0,
  };
  products.unshift(newProduct);
  saveProducts(products);
  return newProduct;
}

export function updateProduct(id, updates) {
  const products = getProducts();
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return null;
  products[index] = { ...products[index], ...updates };
  saveProducts(products);
  return products[index];
}

export function deleteProduct(id) {
  saveProducts(getProducts().filter((p) => p.id !== id));
}

export function getCategories() {
  initializeStorage();
  return getItem(KEYS.categories, defaultCategories);
}

export function saveCategories(categories) {
  setItem(KEYS.categories, categories);
}

export function getOrders() {
  initializeStorage();
  return getItem(KEYS.orders, []);
}

export function saveOrders(orders) {
  setItem(KEYS.orders, orders);
}

export function getCustomers() {
  initializeStorage();
  return getItem(KEYS.customers, []);
}

export function saveCustomers(customers) {
  setItem(KEYS.customers, customers);
}

export function getReviews() {
  initializeStorage();
  return getItem(KEYS.reviews, []);
}

export function saveReviews(reviews) {
  setItem(KEYS.reviews, reviews);
}

export function addReview(review) {
  const reviews = getReviews();
  const newReview = {
    ...review,
    id: generateId("rev"),
    date: new Date().toISOString().split("T")[0],
  };
  reviews.unshift(newReview);
  saveReviews(reviews);
  return newReview;
}

export function updateReview(id, updates) {
  const reviews = getReviews();
  const index = reviews.findIndex((r) => r.id === id);
  if (index === -1) return null;
  reviews[index] = { ...reviews[index], ...updates };
  saveReviews(reviews);
  return reviews[index];
}

export function deleteReview(id) {
  saveReviews(getReviews().filter((r) => r.id !== id));
}

export function getBanners() {
  initializeStorage();
  return getItem(KEYS.banners, []);
}

export function saveBanners(banners) {
  setItem(KEYS.banners, banners);
}

export function addBanner(banner) {
  const banners = getBanners();
  const newBanner = { ...banner, id: generateId("ban") };
  banners.unshift(newBanner);
  saveBanners(banners);
  return newBanner;
}

export function updateBanner(id, updates) {
  const banners = getBanners();
  const index = banners.findIndex((b) => b.id === id);
  if (index === -1) return null;
  banners[index] = { ...banners[index], ...updates };
  saveBanners(banners);
  return banners[index];
}

export function deleteBanner(id) {
  saveBanners(getBanners().filter((b) => b.id !== id));
}

export function getCoupons() {
  initializeStorage();
  return getItem(KEYS.coupons, []);
}

export function saveCoupons(coupons) {
  setItem(KEYS.coupons, coupons);
}

export function addCoupon(coupon) {
  const coupons = getCoupons();
  const newCoupon = { ...coupon, id: generateId("coup") };
  coupons.unshift(newCoupon);
  saveCoupons(coupons);
  return newCoupon;
}

export function updateCoupon(id, updates) {
  const coupons = getCoupons();
  const index = coupons.findIndex((c) => c.id === id);
  if (index === -1) return null;
  coupons[index] = { ...coupons[index], ...updates };
  saveCoupons(coupons);
  return coupons[index];
}

export function deleteCoupon(id) {
  saveCoupons(getCoupons().filter((c) => c.id !== id));
}

export function getSettings() {
  initializeStorage();
  const raw = getItem(KEYS.settings, defaultSettings);
  if (raw.admin && raw.store) return raw;
  return {
    admin: defaultSettings.admin,
    store: {
      ...defaultSettings.store,
      storeName: raw.storeName ?? defaultSettings.store.storeName,
      email: raw.email ?? defaultSettings.store.email,
      phone: raw.phone ?? defaultSettings.store.phone,
      logoUrl: raw.logoUrl ?? defaultSettings.store.logoUrl,
      address: raw.address ?? defaultSettings.store.address,
    },
    notifications: defaultSettings.notifications,
    security: defaultSettings.security,
  };
}

export function saveSettings(settings) {
  setItem(KEYS.settings, settings);
}

export function getStoreSettings() {
  return getSettings().store;
}

export function saveStoreSettings(store) {
  const settings = getSettings();
  saveSettings({ ...settings, store: { ...settings.store, ...store } });
}

export function getAdminProfile() {
  return getSettings().admin;
}

export function saveAdminProfile(admin) {
  const settings = getSettings();
  saveSettings({ ...settings, admin: { ...settings.admin, ...admin } });
}

export function getNotificationPrefs() {
  return getSettings().notifications;
}

export function saveNotificationPrefs(notifications) {
  const settings = getSettings();
  saveSettings({ ...settings, notifications: { ...settings.notifications, ...notifications } });
}

export function getSecuritySettings() {
  return getSettings().security;
}

export function saveSecuritySettings(security) {
  const settings = getSettings();
  saveSettings({ ...settings, security: { ...settings.security, ...security } });
}

export function getDashboardStats() {
  initializeStorage();
  const products = getProducts();
  const categories = getCategories();
  let subCount = 0;
  let childCount = 0;
  categories.forEach((main) => {
    subCount += main.subCategories?.length || 0;
    main.subCategories?.forEach((sub) => {
      childCount += sub.childCategories?.length || 0;
    });
  });

  return {
    totalProducts: products.length,
    totalCategories: categories.length + subCount + childCount,
    totalOrders: getOrders().length,
    totalCustomers: getCustomers().length,
    totalReviews: getReviews().length,
    totalBanners: getBanners().length,
  };
}

export { KEYS };
