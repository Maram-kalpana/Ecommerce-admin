export const defaultCategories = [
  {
    id: "main-ethnic-wear",
    name: "Ethnic Wear",
    subCategories: [
      {
        id: "sub-women",
        name: "Women",
        childCategories: [
          { id: "child-sarees", name: "Sarees" },
          { id: "child-kurtas-w", name: "Kurtas" },
          { id: "child-lehengas", name: "Lehengas" },
          { id: "child-salwar", name: "Salwar Suits" },
          { id: "child-gowns", name: "Gowns" },
        ],
      },
      {
        id: "sub-men",
        name: "Men",
        childCategories: [
          { id: "child-kurtas-m", name: "Kurtas" },
          { id: "child-sherwanis", name: "Sherwanis" },
          { id: "child-ethnic-sets", name: "Ethnic Sets" },
          { id: "child-jodhpuri", name: "Jodhpuri" },
        ],
      },
      {
        id: "sub-accessories",
        name: "Accessories",
        childCategories: [
          { id: "child-jewelry", name: "Jewelry" },
          { id: "child-bags", name: "Bags" },
          { id: "child-footwear", name: "Footwear" },
          { id: "child-stoles", name: "Stoles" },
        ],
      },
    ],
  },
];

export const defaultProducts = [
  {
    id: "prod-1",
    name: "Banarasi Silk Saree",
    mainCategory: "Ethnic Wear",
    subCategory: "Women",
    childCategory: "Sarees",
    collection: "Sarees",
    price: 8999,
    offerPrice: 7499,
    discount: 17,
    size: "Free Size",
    fabric: "Silk",
    occasion: "Wedding",
    stock: 24,
    imageUrl: "https://images.unsplash.com/photo-1610037129982-89147b342110?w=200&h=200&fit=crop",
    description: "Elegant Banarasi silk saree with golden zari work.",
    status: "Active",
    sales: 156,
    createdAt: "2025-05-10",
  },
  {
    id: "prod-2",
    name: "Embroidered Anarkali Kurta",
    mainCategory: "Ethnic Wear",
    subCategory: "Women",
    childCategory: "Kurtas",
    collection: "Kurtas",
    price: 3499,
    offerPrice: 2799,
    discount: 20,
    size: "M, L, XL",
    fabric: "Cotton Silk",
    occasion: "Festive",
    stock: 8,
    imageUrl: "https://images.unsplash.com/photo-1583391735257-fb1c2ca1d672?w=200&h=200&fit=crop",
    description: "Hand-embroidered Anarkali kurta in royal blue.",
    status: "Active",
    sales: 98,
    createdAt: "2025-05-12",
  },
  {
    id: "prod-3",
    name: "Designer Bridal Lehenga",
    mainCategory: "Ethnic Wear",
    subCategory: "Women",
    childCategory: "Lehengas",
    collection: "Lehengas",
    price: 24999,
    offerPrice: 19999,
    discount: 20,
    size: "Custom",
    fabric: "Velvet",
    occasion: "Wedding",
    stock: 5,
    imageUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=200&h=200&fit=crop",
    description: "Stunning bridal lehenga with mirror work.",
    status: "Active",
    sales: 42,
    createdAt: "2025-05-15",
  },
  {
    id: "prod-4",
    name: "Men's Royal Sherwani",
    mainCategory: "Ethnic Wear",
    subCategory: "Men",
    childCategory: "Sherwanis",
    collection: "Men Wear",
    price: 12999,
    offerPrice: 10999,
    discount: 15,
    size: "M, L, XL, XXL",
    fabric: "Brocade",
    occasion: "Wedding",
    stock: 12,
    imageUrl: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=200&h=200&fit=crop",
    description: "Premium brocade sherwani for grooms.",
    status: "Active",
    sales: 67,
    createdAt: "2025-05-18",
  },
  {
    id: "prod-5",
    name: "Kundan Necklace Set",
    mainCategory: "Ethnic Wear",
    subCategory: "Accessories",
    childCategory: "Jewelry",
    collection: "Accessories",
    price: 4999,
    offerPrice: 3999,
    discount: 20,
    size: "One Size",
    fabric: "Metal & Stones",
    occasion: "Festive",
    stock: 3,
    imageUrl: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=200&h=200&fit=crop",
    description: "Traditional Kundan necklace with matching earrings.",
    status: "Active",
    sales: 85,
    createdAt: "2025-05-20",
  },
];

export const defaultOrders = [
  { id: "ORD-1001", customer: "Priya Sharma", product: "Banarasi Silk Saree", amount: 7499, status: "Delivered", date: "2025-06-01" },
  { id: "ORD-1002", customer: "Ananya Reddy", product: "Designer Bridal Lehenga", amount: 19999, status: "Processing", date: "2025-06-02" },
  { id: "ORD-1003", customer: "Meera Patel", product: "Embroidered Anarkali Kurta", amount: 2799, status: "Shipped", date: "2025-06-03" },
  { id: "ORD-1004", customer: "Kavya Nair", product: "Kundan Necklace Set", amount: 3999, status: "Pending", date: "2025-06-04" },
  { id: "ORD-1005", customer: "Rahul Verma", product: "Men's Royal Sherwani", amount: 10999, status: "Delivered", date: "2025-06-05" },
];

