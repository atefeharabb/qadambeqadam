/* Schemaهای ورودی API */

import { z } from "zod";
import { BUSINESS_TYPES, FEATURE_LIBRARY, DESIGN_STYLES, FONT_CHOICES, PAGE_LIBRARY } from "../../../engine/content.js";

const hex = z.string().trim().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "رنگ باید به شکل #RRGGBB باشد.");
const businessIds = BUSINESS_TYPES.map((item) => item.id);
const styleIds = DESIGN_STYLES.map((item) => item.id);
const fontIds = FONT_CHOICES.map((item) => item.id);
const pageIds = PAGE_LIBRARY.map((item) => item.id);
const featureIds = FEATURE_LIBRARY.map((item) => item.id);
const uploadId = z.string().trim().regex(/^[A-Za-z0-9_-]{6,80}$/, "شناسهٔ تصویر معتبر نیست.");

export const brandSchema = z
  .object({
    siteName: z.string().trim().min(1, "نام سایت را وارد کنید.").max(80),
    brandName: z.string().trim().max(80).optional().default(""),
    slogan: z.string().trim().max(140).optional().default(""),
    shortDesc: z.string().trim().max(400).optional().default(""),
    field: z.string().trim().max(120).optional().default(""),
    audience: z.string().trim().max(200).optional().default(""),
    goal: z.string().trim().max(200).optional().default("")
  })
  .partial({ brandName: true, slogan: true, shortDesc: true, field: true, audience: true, goal: true });

export const designSchema = z
  .object({
    primary: hex.optional(),
    accent: hex.optional(),
    background: hex.optional(),
    text: hex.optional(),
    font: z.enum(fontIds).optional(),
    theme: z.enum(["light", "dark"]).optional(),
    style: z.enum(styleIds).optional()
  })
  .partial();

export const contentSchema = z
  .object({
    about: z.string().max(4000).optional(),
    services: z.string().max(4000).optional(),
    products: z.string().max(4000).optional(),
    phone: z.string().trim().max(40).optional(),
    email: z.union([z.string().trim().email("ایمیل معتبر نیست.").max(120), z.literal("")]).optional(),
    address: z.string().trim().max(300).optional(),
    instagram: z.string().trim().max(300).optional(),
    telegram: z.string().trim().max(300).optional(),
    whatsapp: z.string().trim().max(300).optional(),
    extra: z.string().max(3000).optional(),
    sections: z.array(z.string().trim().max(24)).max(20).optional()
  })
  .partial();

export const pagesSchema = z.union([
  z.array(z.enum(pageIds)).max(20),
  z.object({
    selected: z.array(z.enum(pageIds)).max(20).optional().default(["home"]),
    custom: z
      .array(z.object({ title: z.string().trim().min(1).max(60) }))
      .max(6)
      .optional()
      .default([])
  })
]);

export const imagesSchema = z
  .object({
    logo: uploadId.nullable().optional(),
    hero: uploadId.nullable().optional(),
    background: uploadId.nullable().optional(),
    products: z.array(uploadId).max(8).optional(),
    services: z.array(uploadId).max(8).optional(),
    portfolio: z.array(uploadId).max(8).optional()
  })
  .partial();

export const dataSchema = z
  .object({
    brand: brandSchema.optional(),
    design: designSchema.optional(),
    pages: pagesSchema.optional(),
    features: z.array(z.enum(featureIds)).max(30).optional(),
    content: contentSchema.optional(),
    images: imagesSchema.optional(),
    copy: z
      .object({
        heroTitle: z.string().trim().max(80).optional(),
        heroLead: z.string().trim().max(300).optional(),
        about: z.string().max(4000).optional(),
        services: z
          .array(z.object({ title: z.string().max(80), text: z.string().max(300) }))
          .max(8)
          .optional(),
        products: z
          .array(z.object({ name: z.string().max(80), text: z.string().max(300), price: z.string().max(40).optional() }))
          .max(12)
          .optional()
      })
      .partial()
      .optional()
  })
  .partial();

export const registerSchema = z.object({
  name: z.string().trim().min(2, "نام باید حداقل ۲ حرف باشد.").max(60),
  email: z.string().trim().toLowerCase().email("ایمیل معتبر نیست.").max(120),
  password: z.string().min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد.").max(128)
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("ایمیل معتبر نیست.").max(120),
  password: z.string().min(1, "رمز عبور را وارد کنید.").max(128)
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8, "رمز جدید باید حداقل ۸ کاراکتر باشد.").max(128)
});

export const guestSchema = z.object({
  name: z.string().trim().max(60).optional()
});

export const projectCreateSchema = z.object({
  projectName: z.string().trim().min(2, "نام پروژه باید حداقل ۲ حرف باشد.").max(80),
  businessType: z.enum(businessIds).optional().default("custom"),
  description: z.string().trim().max(1000).optional().default(""),
  templateId: z.string().trim().max(60).optional(),
  data: dataSchema.optional().default({})
});

export const projectUpdateSchema = z.object({
  projectName: z.string().trim().min(2).max(80).optional(),
  businessType: z.enum(businessIds).optional(),
  description: z.string().trim().max(1000).optional(),
  templateId: z.string().trim().max(60).optional(),
  data: dataSchema.optional()
});

export const recommendSchema = z.object({
  businessType: z.enum(businessIds).optional().default("custom"),
  features: z.array(z.enum(featureIds)).max(30).optional().default([]),
  pages: z.union([z.array(z.enum(pageIds)).max(20), z.object({ selected: z.array(z.enum(pageIds)).max(20) })]).optional(),
  style: z.enum(styleIds).optional(),
  limit: z.number().int().min(1).max(20).optional().default(3)
});

export const generateSchema = z.object({
  templateId: z.string().trim().max(60).optional(),
  reason: z.enum(["generate", "update", "regenerate", "restore"]).optional().default("generate")
});

export const restoreSchema = z.object({
  version: z.number().int().min(1).max(10000)
});

export const adminUserUpdateSchema = z.object({
  role: z.enum(["USER", "ADMIN", "GUEST"]).optional(),
  active: z.boolean().optional(),
  name: z.string().trim().min(2).max(60).optional()
});
