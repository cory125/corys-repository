# Putting Little Boots on the App Store

The code here is the whole iPhone app. Its guide pages come from `../little-boots` (the live website), so a change there reaches the app at its next update.

## 1. What you need

- An Apple Developer account (US$99 a year), in your name or your company's. The seller name on the App Store comes from it.
- A Mac with Xcode 26 or later, and Node 24 from nodejs.org.

## 2. Build it

```
cd little-boots-ios
npm ci
npm run sync
npm run open
```

In Xcode: choose the App target, then Signing & Capabilities, and pick your team. If Apple says the app ID `io.github.cory125.littleboots` is taken, change it there and in `capacitor.config.json`. It can't change after the first release.

Run it on your own iPhone first and walk a real track with it. Location has only been tested with simulated positions.

Then choose Product, Archive, Distribute App, App Store Connect.

## 3. App Store Connect

| Box | What to put |
|---|---|
| Name | Little Boots: Kids Hikes |
| Subtitle | Family walks near Brisbane |
| Category | Travel. Do not choose the Kids category: it restricts links to outside websites, which this app relies on |
| Price | Free, until section 4 is done |
| Privacy policy | https://cory125.github.io/corys-repository/little-boots/#privacy |
| Support page | https://github.com/cory125/corys-repository/issues |
| App privacy | Review Apple's current definitions. The app has no accounts, ads or tracking and sends no data to you |
| Keywords | hiking,waterfall,rainforest,toowoomba,gold coast,sunshine coast,family,trail,bushwalk,toddler |

**Description**

> Short walks for children aged 1 to 15 and the adults who take them, around Brisbane, the Gold Coast, the Sunshine Coast and Toowoomba. 49 walks with waterfalls, swimming spots and rainforest, each rated from easy to difficult.
>
> Every walk has a car park to start from, simple steps to follow and things to spot. Many have the track drawn on the map. See the forecast and park alerts before you leave, and your position on the map while you walk.
>
> Conditions change quickly. Always check official park alerts and signs, and supervise children closely near water and edges. Little Boots is an independent guide and is not made or endorsed by any government.

**Note for Apple's reviewer**

> No sign-in is needed. The guide works offline. It uses iPhone location to show the walker on the track, and the share sheet to send a route file to other map apps. To test location, open Twin Falls circuit and tap "Show where I am". Park alerts come from Queensland Government open data (CC BY 4.0).

Apple can still turn it down under guideline 4.2, which rejects apps that are too close to a website. If so, send the rejection message back to whoever maintains this code, as the fix depends on what the reviewer says.

## 4. Before it earns any money

Ads, a price, subscriptions and paid listings all count. Do these first:

1. **Forecast.** Buy an Open-Meteo plan and put the key in `src/config.js`. The free service is for non-commercial use only. A key inside an app can be found by others, so ask Open-Meteo how they want it protected. Never save a paid key to this repository while it is public. Apple WeatherKit is another option and is included with the developer account, but needs extra code.
2. **Map.** Put a paid map provider's address in `src/config.js`. OpenStreetMap's server is run by volunteers and can be withdrawn from commercial apps without notice.
3. **Website.** Move it off GitHub Pages if it becomes part of the business. Remove the Windy map from it too. It isn't in this app.
4. **Privacy.** Update the privacy policy if you add ads, purchases or statistics. Australia's Children's Online Privacy Code starts on 10 December 2027.
5. **Advice.** See a lawyer about the liability wording and the trademark, and an insurer about public liability, because people will take children into the bush using this app.

Keep the Credits page. The map and park data are free to use commercially only with that credit.