export const defaultCustomers = [
  { id: "cust-1", name: "Priya Sharma", email: "priya@email.com", phone: "+91 98765 43210", orders: 12, totalSpent: 45800, joined: "2024-08-15" },
  { id: "cust-2", name: "Ananya Reddy", email: "ananya@email.com", phone: "+91 98765 43211", orders: 8, totalSpent: 32400, joined: "2024-09-20" },
  { id: "cust-3", name: "Meera Patel", email: "meera@email.com", phone: "+91 98765 43212", orders: 15, totalSpent: 67200, joined: "2024-07-10" },
  { id: "cust-4", name: "Kavya Nair", email: "kavya@email.com", phone: "+91 98765 43213", orders: 5, totalSpent: 18900, joined: "2025-01-05" },
  { id: "cust-5", name: "Rahul Verma", email: "rahul@email.com", phone: "+91 98765 43214", orders: 3, totalSpent: 28500, joined: "2025-02-18" },
];

export const defaultReviews = [
  { id: "rev-1", customer: "Priya Sharma", product: "Banarasi Silk Saree", rating: 5, comment: "Absolutely stunning saree! The quality exceeded my expectations.", date: "2025-06-01", status: "Published" },
  { id: "rev-2", customer: "Ananya Reddy", product: "Designer Bridal Lehenga", rating: 5, comment: "Perfect for my wedding. Received so many compliments!", date: "2025-06-02", status: "Published" },
  { id: "rev-3", customer: "Meera Patel", product: "Embroidered Anarkali Kurta", rating: 4, comment: "Beautiful design, slightly tight on the shoulders.", date: "2025-06-03", status: "Published" },
  { id: "rev-4", customer: "Kavya Nair", product: "Kundan Necklace Set", rating: 5, comment: "Gorgeous jewelry set, looks very premium.", date: "2025-06-04", status: "Published" },
];

export const defaultBanners = [
  { id: "ban-1", title: "Summer Ethnic Sale", imageUrl: "https://images.unsplash.com/photo-1483982258113-b70ffdac998e?w=800&h=300&fit=crop", offerText: "Up to 40% OFF on Sarees & Kurtas", status: "Active" },
  { id: "ban-2", title: "Bridal Collection", imageUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&h=300&fit=crop", offerText: "New Bridal Lehengas — Shop Now", status: "Active" },
  { id: "ban-3", title: "Men's Festive Wear", imageUrl: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&h=300&fit=crop", offerText: "Sherwanis starting at ₹9,999", status: "Inactive" },
];

export const defaultCoupons = [
  { id: "coup-1", code: "FESTIVE20", discount: 20, startDate: "2025-06-01", endDate: "2025-06-30", status: "Active" },
  { id: "coup-2", code: "WELCOME10", discount: 10, startDate: "2025-01-01", endDate: "2025-12-31", status: "Active" },
  { id: "coup-3", code: "BRIDAL15", discount: 15, startDate: "2025-05-01", endDate: "2025-08-31", status: "Active" },
];

export const defaultAdminProfile = {
  name: "LM Admin",
  email: "admin@lmshoppingmall.com",
  role: "Administrator",
  phone: "+91 98765 00000",
  avatar: "",
};

export const defaultStoreSettings = {
  storeName: "LM Shopping Mall",
  email: "contact@lmshoppingmall.com",
  phone: "+91 98765 00000",
  logoUrl: "",
  logoSize: 36,
  address: "123 Fashion Street, Hyderabad, Telangana 500001",
  privacyPolicy: "We respect your privacy. LM Shopping Mall collects only necessary information to process orders and improve your shopping experience. We never sell personal data to third parties.",
  termsContent: "By using LM Shopping Mall, you agree to our terms of service. All products are subject to availability. Returns are accepted within 7 days of delivery for unused items with tags intact.",
  contactPage: "Reach us at contact@lmshoppingmall.com or call +91 98765 00000. Store hours: Mon–Sat 10 AM – 9 PM.",
  supportEmail: "support@lmshoppingmall.com",
  whatsapp: "+91 98765 00000",
  location: "Hyderabad, Telangana",
  mapLocation: "",
};

export const defaultNotificationPrefs = {
  emailNotifications: true,
  pushNotifications: true,
  orderUpdates: true,
  lowStockAlerts: true,
  reviewAlerts: true,
  weeklyDigest: false,
};

// export const defaultSecuritySettings = {
//   twoFactorEnabled: false,
//   sessionTimeout: 30,
//   loginAlerts: true,
// };

export const defaultSecuritySettings = {
  oldPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export const defaultSettings = {
  admin: defaultAdminProfile,
  store: defaultStoreSettings,
  notifications: defaultNotificationPrefs,
  security: defaultSecuritySettings,
};
