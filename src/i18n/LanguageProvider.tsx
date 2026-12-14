import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Language = "ar" | "en";

/** Arabic source string → English. When language is "ar", t() returns the key as-is. */
const translations: Record<string, string> = {
  "اسم العميل": "Customer name",
  "هاتف العميل": "Customer phone",
  "بيانات حساب العميل غير متاحة.": "Customer account details unavailable.",
  "غير متاح": "Unavailable",
  "مستلم الشحنة وعنوانها": "Shipping recipient and address",
  "تكلفة السطر التقديرية": "Estimated line cost",
  "الحالة الجديدة": "New status",
  "اختر الحالة": "Select status",
  "سعر التكلفة للوحدة": "Unit cost",
  "اتركه فارغاً إذا كانت التكلفة غير معروفة": "Leave blank if cost is unknown",
  "تعديل التكلفة": "Edit cost",
  "حساب العميل": "Customer account",
  "معرف حساب العميل": "Customer account ID",
  "اسم العميل وبريده وهاتفه غير متاحة في استجابة الطلب الحالية.": "Customer name, email and phone are not included in the current order response.",
  "جميع حالات الطلبات ضمن الفترة المحددة": "All order statuses in the selected period",
  "تعذر تحميل بيانات الطلبات.": "Could not load order data.",
  // Brand / shell
  "مرحباً بك في Print It": "Welcome to Print It",
  "إليك ملخص العمليات الإدارية وأداء متجرك.":
    "Here is an overview of your store operations and performance.",
  "لوحة الإدارة": "Admin panel",
  "تحليلات المتجر": "Store analytics",
  "لوحة التحكم": "Dashboard",
  "إدارة المتجر": "Store management",
  "القائمة الرئيسية": "Main menu",
  "نظرة عامة": "Overview",
  "المنتجات": "Products",
  "التصنيفات": "Categories",
  "الطلبات": "Orders",
  "طلبات الطباعة المخصصة": "Custom print requests",
  "الطلبات المخصصة": "Custom requests",
  "المستخدمون": "Users",
  "إدارة متجر Print It": "Print It store administration",
  "إدارة المنتجات والطلبات وتجهيز أعمال الطباعة ثلاثية الأبعاد.":
    "Manage products, orders and 3D printing operations.",
  "مدير المتجر": "Store administrator",
  "تسجيل الخروج": "Sign out",
  "الإعدادات": "Settings",

  // Auth / login
  "أهلاً بعودتك إلى": "Welcome back to",
  "منصة الطباعة الهندسية": "Your 3D printing platform",
  "سجّل دخولك لمتابعة حالة طباعة قطعك ومراجعة الأبعاد وإعادة طلب التصاميم السابقة.":
    "Sign in to track print jobs, review specifications, and reorder previous designs.",
  "دقة 0.1 ملم": "0.1 mm precision",
  "خامات صناعية": "Industrial-grade materials",
  "شحن مباشر": "Direct shipping",
  "تسجيل الدخول": "Sign in",
  "أدخل بريدك الإلكتروني وكلمة المرور للوصول إلى حسابك":
    "Enter your email and password to access your account",
  "البريد الإلكتروني": "Email address",
  "كلمة المرور": "Password",
  "إظهار كلمة المرور": "Show password",
  "إخفاء كلمة المرور": "Hide password",
  "جاري الدخول...": "Signing in...",
  "جاري تسجيل الدخول...": "Signing in...",
  "جارٍ الدخول...": "Signing in...",
  "البريد الإلكتروني مطلوب.": "Email is required.",
  "أدخل بريداً إلكترونياً صحيحاً.": "Enter a valid email address.",
  "كلمة المرور مطلوبة.": "Password is required.",
  "كلمة المرور يجب أن تكون 8 أحرف على الأقل.":
    "Password must be at least 8 characters.",
  "هذا الحساب ليس لديه صلاحية الأدمن.":
    "This account does not have administrator access.",
  "انتهت الجلسة. سجّل الدخول مرة أخرى.":
    "Your session expired. Please sign in again.",
  "ليس لديك صلاحية للوصول.": "You do not have permission to access this resource.",
  "العنصر غير موجود.": "The requested item was not found.",
  "حدث خطأ غير متوقع.": "An unexpected error occurred.",

  // Common actions / table
  "الاسم": "Name",
  "الحالة": "Status",
  "الإجراءات": "Actions",
  "السابق": "Previous",
  "التالي": "Next",
  "الإجمالي": "Total",
  "الإجمالي:": "Total:",
  "الكل": "All",
  "إلغاء": "Cancel",
  "حفظ": "Save",
  "تعديل": "Edit",
  "حذف": "Delete",
  "تفعيل": "Activate",
  "تعطيل": "Deactivate",
  "عرض": "View",
  "عرض التفاصيل": "View details",
  "عرض التفاصيل ": "View details",
  "تفاصيل": "Details",
  "التفاصيل": "Details",
  "رجوع": "Back",
  "العودة": "Back",
  "إعادة المحاولة": "Retry",
  "فشل التحميل. حاول مرة أخرى.": "Loading failed. Please try again.",
  "بحث": "Search",
  "اختياري": "Optional",
  "نعم، احذف": "Yes, delete",
  "تأكيد الحذف": "Confirm delete",
  "SKU": "SKU",

  // Dashboard
  "إجمالي المنتجات": "Total products",
  "إجمالي الطلبات": "Total orders",
  "إجمالي المبيعات": "Total sales",
  "إجمالي طلبات الطباعة": "Total print requests",
  "آخر 7 أيام": "Last 7 days",
  "آخر 30 يوم": "Last 30 days",
  "آخر 12 شهر": "Last 12 months",
  "الفترة الزمنية": "Time period",
  "قيمة الطلبات خلال الفترة": "Order value during period",
  "قيمة الطلبات": "Order value",
  "حركة الطلبات": "Order activity",
  "توزيع حالات الطلبات": "Order status distribution",
  "أكثر المنتجات طلباً": "Top requested products",
  "الكمية المطلوبة": "Quantity requested",
  "أحدث الطلبات": "Latest orders",
  "عدد الطلبات": "Number of orders",
  "طلبات طباعة قيد المتابعة": "Print requests in progress",
  "طلبات جديدة أو قيد المراجعة": "New or under-review requests",
  "لا توجد طلبات": "No requests found",
  "تعذّر تحميل بعض بيانات الملخص. تحققي من اتصال مصدر البيانات.":
    "Some dashboard data could not be loaded. Check your data source connection.",
  "الأرقام معتمدة على آخر 100 سجل من كل قائمة (لا يوجد endpoint إحصاءات مخصّص بعد).":
    "Figures are based on the last 100 records of each list (no dedicated stats endpoint yet).",
  "المنتجات المنشورة وغير المنشورة": "Published and unpublished products",
  "كل طلبات المتجر": "All store orders",
  "طلبات تصنيع القطع المخصصة": "Custom part manufacturing requests",
  "قيمة الطلبات غير الملغاة حسب تاريخ إنشائها":
    "Order value by creation date, excluding cancelled orders",
  "عدد الطلبات المنشأة خلال الفترة المحددة":
    "Orders created during the selected period",
  "الطلبات غير الملغاة ضمن الفترة المحددة":
    "Non-cancelled orders in the selected period",
  "حسب الكميات الموجودة في الطلبات ضمن الفترة المحددة":
    "By quantities included in orders during the selected period",
  "توزيع طلبات الطباعة حسب الحالة خلال الفترة المحددة":
    "Custom print requests by status during the selected period",
  "لا توجد طلبات ضمن هذه الفترة.": "No orders in this period.",
  "لا توجد طلبات حتى الآن.": "No orders yet.",
  "لا توجد طلبات طباعة مخصصة.": "No custom print requests.",
  "لا توجد طلبات طباعة مخصصة ضمن هذه الفترة.":
    "No custom print requests in this period.",
  "لا توجد بيانات منتجات ضمن هذه الفترة.": "No product data in this period.",
  "عرض الكل": "View all",
  "منتجات": "products",
  "طلب": "Order",
  "منتج": "Product",
  "الـ Backend الحالي لا يوفّر /admin/orders، لذلك إحصاءات الطلبات معطّلة مؤقتاً. المنتجات وطلبات الطباعة تعمل بشكل طبيعي.":
    "The current backend does not expose /admin/orders, so order analytics are temporarily disabled. Products and print requests still work.",
  "الـ Backend الحالي لا يوفّر نقطة /admin/orders، لذلك لا يمكن عرض كل طلبات المتجر من لوحة التحكم. بقية الأقسام تعمل بشكل طبيعي.":
    "The current backend does not provide /admin/orders, so store-wide orders cannot be listed in the admin panel. Other sections work normally.",
  "بيانات الطلبات غير متاحة من الـ Backend الحالي.":
    "Order data is unavailable from the current backend.",

  // Products
  "كتالوج المنتجات": "Product catalog",
  "إضافة منتج": "Add product",
  "منتج جديد": "New product",
  "اسم المنتج": "Product name",
  "التصنيف": "Category",
  "بدون تصنيف": "No category",
  "الوصف": "Description",
  "إنشاء كمسودة": "Create as draft",
  "إنشاء": "Create",
  "المتغيرات": "Variants",
  "ابتداءً من": "Starting at",
  "السعر من": "Price from",
  "منشور": "Published",
  "مسودة": "Draft",
  "مسودة / غير منشور": "Draft / unpublished",
  "إلغاء النشر": "Unpublish",
  "نشر": "Publish",
  "نشر المنتج": "Publish product",
  "لا توجد منتجات بعد.": "No products yet.",
  "فشل تحميل المنتجات. تأكدي من اتصال الـ API وصلاحية الأدمن.":
    "Could not load products. Check the API connection and admin permissions.",
  "تم إنشاء المنتج كمسودة": "Product created as draft",
  "تم تحديث حالة المنتج": "Product status updated",
  "أنشئي المنتجات وأديري المتغيرات والصور وحالة النشر.":
    "Create products and manage variants, images, and publish status.",
  "ينشأ المنتج كمسودة. لإتاحته للزبائن، أضيفي صورة ومتغيراً فعالاً أولاً ثم انشريه من صفحة تفاصيل المنتج.":
    "The product is created as a draft. To make it available to customers, add an image and an active variant first, then publish it from the product details page.",
  "جارٍ الإنشاء...": "Creating...",
  "تفاصيل المنتج": "Product details",
  "العودة للمنتجات": "Back to products",
  "تعذّر تحميل المنتج.": "Could not load product.",
  "جارٍ تحميل المنتج...": "Loading product...",
  "صور المنتج": "Product images",
  "حذف الصورة": "Delete image",
  "لم تتم إضافة صور بعد.": "No images have been added yet.",
  "رفع صورة جديدة": "Upload a new image",
  "جارٍ الرفع...": "Uploading...",
  "يدعم العقد صور JPEG وPNG وWebP. لا تحذفي آخر صورة لمنتج منشور قبل إلغاء نشره.":
    "JPEG, PNG and WebP are supported. Unpublish the product before deleting its last image.",
  "إضافة متغير للمنتج": "Add product variant",
  "إضافة متغير": "Add variant",
  "إضافة المتغير": "Add variant",
  "المادة": "Material",
  "اللون": "Color",
  "السعر": "Price",
  "السعر بالليرة السورية": "Price in Syrian pounds",
  "وضع التوفر": "Availability",
  "طريقة التجهيز": "Fulfillment method",
  "متوفر في المخزون": "In stock",
  "متوفر بالمخزون": "In stock",
  "حسب الطلب": "Made to order",
  "تصنيع حسب الطلب": "Made to order",
  "الكمية": "Quantity",
  "الكمية بالمخزون": "Stock quantity",
  "أيام الإنتاج": "Production days",
  "أيام التصنيع المتوقعة": "Estimated production days",
  "لا توجد متغيرات بعد.": "No variants have been added yet.",
  "تمت إضافة المتغير": "Variant added",
  "تم رفع الصورة": "Image uploaded",
  "تم حذف الصورة": "Image deleted",
  "تم حذف المتغير": "Variant deleted",
  "جارٍ الإضافة...": "Adding...",
  "المادة / اللون": "Material / color",
  "التجهيز": "Fulfillment",
  "المخزون": "Inventory",
  "إجراء": "Action",
  "من المخزون": "In stock",
  "فعال": "Active",
  "نشط": "Active",
  "معطّل": "Inactive",
  "هل أنت متأكد من حذف هذا المتغير؟ لا يمكن التراجع عن هذا الإجراء.":
    "Are you sure you want to delete this variant? This action cannot be undone.",
  "هل تريد حذف المتغير": "Do you want to delete the variant",
  "لا يمكن التراجع عن هذا الإجراء.": "This action cannot be undone.",
  "لا يمكن التراجع.": "This cannot be undone.",

  // Categories
  "تصنيفات المنتجات": "Product categories",
  "أنشئي التصنيفات وعدّليها أو عطّليها عند الحاجة.":
    "Create, edit, or deactivate product categories.",
  "إضافة تصنيف جديد": "Add a category",
  "إضافة تصنيف": "Add category",
  "اسم التصنيف": "Category name",
  "اسم التصنيف مطلوب": "Category name is required",
  "المعرّف": "Slug",
  "المعرّف (slug)": "Slug",
  "المعرّف مطلوب": "Slug is required",
  "Slug": "Slug",
  "إضافة التصنيف": "Add category",
  "لا توجد تصنيفات.": "No categories found.",
  "لا توجد تصنيفات بعد.": "No categories yet.",
  "فشل تحميل التصنيفات": "Failed to load categories",
  "فشل تحميل التصنيفات.": "Failed to load categories.",
  "تم إنشاء التصنيف": "Category created",
  "تم تحديث التصنيف": "Category updated",
  "تم حذف التصنيف": "Category deleted",
  "هل تريد حذف التصنيف": "Do you want to delete the category",
  "هل أنت متأكد من حذف هذا التصنيف؟ قد يفشل الحذف إذا كان مرتبطاً بمنتجات.":
    "Are you sure you want to delete this category? Deletion may fail if products are linked to it.",
  "استخدم أحرفاً إنجليزية صغيرة وشرطات فقط":
    "Use lowercase English letters and hyphens only",

  // Orders
  "المعرف": "ID",
  "المصدر": "Source",
  "التاريخ": "Date",
  "بانتظار الدفع": "Awaiting payment",
  "مؤكد": "Confirmed",
  "قيد التحضير": "In progress",
  "جاهز للتسليم": "Ready for delivery",
  "تم الشحن": "Shipped",
  "تم التسليم": "Delivered",
  "ملغى": "Cancelled",
  "مخصص": "Custom",
  "كتالوج": "Catalog",
  "فشل تحميل الطلبات.": "Failed to load orders.",
  "فشل تحميل الطلبات. تأكد من تشغيل الـ Backend وصلاحيات الأدمن.":
    "Could not load requests. Check that the backend is running and admin access is enabled.",
  "تفاصيل الطلب": "Order details",
  "تعذر تحميل الطلب.": "Could not load the request.",
  "تعذّر تحميل الطلب.": "Could not load request.",
  "الملخص": "Summary",
  "المصدر: ": "Source: ",
  "المجموع الفرعي: ": "Subtotal: ",
  "الشحن: ": "Shipping: ",
  "الإجمالي: ": "Total: ",
  "الناقل: ": "Carrier: ",
  "التتبع: ": "Tracking: ",
  "الناقل": "Carrier",
  "رقم التتبع": "Tracking number",
  "عنوان الشحن": "Shipping address",
  "لا يوجد عنوان شحن.": "No shipping address.",
  "العناصر": "Items",
  "العنوان": "Title",
  "سعر الوحدة": "Unit price",
  "المجموع": "Total",
  "تحديث الحالة": "Update status",
  "نقل إلى:": "Move to:",

  // Custom requests
  "طلبات الطباعة": "Print requests",
  "النوع": "Type",
  "المدينة": "City",
  "مُقدَّم": "Submitted",
  "قيد المراجعة": "Under review",
  "يحتاج معلومات": "Needs information",
  "تم التسعير": "Quoted",
  "مرفوض": "Rejected",
  "معلومات الطلب": "Request information",
  "النوع: ": "Type: ",
  "الكمية: ": "Quantity: ",
  "المادة المفضلة: ": "Preferred material: ",
  "اللون المفضل: ": "Preferred color: ",
  "القياسات (مم): ": "Measurements (mm): ",
  "الاستخدام: ": "Usage: ",
  "الجهاز: ": "Device: ",
  "التوصيل: ": "Delivery: ",
  "ملاحظة المراجعة: ": "Review note: ",
  "سبب الرفض: ": "Rejection reason: ",
  "الصور": "Attachments",
  "لا صور": "No images",
  "بدء المراجعة": "Start review",
  "طلب معلومات إضافية": "Request more information",
  "الملاحظة للزبون": "Note for customer",
  "ما الذي ينقص؟": "What information is missing?",
  "إرسال طلب معلومات": "Send information request",
  "رفض الطلب": "Reject request",
  "سبب الرفض": "Rejection reason",
  "رفض": "Reject",
  "إصدار عرض سعر": "Create a quote",
  "الكمية مطابقة لكمية طلب العميل. لتغييرها، اطلب من العميل تعديل الطلب وإعادة إرساله.": "Quantity matches the customer request. To change it, ask the customer to edit and resubmit the request.",
  "إصدار عرض السعر": "Issue quote",
  "سعر الوحدة (ل.س)": "Unit price (SYP)",
  "سعر الوحدة (قرش)": "Unit price (qirsh)",
  "التكلفة التقديرية للإجمالي (اختياري)": "Estimated total cost (optional)",
  "رسوم التصميم (قرش)": "Design fee (qirsh)",
  "رسوم الشحن (قرش)": "Shipping fee (qirsh)",
  "ملاحظات": "Notes",
  "إرسال عرض السعر": "Send quote",
  "جارٍ الإرسال...": "Sending...",
  "استئناف المراجعة": "Resume review",
  "العودة للمراجعة": "Back to review",

  // Users
  "عرض حسابات العملاء والمديرين المسجلين في المنصة.":
    "View registered customers and administrators.",
  "أدمن": "Admin",
  "زبون": "Customer",
  "الهاتف": "Phone",
  "الدور": "Role",
  "التحقق": "Verification",
  "تاريخ التسجيل": "Registration date",
  "موثّق": "Verified",
  "غير موثّق": "Unverified",
  "لا يوجد مستخدمون.": "No users found.",
  "فشل تحميل المستخدمين. تأكد من صلاحية الأدمن.":
    "Failed to load users. Check admin permissions.",
  "بيانات تجريبية": "Demo data",

  // Theme
  "التبديل إلى الوضع الفاتح": "Switch to light mode",
  "التبديل إلى الوضع الداكن": "Switch to dark mode",

  // Schema validation (zod messages)
  "SKU مطلوب": "SKU is required",
  "المادة مطلوبة": "Material is required",
  "اللون مطلوب": "Color is required",
  "السعر مطلوب": "Price is required",
  "سعر غير صالح": "Invalid price",
  "الكمية يجب أن تكون رقماً ≥ 0": "Quantity must be a number ≥ 0",
  "أيام الإنتاج يجب أن تكون ≥ 1": "Production days must be ≥ 1",
  "الكمية ≥ 1": "Quantity must be ≥ 1",
  "أيام الإنتاج ≥ 1": "Production days must be ≥ 1",
  "تكلفة غير صالحة": "Invalid cost",
  "اسم المنتج مطلوب": "Product name is required",
  "الوصف مطلوب": "Description is required",
  "الطول": "Length",
  "العرض": "Width",
  "الارتفاع": "Height",
  "السماكة": "Thickness",
  "قطر الثقب": "Hole diameter",
  "الرسوم والإحصاءات التحليلية مبنية على آخر 100 سجل من كل نوع فقط.":
    "Charts and analytics are based on the latest 100 records of each type only.",
};

interface LanguageContextValue {
  language: Language;
  direction: "rtl" | "ltr";
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  t: (value: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      return localStorage.getItem("printit-language") === "en" ? "en" : "ar";
    } catch {
      return "ar";
    }
  });

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    try {
      localStorage.setItem("printit-language", next);
    } catch {
      /* storage may be unavailable */
    }
  }, []);

  useEffect(() => {
    const direction = language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = language;
    document.documentElement.dir = direction;
    document.documentElement.dataset.language = language;
  }, [language]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      direction: language === "ar" ? "rtl" : "ltr",
      setLanguage,
      toggleLanguage: () => setLanguage(language === "ar" ? "en" : "ar"),
      t: (text: string) =>
        language === "ar" ? text : (translations[text] ?? text),
    }),
    [language, setLanguage]
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}
