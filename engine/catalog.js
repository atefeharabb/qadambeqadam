/* فهرست ۲۰ قالب حرفه‌ای + موتور پیشنهاد قالب
   قالب‌ها داده‌محورند: چیدمان، ترتیب بخش‌ها، سبک کارت و تایپوگرافی هر قالب جداست
   و موتور تولید (generate.js) همین داده را به HTML و CSS تبدیل می‌کند. */

export const TEMPLATE_CATEGORIES = {
  corporate: "شرکتی و تجاری",
  shop: "فروشگاهی",
  portfolio: "شخصی و نمونه‌کار",
  education: "آموزشی",
  service: "خدماتی",
  other: "سایر حوزه‌ها"
};

export const TEMPLATES = [
  {
    id: "corporate-classic",
    name: "Corporate Classic",
    nameFa: "شرکتی کلاسیک",
    category: "corporate",
    description: "چیدمان رسمی با نوار بالای ساده، تیترهای سریف و بخش‌های خدمات و آمار؛ مناسب شرکت‌های تثبیت‌شده.",
    businessTypes: ["corporate", "service"],
    styles: ["formal", "classic"],
    pages: ["about", "services", "contact", "faq"],
    features: ["contact-form", "social", "map", "mobile-menu"],
    palette: { primary: "#1e3a8a", accent: "#b45309", background: "#ffffff", text: "#111827" },
    layout: {
      header: "topbar", hero: "split", cards: "bordered", footer: "columns", radius: 6,
      density: "airy", heading: "serif", nav: "underline", divider: "rule",
      sections: ["services", "about", "stats", "features", "testimonials", "cta"]
    }
  },
  {
    id: "corporate-modern",
    name: "Corporate Modern",
    nameFa: "شرکتی مدرن",
    category: "corporate",
    description: "هدر دوستونه، هیروی تصویری بزرگ، آمار و معرفی تیم؛ مناسب شرکت‌های در حال رشد و خدمات B2B.",
    businessTypes: ["corporate", "startup", "service"],
    styles: ["modern", "tech"],
    pages: ["about", "services", "contact", "portfolio"],
    features: ["contact-form", "gallery", "social", "dark-mode", "mobile-menu"],
    palette: { primary: "#2563eb", accent: "#06b6d4", background: "#ffffff", text: "#0f172a" },
    layout: {
      header: "split", hero: "split", cards: "raised", footer: "mega", radius: 18,
      density: "airy", heading: "sans", nav: "pill", divider: "soft",
      sections: ["stats", "services", "about", "gallery", "features", "faq", "cta"]
    }
  },
  {
    id: "business-premium",
    name: "Business Premium",
    nameFa: "بیزینس پرمیوم",
    category: "corporate",
    description: "لوگوی وسط‌چین، تصویر پس‌زمینهٔ تمام‌عرض و کارت‌های لوکس؛ برای برندهای بزرگ و خدمات گران‌قیمت.",
    businessTypes: ["corporate", "realestate", "service"],
    styles: ["luxury", "formal"],
    pages: ["about", "services", "contact", "testimonials"],
    features: ["contact-form", "gallery", "testimonials", "social", "mobile-menu"],
    palette: { primary: "#111418", accent: "#a37b3f", background: "#fbfaf7", text: "#171717" },
    layout: {
      header: "centered", hero: "overlay", cards: "tile", footer: "columns", radius: 2,
      density: "airy", heading: "serif", nav: "spaced", divider: "gold",
      sections: ["about", "services", "stats", "gallery", "testimonials", "cta"]
    }
  },
  {
    id: "fashion-store",
    name: "Fashion Store",
    nameFa: "فروشگاه مد",
    category: "shop",
    description: "هیروی مجله‌ای، شبکهٔ محصولات تصویرمحور و دسته‌بندی افقی؛ مناسب پوشاک و اکسسوری.",
    businessTypes: ["shop", "beauty"],
    styles: ["minimal", "creative"],
    pages: ["products", "product-detail", "about", "contact"],
    features: ["categories", "product-filter", "buy-button", "gallery", "social", "search", "mobile-menu"],
    palette: { primary: "#111111", accent: "#d97706", background: "#ffffff", text: "#1c1917" },
    layout: {
      header: "minimal", hero: "magazine", cards: "flat", footer: "compact", radius: 0,
      density: "compact", heading: "display", nav: "underline", divider: "thin",
      sections: ["categories", "products", "about", "features", "gallery", "testimonials"]
    }
  },
  {
    id: "electronics-store",
    name: "Electronics Store",
    nameFa: "فروشگاه دیجیتال",
    category: "shop",
    description: "هدر تیره با جستجوی برجسته، کارت مشخصات فنی و بنر پیشنهاد ویژه؛ برای محصولات الکترونیکی.",
    businessTypes: ["shop", "startup"],
    styles: ["tech", "modern"],
    pages: ["products", "product-detail", "faq", "contact"],
    features: ["search", "product-filter", "buy-button", "cart", "categories", "social", "mobile-menu"],
    palette: { primary: "#0f172a", accent: "#22d3ee", background: "#f8fafc", text: "#0f172a" },
    layout: {
      header: "topbar", hero: "boxed", cards: "bordered", footer: "mega", radius: 12,
      density: "compact", heading: "sans", nav: "pill", divider: "soft",
      sections: ["categories", "products", "features", "faq", "cta"]
    }
  },
  {
    id: "beauty-store",
    name: "Beauty Store",
    nameFa: "فروشگاه زیبایی",
    category: "shop",
    description: "پالت نرم گلبهی، هیروی تصویری و کارت‌های گرد محصولات آرایشی با بخش نظرات.",
    businessTypes: ["beauty", "shop"],
    styles: ["fantasy", "creative"],
    pages: ["products", "about", "contact", "testimonials"],
    features: ["categories", "buy-button", "gallery", "testimonials", "social", "whatsapp", "mobile-menu"],
    palette: { primary: "#be185d", accent: "#f9a8d4", background: "#fffafb", text: "#3b1224" },
    layout: {
      header: "split", hero: "overlay", cards: "raised", footer: "columns", radius: 26,
      density: "airy", heading: "serif", nav: "pill", divider: "soft",
      sections: ["products", "categories", "features", "gallery", "testimonials", "cta"]
    }
  },
  {
    id: "general-ecommerce",
    name: "General E-commerce",
    nameFa: "فروشگاه عمومی",
    category: "shop",
    description: "هدر شناور کپسولی، دسته‌بندی کارتی، ویترین محصول و نوار عضویت؛ فروشگاه چندمحصولی.",
    businessTypes: ["shop"],
    styles: ["modern", "minimal"],
    pages: ["products", "product-detail", "contact", "faq"],
    features: ["search", "categories", "product-filter", "cart", "buy-button", "newsletter", "mobile-menu"],
    palette: { primary: "#047857", accent: "#84cc16", background: "#f7fdf9", text: "#10241b" },
    layout: {
      header: "pill", hero: "centered", cards: "raised", footer: "columns", radius: 16,
      density: "compact", heading: "sans", nav: "pill", divider: "soft",
      sections: ["categories", "products", "features", "testimonials", "faq", "newsletter"]
    }
  },
  {
    id: "personal-portfolio",
    name: "Personal Portfolio",
    nameFa: "نمونه‌کار شخصی",
    category: "portfolio",
    description: "هدر مینیمال، معرفی دوستونه با تصویر و مهارت‌ها؛ برای فریلنسرها و متخصص‌ها.",
    businessTypes: ["personal", "portfolio"],
    styles: ["minimal", "modern"],
    pages: ["about", "portfolio", "contact"],
    features: ["gallery", "social", "contact-form", "dark-mode", "mobile-menu"],
    palette: { primary: "#0f766e", accent: "#f59e0b", background: "#ffffff", text: "#0f172a" },
    layout: {
      header: "minimal", hero: "split", cards: "flat", footer: "compact", radius: 10,
      density: "airy", heading: "sans", nav: "underline", divider: "thin",
      sections: ["about", "services", "gallery", "testimonials", "cta"]
    }
  },
  {
    id: "creative-portfolio",
    name: "Creative Portfolio",
    nameFa: "پورتفولیو خلاق",
    category: "portfolio",
    description: "چیدمان مجله‌ای با بلوک‌های بزرگ، شبکهٔ نامتقارن نمونه‌کار و تایپوگرافی درشت برای طراحان.",
    businessTypes: ["portfolio", "personal", "blog"],
    styles: ["creative", "fantasy"],
    pages: ["portfolio", "about", "contact"],
    features: ["gallery", "slider", "social", "contact-form", "mobile-menu"],
    palette: { primary: "#6d28d9", accent: "#f43f5e", background: "#fbf9ff", text: "#1e1b2e" },
    layout: {
      header: "pill", hero: "magazine", cards: "tile", footer: "compact", radius: 22,
      density: "airy", heading: "display", nav: "spaced", divider: "bold",
      sections: ["gallery", "about", "stats", "services", "testimonials", "cta"]
    }
  },
  {
    id: "resume-website",
    name: "Resume Website",
    nameFa: "رزومه آنلاین",
    category: "portfolio",
    description: "ساختار رزومه‌ای با ستون مهارت‌ها، خط زمانی و دکمهٔ دانلود؛ مناسب جستجوی کار.",
    businessTypes: ["personal"],
    styles: ["formal", "minimal"],
    pages: ["about", "services", "contact"],
    features: ["contact-form", "social", "mobile-menu"],
    palette: { primary: "#1f2937", accent: "#0ea5e9", background: "#ffffff", text: "#111827" },
    layout: {
      header: "minimal", hero: "split", cards: "bordered", footer: "compact", radius: 8,
      density: "compact", heading: "sans", nav: "underline", divider: "rule",
      sections: ["about", "services", "stats", "contact"]
    }
  },
  {
    id: "education-platform",
    name: "Education Platform",
    nameFa: "پلتفرم آموزشی",
    category: "education",
    description: "معرفی آموزشگاه با هیروی دوستونه، آمار دوره‌ها، نظرات و سوالات متداول.",
    businessTypes: ["education"],
    styles: ["formal", "modern"],
    pages: ["about", "services", "contact", "faq", "testimonials"],
    features: ["contact-form", "testimonials", "gallery", "social", "mobile-menu"],
    palette: { primary: "#1d4ed8", accent: "#f59e0b", background: "#f8faff", text: "#111827" },
    layout: {
      header: "topbar", hero: "split", cards: "raised", footer: "columns", radius: 14,
      density: "airy", heading: "sans", nav: "underline", divider: "soft",
      sections: ["services", "stats", "about", "gallery", "testimonials", "faq", "cta"]
    }
  },
  {
    id: "online-courses",
    name: "Online Courses",
    nameFa: "دوره‌های آنلاین",
    category: "education",
    description: "ویترین دوره‌ها با فیلتر سطح، کارت قیمت‌دار و بخش پرسش‌های پرتکرار.",
    businessTypes: ["education", "startup"],
    styles: ["modern", "tech"],
    pages: ["services", "about", "faq", "contact"],
    features: ["search", "product-filter", "buy-button", "testimonials", "newsletter", "mobile-menu"],
    palette: { primary: "#4f46e5", accent: "#22d3ee", background: "#ffffff", text: "#111827" },
    layout: {
      header: "split", hero: "boxed", cards: "raised", footer: "mega", radius: 18,
      density: "compact", heading: "sans", nav: "pill", divider: "soft",
      sections: ["categories", "products", "features", "testimonials", "faq", "newsletter"]
    }
  },
  {
    id: "digital-agency",
    name: "Digital Agency",
    nameFa: "آژانس دیجیتال",
    category: "service",
    description: "هیروی تیرهٔ تمام‌عرض، خدمات کارتی، نمونه‌کار و آمار درخشان برای آژانس‌های خلاق.",
    businessTypes: ["service", "startup", "corporate"],
    styles: ["tech", "creative"],
    pages: ["services", "portfolio", "about", "contact"],
    features: ["contact-form", "gallery", "slider", "social", "testimonials", "dark-mode", "mobile-menu"],
    palette: { primary: "#7c3aed", accent: "#22d3ee", background: "#0b1020", text: "#e8ecf8" },
    layout: {
      header: "pill", hero: "overlay", cards: "tile", footer: "mega", radius: 20,
      density: "airy", heading: "display", nav: "pill", divider: "glow",
      sections: ["services", "stats", "gallery", "features", "testimonials", "cta"]
    }
  },
  {
    id: "beauty-salon",
    name: "Beauty Salon",
    nameFa: "سالن زیبایی",
    category: "service",
    description: "هدر وسط‌چین، خدمات لیستی با قیمت و فرم رزرو؛ مناسب سالن و آتلیه.",
    businessTypes: ["beauty", "service"],
    styles: ["fantasy", "luxury"],
    pages: ["services", "about", "contact", "booking", "testimonials"],
    features: ["booking", "gallery", "testimonials", "whatsapp", "social", "mobile-menu"],
    palette: { primary: "#9d174d", accent: "#eab308", background: "#fffaf5", text: "#2b1520" },
    layout: {
      header: "centered", hero: "split", cards: "tile", footer: "columns", radius: 24,
      density: "airy", heading: "serif", nav: "spaced", divider: "soft",
      sections: ["services", "gallery", "booking", "testimonials", "faq", "cta"]
    }
  },
  {
    id: "medical-clinic",
    name: "Medical & Clinic",
    nameFa: "کلینیک و درمان",
    category: "service",
    description: "چیدمان تمیز و قابل اعتماد با نوار تماس بالای صفحه، خدمات و فرم نوبت‌دهی.",
    businessTypes: ["service", "corporate"],
    styles: ["formal", "minimal"],
    pages: ["services", "about", "contact", "booking", "faq"],
    features: ["booking", "contact-form", "map", "faq", "mobile-menu"],
    palette: { primary: "#0369a1", accent: "#10b981", background: "#ffffff", text: "#0f172a" },
    layout: {
      header: "topbar", hero: "split", cards: "bordered", footer: "columns", radius: 12,
      density: "airy", heading: "sans", nav: "underline", divider: "soft",
      sections: ["services", "features", "about", "faq", "stats", "cta"]
    }
  },
  {
    id: "consulting-services",
    name: "Consulting Services",
    nameFa: "مشاوره تخصصی",
    category: "service",
    description: "هیروی کارتی کوچک، خدمات ستون‌بندی‌شده و بخش سوالات؛ برای مشاوران و وکلا.",
    businessTypes: ["service", "corporate"],
    styles: ["formal", "classic"],
    pages: ["services", "about", "faq", "contact"],
    features: ["contact-form", "testimonials", "social", "mobile-menu"],
    palette: { primary: "#334155", accent: "#0d9488", background: "#f8fafc", text: "#0f172a" },
    layout: {
      header: "topbar", hero: "card", cards: "bordered", footer: "compact", radius: 8,
      density: "compact", heading: "serif", nav: "underline", divider: "rule",
      sections: ["services", "stats", "about", "features", "faq", "contact"]
    }
  },
  {
    id: "restaurant-cafe",
    name: "Restaurant & Cafe",
    nameFa: "رستوران و کافه",
    category: "other",
    description: "هدر وسط‌چین با منوی افقی، هیروی تصویری گرم، منوی غذایی و گالری فضا.",
    businessTypes: ["restaurant"],
    styles: ["classic", "creative"],
    pages: ["services", "about", "contact", "testimonials"],
    features: ["gallery", "booking", "whatsapp", "social", "map", "mobile-menu"],
    palette: { primary: "#7c2d12", accent: "#f59e0b", background: "#fffbf3", text: "#2a1a12" },
    layout: {
      header: "centered", hero: "overlay", cards: "flat", footer: "columns", radius: 14,
      density: "airy", heading: "serif", nav: "spaced", divider: "gold",
      sections: ["menu", "about", "gallery", "features", "testimonials", "cta"]
    }
  },
  {
    id: "real-estate",
    name: "Real Estate",
    nameFa: "املاک",
    category: "other",
    description: "هدر دوستونه، هیروی تمام‌عرض و کارت‌های ملک با برچسب فروش/اجاره.",
    businessTypes: ["realestate"],
    styles: ["modern", "luxury"],
    pages: ["products", "product-detail", "about", "contact"],
    features: ["search", "product-filter", "gallery", "map", "whatsapp", "mobile-menu"],
    palette: { primary: "#1e40af", accent: "#c2410c", background: "#fbfcfe", text: "#111827" },
    layout: {
      header: "split", hero: "overlay", cards: "raised", footer: "columns", radius: 10,
      density: "compact", heading: "sans", nav: "underline", divider: "thin",
      sections: ["products", "stats", "categories", "about", "gallery", "cta"]
    }
  },
  {
    id: "startup-saas",
    name: "Startup & SaaS",
    nameFa: "استارتاپ و SaaS",
    category: "other",
    description: "هیروی کپسولی با دکمه‌های دوگانه، بلوک امکانات، قیمت‌گذاری و سوالات.",
    businessTypes: ["startup", "corporate"],
    styles: ["tech", "modern"],
    pages: ["services", "about", "faq", "contact"],
    features: ["newsletter", "contact-form", "testimonials", "dark-mode", "search", "mobile-menu"],
    palette: { primary: "#4338ca", accent: "#22c55e", background: "#ffffff", text: "#0b1220" },
    layout: {
      header: "pill", hero: "boxed", cards: "raised", footer: "mega", radius: 20,
      density: "airy", heading: "sans", nav: "pill", divider: "glow",
      sections: ["features", "products", "stats", "testimonials", "faq", "newsletter"]
    }
  },
  {
    id: "blog-magazine",
    name: "Blog & Magazine",
    nameFa: "وبلاگ و مجله",
    category: "other",
    description: "چیدمان خبری با ستون مطالب، دسته‌بندی‌ها و فرم عضویت؛ برای مجله و وبلاگ.",
    businessTypes: ["blog", "portfolio"],
    styles: ["classic", "minimal"],
    pages: ["blog", "blog-post", "about", "contact"],
    features: ["search", "newsletter", "categories", "social", "gallery", "mobile-menu"],
    palette: { primary: "#9f1239", accent: "#0f766e", background: "#fffdfc", text: "#1c1917" },
    layout: {
      header: "topbar", hero: "magazine", cards: "flat", footer: "columns", radius: 6,
      density: "compact", heading: "serif", nav: "spaced", divider: "rule",
      sections: ["blog", "categories", "about", "newsletter"]
    }
  }
];

