# 🤝 Contributing to PAC-Zen Family

First off, thank you for considering contributing to PAC-Zen Family! 🎉

It's people like you that make PAC-Zen Family such a great tool for families learning about investments.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How Can I Contribute?](#how-can-i-contribute)
- [Development Setup](#development-setup)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Commit Message Guidelines](#commit-message-guidelines)
- [Issue Guidelines](#issue-guidelines)

---

## 📜 Code of Conduct

This project and everyone participating in it is governed by our [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code. Please report unacceptable behavior to the project maintainers.

---

## 🎯 How Can I Contribute?

### 🐛 Reporting Bugs

Before creating bug reports, please check existing issues to avoid duplicates. When you create a bug report, include as many details as possible:

- **Use a clear and descriptive title**
- **Describe the exact steps to reproduce the problem**
- **Provide specific examples** (code snippets, screenshots)
- **Describe the behavior you observed** and what you expected
- **Include your environment details** (OS, browser, Node version)

**Bug Report Template:**
```markdown
**Describe the bug**
A clear description of what the bug is.

**To Reproduce**
Steps to reproduce the behavior:
1. Go to '...'
2. Click on '...'
3. Scroll down to '...'
4. See error

**Expected behavior**
What you expected to happen.

**Screenshots**
If applicable, add screenshots.

**Environment:**
 - OS: [e.g., macOS 13.0]
 - Browser: [e.g., Chrome 120]
 - Node version: [e.g., 18.17.0]
```

### 💡 Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, include:

- **Use a clear and descriptive title**
- **Provide a detailed description** of the suggested enhancement
- **Explain why this enhancement would be useful**
- **Include mockups or examples** if applicable

### 🔧 Your First Code Contribution

Unsure where to begin? Look for issues labeled:
- `good first issue` - Simple issues perfect for beginners
- `help wanted` - Issues where we need community help

### 📖 Improving Documentation

Documentation improvements are always welcome! This includes:
- README updates
- Code comments
- API documentation
- Setup guides
- Tutorial content

---

## 🛠️ Development Setup

### Prerequisites

- Node.js 18+ and npm
- Git
- Supabase account (free tier works)

### Setup Steps

1. **Fork the repository** on GitHub

2. **Clone your fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/pac-zen-family.git
   cd pac-zen-family
   ```

3. **Add upstream remote**
   ```bash
   git remote add upstream https://github.com/PMIScoutAI/pac-zen-family.git
   ```

4. **Install dependencies**
   ```bash
   npm install
   ```

5. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your Supabase credentials
   ```

6. **Set up database**
   - Follow instructions in `SETUP.md` for Supabase setup

7. **Start development server**
   ```bash
   npm run dev
   ```

### Development Workflow

1. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/your-bug-fix
   ```

2. **Make your changes**
   - Write clean, readable code
   - Follow our coding standards (see below)
   - Add tests if applicable
   - Update documentation as needed

3. **Test your changes**
   ```bash
   npm run lint        # Check code style
   npm run build       # Test production build
   ```

4. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat: add investment comparison feature"
   ```

5. **Keep your branch up to date**
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

6. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

7. **Create a Pull Request** on GitHub

---

## 🚀 Pull Request Process

### Before Submitting

- ✅ Ensure your code follows our coding standards
- ✅ Run linting: `npm run lint`
- ✅ Test the production build: `npm run build`
- ✅ Update documentation if needed
- ✅ Add yourself to CONTRIBUTORS.md (if applicable)

### PR Title Format

Use one of these prefixes:

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, no logic change)
- `refactor:` - Code refactoring
- `perf:` - Performance improvements
- `test:` - Adding or updating tests
- `chore:` - Maintenance tasks

**Examples:**
- `feat: add multi-currency support`
- `fix: resolve chart rendering issue on mobile`
- `docs: update SETUP.md with Vercel deployment steps`

### PR Description Template

```markdown
## Description
Brief description of what this PR does.

## Type of Change
- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update

## How Has This Been Tested?
Describe the tests you ran to verify your changes.

## Screenshots (if applicable)
Add screenshots to demonstrate visual changes.

## Checklist
- [ ] My code follows the code style of this project
- [ ] I have performed a self-review of my own code
- [ ] I have commented my code, particularly in hard-to-understand areas
- [ ] I have made corresponding changes to the documentation
- [ ] My changes generate no new warnings
- [ ] I have tested this on both desktop and mobile
```

### Review Process

1. At least one maintainer will review your PR
2. Address any requested changes
3. Once approved, a maintainer will merge your PR
4. Your contribution will be included in the next release 🎉

---

## 📐 Coding Standards

### TypeScript Guidelines

- Use **TypeScript** for all new code
- Define proper types/interfaces (avoid `any`)
- Use functional components with hooks
- Prefer `const` over `let`, avoid `var`

**Example:**
```typescript
// ✅ Good
interface InvestmentData {
  amount: number;
  duration: number;
  returnRate: number;
}

const calculateReturn = (data: InvestmentData): number => {
  return data.amount * Math.pow(1 + data.returnRate, data.duration);
};

// ❌ Bad
const calculateReturn = (data: any) => {
  return data.amount * Math.pow(1 + data.returnRate, data.duration);
};
```

### React Best Practices

- **Component Structure:**
  ```typescript
  // 1. Imports
  import React from 'react';

  // 2. Types/Interfaces
  interface Props {
    title: string;
  }

  // 3. Component
  export const MyComponent: React.FC<Props> = ({ title }) => {
    return <div>{title}</div>;
  };
  ```

- Use **named exports** for components
- Keep components small and focused (single responsibility)
- Extract reusable logic into custom hooks
- Use Zustand for global state management

### File Naming

- Components: `PascalCase.tsx` (e.g., `InvestmentForm.tsx`)
- Utilities: `camelCase.ts` (e.g., `calculateReturns.ts`)
- Styles: `kebab-case.css` (e.g., `button-styles.css`)

### CSS/Styling

- Use **TailwindCSS** utility classes
- Keep custom CSS minimal
- Use semantic color names from the theme
- Ensure responsive design (mobile-first)

---

## 📝 Commit Message Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/) specification.

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code formatting (no logic change)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding/updating tests
- `chore`: Maintenance tasks

### Examples

```bash
feat(simulator): add volatility scenario options

Added three preset volatility scenarios (low, medium, high) to help
users understand different market conditions.

Closes #123

---

fix(auth): resolve login redirect loop

Fixed an issue where users would get stuck in a redirect loop after
successful authentication.

Fixes #456
```

---

## 🐛 Issue Guidelines

### Creating Issues

When creating an issue, please:

1. **Search existing issues** first to avoid duplicates
2. **Use the issue templates** (bug report, feature request)
3. **Provide clear, detailed information**
4. **Add relevant labels** (bug, enhancement, documentation)
5. **Reference related issues** if applicable

### Issue Labels

- `bug` - Something isn't working
- `enhancement` - New feature or request
- `documentation` - Documentation improvements
- `good first issue` - Good for newcomers
- `help wanted` - Extra attention needed
- `wontfix` - This will not be worked on
- `duplicate` - Issue already exists
- `invalid` - Not a valid issue

---

## 🙏 Recognition

All contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Given credit in the project

Thank you for contributing to PAC-Zen Family! 🌱

---

## 📞 Questions?

If you have questions, feel free to:
- Open a [Discussion](https://github.com/PMIScoutAI/pac-zen-family/discussions)
- Reach out to maintainers via the contact email in `.env`

---

<div align="center">
  <p>Happy Contributing! 🚀</p>
  <p><a href="https://github.com/PMIScoutAI/pac-zen-family">⭐ Star the project</a> if you find it useful!</p>
</div>
