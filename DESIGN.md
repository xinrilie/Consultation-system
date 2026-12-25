# Design Direction

Product: academic consultation booking dashboard for students, faculty, and admins.
Audience: university users on desktop and phone, mixed technical comfort.
Job of the interface: request a consultation, review requests, keep track of outcomes.

## Tokens

- Color: zinc neutrals for surfaces and text. Indigo solid for primary actions and active navigation (one accent, used sparingly). Amber, emerald, and red only as semantic status colors (pending, approved, rejected), never as decoration.
- Type: Inter for all UI text. Reason: legibility at small sizes in tables and forms, supports Indonesian and English text well.
- Layout: left-aligned dashboard. Fixed sidebar on large screens, top bar with menu on small screens. One focal element per screen: the primary action or the main table.
- Motion: hover states only. No entrance animation. Reason: utility tool used repeatedly during the day.

## Dials

ENERGY 1 / RHYTHM 1 / MOTION 1 (draft without brand direction from the owner; revisit if a campus identity is supplied)

## Decisions and reasons

- Indigo solid, no gradient: primary actions stay recognizable and pass contrast in both themes.
- Status colors semantic only: color carries information, not branding.
- Initials avatars: no photo assets exist yet, initials are honest placeholders.
- Cards only for stats and forms, tables for records: records are scanned, not browsed as cards.
