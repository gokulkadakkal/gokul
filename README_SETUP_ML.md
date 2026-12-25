# DealNest India — Mobile-Only Setup Guide (Malayalam)

ഇത് നിങ്ങളുടെ **100% സൗജന്യ COD-Only Meesho റീസെല്ലിംഗ് വെബ്സൈറ്റ്** കിറ്റാണ്.

## ഫയലുകൾ
- `index.html` — കസ്റ്റമർ കാണുന്ന മൊബൈൽ-ഫ്രണ്ട്‌ലി വെബ്സൈറ്റ് (12 Low-Return ഉൽപ്പന്നങ്ങൾ + COD + WhatsApp Verification)
- `admin.html` — നിങ്ങളുടെ സ്വകാര്യ **1-Click Meesho Helper** (Copy Address, Copy Phone, Open Meesho, Margin Calculator)
- `config.js` — WhatsApp നമ്പറും, Store പേരും, Google Sheet URL-ഉം മാറ്റാനുള്ള ഒറ്റ ഫയൽ
- `google-apps-script.js` — Google Sheets + Telegram Bot instant alert കണക്ടർ
- `images/` — 12 പ്രൊഡക്റ്റ് ഫോട്ടോകൾ (720×720 വേഗത്തിൽ ലോഡ് ആകാൻ കംപ്രസ് ചെയ്തവ)

## 1. വെബ്സൈറ്റ് സൗജന്യമായി ലൈവ് ആക്കുക (GitHub Pages — ₹0)
1. ഈ ഫയലുകൾ GitHub repo-യിലേക്ക് (`gokulkadakkal/gokul`) പുഷ് ചെയ്ത ശേഷം:
2. Repo-യിൽ **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `/ (root)` → Save**.
3. 1–2 മിനിറ്റിനുള്ളിൽ നിങ്ങളുടെ സൗജന്യ ലിങ്ക് ലൈവ് ആകും:
   - Storefront: `https://gokulkadakkal.github.io/gokul/`
   - Seller Admin: `https://gokulkadakkal.github.io/gokul/admin.html` *(Default PIN: `2027` — `config.js`-ൽ മാറ്റുക!)*

## 2. WhatsApp നമ്പർ മാറ്റുക (നിർബന്ധം!)
`config.js` തുറന്ന് ഈ ലൈൻ നിങ്ങളുടെ WhatsApp നമ്പറാക്കി മാറ്റുക:
```js
WHATSAPP_NUMBER: "919999999999", // + ചിഹ്നമോ സ്പേസോ ഇല്ലാതെ
```

## 3. Google Sheet + Telegram Bot (ഓർഡറുകൾ ഫോണിൽ വരാൻ)
1. പുതിയൊരു Google Sheet ഉണ്ടാക്കി **`Orders`**, **`Products`** എന്നീ 2 ടാബുകൾ ഉണ്ടാക്കുക.
2. `google-apps-script.js` ഫയലിന്റെ മുകളിലെ നിർദ്ദേശങ്ങൾ നോക്കി **Extensions → Apps Script**-ൽ കോഡ് പേസ്റ്റ് ചെയ്യുക.
3. Project Settings → Script Properties-ൽ `ADMIN_SECRET`, `TELEGRAM_TOKEN`, `TELEGRAM_CHAT_ID` എന്നിവ ചേർക്കുക.
4. **Deploy → New deployment → Web app** → കിട്ടുന്ന `/exec` ലിങ്ക് `config.js`-ലെ `GOOGLE_SCRIPT_URL`-ൽ ഇടുക.

## 4. സുരക്ഷാ കുറിപ്പ്
ഈ GitHub repo **PUBLIC** ആണ്. അതിനാൽ **Meesho ലിങ്കുകളും Wholesale വിലയും Telegram Token-ഉം ഒരിക്കലും `config.js`-ൽ എഴുതരുത്!** അവ `admin.html → My Meesho Links` ടാബിലോ നിങ്ങളുടെ സ്വകാര്യ Google Sheet-ലോ മാത്രം സൂക്ഷിക്കുക.
