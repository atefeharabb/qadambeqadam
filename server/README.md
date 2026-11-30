# بک‌اند قدم‌به‌قدم

Express + فراخوانی واقعی هوش مصنوعی با API سازگار OpenAI. کلید API فقط اینجا خوانده می‌شود.

## راه‌اندازی

```bash
npm install
cp .env.example .env
# AI_API_KEY, AI_BASE_URL, AI_MODEL را تنظیم کن
npm start
```

`PORT` پیش‌فرض ۸۰۸۰ است. سرور فرانت‌اند ریشه را هم سرو می‌کند (فقط فایل‌های مجاز؛ `server/` و `.env` در دسترس نیستند).

## متغیرهای محیطی

| متغیر | پیش‌فرض | توضیح |
|---|---|---|
| `AI_API_KEY` | — | الزامی |
| `AI_BASE_URL` | `https://api.openai.com/v1` | هر ارائه‌دهندهٔ سازگار با OpenAI |
| `AI_MODEL` | `gpt-4o-mini` | باید خروجی طولانی و JSON بدهد |
| `AI_MAX_OUTPUT_TOKENS` | `16000` | سقف هر پاسخ |
| `AI_MAX_CONTINUATIONS` | `2` | تعداد تلاش برای تکمیل خروجی ناقص |
| `AI_TIMEOUT_MS` | `240000` | مهلت هر درخواست |
| `AI_JSON_MODE` | `true` | اگر ارائه‌دهنده پشتیبانی نکند، خودکار غیرفعال می‌شود |
| `PORT` | `8080` | |
| `ALLOWED_ORIGINS` | خالی | با کاما جدا؛ خالی = فقط localhost |
| `MAX_BODY_MB` | `8` | سقف بدنه |
| `MAX_HTML_KB` | `450` | سقف HTML خروجی |
| `MAX_ASSETS` / `MAX_ASSET_KB` | `8` / `900` | سقف تصاویر |
| `FREE_GENERATE_PER_SESSION` | `3` | سهمیهٔ ساخت در هر ۲۴ ساعت |
| `FREE_REFINE_PER_SESSION` | `8` | سهمیهٔ اصلاح |
| `FREE_GENERATE_PER_IP` / `FREE_REFINE_PER_IP` | `6` / `16` | سهمیهٔ شبکه |
| `QUOTA_WINDOW_HOURS` | `24` | بازهٔ سهمیه |
| `RATE_LIMIT_PER_MINUTE` | `30` | کل `/api` |
| `QADAM_SITE_URL` / `VELNIX_SITE_URL` | آدرس‌های پروژه | لینک‌های فوتر برند |

## رفتار تولید

1. `brief` و `images` اعتبارسنجی می‌شوند.
2. سهمیهٔ نشست/IP بررسی و مصرف می‌شود (در خطا برمی‌گردد).
3. پیام‌های `system` + اطلاعات فرم ساخته می‌شوند.
4. پاسخ مدل به‌صورت JSON خوانده می‌شود؛ در صورت خرابیِ جزئی (newline خام، بلوک کد) تعمیر می‌شود.
5. اگر `finish_reason=length` بود، درخواست ادامه ارسال می‌شود.
6. `{{ASSET:role}}` با تصویر واقعی (data URL) جایگزین می‌شود.
7. HTML ناقص/بزرگ رد می‌شود؛ فوتر برند تزریق می‌شود؛ پاسخ JSON نهایی برمی‌گردد.

## تست

```bash
npm test
```

ارائه‌دهندهٔ جعلی روی پورت تصادفی بالا می‌آید، سرور روی 8791 اجرا می‌شود و ۱۷ بررسی انجام می‌شود. برای تست رابط کاربری بدون کلید از `node test/dev-provider.mjs` استفاده کن.
