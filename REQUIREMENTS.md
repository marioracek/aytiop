# Project Requirements & Setup Guide

Aby sme mohli začať s implementáciou, budem od teba potrebovať nasledujúce API kľúče a nastavenia. Prosím, získaj ich a ulož si ich (zatiaľ mi ich nemusíš posielať, len ich maj pripravené na vloženie do `.env` súboru).

## 1. Supabase (Databáza & Auth)
Budeme potrebovať backend.
1. Choď na [supabase.com](https://supabase.com/) a vytvor nový projekt.
2. V nastaveniach projektu (Project Settings -> API) nájdi:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (pre admin prístup, ak bude treba)

## 2. Google Cloud Platform (Pre Google Calendar & Login)
1. Choď na [Google Cloud Console](https://console.cloud.google.com/).
2. Vytvor nový projekt (napr. "Life Organizer").
3. V menu **APIs & Services** -> **Library** povoľ:
   - **Google Calendar API**
4. V menu **APIs & Services** -> **OAuth consent screen**:
   - Nastav typ na "External" (alebo Internal ak máš Workspace).
   - Pridaj testovacieho používateľa (tvoj email).
   - V "Scopes" pridaj `.../auth/calendar` a `.../auth/userinfo.email`.
5. V menu **APIs & Services** -> **Credentials** -> **Create Credentials** -> **OAuth Client ID**:
   - Typ: Web application.
   - Authorized redirect URIs:
     - Pre lokálny vývoj: `http://localhost:3000/api/auth/callback/google`
   - Získaj:
     - `GOOGLE_CLIENT_ID`
     - `GOOGLE_CLIENT_SECRET`

## 3. TickTick Open API
1. Choď na [TickTick Developer Center](https://developer.ticktick.com/manage).
2. Zaregistruj novú app.
3. Redirect URL: `http://localhost:3000/api/auth/callback/ticktick` (tento endpoint vytvoríme).
4. Získaj:
   - `TICKTICK_CLIENT_ID`
   - `TICKTICK_CLIENT_SECRET`

---
**Až budeš mať tieto veci pripravené (alebo aspoň Supabase a Google), môžeme začať s Taskom 1.**
