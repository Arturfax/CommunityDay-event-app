# CommunityDay — Mobilna aplikacija za događaje

## 1. Pregled projekta

**CommunityDay** je mobilna aplikacija za povezivanje učesnika događaja/konferencija. Omogućava registraciju (whitelist), pregled agende, glasanje za teme predavanja, umrežavanje učesnika, pregled stručnjaka po državama i upravljanje prehrambenim preferencama.

**Ciljne platforme:** iOS i Android

---

## 2. Tehnološki stack

| Sloj | Tehnologija | Obrazloženje |
|------|-------------|--------------|
| Frontend | **React Native + Expo** | Jedan codebase za iOS i Android, brz razvoj, veliki ekosistem |
| UI biblioteka | **React Native Paper** | Material Design komponente, teme, dark mode podrška |
| Navigacija | **React Navigation v6** | Stack, Tab i Drawer navigacija |
| State management | **Zustand** | Lagan, jednostavan, kompatibilan sa offline persistencijom |
| Backend | **Firebase** | Auth, Firestore, Cloud Functions, FCM |
| Baza podataka | **Cloud Firestore** | Real-time sync, offline podrška, NoSQL |
| Autentifikacija | **Firebase Auth** | Email/password, whitelist verifikacija |
| Push notifikacije | **Firebase Cloud Messaging (FCM)** + **expo-notifications** | Cross-platform push notifikacije |
| Offline storage | **Firestore offline persistence** + **AsyncStorage** | Agenda i profil dostupni bez interneta |
| Slike | **expo-image-picker** + **Firebase Storage** | Upload i prikaz profilnih slika |
| Zastavice | **react-native-country-flag** ili emoji flags | Prikaz zastava pored država |
| Jezik | **TypeScript** | Type safety, bolje DX |

---

## 3. Struktura projekta

```
CommunityDay/
├── app/                          # Expo Router fajl-bazirano rutiranje
│   ├── (auth)/                   # Auth ekrani (neprijavljen korisnik)
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   └── _layout.tsx
│   ├── (tabs)/                   # Glavni tab ekrani (prijavljen korisnik)
│   │   ├── home.tsx              # Početna / dashboard
│   │   ├── agenda.tsx            # Agenda događaja
│   │   ├── experts.tsx           # Stručnjaci po državama
│   │   ├── connections.tsx       # Moje konekcije
│   │   ├── profile.tsx           # Moj profil
│   │   └── _layout.tsx
│   ├── (admin)/                  # Admin ekrani
│   │   ├── users.tsx
│   │   ├── lectures.tsx
│   │   ├── experts.tsx
│   │   ├── whitelist.tsx
│   │   ├── food-report.tsx
│   │   └── _layout.tsx
│   ├── lecture/[id].tsx          # Detalji predavanja + glasanje
│   ├── expert/[id].tsx           # Detalji stručnjaka
│   ├── user/[id].tsx             # Profil drugog korisnika
│   └── _layout.tsx               # Root layout
├── src/
│   ├── components/               # Reusable UI komponente
│   │   ├── AgendaCard.tsx
│   │   ├── ExpertCard.tsx
│   │   ├── ConnectionCard.tsx
│   │   ├── PollOption.tsx
│   │   ├── CountryFlag.tsx
│   │   ├── InterestChip.tsx
│   │   └── ...
│   ├── hooks/                    # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useFirestore.ts
│   │   ├── useLectures.ts
│   │   ├── useConnections.ts
│   │   └── useNotifications.ts
│   ├── services/                 # Firebase i API servisi
│   │   ├── firebase.ts           # Firebase konfiguracija
│   │   ├── authService.ts
│   │   ├── lectureService.ts
│   │   ├── expertService.ts
│   │   ├── connectionService.ts
│   │   ├── voteService.ts
│   │   └── notificationService.ts
│   ├── stores/                   # Zustand stores
│   │   ├── authStore.ts
│   │   ├── agendaStore.ts
│   │   └── connectionStore.ts
│   ├── types/                    # TypeScript tipovi
│   │   └── index.ts
│   ├── utils/                    # Pomoćne funkcije
│   │   ├── constants.ts
│   │   ├── helpers.ts
│   │   └── validators.ts
│   └── theme/                    # React Native Paper tema
│       └── index.ts
├── assets/                       # Slike, fontovi, ikonice
├── functions/                    # Firebase Cloud Functions
│   ├── src/
│   │   ├── index.ts
│   │   ├── onUserCreate.ts      # Whitelist verifikacija
│   │   ├── onConnectionRequest.ts
│   │   └── sendNotification.ts
│   ├── package.json
│   └── tsconfig.json
├── firestore.rules               # Firestore security rules
├── app.json                      # Expo konfiguracija
├── tsconfig.json
├── package.json
└── project.md                    # Ovaj fajl
```

