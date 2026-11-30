/* متن‌های پیش‌فرض حرفه‌ای برای هر حوزه — بدون ادعاهای ساختگی
   همهٔ این متن‌ها در ویرایشگر سایت قابل تغییرند. */

export const BUSINESS_TYPES = [
  { id: "corporate", label: "شرکتی", icon: "🏢" },
  { id: "shop", label: "فروشگاهی", icon: "🛍️" },
  { id: "personal", label: "شخصی و رزومه", icon: "👤" },
  { id: "education", label: "آموزشی", icon: "🎓" },
  { id: "service", label: "خدماتی", icon: "🛠️" },
  { id: "beauty", label: "زیبایی و آرایشی", icon: "💅" },
  { id: "restaurant", label: "رستوران و کافه", icon: "☕" },
  { id: "realestate", label: "املاک", icon: "🏠" },
  { id: "startup", label: "استارتاپ و فناوری", icon: "🚀" },
  { id: "blog", label: "وبلاگ و مجله", icon: "✍️" },
  { id: "portfolio", label: "نمونه‌کار", icon: "🎨" },
  { id: "custom", label: "سایت اختصاصی", icon: "✨" }
];

export const PAGE_LIBRARY = [
  { id: "home", label: "صفحه اصلی", slug: "index", always: true, icon: "🏠" },
  { id: "about", label: "درباره ما", slug: "about", icon: "ℹ️" },
  { id: "services", label: "خدمات", slug: "services", icon: "🧩" },
  { id: "products", label: "محصولات", slug: "products", icon: "📦" },
  { id: "product-detail", label: "جزئیات محصول", slug: "product", icon: "🔍" },
  { id: "contact", label: "تماس با ما", slug: "contact", icon: "✉️" },
  { id: "portfolio", label: "نمونه‌کارها", slug: "portfolio", icon: "🖼️" },
  { id: "blog", label: "وبلاگ", slug: "blog", icon: "📰" },
  { id: "blog-post", label: "جزئیات مقاله", slug: "article", icon: "📄" },
  { id: "faq", label: "سوالات متداول", slug: "faq", icon: "❓" },
  { id: "testimonials", label: "نظرات مشتریان", slug: "testimonials", icon: "⭐" },
  { id: "booking", label: "صفحه رزرو", slug: "booking", icon: "📅" },
  { id: "custom", label: "صفحه اختصاصی", slug: "page", icon: "✳️" }
];

export const FEATURE_LIBRARY = [
  { id: "contact-form", label: "فرم تماس", static: false },
  { id: "newsletter", label: "فرم عضویت", static: false },
  { id: "search", label: "جستجو", static: true },
  { id: "product-filter", label: "فیلتر محصولات", static: true },
  { id: "cart", label: "سبد خرید", static: true, demo: "سبد خرید نمایشی است؛ پرداخت به درگاه نیاز دارد." },
  { id: "buy-button", label: "دکمه خرید", static: true, demo: "دکمه خرید نمایشی است؛ برای فروش واقعی به درگاه پرداخت نیاز است." },
  { id: "booking", label: "سیستم رزرو", static: true, demo: "فرم رزرو نمایشی است؛ ثبت رزرو واقعی به بک‌اند نیاز دارد." },
  { id: "gallery", label: "گالری تصاویر", static: true },
  { id: "slider", label: "اسلایدر", static: true },
  { id: "whatsapp", label: "لینک واتساپ", static: true },
  { id: "social", label: "شبکه‌های اجتماعی", static: true },
  { id: "map", label: "نقشه", static: true, demo: "نقشه با لینک موقعیت نمایش داده می‌شود؛ نقشهٔ تعاملی به سرویس نقشه نیاز دارد." },
  { id: "testimonials", label: "نمایش نظرات", static: true },
  { id: "categories", label: "دسته‌بندی محصولات", static: true },
  { id: "mobile-menu", label: "منوی موبایل", static: true },
  { id: "dark-mode", label: "Dark Mode", static: true },
  { id: "multilang", label: "چندزبانه بودن", static: true, demo: "چندزبانهٔ کامل به نسخهٔ جداگانه برای هر زبان نیاز دارد." }
];

