# HealthMate — Viva & Ownership Guide

## 1. Architecture Summary (Feature-Based MVVM)

HealthMate strictly separates UI, state/business logic, data access, and SQLite storage:

```text
Screen / View (React Native)
   │  reads state & dispatches actions
   ▼
ViewModel (Zustand Store)
   │  calls repository methods & manages loading/error/undo state
   ▼
Repository (Data Layer)
   │  executes parameterized SQLite queries
   ▼
SQLite Service (expo-sqlite)
```

- **Views**:
  - `src/features/dashboard/screens/DashboardScreen.tsx`
  - `src/features/records/screens/RecordsScreen.tsx`
  - `src/features/records/screens/AddRecordScreen.tsx`
  - `src/features/records/screens/EditRecordScreen.tsx`
  - `src/features/records/components/RecordForm.tsx`, `RecordItem.tsx`, `DateSearchBar.tsx`
  - `src/features/insights/InsightsScreen.tsx`
- **ViewModels (Zustand Stores)**:
  - `src/features/records/store/useRecordStore.ts`
  - `src/features/dashboard/store/useGoalsStore.ts`
- **Model & Validation**:
  - `src/features/records/model/healthRecord.ts` (`HealthRecord`, `healthRecordSchema`, `healthRecordFormSchema`)
- **Repository**:
  - `src/features/records/data/recordRepository.ts`
- **Database Service**:
  - `src/core/db/database.ts`

---

## 2. File-by-File Map (`src/`)

| File | Purpose | Key Exports / Functions | Dependents |
| :--- | :--- | :--- | :--- |
| `src/app/_layout.tsx` | Root stack, font loading, DB init + ErrorBoundary + Toast | `RootLayout` | Expo Router entry |
| `src/app/(tabs)/_layout.tsx` | 4-tab bottom navigator (Home, Records, Add, Insights) | `TabsLayout` | `RootLayout` |
| `src/app/(tabs)/index.tsx` | Home tab route | `DashboardScreen` | `TabsLayout` |
| `src/app/(tabs)/records.tsx` | Records tab route | `RecordsScreen` | `TabsLayout` |
| `src/app/(tabs)/add.tsx` | Add tab route | `AddRecordScreen` | `TabsLayout` |
| `src/app/(tabs)/insights.tsx` | Insights tab route | `InsightsScreen` | `TabsLayout` |
| `src/app/records/[id].tsx` | Stack route for editing a record | `EditRecordScreen` | `RootLayout` |
| `src/core/theme/tokens.ts` | Colors, spacing, radius, Inter font families, typography | `colors`, `spacing`, `radius`, `typography` | All screens & core components |
| `src/core/utils/date.ts` | Local `YYYY-MM-DD` formatting, parsing, calendar checks | `getTodayDateString`, `formatSlashDate`, `shiftDateString` | `database.ts`, `stats.ts`, `RecordForm`, screens |
| `src/core/db/database.ts` | Opens `healthmate.db`, creates table, seeds 10 days once | `getDatabase`, `initDatabase` | `_layout.tsx`, `recordRepository.ts` |
| `src/core/components/Card.tsx` | 16px-radius Material surface card | `Card` | Screens & `MetricCard` |
| `src/core/components/PrimaryButton.tsx` | 44px primary/danger button with loading spinner | `PrimaryButton` | `RecordForm`, `EmptyState`, `ConfirmDialog`, `DashboardScreen` |
| `src/core/components/GhostButton.tsx` | 44px transparent action button | `GhostButton` | `RecordForm`, `ConfirmDialog`, `EmptyState`, `InsightsScreen` |
| `src/core/components/TextField.tsx` | Labeled input with left icon, hint, error border/text | `TextField` | `RecordForm` |
| `src/core/components/ProgressBar.tsx` | Clamped horizontal progress bar with ARIA value | `ProgressBar` | `MetricCard` |
| `src/core/components/MetricCard.tsx` | Tinted icon square, metric value, goal text, ProgressBar | `MetricCard` | `DashboardScreen` |
| `src/core/components/Chip.tsx` | 44px pill filter/quick-add chip | `Chip` | `RecordForm`, `RecordsScreen` |
| `src/core/components/EmptyState.tsx` | Centered icon, title, message, primary/ghost actions | `EmptyState` | Screens & `ErrorBoundary` |
| `src/core/components/ConfirmDialog.tsx` | Modal confirmation dialog with Cancel / Delete | `ConfirmDialog` | `RecordsScreen`, `EditRecordScreen` |
| `src/core/components/Toast.tsx` | 4s auto-dismiss snackbar with optional Undo action | `Toast`, `useToastStore` | `_layout.tsx`, `AddRecordScreen`, `EditRecordScreen`, `RecordsScreen` |
| `src/core/components/ErrorBoundary.tsx` | React error boundary fallback with "Try again" | `ErrorBoundary` | `_layout.tsx` |
| `src/features/dashboard/store/useGoalsStore.ts` | Persisted daily goals (`AsyncStorage`, clamped limits) | `useGoalsStore`, `GOAL_LIMITS`, `DEFAULT_GOALS` | `DashboardScreen`, `InsightsScreen` |
| `src/features/dashboard/screens/DashboardScreen.tsx` | Today summary cards, 7-day water chart, Add CTA | `DashboardScreen` | `src/app/(tabs)/index.tsx` |
| `src/features/insights/stats.ts` | Pure stats: daily totals, avg steps, best day, streak | `getRangeStats` | `InsightsScreen` |
| `src/features/insights/InsightsScreen.tsx` | Week/Month trends, steps bar chart, goal steppers | `InsightsScreen` | `src/app/(tabs)/insights.tsx` |
| `src/features/records/model/healthRecord.ts` | Record types, `RECORD_LIMITS`, Zod schemas | `healthRecordSchema`, `healthRecordFormSchema` | `recordRepository`, `useRecordStore`, `RecordForm` |
| `src/features/records/utils/dateRange.ts` | Pure Monday-week and 1st-of-month range filters | `getWeekRange`, `getMonthRange`, `filterRecordsByRange` | `useRecordStore` |
| `src/features/records/data/recordRepository.ts` | Parameterized SQLite CRUD, restore, totals, N-day query | `recordRepository` | `useRecordStore` |
| `src/features/records/store/useRecordStore.ts` | Records state, 4s undo, search/filter selectors | `useRecordStore`, `selectFilteredRecords`, `selectLastNDaysTotals` | `DashboardScreen`, `RecordsScreen`, `AddRecordScreen`, `EditRecordScreen`, `InsightsScreen` |
| `src/features/records/components/RecordForm.tsx` | Shared Add/Edit form with DateTimePicker & quick-add chips | `RecordForm` | `AddRecordScreen`, `EditRecordScreen` |
| `src/features/records/components/RecordItem.tsx` | Memoized record card with Edit/Delete 44px buttons | `RecordItem` | `RecordsScreen` |
| `src/features/records/components/DateSearchBar.tsx` | Calendar-icon date search trigger + 44px clear button | `DateSearchBar` | `RecordsScreen` |
| `src/features/records/screens/RecordsScreen.tsx` | Searchable, filterable record list with Undo delete | `RecordsScreen` | `src/app/(tabs)/records.tsx` |
| `src/features/records/screens/AddRecordScreen.tsx` | Add tab screen with optional `date` pre-fill | `AddRecordScreen` | `src/app/(tabs)/add.tsx` |
| `src/features/records/screens/EditRecordScreen.tsx` | Stack screen to edit or delete a single record | `EditRecordScreen` | `src/app/records/[id].tsx` |