---

## 4. Moduli aplikacije

### 4.1 Registracija i prijava (Auth)

**Princip:** Whitelist — organizator unapred unese email adrese učesnika u Firestore kolekciju `whitelist`. Samo korisnici čiji email postoji na listi mogu da se registruju.

**Tok registracije:**
1. Korisnik unosi email → aplikacija proverava da li email postoji u `whitelist` kolekciji
2. Ako postoji → prikazuje formu za registraciju
3. Ako ne postoji → prikazuje poruku "Vaš email nije na listi učesnika"
4. Po uspešnoj registraciji → kreira se Firebase Auth nalog i Firestore `users` dokument

**Polja za registraciju:**
- Ime i prezime
- Email (provera na whitelist)
- Lozinka (min 8 karaktera)
- Država (dropdown sa zastavama)
- Kompanija / pozicija
- Interesovanja (multi-select čipovi)
- Alergije / prehrambene napomene

**Ekrani:**
- `LoginScreen` — email + lozinka, link ka registraciji
- `RegisterScreen` — korak-po-korak (stepper) forma

**Firebase Auth:** Email/password provider

---

### 4.2 Profil korisnika

**Prikaz:**
- Profilna slika (upload ili placeholder avatar sa inicijalima)
- Ime i prezime
- Država + zastava (emoji ili ikonica)
- Kompanija / pozicija
- Lista interesovanja (čipovi)
- LinkedIn profil link
- Toggle: "Želim da primam zahteve za konekciju"
- Prehrambene napomene (vidljivo SAMO korisniku i organizatoru)

**Akcije:**
- Editovanje profila
- Promena lozinke
- Logout

---

### 4.3 Agenda događaja

**Prikaz:**
- Segmentirana lista po danima (tab za svaki dan eventa)
- Svaka stavka prikazuje:
  - Vreme (od–do)
  - Naziv predavanja
  - Ime predavača
  - Sala / lokacija
  - Broj glasova (poll indikator)
- Klik na stavku → detalji predavanja

**Filteri:**
- Po danu
- Po sali/lokaciji
- Po temi/interesovanju

**Offline:** Agenda se kešira lokalno i dostupna je bez interneta.

---

### 4.4 Glasanje za teme predavanja (Poll)

**Tok:**
1. Korisnik otvara detalje predavanja
2. Vidi listu ponuđenih tema/podtema (definisao organizator ili predavač)
3. Bira jednu ili više tema koje ga zanimaju
4. Rezultati su vidljivi u real-time-u (progress bar za svaku temu)

**Primer:**
```
Predavanje: "AI u finansijama"
┌─────────────────────────────────────┐
│ Šta vas najviše zanima?             │
│                                     │
│ ■■■■■■■■░░░░  Automatizacija (42%)  │
│ ■■■■■░░░░░░░  Fraud detection (28%) │
│ ■■■░░░░░░░░░  LLM chatbotovi (18%) │
│ ■■░░░░░░░░░░  ERP integracija (12%) │
└─────────────────────────────────────┘
```

**Ko vidi rezultate:**
- Učesnik: vidi procente nakon glasanja
- Predavač: vidi detaljne rezultate + listu korisnika koji su glasali
- Organizator: vidi sve

---

### 4.5 Stručnjaci po državama

**Prikaz:**
- SectionList grupisana po državama
- Svaka sekcija: zastava + naziv države
- Svaki stručnjak: ime, oblast ekspertize, kompanija, status dostupnosti

**Detalji stručnjaka:**
- Bio / opis
- Oblast ekspertize
- Kompanija / funkcija
- Raspored dostupnosti po danima
- Trenutni status (dostupan / nije dostupan — izračunato iz rasporeda)
- Dugme za kontakt/konekciju

