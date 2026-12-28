# Design: HEIC to JPG

The locked system. Every UI change and every Hallmark run reads this first. Change it on purpose; the file is the rule.

## System

- Genre: modern-minimal
- Shape: app screen (a tool someone works in, not a landing page)
- Theme: Dose, chosen by the owner
- Axes: light / grotesk-sans / chromatic-green · posture: committed

## Tokens

`src/tokens.css` is the source of truth. Use the Tailwind names it creates.

| Role      | Utilities                                                         |
| --------- | ----------------------------------------------------------------- |
| Surfaces  | `bg-paper`, `bg-paper-2`, `bg-paper-3`, `border-rule`             |
| Text      | `text-ink`, `text-ink-2`, `text-muted`                            |
| Action    | `bg-accent`, `hover:bg-accent-deep`, `text-accent-ink`            |
| State     | `text-error`, `text-success`                                      |
| Faces     | `font-display` (Schibsted Grotesk), `font-body` (Instrument Sans) |
| Radius    | `rounded-card`, `rounded-input`, `rounded-pill`                   |
| Elevation | `shadow-card`, `shadow-lift`                                      |

## Layout

- Top bar with the app name, then one centred column (`max-w-3xl`). A sidebar only past about seven destinations.
- One panel recipe: `rounded-card bg-paper-2`, no border, never a panel inside a panel.
- Must work at the minimum window, 640 × 480, and at the default, 800 × 600.

## Controls

- Primary: `bg-accent` pill, 44px high. One per screen.
- Secondary: text or outline, same radius and height.
- Every control has hover, focus-visible, active, disabled, and loading states.
- Every region that loads data has loading, empty, error, and full states.

## Voice

- Sentence case. Plain words for someone who is not technical. No dashes in copy, no emoji, no invented figures.

## Motion

- State changes only, `--dur-micro` or `--dur-short`, `transform`, `opacity`, or colour. Reduced motion ends everything at once.
