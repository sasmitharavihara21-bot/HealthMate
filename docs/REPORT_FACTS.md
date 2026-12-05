# HealthMate — Coursework Report Facts Reference

> **Source of truth**: All facts, versions, file paths, snippets, git history, and test/coverage figures below were read directly from the HealthMate repository.

## Table of Contents

1. [Exact Package & Runtime Versions](#1-exact-package--runtime-versions)
2. [Final `src/` Folder Tree (2 Levels Deep)](#2-final-src-folder-tree-2-levels-deep)
3. [Database Schema, Connection & Seeding](#3-database-schema-connection--seeding)
4. [CRUD & Search/Filter Call Chains & Snippets](#4-crud--searchfilter-call-chains--snippets)
5. [State-Management Design](#5-state-management-design)
6. [Automated Test Cases & Coverage Summary](#6-automated-test-cases--coverage-summary)
7. [Routes & Navigation Structure](#7-routes--navigation-structure)
8. [Design Tokens (`src/core/theme/tokens.ts`)](#8-design-tokens-srccorethemetokensts)
9. [Real Issues & Fixes from Git History & Code Comments](#9-real-issues--fixes-from-git-history--code-comments)
10. [Git Log Summary](#10-git-log-summary)

---

## 1. Exact Package & Runtime Versions

| Tool / Package | Version (`node -v` / `package.json`) |
| :--- | :--- |
| Node.js | `v22.17.1` |
| Expo SDK (`expo`) | `~58.1.1` |
| React Native (`react-native`) | `0.88.1` |
| React (`react`) | `19.3.0` |
| `expo-sqlite` | `~58.0.18` |
| `zustand` | `^5.1.0` |
| `react-hook-form` | `^7.92.0` |
| `zod` | `^4.6.7` |
| `react-native-gifted-charts` | `^1.4.83` |
| `@react-native-async-storage/async-storage` | `2.2.0` |
| `@react-native-community/datetimepicker` | `9.2.1` |
| `jest-expo` | `~58.0.16` |
| `typescript` | `~6.0.3` |

---

## 2. Final `src/` Folder Tree (2 Levels Deep)

```text
src/
├── app/                         # Expo Router file-based navigation routes
│   ├── (tabs)/                  # 4-tab bottom navigator group (Home, Records, Add, Insights)
│   ├── records/                 # Stack route folder for record detail/edit screens
│   └── _layout.tsx              # Root Stack, Inter font loader, DB init, ErrorBoundary, Toast
├── core/                        # Shared infrastructure, theme, DB, and reusable UI
│   ├── components/              # Material-style UI primitives (Card, MetricCard, TextField, Toast, etc.)
│   ├── db/                      # SQLite database connection singleton and first-launch seeding
│   ├── theme/                   # Design tokens (colors, spacing, radius, Inter typography)
│   └── utils/                   # Local YYYY-MM-DD date formatting, parsing, and calendar helpers
└── features/                    # Feature-based MVVM modules
    ├── dashboard/               # Today summary screen and persistent daily goals store
    ├── insights/                # Trends screen (InsightsScreen.tsx) and pure stats (stats.ts)
    └── records/                 # Record model, SQLite repository, Zustand store, forms, and screens
```

### Detailed File Purposes

- `src/app/_layout.tsx` — Loads Inter fonts, runs `initDatabase()`, handles DB startup error/retry, mounts `ErrorBoundary` and `Toast`.
- `src/app/(tabs)/_layout.tsx` — Configures the 4 bottom tabs (`Home`, `Records`, `Add`, `Insights`) with `Ionicons` and active tint `#1E6FD9`.
- `src/app/(tabs)/index.tsx`, `records.tsx`, `add.tsx`, `insights.tsx` — Route entry wrappers for `DashboardScreen`, `RecordsScreen`, `AddRecordScreen`, `InsightsScreen`.
- `src/app/records/[id].tsx` — Stack route wrapper for `EditRecordScreen`.
- `src/core/components/` — `Card.tsx`, `Chip.tsx`, `ConfirmDialog.tsx`, `EmptyState.tsx`, `ErrorBoundary.tsx`, `GhostButton.tsx`, `MetricCard.tsx`, `PrimaryButton.tsx`, `ProgressBar.tsx`, `TextField.tsx`, `Toast.tsx`, `index.ts`.
- `src/core/db/database.ts` — Opens `healthmate.db`, creates `health_records`, and seeds 10 relative-date records once.
- `src/core/theme/tokens.ts` & `index.ts` — Design tokens (`colors`, `spacing`, `radius`, `fontFamily`, `typography`).
- `src/core/utils/date.ts` — Date formatting (`YYYY-MM-DD`, slash/short/weekday formats), parsing, and future-date checks.
- `src/features/dashboard/screens/DashboardScreen.tsx` & `store/useGoalsStore.ts` — Today summary dashboard and persisted daily goals store.
- `src/features/insights/InsightsScreen.tsx` & `stats.ts` — Week/Month trends UI and pure `getRangeStats` calculations.
- `src/features/records/` — `model/healthRecord.ts`, `data/recordRepository.ts`, `store/useRecordStore.ts`, `utils/dateRange.ts`, `components/{DateSearchBar,RecordForm,RecordItem}.tsx`, `screens/{AddRecordScreen,EditRecordScreen,RecordsScreen}.tsx`.

---

## 3. Database Schema, Connection & Seeding

- **File**: `src/core/db/database.ts`
- **Database Name**: `'healthmate.db'`
- **Exact `CREATE TABLE` SQL**:
  ```sql
  CREATE TABLE IF NOT EXISTS health_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    steps INTEGER NOT NULL,
    calories INTEGER NOT NULL,
    water INTEGER NOT NULL
  );
  ```
- **Field Types**:
  - `id`: `INTEGER PRIMARY KEY AUTOINCREMENT`
  - `date`: `TEXT NOT NULL` (stored as `'YYYY-MM-DD'`, multiple records per day allowed)
  - `steps`: `INTEGER NOT NULL`
  - `calories`: `INTEGER NOT NULL`
  - `water`: `INTEGER NOT NULL` (millilitres)
- **Opening the DB**: `getDatabase()` caches a singleton `dbPromise` calling `SQLite.openDatabaseAsync('healthmate.db')`.
- **Seeding (`initDatabase()`)**: Caches `initPromise` (resetting to `null` on error so Retry works), executes `CREATE_TABLE_SQL`, queries `SELECT COUNT(*) AS count FROM health_records`, and if `count === 0`, inserts 10 relative-date rows from `SEED_OFFSETS` (`daysAgo: 9` down to `0`).

---

## 4. CRUD & Search/Filter Call Chains & Snippets

### Create

`AddRecordScreen.handleSubmit` (`src/features/records/screens/AddRecordScreen.tsx`) → `useRecordStore.addRecord` (`src/features/records/store/useRecordStore.ts`) → `recordRepository.create` (`src/features/records/data/recordRepository.ts`) → `INSERT INTO health_records (date, steps, calories, water) VALUES (?, ?, ?, ?)`.

```ts
// src/features/records/data/recordRepository.ts
async create(input: HealthRecordInput): Promise<HealthRecord> {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO health_records (date, steps, calories, water) VALUES (?, ?, ?, ?)',
    [input.date, input.steps, input.calories, input.water],
  );
  return { id: result.lastInsertRowId, ...input };
}
```

```ts
// src/features/records/store/useRecordStore.ts
addRecord: async (input) => {
  set({ isLoading: true, error: null });
  try {
    await recordRepository.create(input);
    const { records, todayTotals } = await fetchAllAndToday();
    set({ records, todayTotals, isLoading: false });
    return true;
  } catch (err: unknown) {
    set({ error: getErrorMessage(err), isLoading: false });
    return false;
  }
},
```

### Read (List & Today Totals)

`DashboardScreen` / `RecordsScreen` `useEffect` → `useRecordStore.loadRecords` → `fetchAllAndToday()` → `recordRepository.getAll()` (`SELECT id, date, steps, calories, water FROM health_records ORDER BY date DESC, id DESC`) & `recordRepository.getTotalsForDate(today)` (`SELECT COALESCE(SUM(steps), 0) AS steps, ... WHERE date = ?`).

```ts
// src/features/records/data/recordRepository.ts
async getAll(): Promise<HealthRecord[]> {
  const db = await getDatabase();
  return db.getAllAsync<HealthRecord>(
    'SELECT id, date, steps, calories, water FROM health_records ORDER BY date DESC, id DESC',
  );
}
```

```ts
// src/features/records/store/useRecordStore.ts
loadRecords: async () => {
  set({ isLoading: true, error: null });
  try {
    const { records, todayTotals } = await fetchAllAndToday();
    set({ records, todayTotals, isLoading: false });
  } catch (err: unknown) {
    set({ error: getErrorMessage(err), isLoading: false });
  }
},
```

### Update

`EditRecordScreen.handleUpdate` → `useRecordStore.updateRecord(id, values)` → `recordRepository.update(id, input)` → `UPDATE health_records SET date = ?, steps = ?, calories = ?, water = ? WHERE id = ?`.

```ts
// src/features/records/data/recordRepository.ts
async update(id: number, input: HealthRecordInput): Promise<HealthRecord | null> {
  const db = await getDatabase();
  const result = await db.runAsync(
    'UPDATE health_records SET date = ?, steps = ?, calories = ?, water = ? WHERE id = ?',
    [input.date, input.steps, input.calories, input.water, id],
  );
  return result.changes === 0 ? null : { id, ...input };
}
```

```ts
// src/features/records/store/useRecordStore.ts
updateRecord: async (id, input) => {
  set({ isLoading: true, error: null });
  try {
    const updated = await recordRepository.update(id, input);
    if (!updated) {
      set({ error: 'Record not found', isLoading: false });
      return false;
    }
    const { records, todayTotals } = await fetchAllAndToday();
    set({ records, todayTotals, isLoading: false });
    return true;
  } catch (err: unknown) { /* sets error, returns false */ }
},
```

### Delete & Undo

`RecordsScreen.handleConfirmDelete` / `EditRecordScreen.handleConfirmDelete` → `useRecordStore.deleteRecord(id)` → `recordRepository.delete(id)` (`DELETE FROM health_records WHERE id = ?`). Clicking **Undo** on `Toast` calls `useRecordStore.undoDelete()` → `recordRepository.restore(lastDeleted)` (`INSERT INTO health_records (id, date, steps, calories, water) VALUES (?, ?, ?, ?, ?)`).

```ts
// src/features/records/data/recordRepository.ts
async restore(record: HealthRecord): Promise<HealthRecord> {
  const db = await getDatabase();
  await db.runAsync(
    'INSERT INTO health_records (id, date, steps, calories, water) VALUES (?, ?, ?, ?, ?)',
    [record.id, record.date, record.steps, record.calories, record.water],
  );
  return record;
}
```

```ts
// src/features/records/store/useRecordStore.ts
undoDelete: async () => {
  const { lastDeleted } = get();
  if (!lastDeleted) return false;
  clearUndoTimer();
  set({ isLoading: true, error: null, lastDeleted: null });
  try {
    await recordRepository.restore(lastDeleted);
    const { records, todayTotals } = await fetchAllAndToday();
    set({ records, todayTotals, isLoading: false });
    return true;
  } catch (err: unknown) { /* sets error, returns false */ }
},
```

### Search & Filter

`DateSearchBar.onSelectDate` / `Chip.onPress` (`RecordsScreen`) → `useRecordStore.setSearchDate(date)` / `setFilterRange(range)` → `selectFilteredRecords({ records, searchDate, filterRange })` (in-memory selector; no SQL query).

```ts
// src/features/records/store/useRecordStore.ts
export function selectFilteredRecords(
  state: Pick<RecordState, 'records' | 'searchDate' | 'filterRange'>,
): HealthRecord[] {
  if (state.searchDate) {
    return state.records.filter((record) => record.date === state.searchDate);
  }
  return filterRecordsByRange(state.records, state.filterRange);
}
```

---

## 5. State-Management Design

1. **`useRecordStore` (`src/features/records/store/useRecordStore.ts`)**
   - **State**: `records: HealthRecord[]`, `todayTotals: DailyTotals`, `isLoading: boolean`, `error: string | null`, `searchDate: string | null`, `filterRange: 'all' | 'week' | 'month'`, `lastDeleted: HealthRecord | null`.
   - **Actions**: `loadRecords`, `getRecordById`, `addRecord`, `updateRecord`, `deleteRecord`, `undoDelete`, `setSearchDate`, `clearSearch`, `setFilterRange`, `refreshToday`.
   - **Selectors**: `selectFilteredRecords`, `selectLastNDaysTotals`.
   - **Used by**: `DashboardScreen`, `RecordsScreen`, `AddRecordScreen`, `EditRecordScreen`, `InsightsScreen`.

2. **`useGoalsStore` (`src/features/dashboard/store/useGoalsStore.ts`)**
   - **Persistence**: Zustand `persist` with `AsyncStorage` (`name: 'healthmate-goals'`, `version: 1`).
   - **State**: `stepsGoal` (default `10000`, `1000..50000`, step `500`), `caloriesGoal` (default `600`, `100..5000`, step `50`), `waterGoal` (default `2500`, `500..8000`, step `250`), `_hasHydrated: boolean`.
   - **Actions**: `setGoal(metric, value)`, `resetGoals()`, `setHasHydrated(hydrated)`.
   - **Used by**: `DashboardScreen`, `InsightsScreen`.

3. **`useToastStore` (`src/core/components/Toast.tsx`)**
   - **State**: `visible: boolean`, `message: string`, `actionLabel?: string`, `onAction?: () => void`.
   - **Actions**: `showToast(payload)`, `hideToast()`.
   - **Used by**: `Toast` (in `_layout.tsx`), `AddRecordScreen`, `EditRecordScreen`, `RecordsScreen`.

---

## 6. Automated Test Cases & Coverage Summary

- **Latest Run (`npx jest --runInBand`)**: **11 test suites passed, 41 tests passed, 0 failed**.
- **Latest Coverage (`npx jest --coverage --runInBand`, from `coverage/coverage-summary.json`)**:
  - **Statements**: `89.09%` (`588/660`)
  - **Branches**: `75.55%` (`272/360`)
  - **Functions**: `88.10%` (`200/227`)
  - **Lines**: `88.12%` (`527/598`)

| Test ID | Suite | Scenario | Input | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| TC-01 | `recordRepository.test.ts` | First-launch seeding & idempotency | Call `initDatabase()` twice | 10 records seeded once | Pass |
| TC-02 | `recordRepository.test.ts` | CRUD lifecycle | `create`, `getById`, `update`, `delete` | All operations succeed; missing returns `null`/`false` | Pass |
| TC-03 | `recordRepository.test.ts` | Ordering & date query | 3 records across today & yesterday | `getAll` newest first; `getByDate` filters | Pass |
| TC-04 | `recordRepository.test.ts` | Daily totals & N-day window | 2 records today + 1 two days ago | `getTotalsForDate` sums; `getLastNDays(3)` zero-fills | Pass |
| TC-05 | `recordRepository.test.ts` | Zod valid input | Today, 8000 steps, 450 kcal, 2000 ml | `safeParse` succeeds | Pass |
| TC-06 | `recordRepository.test.ts` | Zod invalid/future dates | Tomorrow's date, `2026-02-30` | `safeParse` fails | Pass |
| TC-07 | `recordRepository.test.ts` | Zod range bounds | `-1`, `100001` steps; `10001` kcal/ml | `safeParse` fails | Pass |
| TC-08 | `useRecordStore.test.ts` | `loadRecords` | Mocked `getAll` + `getTotalsForDate` | Populates `records` & `todayTotals` | Pass |
| TC-09 | `useRecordStore.test.ts` | `loadRecords` error | Rejected `getAll` | Sets `error`, `isLoading: false` | Pass |
| TC-10 | `useRecordStore.test.ts` | `addRecord` | Valid `HealthRecordInput` | Calls `create`, refreshes state | Pass |
| TC-11 | `useRecordStore.test.ts` | `updateRecord` | `id: 2` + updated input | Calls `update`, refreshes state | Pass |
| TC-12 | `useRecordStore.test.ts` | `deleteRecord` + `undoDelete` | Delete `id: 2`, undo within 4s | Calls `restore` with original record | Pass |
| TC-13 | `useRecordStore.test.ts` | Undo expiry | Advance fake timers 4000 ms | `lastDeleted` cleared, undo returns `false` | Pass |
| TC-14 | `useRecordStore.test.ts` | Search & clear | `setSearchDate('2026-12-04')` -> `clearSearch` | Filters then restores | Pass |
| TC-15 | `useRecordStore.test.ts` | `refreshToday` | Mocked `getTotalsForDate` | Updates `todayTotals` | Pass |
| TC-16 | `dateRange.test.ts` | Week range mid-week | Wednesday `2026-12-02` | `2026-11-30..2026-12-02` | Pass |
| TC-17 | `dateRange.test.ts` | Week range on Sunday | Sunday `2026-12-06` | `2026-11-30..2026-12-06` | Pass |
| TC-18 | `dateRange.test.ts` | Month range & 1st of month | `2026-12-01` and `2026-12-18` | `2026-12-01..2026-12-01` and `2026-12-01..2026-12-18` | Pass |
| TC-19 | `dateRange.test.ts` | `filterRecordsByRange` | 4 records across Nov/Dec | `all`: 4, `week`: 3, `month`: 2 | Pass |
| TC-20 | `stats.test.ts` | Empty dataset | `[]` records | `averageSteps: 0`, `bestDay: null`, `goalStreak: 0` | Pass |
| TC-21 | `stats.test.ts` | Average & best day | 2 records today (11k) + 1 earlier (9k) | `averageSteps: 10000`, `bestDay` = today | Pass |
| TC-22 | `stats.test.ts` | Streak break | Missed day 2 days ago | `goalStreak: 2` | Pass |
| TC-23 | `stats.test.ts` | Streak ending yesterday | Empty today, 2 goal days ending yesterday | `goalStreak: 2` | Pass |
| TC-24 | `stats.test.ts` | Week vs Month | Today (6k) + 15 days ago (14k) | Week `avg: 6000`; Month `avg: 10000` | Pass |
| TC-25 | `useGoalsStore.test.ts` | Goal clamping | Out-of-bounds values for all 3 metrics | Clamped to min/max bounds | Pass |
| TC-26 | `useGoalsStore.test.ts` | `resetGoals` | Modified goals -> reset | Restores `10000`, `600`, `2500` | Pass |
| TC-27 | `useGoalsStore.test.ts` | AsyncStorage persistence | Save `12500` -> rehydrate | Persists and rehydrates `12500` | Pass |
| TC-28 | `DashboardScreen.test.tsx` | Hydration & Add CTA | `_hasHydrated: false -> true`, tap CTA | Skeleton -> cards -> navigates `/add` | Pass |
| TC-29 | `RecordForm.test.tsx` | Invalid form inputs | Future date, `steps: -5`, empty calories | Inline errors, no `onSubmit` | Pass |
| TC-30 | `RecordForm.test.tsx` | Valid submit & water chips | `8200` steps, `450` kcal, `+250` + `+500` | Water `750`, numeric `onSubmit` | Pass |
| TC-31 | `AddRecordScreen.test.tsx` | Route param & save | `date: '2026-08-18'`, valid submit | Pre-fills, saves, toast, navigates `/records` | Pass |
| TC-32 | `EditRecordScreen.test.tsx` | Pre-fill & cancel delete | Record `id: 42`, Delete -> Cancel | Pre-fills fields, keeps record | Pass |
| TC-33 | `EditRecordScreen.test.tsx` | Update record | Change steps to `10200` -> Update | Calls `updateRecord`, toast, `back()` | Pass |
| TC-34 | `EditRecordScreen.test.tsx` | Confirm delete | Delete -> confirm | Calls `deleteRecord`, Undo toast, `back()` | Pass |
| TC-35 | `EditRecordScreen.test.tsx` | Missing record | `getRecordById` returns `null` | Shows `"Record not found"` + `"Go back"` | Pass |
| TC-36 | `RecordsScreen.test.tsx` | Date search & clear | 2 records, search `18 Aug`, `30 Aug`, clear | Filters, empty-date state, restores | Pass |
| TC-37 | `RecordsScreen.test.tsx` | Delete & Undo original ID | Cancel, then Delete -> Undo | `restore` called with `id: 10` | Pass |
| TC-38 | `RecordsScreen.test.tsx` | Two deletes within 4s | Delete `id: 10` then `id: 9` -> Undo | Only `id: 9` restored | Pass |
| TC-39 | `InsightsScreen.test.tsx` | Empty state | `[]` records | Shows `"No data yet"` | Pass |
| TC-40 | `InsightsScreen.test.tsx` | Week/Month & `+` stepper | Switch Month, press `+` steps | `avg: 10,000`, `stepsGoal: 10500` | Pass |
| TC-41 | `InsightsScreen.test.tsx` | Min/max stepper disable | Goals at max then min | `+` disabled at max, `-` at min | Pass |

---

## 7. Routes & Navigation Structure

- **Root Navigator** (`src/app/_layout.tsx`): `Stack` (`headerShown: false` by default)
  - `(tabs)` — Bottom Tab Navigator (`src/app/(tabs)/_layout.tsx`, active tint `#1E6FD9`, inactive `#5B6675`)
    - `index` → **Home** (`DashboardScreen`)
    - `records` → **Records** (`RecordsScreen`)
    - `add` → **Add** (`AddRecordScreen`, accepts optional `?date=YYYY-MM-DD`)
    - `insights` → **Insights** (`InsightsScreen`)
  - `records/[id]` → **Edit Record** (`EditRecordScreen`, stack screen with header date + Delete button)

---

## 8. Design Tokens (`src/core/theme/tokens.ts`)

- **Colors**: `water: '#1E6FD9'`, `waterLight: '#9EC3F2'`, `waterTint: '#E8F1FC'`, `calories: '#C62F26'`, `caloriesTint: '#FBEAE9'`, `steps: '#178A4B'`, `stepsTint: '#E6F4EC'`, `background: '#F6F8FB'`, `surface: '#FFFFFF'`, `ink: '#1B2430'`, `muted: '#5B6675'`, `error: '#B3261E'`, `errorTint: '#FCEAE8'`, `border: '#E2E8F0'`, `track: '#E8EEF5'`, `overlay: 'rgba(27, 36, 48, 0.45)'`, `white: '#FFFFFF'`.
- **Spacing**: `xs: 4`, `sm: 8`, `md: 12`, `lg: 16`, `xl: 20`, `xxl: 24`.
- **Radius**: `sm: 8`, `md: 12`, `card: 16`, `pill: 999`.
- **Typography (Inter)**: `Inter_400Regular`, `Inter_500Medium`, `Inter_600SemiBold`, `Inter_700Bold` (`h1: 26/32`, `h2: 20/26`, `title: 16/22`, `body: 15/22`, `label: 14/20`, `caption: 12/16`, `metricValue: 28/34`).

---

## 9. Real Issues & Fixes from Git History & Code Comments

- **`5e0f0c8`** (`Issues fixed and testing project`): Hardened error handling (`ErrorBoundary`), fixed `react-hooks/set-state-in-effect` in `_layout.tsx`, fixed `database.ts` `initPromise` reset on startup failure so Retry works, and added dynamic font-scaling wrap styles.
- **`4d98d45`** (`format plugins array in app.json for better readability`): Formatted `app.json` plugins array.
- **`1cddfbc`** (`add tests for EditRecordScreen and project documentation/viva guide`): Closed `EditRecordScreen.tsx` test coverage gap (raising line coverage from `66.66%` to `87.71%`) and added attribution/viva docs.
- **`ed12697`** (`build: configure EAS preview APK profile and release metadata`): Fixed `expo-doctor` SDK 58 schema error on top-level `splash` by migrating to the `expo-splash-screen` plugin, and added `eas.json`.
- **Code comments**:
  - `src/features/records/store/useRecordStore.ts` (lines 136–137): Documents single-slot undo overwrite when two deletes occur within 4 seconds.
  - `src/features/records/screens/RecordsScreen.tsx` (line 107): Documents that a chosen `searchDate` overrides the range filter chips, keeping chips visually inactive until cleared.

---

## 10. Git Log Summary

- **Total commits**: `14`
- **Current branch**: `feature/testing`
- **Local branches**: `feature/add-edit-forms`, `feature/dashboard`, `feature/dev-app`, `feature/testing`, `main`
- **First commit**: `3eaccc3` — `2026-12-04 20:54:13 +0530` (`Create README.md`)
- **Latest commit**: `ed12697` — `2026-12-05 14:50:48 +0530` (`build: configure EAS preview APK profile and release metadata`)
