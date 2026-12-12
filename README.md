<div align="center">
  <a href="https://stayhunt.pages.dev/">
    <img src=".github/assets/hero-banner.svg" alt="StayHunt — Find a student stay that feels like home" width="100%" />
  </a>

  <br />

  <p>
    <a href="https://stayhunt.pages.dev/">
      <img src="https://img.shields.io/badge/LIVE_APP-stayhunt.pages.dev-ea580c?style=for-the-badge&logo=cloudflarepages&logoColor=white" alt="Live App" />
    </a>
    <a href="https://mehakpathania07.github.io/StayHunt/">
      <img src="https://img.shields.io/badge/MIRROR-GitHub_Pages-1c1917?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Pages" />
    </a>
    <a href="https://github.com/mehakpathania07/StayHunt/stargazers">
      <img src="https://img.shields.io/github/stars/mehakpathania07/StayHunt?style=for-the-badge&color=f97316&labelColor=1c1917" alt="Stars" />
    </a>
  </p>

  <img src=".github/assets/features-bento.svg" alt="StayHunt interactive features showcase" width="100%" />
</div>

<br />

<details>
<summary><b>⚡ Quick Start (4 steps)</b></summary>

```bash
git clone https://github.com/mehakpathania07/StayHunt.git && cd StayHunt
npm install
cp .env.example .env   # add your VITE_FIREBASE_* keys
npm run dev            # http://localhost:3000
```

</details>

<details>
<summary><b>🧩 Interactive Architecture &amp; Roles</b></summary>

```mermaid
flowchart LR
    S["🎓 Student"] -->|Filter & Wishlist| UI["StayHunt SPA"]
    P["🏠 Provider"] -->|Submit Pending Stay| UI
    A["🛡️ Admin"] -->|Approve & Triage| UI
    UI <-->|Auth & Realtime Sync| FB[("Firebase Auth + Firestore")]
```

- **Students** — Filter stays by college, area, rent, Wi-Fi & meals; save to cloud wishlist; book & track visits.
- **Providers** — Submit new properties for review and toggle `Available` / `Full` status in real time.
- **Admins** — Approve/reject listings, manage CRUD, and accept, archive, or close student visit requests.

</details>

<details>
<summary><b>📍 Palampur Campuses &amp; Tech Stack</b></summary>

| Campuses | Areas | Stack |
|---|---|---|
| Sri Sai University | Palampur, Sungal | React 19 + Vite 8 |
| CSK HPKV | Banuri, Padhiarkhar | Tailwind CSS v4 |
| Govt. College Palampur | Maranda, Panchrukhi | Firebase 13 + Lucide |

</details>