**Primer prikaza:**
```
🇷🇸 Srbija
  ├── Marko Petrović — AI / Data — Dostupan
  └── Ana Jovanović — Product / UX — Nije dostupan

🇩🇪 Nemačka
  └── Lukas Weber — Cybersecurity — Dostupan
```

---

### 4.6 Dostupnost stručnjaka

**Prikaz po danima:**
```
Utorak, 15. mart
  🟢 10:00 – 13:00  (Kancelarija A)

Sreda, 16. mart
  🟢 14:00 – 18:00  (Kancelarija B)
```

**Real-time status:** Cloud Function izračunava da li je stručnjak trenutno dostupan na osnovu datuma/vremena.

---

### 4.7 Interesovanja

**Ponuđena lista:**
- AI / Machine Learning
- FinTech
- Product Management
- UX/UI Design
- Cybersecurity
- Sales & Marketing
- Startups & Innovation
- DevOps / Cloud
- Data Science
- Blockchain / Web3

**Funkcionalnosti:**
- Korisnik bira iz ponuđene liste (čipovi)
- Opcija za ručni unos novog interesovanja
- Interesovanja se koriste za:
  - Preporuke konekcija ("Korisnici sa sličnim interesovanjima")
  - Filtriranje agende po relevantnosti
  - Statistika za organizatora

---

### 4.8 Konekcije među korisnicima

**Tok:**
1. Korisnik A vidi profil Korisnika B
2. Pritisne "Connect" dugme
3. Korisnik B dobija push notifikaciju
4. Korisnik B prihvata ili odbija zahtev
5. Ako prihvati → međusobno se otključava LinkedIn link
6. Oba korisnika vide jedan drugog u "Moje konekcije"

**Statusi zahteva:**
- `pending` — poslat, čeka odgovor
- `accepted` — prihvaćen
- `declined` — odbijen

**Ekran "Moje konekcije":**
- Lista prihvaćenih konekcija sa imenom, zastavom, kompanijom
- Sekcija "Zahtevi na čekanju" (primljeni)
- Sekcija "Poslati zahtevi"

---

### 4.9 Hrana i alergije

**Unos:** Pri registraciji ili u profilu.

**Opcije (multi-select):**
- Nema alergija / posebnih zahteva
- Vegetarijanac
- Vegan
- Halal
- Gluten free
- Lactose free
- Alergija na kikiriki
- Alergija na morske plodove
- Ostalo (slobodan tekst)

**Vidljivost:** Samo korisnik i organizator (admin) vide ove podatke. Drugi učesnici NE vide.

**Admin izveštaj:** Organizator ima sumarni pregled:
```
Ukupno učesnika: 150
Bez posebnih zahteva: 98
Vegetarijanac: 22
Vegan: 8
Halal: 12
Gluten free: 5
Ostale alergije: 5
```

---

## 5. Firebase — Struktura baze (Firestore kolekcije)

### `whitelist` (kolekcija)
```
{
  email: string           // Email adresa učesnika
  addedBy: string         // ID organizatora koji je dodao
  addedAt: timestamp
  registered: boolean     // Da li se korisnik registrovao
}
```

### `users` (kolekcija)
```
{
  uid: string             // Firebase Auth UID
  firstName: string
  lastName: string
  email: string
  countryCode: string     // ISO kod države (npr. "RS", "DE")
  countryName: string
  company: string
  position: string
  linkedinUrl: string
  profileImageUrl: string
  role: "attendee" | "speaker" | "admin"
  interests: string[]
  allergies: string[]
  foodPreferences: string[]
  foodNotes: string       // Slobodan tekst za posebne napomene
  acceptingConnections: boolean
  fcmToken: string        // Za push notifikacije
  createdAt: timestamp
  updatedAt: timestamp
}
```

### `countries` (kolekcija)
```
{
  code: string            // "RS", "DE", "US"...
  name: string            // "Srbija", "Nemačka"...
  flagEmoji: string       // "🇷🇸"
}
```

### `interests` (kolekcija)
```
{
  name: string            // "AI", "FinTech"...
  category: string        // Opciona kategorija
}
```

