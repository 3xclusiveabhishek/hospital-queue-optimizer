# Context

## Workspace Summary
- Project: Hospital Queue Optimizer
- Frontend: `src/` (React Native / Expo)
- Backend: `backend/` (FastAPI)
- Current focus: UI/UX redesign for frontend components and improving API client usage
- Updated files for design system:
  - `src/theme/colors.ts`
  - `src/theme/spacing.ts`
  - `src/theme/index.ts`
  - `src/components/ui/AppButton.tsx`
  - `src/components/SectionCard.tsx`
  - `src/components/QueueTicketCard.tsx`
  - `src/components/PriorityBadge.tsx`
  - `src/components/StatChip.tsx`
  - `src/components/ui/FilterChip.tsx`
  - `src/components/ui/AnimatedCounter.tsx`
- Documentation created: `UI_UX_IMPROVEMENTS.md`

## Current Task
- Complete morphism (glassmorphism) theme redesign across all screens and navigation

## Design System Architecture
- Theme tokens: `colors`, `gradients`, `glassSurface`, `glassBorder`, `glassElevation`, `typography`, `spacing`, `radii`
- Strategy: centralize all styling through the theme. Avoid hardcoded shadows, colors, or spacing.
- New system uses glassmorphism tokens that should be consumed by all components

### Glassmorphism Token Usage
- `glassSurface.tint` — primary card/container background
- `glassSurface.tintLight` — subtle/secondary containers, inputs
- `glassSurface.tintStrong` — elevated panels
- `glassSurface.tintPrimary` — active/chip/hover states
- `glassBorder.color` — standard border
- `glassBorder.colorLight` — subtle border
- `glassBorder.colorFocus` — focused state border
- `glassBorder.base` — border width (1)
- `glassElevation.sm` — standard card shadow
- `glassElevation.md` — elevated card shadow

## Task Summary - Full Morpism Theme Redesign (2026-06-07)
Complete glassmorphism (dark theme) redesign including theme overhaul and component updates:

### Theme Files Updated
1. **`src/theme/colors.ts`**
   - Added `appBackground`, `primaryGradient`, `glassCard`, `glassCardLight`, `glassBorder`, `glassBorderLight`, `glassBorderFocus`, `glassShadow`, `glassTint`, `glassTintHover` to gradients
   - Added `glow` key to `priorityColors`
   - Updated `background` to `'#0B1220'`, `surface` to `rgba(255,255,255,0.07)`

2. **`src/theme/spacing.ts`**
   - Added `glassElevation` (sm/md/lg/xl) — elevated shadows
   - Added `glassBorder` (base/width/focus/color/colorLight/colorFocus/colorActive) — glass borders
   - Added `glassSurface` (tint/tintLight/tintStrong/tintHover/tintDanger/tintSuccess/tintWarning/tintInfo/tintPrimary)

3. **`src/theme/index.ts`**
   - Exporting new glass theme tokens

### Component Files Updated
1. **`src/components/SectionCard.tsx`**
   - Added `gradient` variant, uses glass tokens

2. **`src/components/QueueTicketCard.tsx`**
   - Uses `glassSurface.tint`, `glassBorder`, `glassElevation.sm`

3. **`src/components/StatChip.tsx`**
   - Uses `glassSurface.tint`, `glassBorder`, `glassElevation.sm`

4. **`src/components/PriorityBadge.tsx`**
   - Uses `glassSurface.tint`, `glassElevation.sm`, `borderColor` from priority

5. **`src/components/ui/AppButton.tsx`**
   - Uses `glassElevation`, `glassBorder`, `glassSurface` for all variants

6. **`src/components/ui/FilterChip.tsx`**
   - Uses `glassSurface.tint`, `glassBorder`, `glassElevation.sm`

### Screen Files Updated
1. **`src/screens/OverviewScreen.tsx`**
   - All cards: `glassSurface.tint`, `glassBorder`, `glassElevation`
   - inputs/optionChips: `glassSurface.tintLight`
   - heroCard: preserved dark surface

2. **`src/screens/QueueScreen.tsx`**
   - `nextCard`: `glassSurface.tintStrong`, `glassBorder`, `glassElevation.md`
   - cards: `glassSurface`, `glassBorder`, `glassElevation`
   - searchInput: tinted glass background

3. **`src/screens/AnalyticsScreen.tsx`**
   - All cards: `glassSurface`, `glassBorder`, `glassElevation`
   - auditLabel: `glassSurface.tintPrimary`
   - waitTrack: `glassBorder.colorLight`

4. **`src/screens/ResourcesScreen.tsx`**
   - All cards: glass tokens for surfaces, borders, elevation

5. **`src/screens/TriageScreen.tsx`**
   - All cards, inputs, chips: glass tokens

6. **`src/screens/auth/LoginScreen.tsx`**
   - Form inputs, role list, status pill: glass tokens

7. **`src/screens/auth/RegisterScreen.tsx`**
   - All form elements: glass tokens

### Navigation Updated
1. **`src/navigation/AppNavigator.tsx`**
   - tabBar: `glassSurface.tint`, `glassBorder.colorLight`, `glassElevation.sm`

2. **`src/App.tsx`**
   - Splash screen: glass elevation
   - StatusBar style changed to `"light"`

### Notes
- All changes are styling-only; no functional logic modified
- TypeScript check passed with no errors
- Dark glassmorphism theme applied consistently across all surfaces
- Theme tokens should be used going forward for all new components
