# Community Surplus Mesh

React + Vite frontend and Express + MongoDB backend for the Community Surplus Mesh neighbourhood item-sharing prototype.

## Run it locally

1. Extract the ZIP completely.
2. In VS Code, choose **File → Open Folder** and select the extracted `community-surplus-mesh` folder (the one containing `package.json` and `index.html`).
3. Open a terminal in that same folder. The terminal path should end in `community-surplus-mesh`.
4. Install and configure the backend:
   - `cd backend`
   - `npm install`
   - Copy `.env.example` to `.env` and set `MONGO_URI` and a private `JWT_SECRET`.
   - Run `npm run dev` (or `npm start`). The API listens on `http://localhost:5000`.
5. In a second terminal at the project root, run `npm install` and `npm run dev`.
6. Open the Vite URL, normally `http://localhost:5173/`.

The MongoDB server must be running before starting the backend. Set `VITE_API_URL` in a root `.env` file if the API is not at `http://localhost:5000/api`.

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
- Member dashboard with account-backed activity counts
- Borrowing/lending requests
- Transaction/deposit overview
- Profile editing and How it works page
- Responsive mobile layout

Borrow requests, listings, profile information and authentication are stored through the API in MongoDB. Authentication tokens are kept in browser local storage. Deposit values are simulated only; this prototype does not collect payments, process refunds, calculate trust scores, or provide image uploads.
