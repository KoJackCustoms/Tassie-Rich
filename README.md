# PropertyLord (online)

A Tasmania-themed, Monopoly-style board game you can play with friends in the browser.
There are no dependencies to install. It is plain Node.js (version 18 or newer).

## Run it on your own computer

    node server.js

Then open http://localhost:3000. Open it in a second browser window to try joining.

## Put it online with Render

1. Create a GitHub repository and upload everything in this folder to it.
2. On https://render.com, click **New** then **Web Service**, and connect that repository.
3. Use these settings (or let Render read `render.yaml`):
   - Runtime: **Node**
   - Build command: `echo "Nothing to build"`
   - Start command: `node server.js`
   - Instance type: **Free**
4. Click **Create Web Service**. When the deploy finishes, Render gives you an address like
   `https://tassie-rich.onrender.com`. Open it, host a game, and send friends the invite link
   (or the 5-letter game code).

Free Render services go to sleep after a period with no visitors, so the first load after a
quiet spell can take up to a minute. Open the page a few minutes before you play.
Games live in the server's memory, so a restart or redeploy ends any game in progress.

## How a game works

- **Host a game**: enter a name, set the rules, and you get a lobby with a game code and invite link.
- **Join a game**: enter a name and the code, or just open the invite link.
- The host can add bots, change the rules, and start the game once there are 2 or more players.
- If someone closes their tab, they can reopen the same link in the same browser to get back in.
  After about 15 seconds a bot plays their turn until they return.
- Joining is only possible before the game starts.

## Auctions, mortgages and trading

- **Buying:** landing on an unowned property opens a Buy or Auction popup. You can mortgage your own properties there first to raise the cash.
- **Casino:** landing on Launceston Casino lets you bet any amount on red or black (pays 2 to 1) or a suit (pays 4 to 1) and draws a card. Win and you can bet the whole payout again, up to 3 wins in a row. Lose and it's over.
- **Parks and Wildlife:** this tile draws a Tasmanian nature card, in the same way Centrelink draws its cards.
- **Auctions:** if you pick Auction (or can't afford it), everyone can bid in a popup. Bids go up by $10 or more, each bid resets the clock to at least 6 seconds, and the highest bid wins when time runs out. Bots bid too.
- **Houses and hotels:** own a full colour set, then build up to 4 houses and a hotel on each tile. You must build and sell evenly across the colour set. Rents and house costs follow the official Monopoly tables (for example a hotel on the $400 tile charges $2,000). Click any tile to see its rent table, build, sell back for half, or mortgage.
- **Mortgages:** open *My properties* to mortgage a tile for half its price. Paying it off costs 10% extra. Mortgaged tiles earn no rent, and you must sell a colour's houses before mortgaging it. Selling a house refunds half the build cost.
- **Debt:** if you can't pay a bill, you get a chance to raise cash by mortgaging or selling houses, or you can declare bankruptcy.
- **Trading:** offer cash and properties for cash and properties. Bots will accept fair deals. Colours with houses can't be traded.
- The host can switch auctions and trading off in the rules.

## Developer panel

Join or host with the name `Developer_Ko` and a **Dev tools** button appears in the game.
It can move any player to any tile (optionally triggering it), set cash, give or remove
properties, set houses, give colour sets, change whose turn it is, force the next dice roll,
send players to Gaol, run the pokies, casino, mystery box or any Centrelink card, bankrupt a player,
and restart the game.

The check happens on the server, but it is only a name. Anyone who types that name gets the panel.
To keep it private, set an environment variable called `DEV_NAME` on Render (Environment tab) to
something only you know, and use that as your name instead.

## Tests

    npm test

`test/fuzz.js` plays hundreds of random games (including random developer actions) and checks the rules.
`test/smoke.js` starts the server and runs a host, join, play, developer, mortgage, trade, auction, debt and reconnect flow end to end.

## Files

- `server.js`: HTTP server, rooms, bots and turn timing (Server-Sent Events plus POST requests)
- `game.js`: all the rules, cards, casino, mystery box and pokies
- `public/index.html`: menu, lobby, board and animations

## Saved games (crash recovery)

The server saves every active game to disk after each move and loads them again when it starts, so a crash or restart does not lose a game. Players just reopen the link (or refresh) and rejoin as themselves. A save is deleted when the game finishes or the last human leaves.

- Saves go to the folder in the `DATA_DIR` environment variable (default: a `data` folder next to `server.js`). Set `TR_SAVE=0` to turn saving off.
- On Render's free plan the disk is wiped on every redeploy and when the service spins down, so saves only survive a crash or an in-place restart. To keep games across redeploys, add a Render persistent disk (a paid add-on) and set `DATA_DIR` to its mount path. A ready-made block is commented out in `render.yaml`.

## Accounts, friends and records

- Players can create an account (email + password) or sign in with Google. Guests can still play. Accounts add a win/loss record, a friends list with online status, and room invites.
- Accounts are stored in `accounts.json` inside `DATA_DIR`, so they need a persistent disk to survive redeploys (see above). Without one, accounts are wiped whenever the disk is.
- Passwords are stored as scrypt hashes. There is no email sending, so there is no password reset or email verification.
- Google sign-in is hidden until you set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. In Google Cloud Console create an OAuth client (type Web application) and add `https://YOUR-SITE/auth/google/callback` as an authorised redirect URI. Set `PUBLIC_URL` (for example `https://your-site.onrender.com`) if the redirect address does not match.