export const DESIGN_STYLES = [
  { id: "minimal", label: "مینیمال" },
  { id: "modern", label: "مدرن" },
  { id: "luxury", label: "لوکس" },
  { id: "formal", label: "رسمی" },
  { id: "creative", label: "خلاقانه" },
  { id: "fantasy", label: "فانتزی" },
  { id: "tech", label: "تکنولوژیک" },
  { id: "classic", label: "کلاسیک" }
];

export const FONT_CHOICES = [
  { id: "vazir", label: "خوانا و مدرن", stack: '"Vazirmatn","IRANSansX","Segoe UI",Tahoma,sans-serif' },
  { id: "sans", label: "ساده و تمیز", stack: '"Segoe UI",Tahoma,Arial,sans-serif' },
  { id: "serif", label: "سریف و کلاسیک", stack: '"Iowan Old Style","Palatino Linotype",Georgia,"Times New Roman",serif' },
  { id: "display", label: "تیتر درشت", stack: '"Trebuchet MS","Segoe UI",Tahoma,sans-serif' },
  { id: "mono", label: "فنی و تک‌عرض", stack: '"Consolas","Courier New",monospace' }
];

export const COLOR_PALETTES = [
  { id: "navy", name: "سرمه‌ای و آبی", primary: "#1d4ed8", accent: "#0ea5e9", background: "#ffffff", text: "#111827" },
  { id: "ocean", name: "اقیانوس آرام", primary: "#0e7490", accent: "#14b8a6", background: "#f7fdfd", text: "#0f172a" },
  { id: "violet", name: "بنفش مدرن", primary: "#6d28d9", accent: "#a855f7", background: "#faf9ff", text: "#1f1b2e" },
  { id: "emerald", name: "سبز طبیعی", primary: "#047857", accent: "#84cc16", background: "#fbfff7", text: "#12201a" },
  { id: "rose", name: "گلبهی لطیف", primary: "#be185d", accent: "#f472b6", background: "#fffafb", text: "#2a1620" },
  { id: "amber", name: "کرم و کهربا", primary: "#b45309", accent: "#f59e0b", background: "#fffdf7", text: "#2b2119" },
  { id: "slate", name: "خاکستری جدی", primary: "#334155", accent: "#64748b", background: "#f8fafc", text: "#0f172a" },
  { id: "midnight", name: "شب تیره", primary: "#6366f1", accent: "#22d3ee", background: "#0b1020", text: "#e5e7eb" }
];

