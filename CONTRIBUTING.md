# Contributing to Hidaya 360

Thank you for your interest in contributing to Hidaya 360! We welcome contributions from the community to help make Islamic investment planning accessible to everyone.

## 🛠 Development Setup

1.  **Fork the repository** and clone it locally.
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Set up the environment**:
    - Copy `.env.local.example` to `.env.local`.
    - Ensure Docker is running.
    - Start local Supabase:
      ```bash
      npm run supabase:start
      ```
4.  **Start the development server**:
    ```bash
    npm run dev
    ```

## 📏 Coding Standards

- **TypeScript**: We use strict TypeScript. Please ensure no `any` types are used.
- **Styling**: Use Tailwind CSS classes. Avoid custom CSS files where possible.
- **Components**: Use functional components with React Hooks.
- **State Management**: Use React Context or Supabase real-time subscriptions.

## 🔄 Pull Request Process

1.  Create a new branch for your feature or fix: `git checkout -b feature/amazing-feature`.
2.  Commit your changes with clear, descriptive messages.
3.  Push to your fork and submit a Pull Request to the `main` branch.
4.  Ensure your code builds successfully (`npm run build`) and passes linting (`npm run lint`).

## 🐛 Reporting Issues

Please use the GitHub Issues tab to report bugs or request features. Include:
- Steps to reproduce
- Expected behavior
- Actual behavior
- Screenshots (if applicable)

## 📄 License

By contributing, you agree that your contributions will be licensed under the project's MIT License.
