# Contributing to Pointage App

Thank you for your interest in contributing to the Pointage App! This document provides guidelines and information for contributors.

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn package manager
- Git

### Development Setup

1. **Fork and clone the repository**:
   ```bash
   git clone https://github.com/yourusername/pointage-app.git
   cd pointage-app
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

4. **Access the application**:
   - Web app: http://localhost:5000
   - API: http://localhost:5000/api

## 📋 Development Guidelines

### Code Style

- **TypeScript**: Use TypeScript for all new code
- **ESLint**: Follow the existing ESLint configuration
- **Prettier**: Code formatting is handled automatically
- **Components**: Use functional components with hooks
- **Naming**: Use descriptive names for variables and functions

### Architecture Principles

- **Frontend-First**: Put as much logic as possible in the frontend
- **Minimal Backend**: Backend should only handle data persistence and API calls
- **Type Safety**: Use shared schemas from `shared/schema.ts`
- **Responsive Design**: Mobile-first approach with Tailwind CSS

### File Organization

```
client/src/
├── components/     # Reusable UI components
├── pages/         # Application pages/routes
├── lib/           # Utilities and hooks
└── styles/        # Global styles

server/
├── index.ts       # Server entry point
├── routes.ts      # API route definitions
└── storage.ts     # Data storage interface

shared/
└── schema.ts      # Shared TypeScript schemas
```

## 🔧 Making Changes

### Branch Naming

Use descriptive branch names:
- `feature/add-export-functionality`
- `bugfix/fix-time-calculation`
- `enhancement/improve-mobile-ui`

### Commit Messages

Follow conventional commit format:
- `feat: add new feature`
- `fix: resolve bug in component`
- `docs: update README`
- `style: format code`
- `refactor: restructure component`
- `test: add unit tests`

### Testing

- Test your changes thoroughly on both desktop and mobile
- Ensure PWA functionality works correctly
- Verify API endpoints with proper error handling
- Test dark/light theme switching

## 📝 Pull Request Process

1. **Create a feature branch** from `main`
2. **Make your changes** following the guidelines above
3. **Test thoroughly** on different devices and browsers
4. **Update documentation** if needed
5. **Create a pull request** with:
   - Clear title and description
   - Screenshots for UI changes
   - List of changes made
   - Testing instructions

### Pull Request Template

```markdown
## Description
Brief description of the changes made.

## Type of Change
- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update

## Screenshots
Include screenshots for UI changes.

## Testing
- [ ] Tested on desktop browsers
- [ ] Tested on mobile devices
- [ ] Tested PWA functionality
- [ ] Tested dark/light themes

## Checklist
- [ ] Code follows the project's style guidelines
- [ ] Self-review of the code completed
- [ ] Code is commented where necessary
- [ ] Documentation updated if needed
```

## 🐛 Bug Reports

When reporting bugs, please include:

1. **Environment details**:
   - Browser and version
   - Device type (desktop/mobile)
   - Operating system

2. **Steps to reproduce**:
   - Clear, numbered steps
   - Expected vs. actual behavior
   - Screenshots if applicable

3. **Error details**:
   - Console errors
   - Network request failures
   - Any error messages

## 💡 Feature Requests

For new feature suggestions:

1. **Check existing issues** to avoid duplicates
2. **Describe the use case** and why it's valuable
3. **Provide mockups** or detailed descriptions
4. **Consider implementation complexity**

## 📱 Mobile Development

When working on mobile features:

### React Native App

Located in `mobile-app/PointageApp/`:

```bash
cd mobile-app/PointageApp
npm install
npx expo start
```

### PWA Features

- Test installation flow on Android and iOS
- Verify offline functionality
- Check service worker updates
- Test background sync capabilities

## 🔒 Security Considerations

- Never commit sensitive data (API keys, passwords)
- Follow security best practices for authentication
- Validate all user inputs
- Use HTTPS in production environments

## 📚 Resources

- [React Documentation](https://reactjs.org/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Expo Documentation](https://docs.expo.dev)
- [PWA Guidelines](https://web.dev/progressive-web-apps)

## 🤝 Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Help others learn and grow
- Focus on the project's goals

## 🎯 Priority Areas

Current areas where contributions are most welcome:

1. **Testing**: Unit tests and integration tests
2. **Accessibility**: WCAG compliance improvements
3. **Performance**: Optimization and lazy loading
4. **Documentation**: API documentation and guides
5. **Mobile UX**: Native app improvements

## ❓ Questions?

If you have questions about contributing:

1. Check existing issues and discussions
2. Create a new issue with the `question` label
3. Join our community discussions

Thank you for contributing to Pointage App! 🙏