### `lectures` (kolekcija)
```
{
  title: string
  description: string
  speakerId: string       // Reference na users dokument
  speakerName: string     // Denormalizovano za brži prikaz
  startTime: timestamp
  endTime: timestamp
  location: string        // Sala / lokacija
  day: string             // "2026-03-15"
  topics: [               // Podkolekcija ili array
    {
      id: string
      title: string
      voteCount: number   // Denormalizovan broj glasova
    }
  ]
  totalVotes: number
  createdAt: timestamp
}
```

### `votes` (kolekcija)
```
{
  userId: string
  lectureId: string
  topicId: string
  createdAt: timestamp
}
```
*Compound index: `userId` + `lectureId` + `topicId` (sprečava duplo glasanje)*

### `experts` (kolekcija)
```
{
  firstName: string
  lastName: string
  countryCode: string
  countryName: string
  expertise: string
  company: string
  bio: string
  profileImageUrl: string
  availability: [         // Array ili podkolekcija
    {
      date: string        // "2026-03-15"
      startTime: string   // "10:00"
      endTime: string     // "13:00"
      location: string    // "Kancelarija A"
    }
  ]
}
```

### `connections` (kolekcija)
```
{
  fromUserId: string
  toUserId: string
  status: "pending" | "accepted" | "declined"
  createdAt: timestamp
  updatedAt: timestamp
}
```

### `notifications` (kolekcija — opciono za istoriju)
```
{
  userId: string
  type: "connection_request" | "connection_accepted" | "lecture_reminder" | "poll_open"
  title: string
  body: string
  data: object            // Dodatni podaci (lectureId, fromUserId...)
  read: boolean
  createdAt: timestamp
}
```

---

## 6. Navigacija i ekrani

### Neprijavljen korisnik
```
AuthStack
├── LoginScreen
└── RegisterScreen (stepper: podaci → interesovanja → hrana → završetak)
```

### Prijavljen korisnik (učesnik/predavač)
```
MainTabs
├── Home (dashboard — dobrodošlica, nadolazeće predavanje, preporuke)
├── Agenda (lista predavanja po danima)
├── Stručnjaci (SectionList po državama)
├── Konekcije (moje konekcije + zahtevi)
└── Profil (moj profil + podešavanja)

Modalni / stack ekrani:
├── LectureDetailScreen (detalji + poll glasanje)
├── ExpertDetailScreen (bio + dostupnost)
├── UserProfileScreen (profil drugog korisnika + Connect dugme)
└── EditProfileScreen
```

### Admin panel
```
AdminStack
├── Upravljanje korisnicima (lista, pregled, uloge)
├── Upravljanje predavanjima (CRUD)
├── Upravljanje stručnjacima (CRUD + dostupnost)
├── Whitelist (dodavanje emailova)
├── Izveštaj o hrani (sumarni pregled alergija)
└── Rezultati glasanja (po predavanju)
```

---

## 7. Korisničke uloge i permisije

| Funkcionalnost | Učesnik | Predavač | Admin |
|----------------|---------|----------|-------|
| Registracija/login | ✅ | ✅ | ✅ |
| Uređivanje profila | ✅ | ✅ | ✅ |
| Pregled agende | ✅ | ✅ | ✅ |
| Glasanje za teme | ✅ | ❌ (ne glasa za svoja) | ❌ |
| Pregled rezultata glasanja | Samo % | Detaljno (svoja) | Sve |
| Slanje konekcija | ✅ | ✅ | ✅ |
| Pregled stručnjaka | ✅ | ✅ | ✅ |
| Pregled prehrambenih podataka | Samo svoji | Samo svoji | Svi |
| CRUD predavanja | ❌ | ❌ | ✅ |
| CRUD stručnjaka | ❌ | ❌ | ✅ |
| Upravljanje whitelistom | ❌ | ❌ | ✅ |
| Upravljanje korisnicima | ❌ | ❌ | ✅ |

**Firestore Security Rules** obezbeđuju da se permisije poštuju na nivou baze.

---

## 8. Offline strategija

