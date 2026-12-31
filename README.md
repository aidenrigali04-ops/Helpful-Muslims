# Helpful Muslims demo

A working local services marketplace: customer, worker, partner and admin, with simulated payments and sample data.

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # marketplace rules
```

- `lib/domain.ts`: every rule, fee and status change
- `lib/seed.ts`: sample data
- `lib/store.ts`: saves the demo in the browser (no server or database)
- Licensed trades (plumbing, electrical, heating, roofing) only accept offers from workers with a verified license
- `/rules`: each rule running live
- `docs/`: business refinements and the storyboard brief

Use the bar at the bottom to switch roles, skip 24 hours or reset. Photos are from Unsplash and Pexels.
