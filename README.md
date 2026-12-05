# HealthMate

A personal health tracker built with **Expo (managed)**, **TypeScript (strict)**, **Expo Router**, **SQLite (`expo-sqlite`)**, **Zustand**, **React Hook Form + Zod**, and **`react-native-gifted-charts`**.

## Features

- **Today Dashboard (`Home`)**: Displays today's summed steps, calories burned, and water intake with goal progress bars, a 7-day water bar chart, pull-to-refresh, and loading/error states.
- **Records (`Records`)**: Reverse-chronological log of daily records with native date search, `All` / `This week` / `This month` filter chips, edit navigation, delete confirmation dialog, and a 4-second Undo toast that restores deleted records with their original ID.
- **Add & Edit (`Add` / `records/[id]`)**: Shared validated form (`RecordForm`) with native date picker (blocking future dates), numeric inputs, inline Zod validation, and `+250` / `+500` / `+1000 ml` water quick-add chips.
- **Insights (`Insights`)**: `Week` (7-day) and `Month` (30-day) trend views with average steps, goal streak, best day, a green steps bar chart with dashed goal line, and persistent daily goal steppers (`AsyncStorage`).

## Architecture (Feature-Based MVVM)

```text
Screen (View) ──▶ Zustand Store (ViewModel) ──▶ Repository ──▶ SQLite Service
```

- **Views (`src/features/*/screens`, `src/features/*/components`)**: Pure UI and user interaction; zero SQL or repository imports.
- **ViewModels (`src/features/*/store`)**: Zustand stores (`useRecordStore`, `useGoalsStore`) managing state, derived selectors, 4-second undo window, and persisted goals.
- **Model & Validation (`src/features/records/model`)**: TypeScript types and shared Zod schemas (`healthRecordSchema`, `healthRecordFormSchema`).
- **Repository (`src/features/records/data/recordRepository.ts`)**: Parameterized SQLite queries only (`create`, `restore`, `getAll`, `getById`, `getByDate`, `update`, `delete`, `getTotalsForDate`, `getLastNDays`).
- **Database (`src/core/db/database.ts`)**: Opens `healthmate.db`, creates `health_records`, and seeds 10 relative-date records on first launch.

## Folder Structure

```text
src/
├── app/                      # Expo Router routes ((tabs), records/[id], _layout)
├── core/
│   ├── components/           # Reusable Material-style UI (Card, MetricCard, Toast, ErrorBoundary, etc.)
│   ├── db/                   # SQLite initialization and first-launch seeding
│   ├── theme/                # Design tokens (colors, spacing, radius, Inter typography)
│   └── utils/                # Local date formatting and calendar helpers
└── features/
    ├── dashboard/            # Today DashboardScreen and persistent useGoalsStore
    ├── insights/             # InsightsScreen and pure stats.ts calculations
    └── records/              # RecordForm, Add/Edit/Records screens, repository, store, dateRange
__tests__/                    # Jest + React Native Testing Library test suites
```

## How to Run

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the Expo development server:

   ```bash
   npx expo start
   ```

3. Open on a target platform:

   ```bash
   npm run android
   npm run ios
   npm run web
   ```

## How to Test & Verify

```bash
npm test                      # Run all Jest unit & component tests
npm test -- --coverage        # Run Jest with code coverage report
npm run typecheck             # TypeScript strict check (tsc --noEmit)
npx eslint .                  # ESLint check
```

## Screenshots

_Add screenshots of Home, Records, Add/Edit, and Insights here._