/* هر حوزه یک مجموعهٔ متن پیش‌فرض دارد؛ ساختار ثابت است تا موتور ساده بماند. */
const base = {
  hero: {
    badge: "خوش آمدید",
    lead: "این بخش با اطلاعات کسب‌وکار شما جایگزین می‌شود. متن‌ها را می‌توانید در هر زمان ویرایش کنید.",
    cta: "تماس با ما",
    secondary: "بیشتر بدانید"
  },
  about: {
    title: "درباره ما",
    intro: "یک معرفی کوتاه و روشن از کسب‌وکار، ارزش‌ها و روش کار شما. متن پیش‌فرض قابل ویرایش است.",
    points: ["پاسخ‌گویی سریع", "کیفیت پایدار", "همراهی در تمام مراحل"]
  },
  services: {
    title: "خدمات ما",
    intro: "خدمات اصلی خود را در این بخش معرفی کنید.",
    items: [
      { icon: "◆", title: "خدمت اول", text: "توضیح کوتاه دربارهٔ این خدمت و فایده‌ای که برای مشتری دارد." },
      { icon: "◆", title: "خدمت دوم", text: "توضیح کوتاه دربارهٔ این خدمت و فایده‌ای که برای مشتری دارد." },
      { icon: "◆", title: "خدمت سوم", text: "توضیح کوتاه دربارهٔ این خدمت و فایده‌ای که برای مشتری دارد." },
      { icon: "◆", title: "خدمت چهارم", text: "توضیح کوتاه دربارهٔ این خدمت و فایده‌ای که برای مشتری دارد." }
    ]
  },
  products: {
    title: "محصولات",
    intro: "محصولات یا پیشنهادهای خود را اینجا نمایش دهید.",
    items: [
      { name: "محصول نمونه ۱", text: "توضیح کوتاه محصول؛ مواد، ویژگی‌ها یا کاربرد.", tag: "جدید" },
      { name: "محصول نمونه ۲", text: "توضیح کوتاه محصول؛ مواد، ویژگی‌ها یا کاربرد.", tag: "پرفروش" },
      { name: "محصول نمونه ۳", text: "توضیح کوتاه محصول؛ مواد، ویژگی‌ها یا کاربرد.", tag: "ویژه" },
      { name: "محصول نمونه ۴", text: "توضیح کوتاه محصول؛ مواد، ویژگی‌ها یا کاربرد.", tag: "" }
    ]
  },
  features: {
    title: "چرا ما؟",
    intro: "تفاوت‌های واقعی خود را بنویسید؛ از ادعاهای غیرقابل‌اثبات پرهیز کنید.",
    items: [
      { icon: "◈", title: "تجربهٔ روشن", text: "فرایند کار ساده و قابل پیگیری است." },
      { icon: "◈", title: "پاسخ‌گویی", text: "پرسش‌ها را در کوتاه‌ترین زمان پاسخ می‌دهیم." },
      { icon: "◈", title: "کیفیت پایدار", text: "کیفیت خدمات در هر همکاری حفظ می‌شود." }
    ]
  },
  faq: [
    { q: "چطور می‌توانم سفارش یا درخواست ثبت کنم؟", a: "از راه‌های تماس همین صفحه پیام بدهید؛ در اولین فرصت پاسخ می‌دهیم." },
    { q: "ساعت پاسخ‌گویی چه زمانی است؟", a: "ساعت کاری خود را در بخش تماس با ما بنویسید تا مشتری بداند چه زمانی پاسخ می‌گیرد." },
    { q: "امکان هماهنگی پیش از خرید وجود دارد؟", a: "بله، می‌توانید پیش از تصمیم نهایی سوال‌های خود را بپرسید." }
  ],
  testimonials: [
    { text: "این متن نمونه است. نظر واقعی مشتریان خود را در ویرایشگر جایگزین کنید.", name: "نام مشتری", role: "نمونه" },
    { text: "این متن نمونه است. نظر واقعی مشتریان خود را در ویرایشگر جایگزین کنید.", name: "نام مشتری", role: "نمونه" }
  ],
  cta: { title: "آمادهٔ شروع هستیم", text: "برای مشاوره یا ثبت درخواست، همین حالا پیام بدهید.", button: "شروع گفت‌وگو" },
  contact: { title: "تماس با ما", intro: "راه‌های ارتباطی و نشانی خود را اینجا بنویسید." },
  footer: { note: "توضیح کوتاه برند در فوتر." },
  blog: {
    title: "آخرین مطالب",
    intro: "تازه‌ترین نوشته‌ها و خبرها را اینجا منتشر کنید.",
    items: [
      { title: "عنوان مقالهٔ نمونه", text: "خلاصهٔ کوتاه مطلب برای فهرست وبلاگ.", tag: "یادداشت" },
      { title: "عنوان مقالهٔ دوم", text: "خلاصهٔ کوتاه مطلب برای فهرست وبلاگ.", tag: "راهنما" },
      { title: "عنوان مقالهٔ سوم", text: "خلاصهٔ کوتاه مطلب برای فهرست وبلاگ.", tag: "خبر" }
    ]
  },
  gallery: { title: "گالری تصاویر", intro: "تصاویر محیط، محصول یا نمونه‌کار خود را اینجا بگذارید." },
  categories: {
    title: "دسته‌بندی‌ها",
    items: ["دستهٔ اول", "دستهٔ دوم", "دستهٔ سوم", "دستهٔ چهارم"]
  }
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

const overrides = {
  corporate: {
    hero: { badge: "شرکت", lead: "معرفی کوتاه شرکت، حوزهٔ فعالیت و ارزشی که برای مشتری می‌سازد. این متن پیش‌فرض است و قابل ویرایش." },
    services: {
      title: "خدمات شرکت",
      intro: "حوزه‌های تخصصی و خدماتی که ارائه می‌دهید.",
      items: [
        { icon: "◈", title: "مشاورهٔ تخصصی", text: "بررسی نیاز شما و ارائهٔ راهکار متناسب." },
        { icon: "◈", title: "اجرای پروژه", text: "برنامه‌ریزی، اجرا و پیگیری مراحل کار." },
        { icon: "◈", title: "پشتیبانی", text: "همراهی پس از تحویل برای رفع پرسش‌ها." },
        { icon: "◈", title: "توسعهٔ همکاری", text: "گسترش همکاری بر اساس نیازهای آینده." }
      ]
    },
    features: {
      title: "مزایای همکاری",
      intro: "مزایایی که همکاری با شما را روشن و قابل اعتماد می‌کند.",
      items: [
        { icon: "✓", title: "فرایند شفاف", text: "هر مرحله مشخص است و در جریان کار قرار می‌گیرید." },
        { icon: "✓", title: "تیم پاسخ‌گو", text: "ارتباط مستقیم با تیم اجرا." },
        { icon: "✓", title: "تحویل منظم", text: "زمان‌بندی روشن برای هر بخش از کار." }
      ]
    }
  },
  shop: {
    hero: { badge: "فروشگاه", lead: "محصولات منتخب، پیشنهادهای تازه و خرید ساده. این متن پیش‌فرض است و قابل ویرایش." , cta: "دیدن محصولات" },
    products: {
      title: "محصولات پرفروش",
      intro: "محصولات خود را با تصویر، توضیح کوتاه و دسته‌بندی نمایش دهید.",
      items: [
        { name: "محصول نمونه ۱", text: "توضیح کوتاه محصول، جنس و کاربرد.", tag: "جدید" },
        { name: "محصول نمونه ۲", text: "توضیح کوتاه محصول، جنس و کاربرد.", tag: "پرفروش" },
        { name: "محصول نمونه ۳", text: "توضیح کوتاه محصول، جنس و کاربرد.", tag: "تخفیف" },
        { name: "محصول نمونه ۴", text: "توضیح کوتاه محصول، جنس و کاربرد.", tag: "" },
        { name: "محصول نمونه ۵", text: "توضیح کوتاه محصول، جنس و کاربرد.", tag: "" },
        { name: "محصول نمونه ۶", text: "توضیح کوتاه محصول، جنس و کاربرد.", tag: "" }
      ]
    },
    categories: { title: "دسته‌بندی محصولات", items: ["پوشاک", "اکسسوری", "هدیه", "پیشنهاد ویژه"] },
    cta: { title: "اولین سفارش خود را ثبت کنید", text: "محصولات را ببینید و برای مشاورهٔ خرید پیام بدهید.", button: "مشاهدهٔ محصولات" }
  },
  personal: {
    hero: { badge: "دربارهٔ من", lead: "معرفی کوتاه خود، تخصص و کاری که انجام می‌دهید. این متن پیش‌فرض است و قابل ویرایش.", cta: "تماس با من" },
    about: {
      title: "کمی دربارهٔ من",
      intro: "اینجا می‌توانید مسیر حرفه‌ای، مهارت‌ها و علاقه‌مندی‌های خود را بنویسید.",
      points: ["مهارت‌های تخصصی", "تجربهٔ همکاری", "روش کار"]
    },
    services: {
      title: "مهارت‌ها و خدمات",
      intro: "کارهایی که انجام می‌دهید و می‌توانید در آن کمک کنید.",
      items: [
        { icon: "◆", title: "مشاوره", text: "بررسی نیاز و ارائهٔ پیشنهاد راهکار." },
        { icon: "◆", title: "اجرا", text: "انجام کار با کیفیت و زمان‌بندی مشخص." },
        { icon: "◆", title: "همراهی", text: "پشتیبانی و پیگیری پس از تحویل." }
      ]
    }
  },
  education: {
    hero: { badge: "آموزشگاه", lead: "دوره‌ها، مدرسان و مسیر یادگیری. این متن پیش‌فرض است و قابل ویرایش.", cta: "دیدن دوره‌ها" },
    services: {
      title: "دوره‌های آموزشی",
      intro: "دوره‌های خود را با مدت، سطح و مخاطب معرفی کنید.",
      items: [
        { icon: "🎓", title: "دورهٔ مقدماتی", text: "شروع از پایه برای افراد تازه‌کار." },
        { icon: "🎓", title: "دورهٔ تخصصی", text: "تعمیق مهارت برای افراد با تجربهٔ کم." },
        { icon: "🎓", title: "کارگاه عملی", text: "تمرین هدایت‌شده و پروژهٔ واقعی." }
      ]
    },
    faq: [
      { q: "پیش‌نیاز شرکت در دوره چیست؟", a: "پیش‌نیاز هر دوره را در توضیحات همان دوره بنویسید." },
      { q: "گواهی پایان دوره داده می‌شود؟", a: "این مورد را مطابق رویهٔ واقعی آموزشگاه خود مشخص کنید." },
      { q: "امکان پرداخت اقساطی وجود دارد؟", a: "شرایط پرداخت را در بخش تماس با ما بنویسید." }
    ]
  },
  service: {
    hero: { badge: "خدمات", lead: "خدماتی که ارائه می‌دهید، روش انجام کار و راه‌های تماس. این متن پیش‌فرض است و قابل ویرایش.", cta: "درخواست خدمت" },
    services: {
      title: "خدمات ما",
      intro: "هر خدمت را با یک توضیح کوتاه و قابل فهم معرفی کنید.",
      items: [
        { icon: "🛠️", title: "بازدید و ارزیابی", text: "بررسی نیاز و ارائهٔ برآورد شفاف." },
        { icon: "🛠️", title: "اجرای کار", text: "انجام خدمت با رعایت ایمنی و کیفیت." },
        { icon: "🛠️", title: "پیگیری", text: "بررسی نتیجه و رفع پرسش‌های بعدی." }
      ]
    }
  },
  beauty: {
    hero: { badge: "سالن زیبایی", lead: "خدمات زیبایی، رزرو نوبت و راه‌های تماس. این متن پیش‌فرض است و قابل ویرایش.", cta: "رزرو نوبت" },
    services: {
      title: "خدمات سالن",
      intro: "خدمات و شرایط نوبت‌دهی خود را معرفی کنید.",
      items: [
        { icon: "💅", title: "خدمات مو", text: "توضیح کوتاه خدمات و مدت تقریبی." },
        { icon: "💅", title: "خدمات ناخن", text: "توضیح کوتاه خدمات و مدت تقریبی." },
        { icon: "💅", title: "آرایش و مراقبت", text: "توضیح کوتاه خدمات و مدت تقریبی." }
      ]
    }
  },
  restaurant: {
    hero: { badge: "رستوران و کافه", lead: "منوی تازه، فضای دنج و تجربه‌ای که به یاد می‌ماند. این متن پیش‌فرض است و قابل ویرایش.", cta: "دیدن منو" },
    menu: {
      title: "منوی ما",
      intro: "محبوب‌ترین آیتم‌های منو را اینجا بگذارید.",
      items: [
        { name: "آیتم منوی ۱", desc: "توضیح کوتاه مواد اولیه و طعم.", price: "—" },
        { name: "آیتم منوی ۲", desc: "توضیح کوتاه مواد اولیه و طعم.", price: "—" },
        { name: "آیتم منوی ۳", desc: "توضیح کوتاه مواد اولیه و طعم.", price: "—" },
        { name: "نوشیدنی ۱", desc: "توضیح کوتاه.", price: "—" }
      ]
    },
    cta: { title: "میز خود را رزرو کنید", text: "برای رزرو یا سفارش تلفنی با ما در تماس باشید.", button: "رزرو" }
  },
  realestate: {
    hero: { badge: "املاک", lead: "معرفی ملک، مشاورهٔ خرید و اجاره. این متن پیش‌فرض است و قابل ویرایش.", cta: "مشاهدهٔ فایل‌ها" },
    products: {
      title: "فایل‌های منتخب",
      intro: "مشخصات ملک‌ها را در قالب کارت نمایش دهید.",
      items: [
        { name: "آپارتمان نمونه ۱", text: "متراژ، تعداد اتاق و محله را اینجا بنویسید.", tag: "فروش" },
        { name: "آپارتمان نمونه ۲", text: "متراژ، تعداد اتاق و محله را اینجا بنویسید.", tag: "اجاره" },
        { name: "ویلای نمونه", text: "متراژ، تعداد اتاق و محله را اینجا بنویسید.", tag: "فروش" }
      ]
    }
  },
  startup: {
    hero: { badge: "محصول دیجیتال", lead: "محصول شما چه مشکلی را حل می‌کند؟ این متن پیش‌فرض است و قابل ویرایش.", cta: "شروع کنید" },
    features: {
      title: "امکانات محصول",
      intro: "قابلیت‌هایی که کار کاربر را ساده‌تر می‌کند.",
      items: [
        { icon: "⚡", title: "راه‌اندازی سریع", text: "شروع کار در چند دقیقه." },
        { icon: "🔒", title: "امنیت", text: "دسترسی‌ها و داده‌ها با دقت مدیریت می‌شوند." },
        { icon: "📈", title: "گزارش روشن", text: "تصمیم‌گیری بر اساس داده‌های قابل فهم." }
      ]
    }
  },
  blog: {
    hero: { badge: "مجله", lead: "نوشته‌ها، راهنماها و یادداشت‌های تازه. این متن پیش‌فرض است و قابل ویرایش.", cta: "خواندن مطالب" },
    blog: {
      title: "تازه‌ترین نوشته‌ها",
      intro: "فهرست مطالب را با تصویر و خلاصه نمایش دهید.",
      items: [
        { title: "عنوان مقالهٔ نمونه", text: "خلاصهٔ کوتاه مطلب.", tag: "راهنما" },
        { title: "عنوان مقالهٔ دوم", text: "خلاصهٔ کوتاه مطلب.", tag: "یادداشت" },
        { title: "عنوان مقالهٔ سوم", text: "خلاصهٔ کوتاه مطلب.", tag: "خبر" }
      ]
    }
  },
  portfolio: {
    hero: { badge: "نمونه‌کار", lead: "مجموعه‌ای از کارها و پروژه‌های من. این متن پیش‌فرض است و قابل ویرایش.", cta: "دیدن نمونه‌کارها" },
    about: {
      title: "دربارهٔ من",
      intro: "مسیر کاری، تخصص و رویکرد خود را کوتاه معرفی کنید.",
      points: ["طراحی", "اجرا", "همکاری"]
    }
  }
};

/** متن‌های پیش‌فرض برای یک حوزهٔ فعالیت */
export function defaultCopy(businessType) {
  const copy = clone(base);
  const extra = overrides[businessType] || {};
  for (const [key, value] of Object.entries(extra)) {
    copy[key] = value;
  }
  copy.hero = { ...base.hero, ...(copy.hero || {}) };
  return copy;
}

/** ادغام متن‌های کاربر روی متن‌های پیش‌فرض (بدون از دست رفتن ساختار) */
export function mergeCopy(copy, custom) {
  const out = clone(copy);
  const input = custom || {};
  if (input.heroLead) out.hero.lead = input.heroLead;
  if (input.heroTitle) out.hero.title = input.heroTitle;
  if (input.about) out.about.intro = input.about;
  if (Array.isArray(input.services) && input.services.length) {
    out.services.items = input.services.map((item, index) => ({
      icon: item.icon || "◆",
      title: item.title || `خدمت ${index + 1}`,
      text: item.text || ""
    }));
  }
  if (Array.isArray(input.products) && input.products.length) {
    out.products.items = input.products.map((item) => ({
      name: item.name || "محصول",
      text: item.text || "",
      tag: item.tag || "",
      price: item.price || ""
    }));
  }
  return out;
}
