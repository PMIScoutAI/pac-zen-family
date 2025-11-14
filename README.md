# 🌱 PAC-Zen Family

> **Open-source family investment planning simulator built with React, TypeScript, and Supabase**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-2.57-3ECF8E?logo=supabase)](https://supabase.com/)

**PAC-Zen Family** is an educational web application designed to help families plan long-term investments for their children's future through **Dollar Cost Averaging (DCA)** strategies, known in Italy as "Piano di Accumulo del Capitale" (PAC).

[🚀 Live Demo](#) | [📖 Documentation](SETUP.md) | [🤝 Contributing](CONTRIBUTING.md) | [🐛 Report Bug](https://github.com/PMIScoutAI/pac-zen-family/issues)

---

## ✨ Features

### 🎯 Core Functionality
- **PAC Simulator**: Calculate long-term investment projections with realistic market volatility scenarios
- **Portfolio Lab**: Compare multiple investment strategies side-by-side
- **Investment Journey**: Track your investment timeline and milestones
- **Wealth Garden**: Gamified dashboard visualizing your investment growth as a growing garden

### 🎮 User Experience
- **Achievements System**: Unlock badges as you reach investment milestones
- **PacZen Chatbot**: AI-powered assistant for investment guidance (educational purposes)
- **PDF Export**: Generate professional investment reports
- **Real-time Charts**: Interactive visualizations powered by Recharts
- **Responsive Design**: Mobile-first UI with smooth animations (Framer Motion)

### 🔐 Technical Features
- **User Authentication**: Secure auth via Supabase
- **Database Persistence**: Store simulations and user preferences
- **Serverless API**: Vercel Functions for backend logic
- **Cookie Compliance**: GDPR-friendly cookie banner
- **Form Validation**: Type-safe forms with React Hook Form + Zod

---

## 🏗️ Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 18, TypeScript, Vite, TailwindCSS |
| **State Management** | Zustand |
| **Backend** | Supabase (PostgreSQL, Auth, Storage) |
| **API** | Vercel Serverless Functions |
| **Charts** | Recharts |
| **Forms** | React Hook Form + Zod |
| **Animation** | Framer Motion |
| **Icons** | Lucide React |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ and npm
- **Supabase** account ([create one free](https://supabase.com))
- (Optional) **Vercel** account for deployment

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/PMIScoutAI/pac-zen-family.git
   cd pac-zen-family
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Set up Supabase database**
   - Create a new Supabase project
   - Run the SQL migrations in `docs/DATABASE.md`
   - Enable Row Level Security (RLS) policies

5. **Start development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173)

**📖 For detailed setup instructions, see [SETUP.md](SETUP.md)**

---

## 📂 Project Structure

```
pac-zen-family/
├── api/                    # Vercel Serverless Functions
│   ├── investments/       # CRUD operations for investments
│   ├── simulations/       # Simulation calculations
│   └── portfolio-lab.js   # Portfolio comparison logic
├── src/
│   ├── components/        # React components
│   │   ├── auth/         # Login, Register, Legal
│   │   ├── simulator/    # PAC Simulator UI
│   │   ├── dashboard/    # Wealth Garden
│   │   ├── journey/      # Investment timeline
│   │   ├── achievements/ # Badges & notifications
│   │   ├── chat/         # PacZen Chatbot
│   │   └── shared/       # Reusable components
│   ├── stores/           # Zustand state management
│   ├── lib/              # Supabase client, utilities
│   ├── hooks/            # Custom React hooks
│   └── utils/            # Helper functions
├── docs/                 # Additional documentation
│   └── DATABASE.md       # Database schema & SQL
├── CONTRIBUTING.md       # Contribution guidelines
├── CODE_OF_CONDUCT.md    # Community standards
├── LICENSE               # MIT License
└── package.json
```

---

## 🎓 Use Cases

This project is ideal for:
- **Families** learning about long-term investment strategies
- **Financial educators** demonstrating DCA principles
- **Developers** studying React + Supabase architecture
- **Students** exploring full-stack TypeScript development

> **⚠️ Disclaimer**: This is an educational tool, not financial advice. Always consult with a qualified financial advisor before making investment decisions.

---

## 🤝 Contributing

We welcome contributions from the community! Here's how you can help:

1. 🐛 **Report bugs** via [GitHub Issues](https://github.com/PMIScoutAI/pac-zen-family/issues)
2. 💡 **Suggest features** in [Discussions](https://github.com/PMIScoutAI/pac-zen-family/discussions)
3. 🔧 **Submit Pull Requests** following our [Contributing Guide](CONTRIBUTING.md)
4. 📖 **Improve documentation**

### Development Workflow
```bash
# Create a feature branch
git checkout -b feature/your-feature-name

# Make changes and commit
git commit -m "Add: description of changes"

# Push and create a PR
git push origin feature/your-feature-name
```

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for code standards and PR guidelines.

---

## 📜 License

This project is licensed under the **MIT License** - see [LICENSE](LICENSE) file for details.

**TL;DR**: You can use, modify, and distribute this code commercially or privately, as long as you include the original license.

---

## 🌟 Roadmap

- [ ] Multi-currency support (USD, GBP, etc.)
- [ ] Export data to CSV/Excel
- [ ] Mobile app (React Native)
- [ ] Social features (share simulations)
- [ ] Advanced portfolio rebalancing strategies
- [ ] Integration with real market data APIs

---

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/PMIScoutAI/pac-zen-family/issues)
- **Discussions**: [GitHub Discussions](https://github.com/PMIScoutAI/pac-zen-family/discussions)
- **Email**: Configure your support email in `.env` (`VITE_CONTACT_EMAIL`)

---

## 🙏 Acknowledgments

- Built with [Vite](https://vitejs.dev/) for blazing-fast development
- Powered by [Supabase](https://supabase.com/) for backend infrastructure
- Styled with [TailwindCSS](https://tailwindcss.com/)
- Charts by [Recharts](https://recharts.org/)
- Icons from [Lucide](https://lucide.dev/)

---

## 📊 Stats

![GitHub stars](https://img.shields.io/github/stars/PMIScoutAI/pac-zen-family?style=social)
![GitHub forks](https://img.shields.io/github/forks/PMIScoutAI/pac-zen-family?style=social)
![GitHub issues](https://img.shields.io/github/issues/PMIScoutAI/pac-zen-family)
![GitHub pull requests](https://img.shields.io/github/issues-pr/PMIScoutAI/pac-zen-family)

---

<div align="center">
  <p>Made with ❤️ by the PAC-Zen Family community</p>
  <p>
    <a href="https://github.com/PMIScoutAI/pac-zen-family">⭐ Star us on GitHub</a> •
    <a href="https://github.com/PMIScoutAI/pac-zen-family/issues">🐛 Report Bug</a> •
    <a href="https://github.com/PMIScoutAI/pac-zen-family/discussions">💬 Join Discussion</a>
  </p>
</div>