export function findTemplate(id) {
  return TEMPLATES.find((item) => item.id === id) || null;
}

export function templatesByCategory() {
  const groups = new Map();
  for (const item of TEMPLATES) {
    if (!groups.has(item.category)) groups.set(item.category, []);
    groups.get(item.category).push(item);
  }
  return [...groups.entries()].map(([key, items]) => ({
    key,
    label: TEMPLATE_CATEGORIES[key] || key,
    items
  }));
}

/** امتیازدهی: موضوع ۴۰، امکانات ۳۰، صفحات ۲۰، سبک طراحی ۱۰ */
export function scoreTemplate(template, profile) {
  const data = profile || {};
  const businessType = data.businessType || data.type || "custom";
  const features = (data.features || []).map(String);
  const pages = (data.pages || []).map(String);
  const styles = [data.style, ...(data.styles || [])].filter(Boolean).map(String);

  let score = 0;
  const reasons = [];

  if (template.businessTypes.includes(businessType)) {
    score += 40;
    reasons.push("مناسب موضوع انتخابی شما");
  } else if (template.category === businessType) {
    score += 18;
  }

  if (features.length) {
    const hits = features.filter((f) => template.features.includes(f)).length;
    score += Math.round((hits / features.length) * 30);
    if (hits) reasons.push(`${hits} امکان از امکانات انتخابی`);
  }

  if (pages.length) {
    const hits = pages.filter((p) => template.pages.includes(p) || p === "home").length;
    score += Math.round((hits / pages.length) * 20);
    if (hits) reasons.push(`ساختار مناسب ${hits} صفحه`);
  }

  if (styles.length) {
    const hits = styles.filter((s) => template.styles.includes(s)).length;
    score += Math.round((hits / styles.length) * 10);
    if (hits) reasons.push("هماهنگ با سبک طراحی");
  }

  return { score, reasons };
}

/** سه قالب برتر برای پیشنهاد (قالب اول پیشنهاد اصلی) */
export function recommendTemplates(profile, limit = 3) {
  return TEMPLATES.map((template) => {
    const { score, reasons } = scoreTemplate(template, profile);
    return {
      id: template.id,
      name: template.name,
      nameFa: template.nameFa,
      category: template.category,
      categoryLabel: TEMPLATE_CATEGORIES[template.category] || template.category,
      description: template.description,
      score,
      reasons
    };
  })
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, limit);
}
