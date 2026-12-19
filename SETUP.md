# VendorsBrain — Setup & Integration Guide

## 1. Environment Variables

Copy `.env.example` to `.env` (or configure secrets in your hosting provider / AI Studio Secrets panel):

| Variable | Scope | Description |
| --- | --- | --- |
| `ZAPIER_WEBHOOK_URL` | Server-only | Your Zapier Catch Hook HTTPS URL (`https://hooks.zapier.com/hooks/catch/...`). Never prefix with `VITE_`. |
| `APP_URL` | Server-only | Public site URL used to generate canonical links in `robots.txt` and `sitemap.xml`. |
| `VITE_WHATSAPP_NUMBER` | Client | International WhatsApp number in digits only (e.g., `15552348910`). Also editable inside `/admin` → Site Settings. |
| `VITE_GA_MEASUREMENT_ID` | Client | Optional Google Analytics 4 Measurement ID (`G-XXXXXXXXXX`). |
| `VITE_GSC_VERIFICATION` | Client | Optional Google Search Console HTML tag verification token. |

## 2. Firebase Setup

Firebase Firestore and Authentication are already linked via `firebase-applet-config.json` and protected by `firestore.rules`.

1. **Admin Sign-In**: Visit `/admin` and click **Sign in with Google**. The project owner email (`vendorsbrain@gmail.com`) is pre-configured as the initial verified administrator.
2. **Add Additional Admins**: In the Firebase Console → Firestore Database (`ai-studio-b925934d-4f7d-4f15-8ccb-dc3301dae8a6`), add a document under `admins/{firebaseUserUid}` with:
   ```json
   {
     "email": "teammate@vendorsbrain.com",
     "role": "admin",
     "createdAt": "<server timestamp>"
   }
   ```
3. **Seed Sample Content**: Once signed into `/admin`, click **Seed Sample Content** on the Dashboard tab to populate realistic services, portfolio items, blog posts, testimonials, FAQs, and global site settings into Firestore. (The public site also ships with those defaults as a graceful fallback before seeding.)
4. **Firebase Storage (Optional Media Uploads)**: If you want to upload portfolio/blog images directly from the Admin Panel instead of pasting image URLs, enable Firebase Storage in the Firebase Console and restrict writes to authenticated admins.
5. **Review Security Rules**: Before launching publicly, review `firestore.rules` and `security_spec.md` and adjust limits or collections to match your organization's policy.

## 3. Zapier Webhook Automation Setup

When a visitor submits the `/contact` form, VendorsBrain saves the enquiry to Firestore (`leads`) and calls `POST /api/leads/webhook`, which validates the payload and forwards it to `ZAPIER_WEBHOOK_URL`.

1. In Zapier, create a new Zap with trigger **Webhooks by Zapier → Catch Hook**.
2. Copy the generated webhook URL and save it as `ZAPIER_WEBHOOK_URL` in your server environment.
3. Submit a test enquiry on `/contact` (or use the JSON schema below):
   ```json
   {
     "event": "vendorsbrain.lead.created",
     "submittedAt": "2026-12-18T10:00:00.000Z",
     "leadId": "abc123",
     "name": "Alex Morgan",
     "email": "alex@enterprise.com",
     "phone": "+1 555 234 8910",
     "company": "Kestrel Logistics",
     "service": "AI Automation",
     "budget": "$15k – $50k",
     "preferredSlot": "Tue · 10:00 AM EST",
     "message": "Looking to automate regional freight dispatch.",
     "sourcePage": "/contact",
     "status": "New"
   }
   ```
4. Add actions in Zapier:
   - **Gmail / Email by Zapier / Slack**: Send an instant notification to your team.
   - **WhatsApp Business / Twilio**: Forward urgent leads (`name`, `company`, `service`, `budget`, `preferredSlot`) to your sales lead.
   - **Google Sheets → Create Spreadsheet Row**: Append every lead to a tracking sheet.
   - **Gmail → Send Email (Auto-Reply)**: Send a confirmation email to `email` referencing `name` and `service`.
