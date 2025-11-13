# 🌱 PAC-Zen Family

> **Simulatore open-source per la pianificazione degli investimenti familiari**

[![Licenza: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript)](https://www.typescriptlang.org/)

**PAC-Zen Family** è un'applicazione educativa per aiutare le famiglie italiane a pianificare investimenti a lungo termine per il futuro dei propri figli attraverso strategie di **Piano di Accumulo del Capitale (PAC)**.

[📖 English Documentation](README.md) | [🚀 Demo Live](#) | [🤝 Contribuisci](CONTRIBUTING.md)

---

## ✨ Funzionalità Principali

- **Simulatore PAC**: Calcola proiezioni di investimento con scenari di volatilità realistica
- **Portfolio Lab**: Confronta strategie di investimento multiple
- **Giardino della Ricchezza**: Dashboard gamificata che visualizza la crescita come un giardino
- **Sistema Achievement**: Sblocca badge al raggiungimento dei traguardi
- **Chatbot PacZen**: Assistente AI per la guida agli investimenti (scopo educativo)
- **Export PDF**: Genera report professionali dei tuoi investimenti
- **Grafici Interattivi**: Visualizzazioni in tempo reale con Recharts

---

## 🚀 Installazione Rapida

```bash
# Clona il repository
git clone https://github.com/PMIScoutAI/pac-zen-family.git
cd pac-zen-family

# Installa le dipendenze
npm install

# Configura le variabili d'ambiente
cp .env.example .env
# Modifica .env con le tue credenziali Supabase

# Avvia il server di sviluppo
npm run dev
```

**📖 Per istruzioni dettagliate, leggi [SETUP.md](SETUP.md)**

---

## 🏗️ Stack Tecnologico

- **Frontend**: React 18 + TypeScript + Vite + TailwindCSS
- **Backend**: Supabase (PostgreSQL + Auth)
- **API**: Vercel Serverless Functions
- **Grafici**: Recharts
- **Animazioni**: Framer Motion
- **Gestione Stato**: Zustand

---

## 🎓 Scopo Educativo

Questo progetto è ideale per:
- **Famiglie** che vogliono imparare strategie di investimento a lungo termine
- **Educatori finanziari** che insegnano i principi del PAC
- **Sviluppatori** che studiano l'architettura React + Supabase
- **Studenti** che esplorano lo sviluppo full-stack con TypeScript

> **⚠️ Disclaimer**: Questo è uno strumento educativo, non un consulto finanziario. Consulta sempre un consulente finanziario qualificato prima di prendere decisioni di investimento.

---

## 🤝 Come Contribuire

Accettiamo contributi dalla community! Ecco come puoi aiutare:

1. 🐛 **Segnala bug** via [GitHub Issues](https://github.com/PMIScoutAI/pac-zen-family/issues)
2. 💡 **Suggerisci funzionalità** nelle [Discussions](https://github.com/PMIScoutAI/pac-zen-family/discussions)
3. 🔧 **Invia Pull Request** seguendo la nostra [Guida Contributori](CONTRIBUTING.md)
4. 📖 **Migliora la documentazione**

---

## 📂 Struttura del Progetto

```
pac-zen-family/
├── api/                    # Funzioni Serverless Vercel
├── src/
│   ├── components/        # Componenti React
│   ├── stores/           # Gestione stato Zustand
│   ├── lib/              # Client Supabase
│   └── utils/            # Funzioni helper
├── docs/                 # Documentazione aggiuntiva
├── CONTRIBUTING.md       # Linee guida per contribuire
├── CODE_OF_CONDUCT.md    # Codice di condotta
├── LICENSE               # Licenza MIT
└── package.json
```

---

## 📜 Licenza

Questo progetto è rilasciato con licenza **MIT** - vedi il file [LICENSE](LICENSE) per i dettagli.

**In breve**: Puoi usare, modificare e distribuire questo codice commercialmente o privatamente, purché includi la licenza originale.

---

## 📞 Supporto

- **Issues**: [GitHub Issues](https://github.com/PMIScoutAI/pac-zen-family/issues)
- **Discussioni**: [GitHub Discussions](https://github.com/PMIScoutAI/pac-zen-family/discussions)
- **Email**: Configura la tua email di supporto in `.env` (`VITE_CONTACT_EMAIL`)

---

<div align="center">
  <p>Realizzato con ❤️ dalla community PAC-Zen Family</p>
  <p>
    <a href="https://github.com/PMIScoutAI/pac-zen-family">⭐ Metti una stella su GitHub</a> •
    <a href="https://github.com/PMIScoutAI/pac-zen-family/issues">🐛 Segnala un Bug</a> •
    <a href="https://github.com/PMIScoutAI/pac-zen-family/discussions">💬 Unisciti alla Discussione</a>
  </p>
</div>
