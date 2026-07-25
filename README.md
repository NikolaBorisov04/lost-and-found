# Lost & Found - Web Aplikacija za Pronalaženje i Prijavu Izgubljenih Predmeta

## O Projektu

Lost & Found je web platforma namenjena akademskoj zajednici koja omogućava studentima i zaposlenima na fakultetima brzo i efikasno objavljivanje oglasa o izgubljenim i pronađenim predmetima. Platforma olakšava komunikaciju između pronalazača i vlasnika izgubljenih predmeta kroz centralizovani sistem obaveštenja i komentara.

Aplikacija je razvijena kao projekat iz predmeta **Softversko inženjerstvo** na **Elektronskom fakultetu u Nišu**.

### Autori
* **Nikola Borisov**
* **Aleksa Milivojević**

---

## Tehnološki Stack (MEAN Stack)

Aplikacija je realizovana primenom MEAN stack-a u kombinaciji sa savremenim alatima za obradu medija, bezbednost i autentifikaciju:

* **MongoDB** - NoSQL baza podataka za fleksibilno i performantno skladištenje informacija o korisnicima, oglasima, komentarima i fakultetima.
* **Express.js** - Bekend okvir za Node.js koji pruža stabilnu RESTful API arhitekturu i middleware mehanizme.
* **Angular** - Savremeni frontend okvir sa podrškom za komponente, reaktivno upravljanje stanjem (Angular Signals, RxJS) i višejezične prevode.
* **Node.js** - Pokretačko okruženje na strani servera.

### Dodatne biblioteke i servisi
* **JWT (JSON Web Tokens) & Cookies** - Sigurna autentifikacija i autorizacija korisničkih sesija.
* **Cloudinary** - Skladištenje i optimizacija slika oglasnih predmeta i profilnih slika.
* **Nodemailer** - Slanje e-mail obaveštenja o pristiglim komentarima ili moderatorskim akcijama.
* **SCSS & CSS** - Modeli stilizovanja za odzivan (responsive) i čist korisnički interfejs.

---

## Ključne Funkcionalnosti

### 1. Sistem Oglasa i Pretraga
* Korisnici mogu kreirati oglase za izgubljene ili pronađene predmete uz naslov, opis i opcionu sliku.
* Pretraga i filtriranje oglasa po nazivu, datumu objave i statusu pronađeno/izgubljeno.
* Mogućnost označavanja predmeta kao pronađenog čime se status oglasa ažurira.

### 2. Komunikacija i Komentari
* Interakcija se odvija putem sistema komentara unutar svakog oglasa gde korisnici razmenjuju informacije o mestu i vremenu preuzimanja predmeta.
* Automatska e-mail obaveštenja obaveštavaju vlasnika oglasa kada drugi korisnik ostavi komentar na njegovom oglasu.

### 3. Izolacija po Fakultetima
* Platforma je koncipirana tako da pruža nezavisne portale za svaki fakultet na osnovu dozvoljenih email domena pri registraciji.
* Korisnici pristupaju sadržaju i oglasima koji su specifični za njihov fakultet.

### 4. Sistem Uloga i Permisija
* **Registrovani Korisnik**: Objavljuje oglase, ostavlja komentare i upravlja sopstvenim profilom.
* **Moderator**: Svaki fakultet ima po jednog moderatora zaduženog za kontrolu sadržaja i održavanje reda na portalu tog fakulteta (izricanje vremenskih zabrana korisnicima).
* **Administrator**: Poseduje potpun pristup svim oglasima, komentarima, fakultetima i korisničkim nalozima na celoj platformi, ima mogucnost dodavanja novih fakulteta i novih dozvoljenih email domena platformi, kao i mogucnost da brise tudje komentare i oglase.

---

## Arhitektura Sistema

Projekat je podeljen u dve glavne celine:

```text
Aplikacija/
├── Backend/          # Node.js + Express REST API
│   ├── src/
│   │   ├── config/       # Konfiguracija baze i eksternih servisa
│   │   ├── controllers/  # Poslovna logika za korisnike, oglase, komentare, fakultete
│   │   ├── middleware/   # Autentifikacija, provera uloga, upload fajlova
│   │   ├── models/       # Mongoose šeme (User, Post, Comment, Faculty)
│   │   ├── routes/       # API rute
│   │   └── services/     # Mailer servis za e-mail obaveštenja
│   └── index.js
│   └── app.js
│
└── Frontend/         # Angular Single Page Application (SPA)
    ├── src/
    │   ├── app/
    │   │   ├── core/         # Servisi (Auth, Post, Comment, Faculty, User)
    │   │   ├── pages/        # Stranice (Welcome, Home, Login, Register, Timeout Management...)
    │   │   └── shared/       # Komponente (Header, Sidebar, Footer)
```

---

## Uputstvo za Pokretanje Projekta

### Preduslovi
* Node.js (verzija 18 ili novija)
* npm
* MongoDB baza podataka (lokalno ili MongoDB Atlas)
* Cloudinary nalog za skladištenje slika

### 1. Pokretanje Bekenda

1. Pozicionirajte se u direktorijum bekenda:
   ```bash
   cd Aplikacija/Backend
   ```

2. Instalirajte zavisnosti:
   ```bash
   npm install
   ```

3. Kreirajte `.env` datoteku u korenu `Backend` direktorijuma sa sledećim parametrom:
   ```env
   MONGODB_URI=your-MongoDB-URI
   PORT=8000
   NODE_ENV=development
   JWT_SECRET=your-jwt-secret
   JWT_REFRESH_SECRET=your-jwt-secret-refreshkey
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=your-api-key
   CLOUDINARY_API_SECRET=your-api-secret
   SMTP_HOST=your-smtp-host
   SMTP_PORT=2525
   SMTP_USER=your-smtp-username
   SMTP_PASS=your-smtp-password
   ```

4. Pokrenite server:
   ```bash
   npm run dev
   ```

### 2. Pokretanje Frontenda

1. Pozicionirajte se u direktorijum frontenda:
   ```bash
   cd Aplikacija/Frontend
   ```

2. Instalirajte zavisnosti:
   ```bash
   npm install
   ```

3. Pokrenite Angular razvojni server:
   ```bash
   ng serve
   ```

4. Otvorite web čitač i pristupite aplikaciji na adresi `http://localhost:4200`.

---

## Licenca

Ovaj projekat je izrađen u akademske svrhe u okviru studijskog programa na Elektronskom fakultetu u Nišu.