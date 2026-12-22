# FireChat

An interactive Spanish-language chat demo built with Angular 21, standalone components and signals. This branch rebuilds my 2018 Angular 5 project as an offline portfolio experience. The original Firebase implementation remains in Git history.

![FireChat desktop view with a conversation about a Patagonia travel guide](docs/demo.webp)

## Try it

Use Node 24 and npm. Run `npm ci`, then `npm start` and open http://localhost:4200.

Send “Hola” to Luna, switch conversations while she types, then return to see her reply. Try searching for “Rios” without the accent, opening the landscape illustration, switching themes and resetting the session.

## How it works

- Six fictional contacts share a local inbox. Each conversation has an independent draft and a timer that groups rapid messages into one scripted response.
- On narrow screens, the back arrow opens the conversation list. The same data powers both layouts.
- Messages live in memory and disappear on refresh. Reset also cancels pending replies. There is no authentication, persistence, analytics, Firebase SDK or connection to another user.
- Keeping the demo independent of production data lets visitors explore it without an account. Real-time multi-user messaging would need a separate authenticated service, tested authorization rules and abuse controls.

## Verify and build

```sh
npm ci
npx playwright install chromium
npm run build
npm test
```

The browser suite serves the production output on loopback. It checks messaging, search, emoji insertion, theme switching, reset and external requests at desktop and mobile widths. Set CHROMIUM_PATH to use an existing Chromium executable. Static output lives in `dist/firechat/browser`.

## Credits

Avatars generated locally with [DiceBear Adventurer](https://www.dicebear.com/styles/adventurer/), based on artwork by [Lisa Wischofsky](https://www.instagram.com/lischi_art/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with custom seeds and backgrounds. Inter is distributed by Fontsource under the SIL Open Font License. The landscape is a custom SVG.
