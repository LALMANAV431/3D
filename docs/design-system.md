# TourFlow — Design System

## Brand

| Token                | Value                                  |
| -------------------- | -------------------------------------- |
| **Primary gradient** | `linear-gradient(135deg, #6366f1, #8b5cf6)` |
| **Indigo**           | `#6366f1`                              |
| **Violet**           | `#8b5cf6`                              |
| **Emerald** (success)| `#10b981`                              |
| **Amber** (warning)  | `#f59e0b`                              |
| **Red** (error)      | `#ef4444`                              |

## Theme tokens (`app/globals.css`)

CSS variables expressed in HSL so `tailwindcss` can compose them:

```css
:root {
  --background: 0 0% 100%;
  --foreground: 222 47% 11%;
  --muted: 210 40% 96%;
  --muted-foreground: 215 16% 47%;
  --card: 0 0% 100%;
  --border: 214 32% 91%;
  --ring: 244 80% 64%;
}
.dark {
  --background: 222 47% 5%;
  --foreground: 210 40% 98%;
  --muted: 222 25% 12%;
  --card: 222 35% 8%;
  --border: 222 25% 16%;
  --ring: 263 80% 70%;
}
```

## Typography

| Role            | Font          | Weight | Tracking |
| --------------- | ------------- | ------ | -------- |
| Display (H1–H3) | `var(--font-cal-sans)` (fallback Inter) | 700 | -0.025em |
| Body            | `var(--font-inter)`                     | 400 | normal   |
| UI              | `var(--font-inter)`                     | 500 | normal   |

Type scale (Tailwind keys):

| Class       | Size | Line height | Use                |
| ----------- | ---- | ----------- | ------------------ |
| `text-xs`   | 12   | 16          | Captions           |
| `text-sm`   | 14   | 20          | Body small         |
| `text-base` | 16   | 24          | Body default       |
| `text-lg`   | 18   | 28          | Lead paragraph     |
| `text-2xl`  | 24   | 32          | Section subhead    |
| `text-4xl`  | 36   | 40          | Page heading       |
| `text-6xl`  | 60   | 60          | Hero on desktop    |

## Spacing & radius

- 4px base, multiples up to 96.
- Radius: `xl` = 12px (cards), `2xl` = 16px (large cards), buttons 12px.

## Shadows

- `shadow-sm` — default cards.
- `shadow-glow` — `0 0 40px -10px rgba(99,102,241,0.5)` — interactive
  elevation on brand surfaces.
- `shadow-glow-lg` — stronger, for hero-level surfaces.

## Components

### Buttons

| Variant     | Background                | Text       | When            |
| ----------- | ------------------------- | ---------- | --------------- |
| `primary`   | `bg-brand-gradient`       | white      | Primary CTAs    |
| `outline`   | `bg-transparent` + border | foreground | Secondary       |
| `ghost`     | `bg-transparent`          | foreground | Tertiary / nav  |

Sizes: `sm` (px-4 py-2 text-sm), `md` (px-6 py-3), `lg` (px-8 py-4 text-lg).

### Cards

12-px radius, `bg-card`, 1-px `border-border`, hover lifts shadow to
`shadow-lg`. Use `Card`, `CardHeader`, `CardTitle`, `CardDescription`,
`CardContent`, `CardFooter` from `components/ui/Card.tsx`.

### Badges

- `default` — gradient fill (brand)
- `success` — emerald 15% bg
- `warning` — amber 15% bg
- `error` — red 15% bg
- `outline` — `border-border`

## Motion

Powered by **Framer Motion**.

| Pattern               | Spec                                        |
| --------------------- | ------------------------------------------- |
| Page sections fade-up | `y: 16 → 0`, `opacity: 0 → 1`, 0.4 s ease   |
| Stagger lists         | `staggerChildren: 0.05`                     |
| Button hover          | `scale 1 → 1.03`                            |
| Button tap            | `scale 0.97`                                |
| Hotspots pulse        | infinite scale 0.9 ↔ 1.0, 1.4 s             |

`@media (prefers-reduced-motion: reduce)` disables all of the above.

## Iconography

Lucide React, stroke-width 2, size 16px in tight UI / 20–24px in cards
and headings.

## Accessibility checklist

- All interactive elements reachable via keyboard.
- Focus ring uses `focus-visible:ring-brand-indigo`.
- Buttons that are icon-only carry `aria-label`.
- Colour contrast ≥ 4.5:1 on text.
- `prefers-reduced-motion` honoured globally.
- `lang="en"` on `<html>`; viewport scales up to 5.

## Layout patterns

| Page               | Container                         | Notes                             |
| ------------------ | --------------------------------- | --------------------------------- |
| Marketing          | `container mx-auto px-4`          | Navbar + Footer wrap              |
| Dashboard          | sidebar 240px + topbar 64px       | Sidebar hidden < lg               |
| Tour viewer        | `h-screen bg-black`               | No chrome; overlays only          |
| Modals             | centred 480px max                 | Backdrop blur                     |