| Podatak | Offline dostupan | Metod |
|---------|-----------------|-------|
| Agenda / predavanja | ✅ | Firestore offline persistence |
| Moj profil | ✅ | Firestore persistence + AsyncStorage |
| Lista stručnjaka | ✅ | Firestore persistence |
| Glasanje | ❌ (zahteva internet) | — |
| Slanje konekcija | ❌ (zahteva internet) | — |
| Push notifikacije | ❌ (zahteva internet) | — |
| Promena profila | ✅ (sinhronizuje kad dođe net) | Firestore offline queue |

**Implementacija:**
```typescript
// firebase.ts
import { initializeFirestore, persistentLocalCache } from 'firebase/firestore';

const db = initializeFirestore(app, {
  localCache: persistentLocalCache()
});
```

---

## 9. Push notifikacije

**Tipovi notifikacija:**

| Tip | Okidač | Primer poruke |
|-----|--------|---------------|
| Zahtev za konekciju | Korisnik pošalje zahtev | "Marko Petrović želi da se poveže sa vama" |
| Konekcija prihvaćena | Korisnik prihvati zahtev | "Ana Jovanović je prihvatila vaš zahtev" |
| Podsetnik za predavanje | 15 min pre početka | "AI u finansijama počinje za 15 minuta u Sali A" |
| Novo glasanje | Organizator otvori poll | "Glasajte za teme predavanja: AI u finansijama" |

**Implementacija:**
- `expo-notifications` za registraciju i prijem na uređaju
- Firebase Cloud Functions za slanje (server-side)
- FCM token se čuva u `users` dokumentu

---

## 10. Faze razvoja

### Faza 1 — MVP (3-4 nedelje)
- [ ] Setup projekta (Expo + Firebase + React Native Paper)
- [ ] Firebase konfiguracija (Auth, Firestore, Rules)
- [ ] Whitelist mehanizam
- [ ] Registracija i login ekrani
- [ ] Profil korisnika (prikaz i editovanje)
- [ ] Agenda ekran (lista predavanja po danima)
- [ ] Detalji predavanja
- [ ] Glasanje za teme (poll)
- [ ] Osnovna navigacija (tabs + stack)

### Faza 2 — Konekcije i stručnjaci (2-3 nedelje)
- [ ] Stručnjaci po državama
- [ ] Dostupnost stručnjaka
- [ ] Konekcije (slanje, prihvatanje, odbijanje)
- [ ] LinkedIn otključavanje nakon konekcije
- [ ] Preporuke konekcija na osnovu interesovanja

### Faza 3 — Admin i notifikacije (2-3 nedelje)
- [ ] Admin panel (CRUD za predavanja, stručnjake, whitelist)
- [ ] Izveštaj o prehrambenim preferencama
- [ ] Push notifikacije (FCM + Cloud Functions)
- [ ] Podsetnici za predavanja

### Faza 4 — Polish i deploy (1-2 nedelje)
- [ ] Offline podrška (keširanje agende i profila)
- [ ] UI/UX poliranje, animacije
- [ ] Testiranje na iOS i Android
- [ ] App Store i Google Play priprema
- [ ] Beta testiranje sa organizatorima

---

## 11. Ključne komande za pokretanje

```bash
# Inicijalizacija projekta
npx create-expo-app CommunityDay --template expo-template-blank-typescript

# Instalacija ključnih zavisnosti
npx expo install react-native-paper react-native-safe-area-context
npx expo install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/native-stack
npx expo install firebase
npx expo install expo-notifications expo-image-picker expo-secure-store
npm install zustand

# Firebase Cloud Functions
cd functions && npm install

# Pokretanje
npx expo start
```

---

## 12. Dizajn smernice

**Tema:** Light mode (primary), opcioni dark mode
**Primary boja:** Plava (#1976D2) ili boja brenda događaja
**Font:** Sistemski font (Roboto na Android, SF Pro na iOS)

**Komponente (React Native Paper):**
- `Card` — za stavke agende i stručnjake
- `Chip` — za interesovanja i tagove
- `Button` — za akcije (Connect, Vote)
- `ProgressBar` — za rezultate glasanja
- `SegmentedButtons` — za filtriranje po danima
- `FAB` — za admin akcije (dodavanje)
- `Searchbar` — za pretragu korisnika/stručnjaka
- `Avatar` — za profilne slike
- `Badge` — za notifikacije i zahteve na čekanju
