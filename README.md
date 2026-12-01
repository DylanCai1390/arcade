# Wenjun Cai’s Arcade

A growing collection of browser games, plus a little about the person who built them. Version 3 adds Battleship, a two-player game with accounts. The site is a SvelteKit app running on Node, and it gets every Battleship game from a separate Hono API. The rules for 2048 and Battleship live in an npm package that both use.

- **Live site:** https://wenjuncai-arcade.onrender.com
- **This repository:** https://github.com/DylanCai1390/arcade
- **API:** https://github.com/DylanCai1390/arcade-api
- **Game logic package:** [@wenjuncai1390/arcade-core](https://www.npmjs.com/package/@wenjuncai1390/arcade-core) ([repository](https://github.com/DylanCai1390/arcade-core))

CS 5610 Web Development, Fall 2026, Project 3: Battleship.

The site runs on Render’s free tier, which sleeps after about 15 minutes without visitors. The first page after a break can take up to a minute while the site and the API wake up.

## Pages

| Page | Path | What it holds |
| --- | --- | --- |
| Home | `/` | Intro, player card, and the game library |
| Mini Crossword | `/game` | The Project 1 crossword, now built from Svelte components |
| 2048 | `/2048` | The Project 2 game, with keyboard and on-screen controls |
| Battleship | `/games/battleship` | Games waiting for a second player, and the logged-in player’s games |
| Battleship game | `/games/battleship/[id]` | One game: your fleet, the enemy waters, and whose turn it is |
| Log in | `/login` | Log in with an email and password |
| Register | `/register` | Create an account |
| About | `/about` | Experience, education, projects, and skills |
| Contact | `/contact` | Email, LinkedIn, and GitHub |

## Project structure

```
src/
├── app.css                    Design tokens, fonts, and shared base styles
├── app.html
├── hooks.server.js            Finds the logged-in user and sends the session to the API
├── lib/
│   ├── assets/                Avatar and self-hosted fonts
│   ├── components/
│   │   ├── SiteHeader.svelte  Title, navigation, and the account links
│   │   ├── SiteFooter.svelte
│   │   ├── PageHead.svelte    Title, description, and share tags per page
│   │   ├── Icon.svelte
│   │   ├── auth/              AuthForm, shared by log in and register
│   │   ├── battleship/        GameRoom, Board, Mark
│   │   ├── home/              PlayerCard, GameCard
│   │   ├── crossword/         Crossword, ClueList, CurrentClue, Solution
│   │   └── game2048/          Board, ScoreBoard, Controls, GameMessage
│   ├── server/api.js          The API address and the one function that calls it
│   ├── battleship.js          Square names and game status labels
│   ├── crossword/puzzle.js    Puzzle data and clue numbering
│   ├── game2048/game.svelte.js  Shared 2048 game state
│   ├── icons.js
│   └── site.js                Navigation and social links
└── routes/
    ├── games/battleship/      The game list, and one folder per game with its load and actions
    ├── login/, register/      Forms whose actions call the API
    ├── logout/+server.js      Ends the session
    └── …                      One folder for each of the other pages
static/                        Favicon and share image
```

## How the app talks to the API

Every request to the API comes from the SvelteKit server. The browser only ever talks to this site, so the API’s address never shows up in DevTools.

- **Reading data:** each Battleship page has a `+page.server.js` whose `load` function calls the API.
- **Changing data:** logging in, registering, starting a game, joining, and firing are form actions. The forms work without JavaScript, and `use:enhance` keeps the page from reloading when JavaScript is on.
- **Sessions:** after a successful login, the session token from the API goes into an httpOnly cookie. `handle` in `hooks.server.js` asks the API who the user is whenever the cookie is present, and `handleFetch` adds the token to each request bound for the API.
- **Logging out:** `/logout` asks the API to delete the session, then clears the cookie.
- **Configuration:** `API_URL` holds the API’s address. It lives in `src/lib/server/`, which SvelteKit never sends to the browser.

## Loading, error, and empty states

- The Battleship `load` functions return the API call without waiting for it, so the page appears straight away and `{#await}` shows a loading message until the data arrives.
- If the API cannot be reached or answers with an error, the page shows its message, with a link to log in or to try again.
- Empty lists say so and suggest what to do next.
- The buttons for logging in, registering, starting a game, joining, and firing change their label and are disabled while the request runs, and errors from an action appear next to the form.
- A bar at the top of the page shows while SvelteKit is loading the next page.

## How the app uses the package

The rules for both games come from `@wenjuncai1390/arcade-core`, installed from npm like any other dependency.

**2048:** `describeMove` gives the new board, the points earned, and where every tile went. `spawn` adds the new 2 or 4, and `hasMoves` decides when the game is over. Each tile keeps its `id`, so the keyed `each` block slides it instead of rebuilding it.

**Battleship:** the API uses `createRandomBoard`, `isValidShot`, `updateBoard`, `isGameComplete`, and `sunkShips` to run every game. This app uses the same package in the browser:

- `isValidShot` disables the squares you have already fired at.
- `sunkShips` and `isGameComplete` show how much of each fleet is sunk.
- `sunkShips` also marks the sunk ships on the board.

The API only sends the opponent’s sunk ships, and these functions give the same answers on that smaller board.

## Svelte features used

| Requirement | Where |
| --- | --- |
| `$state`, `$derived`, `$props` | `game.svelte.js` (tiles, score, best, board, won, over), `Crossword.svelte` (active square and its clues), `GameRoom.svelte` (turn, headline, and boards), every component’s props |
| Keyed `each` block | 2048 tiles keyed by `tile.id`, Battleship squares keyed by position, game lists keyed by game id |
| Components beyond routes | 18 components in `src/lib/components` |
| Callback props | `Controls` calls `onmove`, `GameMessage` calls `onrestart` and `oncontinue` |
| Scoped styles | Every component has its own `<style>` block |
| `class:` and `style:` directives | `Board.svelte` for 2048 (`class:dark`, `style:--row`), the Battleship `Board.svelte` (`class:ship`, `class:target`), `GameRoom.svelte` (`class:finished`) |
| Transitions | New and merged 2048 tiles use `scale`; the win and game-over message uses `fade` |
| `{#await}` blocks | Loading, error, and empty states on the Battleship pages |
| Server `load`, form actions, hooks | `+page.server.js` files, `hooks.server.js`, and `+layout.server.js`, which passes the user to the navigation |

Values that can be calculated from other state are `$derived`. The app does not use `$effect`.

## Accessibility and responsive design

- The whole site works with a keyboard alone, and focus is always visible.
- Each square of the enemy board is a button, so you can Tab to a square and press Enter to fire. Squares that cannot be fired at are disabled.
- Hit, miss, and sunk use different shapes: a dot for a miss, a cross for a hit, and a boxed cross for a sunk ship. Your own ships are solid blocks. A key under the boards explains them, and every square has a label such as “C5, hit”.
- The result of each shot is announced in a status region, and errors use `role="alert"`.
- 2048 listens for the arrow keys. On narrow or touch screens, on-screen arrow buttons appear below the board, and a hidden `aria-live` region announces the score.
- Every 2048 tile number meets at least 4.5:1 contrast with its tile, and all text on the site meets 4.5:1.
- The boards fit a 320px screen. Below 64rem the navigation moves to a tab bar at the bottom, and on screens narrower than 30rem the logo takes over as the Home link so every tab label fits.
- Animations are short and turn off when the visitor prefers reduced motion.

## Design

The site keeps the Project 1 design tokens: one coin-yellow accent, a slate neutral ramp, a 1.25 type scale, and a 4px spacing scale, all as custom properties in `src/app.css`.

The 2048 tiles use twelve shades of that same yellow hue, from `--tile-2` to `--tile-super`. They vary only in lightness: light tiles carry dark numbers, and the darkest tiles carry light numbers with a thin accent outline.

On the Battleship boards, untouched water is a dark square, a square you aim at lights up in pale yellow with a crosshair cursor, hits are yellow, misses are grey, and sunk ships turn a light red. The enemy waters are titled in yellow so they stand apart from your fleet.

## Development

The app needs the API running. Start the API first (see its README), then:

```sh
npm install
npm run dev
```

`API_URL` defaults to `http://localhost:3000`. To try a production build:

```sh
npm run build
npm run preview
```

On Render, the build command is `npm install && npm run build`, the start command is `node build`, and the environment sets `API_URL` to the API’s address, `ORIGIN` to this site’s address, and `NODE_VERSION` to `24`. Pushing to `main` redeploys the site.

## Credits

- **Fonts:** [Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/) by the Braille Institute and [Pixelify Sans](https://github.com/eifetx/Pixelify-Sans) by Stefie Justprince, both self-hosted under the SIL Open Font License 1.1.
- **Brand icons:** The GitHub and LinkedIn marks are from [Font Awesome Free](https://fontawesome.com) 6.7.2, licensed CC BY 4.0.
- **Crossword words:** The answers were picked from common English words in [google-10000-english](https://github.com/first20hours/google-10000-english).
- **Pixel art:** The avatar, logo, social preview image, and game and navigation icons are original to this site.
- **Visual inspiration:** The 8-bit portfolio style was inspired by [Pixel-Portfolio-Webite](https://github.com/bearlike/Pixel-Portfolio-Webite) by bearlike (MIT). No code was copied.
- **2048:** The game is based on [2048](https://play2048.co/) by Gabriele Cirulli.
- **Development:** Built with assistance from Claude.
