# Attributions & Third-Party Licences

## Third-Party Libraries

All runtime and development dependencies in `package.json` use permissive open-source licences (MIT, Apache-2.0, 0BSD, OFL-1.1); no copyleft or unknown licences are present.

| Package | Purpose | Licence |
| :--- | :--- | :--- |
| `expo` | Managed React Native runtime & CLI | MIT |
| `expo-router` | File-based stack and bottom-tab navigation | MIT |
| `expo-sqlite` | Local SQLite database (`healthmate.db`) | MIT |
| `expo-font` | Runtime font loading | MIT |
| `expo-linking` | Deep linking support for Expo Router | MIT |
| `expo-constants` | App configuration & environment constants | MIT |
| `expo-linear-gradient` | Gradient peer dependency for `react-native-gifted-charts` | MIT |
| `expo-status-bar` | Status bar styling | MIT |
| `react` / `react-dom` / `react-native` / `react-native-web` | Core UI framework & web target | MIT |
| `react-native-safe-area-context` | Safe-area insets for notches & bars | MIT |
| `react-native-screens` | Native navigation screen containers | MIT |
| `react-native-svg` | SVG rendering for charts | MIT |
| `react-native-gifted-charts` | Weekly & monthly bar charts | MIT |
| `@react-native-community/datetimepicker` | Native iOS/Android date picker | MIT |
| `@react-native-async-storage/async-storage` | Persistent key-value storage for daily goals | MIT |
| `zustand` | Lightweight state management & `persist` middleware | MIT |
| `react-hook-form` | Controlled form state & blur/change validation | MIT |
| `@hookform/resolvers` | Zod resolver adapter for React Hook Form | MIT |
| `zod` | Schema validation shared between form and model | MIT |
| `tslib` | TypeScript runtime helpers | 0BSD |
| `typescript` | Static type checking | Apache-2.0 |
| `jest` / `jest-expo` / `@react-native/jest-preset` / `@testing-library/react-native` | Unit & component testing | MIT |
| `eslint` / `eslint-config-expo` / `eslint-config-prettier` / `prettier` | Linting & code formatting | MIT |

## Fonts & Icons

- **Inter Font Family** (`@expo-google-fonts/inter`, weights 400, 500, 600, 700): SIL Open Font License 1.1 (`OFL-1.1`) & MIT.
- **Icons** (`@expo/vector-icons`): `Ionicons` icon family (`home`, `list`, `add-circle`, `bar-chart`, `footsteps`, `flame`, `water`, `calendar-outline`, `pencil-outline`, `trash-outline`, `close-circle`, `alert-circle-outline`, `document-text-outline`, `server-outline`, `remove`, `add`, `chevron-down`, and `-outline` variants): MIT.

## Documentation Configuration Snippets

- `metro.config.js` (lines 1–20): Metro `wasm` asset extension and COOP/COEP dev-server headers adapted from the official Expo `expo-sqlite` Web setup documentation.

## Help Received

> _Fill in this section before submission as required by your coursework brief:_
>
> - **Student Name / Number**: _[Your Name / Student ID]_
> - **External Help / Tools Used**: _[Describe any guidance, documentation, or AI/peer assistance received]_