---

## 3. End-to-End Call Chains (UI → SQL)

- **Create**: `AddRecordScreen.handleSubmit` → `useRecordStore.addRecord(values)` → `recordRepository.create(input)` → `INSERT INTO health_records (date, steps, calories, water) VALUES (?, ?, ?, ?)` → `fetchAllAndToday()` refreshes `records` and `todayTotals`.
- **Read (List & Today)**: `DashboardScreen` / `RecordsScreen` `useEffect` → `useRecordStore.loadRecords()` → `recordRepository.getAll()` (`SELECT id, date, steps, calories, water FROM health_records ORDER BY date DESC, id DESC`) & `recordRepository.getTotalsForDate(today)` (`SELECT COALESCE(SUM(steps), 0) ... WHERE date = ?`).
- **Update**: `EditRecordScreen.handleUpdate` → `useRecordStore.updateRecord(id, values)` → `recordRepository.update(id, input)` → `UPDATE health_records SET date = ?, steps = ?, calories = ?, water = ? WHERE id = ?` → `fetchAllAndToday()`.
- **Delete (+ Undo)**: `RecordsScreen.handleConfirmDelete` / `EditRecordScreen.handleConfirmDelete` → `useRecordStore.deleteRecord(id)` → caches `existing` in `lastDeleted` for 4s → `recordRepository.delete(id)` (`DELETE FROM health_records WHERE id = ?`). Tapping `Undo` calls `useRecordStore.undoDelete()` → `recordRepository.restore(lastDeleted)` (`INSERT INTO health_records (id, date, steps, calories, water) VALUES (?, ?, ?, ?, ?)`).
- **Search & Filter**: `DateSearchBar.onSelectDate` → `useRecordStore.setSearchDate(date)` → `RecordsScreen` recomputes `selectFilteredRecords({ records, searchDate, filterRange })` in memory (no extra SQL query).

---

## 4. 15 Likely Viva Questions & Model Answers

