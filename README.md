# Creators.app: login and booking flows

A front-end implementation of the Figma assignment, built with React, TypeScript, Vite and plain CSS. There is no backend; all data is mocked.

## Run it

```bash
pnpm install
pnpm run dev
```

Open http://localhost:5173. `pnpm run build` type-checks and builds for production.

## Where to look

**http://localhost:5173/screens** lists every Figma frame with a link to that exact state (using `?demo=` query parameters), so each screen can be reviewed without clicking through to it.

## Trying the flows

| Step | Use |
| --- | --- |
| Existing account | `santosh@example.com` / `Passw0rd!` |
| New account | any other email; the password needs 8+ characters with a letter, number and symbol |
| Phone sign-in | any 10+ digit number, then any 6-digit code (`000000` shows the error state) |
| Taken usernames | `admin`, `support`, `creator` |
| Profile photo | PNG or JPG under 5 MB |

The bookings area starts at `/bookings`, with availability at `/bookings/availability`.

## Project layout

- `src/features/auth/`: sign-in, password, OTP, profile and website preview screens
- `src/features/bookings/`: calls, availability, intro and notification screens
- `src/components/`: shared icon component
- `src/data/`: list of screen states
- `src/styles/index.css`: colour and type tokens taken from the design

## Assumptions and limits

- The design is desktop-only (1440px wide). Smaller widths have basic fallbacks, not a designed mobile layout.
- The Figma file has no Pricing screen, so that tab is a placeholder.
- Google and Apple sign-in go straight to profile completion.
- Reloading the page resets the mock data.
- Some frames differ slightly from each other (header buttons, panel tints, sample values); the `?demo=` states follow each frame individually.
