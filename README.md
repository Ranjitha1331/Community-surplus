# Community Surplus Mesh — Frontend

Responsive React + Vite frontend prototype for the Community Surplus Mesh neighbourhood item-sharing platform.

## Run it (important: open this project folder)

1. Extract the ZIP completely.
2. In VS Code, choose **File → Open Folder** and select the extracted `community-surplus-mesh` folder (the one containing `package.json` and `index.html`).
3. Open a terminal in that same folder. The terminal path should end in `community-surplus-mesh`.
4. Run `npm install`, then `npm run dev`.
5. Open the local URL printed by Vite, normally `http://localhost:5173/`.

`index.html` loads `/src/main.jsx`. This project uses `.jsx`, not `.tsx`.

## If Vite says it cannot load `/src/main.tsx`

You are running a different/older copy of the project, or its `index.html` still points to the TypeScript entry file. Open the `index.html` in the project root and make sure it contains:

```html
<script type="module" src="/src/main.jsx"></script>
```

Then stop Vite with `Ctrl+C`, run `npm run dev` again from the folder containing this `package.json`, and refresh the browser.

## Included
- Marketplace landing page and navigation/search
- Sign in and sign up screens
- Browse/search/filter/sort item listings
- Item details and borrow request flow
- List an item form
- Member dashboard and trust score overview
- Borrowing/lending requests
- Transaction/deposit overview
- Profile editing and How it works page
- Responsive mobile layout and sample demo data

## Prototype limitation
This is the frontend only. Demo authentication and data use browser state/localStorage. It is not connected to Express or MongoDB; payments/escrow, image uploads, real authentication, and server-side trust scoring are not implemented.
