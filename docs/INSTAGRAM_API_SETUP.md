# FUNNYTHINGZZZ07 — Meta Instagram Graph API & Supabase Storage Setup Guide

Follow this guide to connect `@funny_thingzzz_07` (`https://www.instagram.com/funny_thingzzz_07/`) to your Spring Boot backend for automatic 6-hour Reel/cover syncing and daily analytics snapshots.

> **Security rule:** Never place `INSTAGRAM_ACCESS_TOKEN`, `META_APP_SECRET`, or `SUPABASE_SERVICE_ROLE_KEY` in `frontend/.env` or commit them to GitHub. Keep them strictly in backend environment variables (Render / local server shell).

---

## 1. Instagram & Facebook Account Prerequisites
1. Convert `@funny_thingzzz_07` to a **Professional Account** (**Creator** or **Business**) in the Instagram app (*Settings → Account type and tools → Switch to professional account*).
2. Create or connect a **Facebook Page** and link it to `@funny_thingzzz_07` (*Instagram Settings → Business/Creator → Connected Facebook Page* or Meta Business Suite).

---

## 2. Meta Developer App Setup
1. Open [Meta for Developers](https://developers.facebook.com/) → **My Apps → Create App**.
2. Choose **Business** (or **Other → Business**) and attach it to your Business Portfolio.
3. Add the **Facebook Login for Business** / **Instagram Graph API** product to the app.
4. Under **App Settings → Basic**, note your:
   - `META_APP_ID`
   - `META_APP_SECRET`

---

## 3. Required Permissions
Request and approve these scopes for your access token:
- `instagram_basic` — read profile info, media list, captions, thumbnails, and permalinks
- `instagram_manage_insights` — read Reel `views`, `shares`, and account-level `views` / `reach` insights
- `pages_show_list` — discover the linked Facebook Page
- `pages_read_engagement` — read linked Page/Instagram engagement metrics

*(For personal testing while in Development Mode, add your Facebook/Instagram account as an App Administrator/Tester and generate tokens in Graph API Explorer. For unrestricted production access with non-tester accounts, complete Meta App Review for those permissions.)*

---

## 4. Generating Your `INSTAGRAM_IG_USER_ID` & Long-Lived Token
1. Open [Graph API Explorer](https://developers.facebook.com/tools/explorer/), select your App, and generate a User Access Token with `instagram_basic`, `instagram_manage_insights`, `pages_show_list`, and `pages_read_engagement`.
2. Find your linked Page ID:
   ```text
   GET /me/accounts
   ```
3. Find your Instagram Business/Creator Account ID (`INSTAGRAM_IG_USER_ID`):
   ```text
   GET /{page-id}?fields=instagram_business_account
   ```
   Copy `instagram_business_account.id`.
4. Exchange the short-lived User token for a **60-day Long-Lived Token**:
   ```text
   GET https://graph.facebook.com/v21.0/oauth/access_token
     ?grant_type=fb_exchange_token
     &client_id={META_APP_ID}
     &client_secret={META_APP_SECRET}
     &fb_exchange_token={SHORT_LIVED_TOKEN}
   ```
5. Store the resulting token and expiry ISO timestamp (`NOW + 60 days`, e.g. `2027-02-06T00:00:00Z`) in Render environment variables:
   - `INSTAGRAM_ACCESS_TOKEN`
   - `INSTAGRAM_IG_USER_ID`
   - `INSTAGRAM_TOKEN_EXPIRES_AT`
   - `META_APP_ID`
   - `META_APP_SECRET`

When `META_APP_ID` and `META_APP_SECRET` are set, `InstagramSyncService` automatically attempts a token refresh when expiry is within 7 days, and `/admin` raises a **Token Expiry Alert** if within 10 days or if Meta returns error code `190`.

---

## 5. Supabase Storage Bucket for Thumbnail Caching
Instagram CDN thumbnail URLs can expire over time. To cache covers permanently:
1. Run `supabase/migrations/002_instagram_sync_upgrade.sql` in the Supabase SQL Editor.
2. In Supabase **Storage → New bucket**, create a **public** bucket named `instagram-covers`.
3. Add these server-side environment variables in Render:
   - `SUPABASE_URL` = `https://<your-project-ref>.supabase.co`
   - `SUPABASE_SERVICE_ROLE_KEY` = `<your-supabase-service-role-key>`
   - `SUPABASE_STORAGE_BUCKET` = `instagram-covers`

---

## 6. Optional Webhooks
In **Meta App Dashboard → Webhooks → Instagram**, you can subscribe to `comments`, `mentions`, and `story_insights` pointing to a future webhook callback URL if you want near-real-time comment notifications in addition to the 6-hour scheduled sync (`0 0 */6 * * *`).

---

## 7. Verifying Real Account Sync
1. Sign into `/admin` on your website.
2. Open the **Instagram Sync** tab and confirm **API Credentials: Configured**.
3. Click **SYNC NOW**.
4. Check:
   - **Authorization Status** flips to `Authorized` and **Recent Sync Logs** records `SUCCESS` with `itemsSynced > 0`.
   - `/reels` and the Home page **OUR CREATIVE UNIVERSE** section render your real `@funny_thingzzz_07` Reel covers, and clicking any card opens its `https://www.instagram.com/reel/...` permalink.
   - **THE GROWTH OF FUNNYTHINGZZZ07** displays your live follower count, `Combined Views Across Synced Reels & Posts`, and `Last updated: [timestamp]`.
   - If Meta permissions are still pending approval, use the **Manual Reel Import (Fallback)** form inside **Admin → Reels & Covers** to import official Reel links and covers immediately.
