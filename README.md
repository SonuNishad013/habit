# HabitTracker

A React Native habit tracking application built with feature-first architecture, comprehensive testing, and modern development practices.

## Features

- 📱 **Onboarding Flow**: 6-screen guided setup for new users
- 🎯 **Habit Tracking**: Create, track, and maintain daily habits
- 😊 **Mood Logging**: Track your mood and see patterns over time
- 🔔 **Smart Reminders**: Get notified at the perfect time
- 💾 **Fast Storage**: MMKV for lightning-fast local persistence
- ✅ **Comprehensive Testing**: Unit, integration, and E2E tests

## Tech Stack

- **React Native 0.82.1**
- **TypeScript** with strict mode
- **React Navigation** for routing
- **Zustand** for state management
- **MMKV** for storage
- **Notifee** for notifications
- **Jest** + **Testing Library** for testing
- **Maestro** for E2E testing

## Getting Started

### Prerequisites

- Node.js >= 20
- Yarn
- Xcode (for iOS)
- Android Studio (for Android)

### Installation

```bash
# Install dependencies
yarn install

# iOS only - install pods
cd ios && pod install && cd ..
```

### Running the App

```bash
# Start Metro bundler
yarn start

# Run on iOS
yarn ios

# Run on Android
yarn android
```

## Testing

```bash
# Run all tests
yarn test

# Run tests with coverage
yarn test:coverage

# Run tests in watch mode
yarn test:watch

# Run E2E tests (requires Maestro CLI)
maestro test .maestro/onboarding-happy-path.yaml
```

## Project Structure

```
src/
├── app/                 # App bootstrap and initialization
├── features/            # Feature modules
│   ├── onboarding/     # Onboarding flow
│   ├── habits/         # Habit tracking
│   └── mood/           # Mood logging
├── common/             # Shared components and utilities
│   ├── components/     # UI primitives (Button, Input, Card)
│   └── styles/         # Design system tokens
├── navigation/         # Navigation setup
├── services/           # Core services (storage, notifications)
└── state/              # Global state management
```

## Architecture

This app follows a **feature-first architecture** where code is organized by feature/domain rather than technical layer. Each feature is self-contained with its own components, screens, hooks, services, and tests.

Key principles:
- **Single Responsibility**: Each module has one clear purpose
- **Testability**: Pure functions and dependency injection
- **Accessibility**: All interactive elements have proper labels
- **Type Safety**: TypeScript with strict mode throughout

## Testing Strategy

### Unit Tests
- Pure functions, utilities, and business logic
- Services with mocked dependencies
- State management hooks

### Integration Tests
- Screen components with user interactions
- Navigation flows
- API integration with mocked services

### E2E Tests (Maestro)
- Complete user journeys
- Onboarding flow
- Habit creation and tracking

## License

MIT
