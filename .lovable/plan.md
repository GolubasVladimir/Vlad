
## 1. Admin Panel — filtru default „În așteptare"

În tab-ul **Oferte Vânzători** (tab-ul implicit la deschiderea Admin), schimb filtrul default din `Toate Statusurile` în `În așteptare` (`pending`).

*(Confirmă dacă vrei același comportament și la tab-urile "Comenzi Cumpărare" și "Retururi" — momentan presupun doar Oferte Vânzători.)*

## 2. Pagina Retururi — titlu clickabil pentru detalii

În tab-ul **Retururi** din Admin, fiecare rând va deveni expandabil:
- Click pe titlu → se deschide inline (accordion) cu toate detaliile (produs, IMEI, client, comandă, adresă, poze, statistici, formular update status).
- Elimin dialog-ul separat și mut conținutul lui în zona expandată.

*(Dacă te referi la pagina **Cererile mele de retur** a utilizatorului, spune-mi — acolo deja sunt afișate toate detaliile.)*

## 3. Sistem nou „Garanțiile Mele"

### Bază de date
Tabel nou `warranty_requests`:
- `id`, `user_id`, `order_id`, `product_unit_id`, `imei`, `product_name`, `product_color`, `product_storage`
- `reason` (text, motiv detaliat), `pickup_date` (data ridicării de la adresă), `pickup_address` (jsonb)
- `status` enum: `new`, `in_review`, `awaiting_pickup`, `received`, `in_repair`, `repaired`, `shipped_back`, `completed`, `rejected`
- `admin_notes`, `images[]`, `created_at`, `updated_at`
- RLS: user vede/creează doar ale lui, admin vede/update tot
- Storage: refolosesc bucket-ul privat `return-photos` (sau creez `warranty-photos` similar)

### Frontend
- Buton nou **„Trimite în Garanție"** sub butonul „Solicită returnare" în `PurchaseOrderHistory` (eligibil pentru comenzi `delivered` / `paid`, fără limită de 30 zile sau o limită diferită — confirmă).
- Componentă nouă `WarrantyRequestDialog.tsx` (clonă a `ReturnRequestDialog`):
  - Selectare produs, IMEI auto, culoare, memorie (read-only)
  - **Motiv (textarea obligatorie, detaliat)**
  - **Data ridicării** (date picker)
  - **Adresă de ridicare** (pre-populată din comandă, editabilă)
  - Poze opționale (max 5)
  - Sub formular, text informativ:
    > **IMPORTANT!**
    > Te rugăm să te asiguri că ai orice conturi eliminate de pe dispozitiv (iCloud, Android - Samsung, Huawei sau Xiaomi - sau alte conturi personale), acesta fiind resetat complet din fabrică și că nu ai coduri de acces existente. De asemenea, te rugăm să nu trimiți produsul cu accesorii (huse, încărcătoare, căști etc.)
    >
    > Este important să detaliezi motivul trimiterii în garanție cât mai mult posibil pentru a îl putea replica în service și pentru ca reparația să fie de succes.
    >
    > Te asigurăm că facem tot posibilul să soluționăm situația în cel mai scurt timp!
    >
    > O reparație în service-ul nostru durează în medie 2–10 zile lucrătoare și vom actualiza informația mereu pentru tine, prin SMS/mail și contul tău de client.

- Componentă nouă `MyWarranties.tsx` (similar `MyReturns`)
- Hook nou `useWarranties.ts` (`useUserWarranties`, `useAdminWarranties`, `useCreateWarranty`, `useUpdateWarranty`)
- Tab nou **„Garanțiile Mele"** în Dashboard (lângă Retururi)
- Tab nou **„Garanții"** în Admin (paralel cu Retururi) cu același pattern expandabil

### Notificări
Edge function nouă `send-warranty-notification` + `send-warranty-status-email` (clone ale celor de retur), cu același pattern de auth & HTML-escape.

## 4. FAQ — topic nou

Adaug în `src/components/FAQ.tsx` un item nou: **„Cum trimit un produs în garanție?"** cu textul exact furnizat (cele 5 puncte).

---

## Întrebări înainte să încep

1. Filtrul default `pending` se aplică doar la „Oferte Vânzători", sau și la „Comenzi Cumpărare" / „Retururi"?
2. Pentru garanție există o limită de timp (ex. 12 / 24 luni de la livrare)? Sau orice comandă `delivered` este eligibilă?
3. Notificările email pentru garanție: vrei să fie configurate de la început sau pot să le las pentru iterația următoare?
4. „Pagina de retur" la punctul 2 = pagina admin sau pagina clientului?