1. **Why `expo-sqlite` instead of `sqflite`?** `sqflite` is a Flutter plugin; `expo-sqlite` is the official managed Expo SQLite module with async parameterized APIs and web WASM support.
2. **Why Zustand instead of Redux or Context?** Zustand avoids provider boilerplate, supports fine-grained selectors (preventing unnecessary re-renders), and includes built-in `persist` middleware for `AsyncStorage`.
3. **Why are there two Zod schemas (`healthRecordSchema` and `healthRecordFormSchema`)?** `TextInput` values in React Native are strings, so `healthRecordFormSchema` validates trimmed integer strings before converting them to numbers; both share `RECORD_LIMITS` and `dateFieldSchema` so rules are never duplicated.
4. **How does Undo restore the original `id`?** `useRecordStore.deleteRecord` caches the full `HealthRecord` (including `id`) in `lastDeleted` for 4 seconds, and `undoDelete` calls `recordRepository.restore`, which executes an explicit `INSERT INTO health_records (id, ...)` instead of `create()`.
5. **What happens if two records are deleted within 4 seconds?** `deleteRecord` clears the previous timer and overwrites `lastDeleted`, so only the most recent deleted record can be undone.
6. **How does "search date overrides filter chips" work?** `selectFilteredRecords` checks `state.searchDate` first; if set, it filters by exact date and ignores `filterRange`. Meanwhile `RecordsScreen` renders chips with `selected={!searchDate && filterRange === chip.key}`, and `clearSearch()` sets `searchDate` to `null`, restoring the active chip automatically.
7. **How are multiple records per day handled?** `health_records` has no `UNIQUE` constraint on `date`, so multiple entries per day are allowed. Both `getTotalsForDate` (`SUM(...)`) and `stats.ts` (`aggregateByDate`) sum all records sharing the same `date`.
8. **How does first-launch seeding avoid duplicates?** `initDatabase()` in `src/core/db/database.ts` caches a singleton `initPromise` and checks `SELECT COUNT(*) AS count FROM health_records` before inserting the 10 relative-date rows.
9. **How do daily goals persist across app restarts, and how do you prevent progress bar flicker?** `useGoalsStore` uses Zustand `persist` with `AsyncStorage` (`healthmate-goals`, version 1). `DashboardScreen` checks `_hasHydrated` (set in `onRehydrateStorage`) and renders `DashboardSkeleton` until hydration finishes.
10. **Why is `RecordForm` shared between Add and Edit?** Both screens have identical fields, validation rules, and water quick-add chips; parameterizing `mode` (`'add' | 'edit'`), `initialValues`, and `onSubmit` avoids duplicating form logic.
11. **How do you prevent SQL injection?** Every query in `recordRepository.ts` and `database.ts` uses `?` parameter placeholders (`db.runAsync(sql, [...params])`), with zero string concatenation.
12. **How is the goal streak calculated in `stats.ts`?** `computeGoalStreak` starts at `today` (or `yesterday` if `today` has no records yet) and counts backwards across consecutive days where `steps >= stepsGoal`, stopping at the first missing or below-goal day.
13. **Why is `stats.ts` pure TypeScript with no React or store imports?** Keeping it pure makes the business logic deterministic, reusable, and trivial to unit-test with fixed dates (`today` parameter).
14. **How did you handle accessibility (WCAG 2.2 AA)?** All touch targets are `>= 44px`, icon-only buttons have descriptive `accessibilityLabel`s, interactive states use `accessibilityRole` / `accessibilityState`, and theme color pairs meet `>= 4.5:1` contrast.
15. **What happens if SQLite fails to open on startup?** `database.ts` clears `initPromise = null` on failure, and `src/app/_layout.tsx` catches the error and renders a `"Database unavailable"` `EmptyState` with a `Retry` button instead of a blank screen.

---

## 5. Five Live Modification Exercises

1. **Change default water goal from 2,500 ml to 3,000 ml**:
   - Edit `GOAL_LIMITS.water.defaultValue` in `src/features/dashboard/store/useGoalsStore.ts`.
2. **Add a `"Today"` filter chip on `RecordsScreen`**:
   - Extend `RecordFilterRange` in `src/features/records/utils/dateRange.ts` to `'all' | 'today' | 'week' | 'month'`, handle `'today'` in `filterRecordsByRange`, and add `{ key: 'today', label: 'Today' }` to `FILTER_CHIPS` in `src/features/records/screens/RecordsScreen.tsx`.
3. **Add a `distance` (km) column to records**:
   - Update `CREATE_TABLE_SQL` in `src/core/db/database.ts`, add `distance` to `HealthRecord` & Zod schemas in `src/features/records/model/healthRecord.ts`, update SQL queries in `src/features/records/data/recordRepository.ts`, add a `TextField` in `src/features/records/components/RecordForm.tsx`, and display it in `RecordItem.tsx`.
4. **Add a `+100 ml` water quick-add chip**:
   - Update `WATER_QUICK_ADD_AMOUNTS` in `src/features/records/components/RecordForm.tsx`.
5. **Change the Undo toast duration from 4s to 6s**:
   - Update `TOAST_DURATION_MS` in `src/core/components/Toast.tsx` and `UNDO_TIMEOUT_MS` in `src/features/records/store/useRecordStore.ts`.
