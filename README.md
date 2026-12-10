# unavatar.io

## Table of Contents

- [Introduction](#introduction)
- [Quick start](#quick-start)
- [Attribution](#attribution)
  - [How to add attribution](#how-to-add-attribution)
  - [Remove attribution](#remove-attribution)
- [Authentication](#authentication)
  - [Secret keys](#secret-keys)
  - [Publishable keys](#publishable-keys)
  - [Domain restrictions](#domain-restrictions)
- [Pricing](#pricing)
- [Cache](#cache)
- [Query parameters](#query-parameters)
  - [TTL](#ttl)
  - [Fallback](#fallback)
  - [Token](#token)
  - [JSON](#json)
- [Providers](#providers)
  - [Apple Music](#apple-music)
  - [Apple Store](#apple-store)
  - [Behance](#behance)
  - [Bilibili](#bilibili)
  - [BIMI](#bimi)
  - [Bitbucket](#bitbucket)
  - [Bluesky](#bluesky)
  - [Buy Me a Coffee](#buy-me-a-coffee)
  - [Cash App](#cash-app)
  - [Chess.com](#chesscom)
  - [Codeforces](#codeforces)
  - [CodePen](#codepen)
  - [Cults3D](#cults3d)
  - [Cursor](#cursor)
  - [Dailymotion](#dailymotion)
  - [Deezer](#deezer)
  - [DEV](#dev)
  - [DeviantArt](#deviantart)
  - [Discord](#discord)
  - [Docker Hub](#docker-hub)
  - [Domain](#domain)
  - [Dribbble](#dribbble)
  - [DuckDuckGo](#duckduckgo)
  - [Duolingo](#duolingo)
  - [Email](#email)
  - [ENS](#ens)
  - [Facebook](#facebook)
  - [Farcaster](#farcaster)
  - [Flickr](#flickr)
  - [Gitee](#gitee)
  - [GitHub](#github)
  - [GitLab](#gitlab)
  - [Goodreads](#goodreads)
  - [Google](#google)
  - [Google Play](#google-play)
  - [Gravatar](#gravatar)
  - [Gumroad](#gumroad)
  - [Hevy](#hevy)
  - [Hugging Face](#hugging-face)
  - [Instagram](#instagram)
  - [Juejin](#juejin)
  - [Kaggle](#kaggle)
  - [Keybase](#keybase)
  - [Kick](#kick)
  - [Ko-fi](#ko-fi)
  - [Lemmy](#lemmy)
  - [Libravatar](#libravatar)
  - [LinkedIn](#linkedin)
  - [Mastodon](#mastodon)
  - [Matrix](#matrix)
  - [Medium](#medium)
  - [Microlink](#microlink)
  - [Minecraft](#minecraft)
  - [Mixcloud](#mixcloud)
  - [NetEase Music](#netease-music)
  - [note](#note)
  - [npm](#npm)
  - [OnlyFans](#onlyfans)
  - [Open Collective](#open-collective)
  - [OpenStreetMap](#openstreetmap)
  - [osu!](#osu)
  - [Patreon](#patreon)
  - [PayPal](#paypal)
  - [Pinterest](#pinterest)
  - [Primal](#primal)
  - [Printables](#printables)
  - [Product Hunt](#product-hunt)
  - [PSN Profiles](#psn-profiles)
  - [QQ](#qq)
  - [Raycast](#raycast)
  - [Reddit](#reddit)
  - [Revolut](#revolut)
  - [Roblox](#roblox)
  - [Sketchfab](#sketchfab)
  - [Snapchat](#snapchat)
  - [SoundCloud](#soundcloud)
  - [Speedrun.com](#speedruncom)
  - [Spotify](#spotify)
  - [Stack Overflow](#stack-overflow)
  - [Steam](#steam)
  - [Strava](#strava)
  - [Stripe](#stripe)
  - [Substack](#substack)
  - [Telegram](#telegram)
  - [Thingiverse](#thingiverse)
  - [Threads](#threads)
  - [Tidal](#tidal)
  - [Tieba](#tieba)
  - [TikTok](#tiktok)
  - [Tumblr](#tumblr)
  - [Twitch](#twitch)
  - [Venmo](#venmo)
  - [Vimeo](#vimeo)
  - [Wattpad](#wattpad)
  - [Weibo](#weibo)
  - [WhatsApp](#whatsapp)
  - [Wise](#wise)
  - [X/Twitter](#xtwitter)
  - [Xbox Gamertag](#xbox-gamertag)
  - [YouTube](#youtube)
  - [Zhihu](#zhihu)
- [Response Format](#response-format)
- [Response Headers](#response-headers)
- [Response Errors](#response-errors)
- [AI agents](#ai-agents)
- [Contact](#contact)

---

Last updated on November 12, 2026

![logo](https://unavatar.io/api/og ":id=banner")

## Introduction

**unavatar.io** retrieves anyone's avatar from a single URL — by username, email, or domain — across 99 platforms including [Instagram](https://unavatar.io/docs#instagram), [GitHub](https://unavatar.io/docs#github), [YouTube](https://unavatar.io/docs#youtube), [X/Twitter](https://unavatar.io/docs#xtwitter), and [Gravatar](https://unavatar.io/docs#gravatar). No API keys, no SDKs, free to start.

Try it: [unavatar.io/github/kikobeats](https://unavatar.io/github/kikobeats) · [unavatar.io/x/josebaseba](https://unavatar.io/x/josebaseba) · [unavatar.io/domain/reddit.com](https://unavatar.io/domain/reddit.com)

Everything you need to serve avatars at scale:

- **Versatile**: One endpoint rules 99 platforms and services — [TikTok](https://unavatar.io/docs#tiktok), [Instagram](https://unavatar.io/docs#instagram), [YouTube](https://unavatar.io/docs#youtube), [X/Twitter](https://unavatar.io/docs#xtwitter), [Gravatar](https://unavatar.io/docs#gravatar), and more — all queried the same way.

- **Battle-tested**: Already serving 2.5 TB of avatars across 167.5M requests, with a 76% cache hit rate.

- **Optimized**: Every image is compressed and optimized on-the-fly — smaller payloads at high quality, ready to drop straight into your site or app.

- **Integration**: Drops into any site or app with zero setup. Clear docs and full support make onboarding quick and painless.

It's proudly powered by [microlink.io](https://microlink.io/) , the headless browser API that handles all the heavy lifting behind the scenes to keep your avatars always ready.

## Quick start

The service is exposed in **unavatar.io** via endpoints.

An endpoint determines how the avatar is looked up and what parameters are required.

For example, you can get an avatar for:

- an **email**: [unavatar.io/email/hello@microlink.io](https://unavatar.io/email/hello@microlink.io)
- an **username**: [unavatar.io/github/kikobeats](https://unavatar.io/github/kikobeats)
- a **domain**: [unavatar.io/domain/reddit.com](https://unavatar.io/domain/reddit.com)

Read [providers](https://unavatar.io/docs#providers) to know more. Each provider can accept different parameters.

## Attribution

Free plans require attribution. Upgrade to any paid plan to remove this requirement.

Attribution ensures proper domain verification and helps us keep unavatar.io free for the community.

Your attribution link:

- Must be on your production site (not staging or localhost).
- Must be publicly accessible and viewable in browsers.
- Must not use rel="nofollow", redirects, or obfuscation.

### How to add attribution

Add this link on any page or surface displaying unavatar.io avatars:

```html
<a href="https://unavatar.io">Avatars provided by Unavatar</a>
```

**Example**

```html

  <img src="https://unavatar.io/github/kikobeats" alt="Kiko" />

  <img src="https://unavatar.io/x/josebaseba" alt="Joseba" />

<p class="attribution">

  <a href="https://unavatar.io">Avatars provided by Unavatar</a>

</p>
```

**Valid placements**

Site footer, about page, credits page, or any page that renders avatars.

**Mobile apps and non-web products**

If avatars are displayed in a mobile app, desktop app, browser extension, email, or any non-web surface, add the attribution link on your app's marketing site, app store listing description, or credits screen.

**Requirements for attribution to be valid**

We reserve the right to revoke free-tier access for any website or product that does not comply with the attribution requirements described in this document:

- Double-check the href. It must point to [https://unavatar.io](https://unavatar.io/) directly — no redirects, no URL shorteners, no tracking wrappers.
- Make sure it's crawlable. The link must be present in the rendered HTML and not blocked by robots.txt, authentication, or region gating.
- Avoid nofollow or noindex. We need a standard, followable link.
- target="\_blank" is allowed.

### Remove attribution

Attribution is only required on the free plan. [Upgrade to the PRO plan](https://unavatar.io/checkout) to remove the requirement.

## Authentication

Anonymous requests work without authentication. They are limited to 25 requests/day per IP address.

For [PRO](https://unavatar.io/checkout) users, the requests must include the API key as the `x-api-key` request header:

```html
<img src="https://unavatar.io/github/kikobeats" />
```

```bash
curl "https://unavatar.io/github/kikobeats" -H "x-api-key: YOUR_API_KEY"
```

```javascript
await fetch('https://unavatar.io/github/kikobeats', {

  headers: {

    'x-api-key': 'YOUR_API_KEY'

  }

})
```

```python
import requests

response = requests.get(

  'https://unavatar.io/github/kikobeats',

  headers={'x-api-key': 'YOUR_API_KEY'}

)
```

```golang
package main

import "net/http"

func main() {

  req, _ := http.NewRequest("GET", "https://unavatar.io/github/kikobeats", nil)

  req.Header.Set("x-api-key", "YOUR_API_KEY")

  resp, _ := http.DefaultClient.Do(req)

  defer resp.Body.Close()

}
```

```ruby
require 'net/http'

require 'uri'

uri = URI('https://unavatar.io/github/kikobeats')

request = Net::HTTP::Get.new(uri)

request['x-api-key'] = 'YOUR_API_KEY'

response = Net::HTTP.start(uri.hostname, uri.port, use_ssl: true) do |http|

  http.request(request)

end
```

```php
$ch = curl_init('https://unavatar.io/github/kikobeats');

curl_setopt($ch, CURLOPT_HTTPHEADER, [

  'x-api-key: YOUR_API_KEY',

]);

curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);

curl_close($ch);
```

If the API key is invalid, the service returns `401` with code `EAPIKEY`.

Rate limit status can be verified using these response headers:

| Header                   | Description                                                    |
| ------------------------ | -------------------------------------------------------------- |
| `x-rate-limit-limit`     | Maximum anonymous requests allowed in the current daily window |
| `x-rate-limit-remaining` | Requests remaining in the current window                       |
| `x-rate-limit-reset`     | UTC epoch seconds when the current window resets               |

```bash
curl -I https://unavatar.io/github/kikobeats

x-rate-limit-limit: 25

x-rate-limit-remaining: 24

x-rate-limit-reset: 1744243200
```

### Secret keys

Secret keys (`sk_`) are meant for server-side use only — never expose them publicly. They provide full access to all API operations: avatar lookups, key management, usage data, and billing.

Pass them via the `x-api-key` header:

```html
<img src="https://unavatar.io/github/kikobeats" />
```

```bash
curl "https://unavatar.io/github/kikobeats" -H "x-api-key: sk_YOUR_SECRET_KEY"
```

```javascript
await fetch('https://unavatar.io/github/kikobeats', {

  headers: {

    'x-api-key': 'sk_YOUR_SECRET_KEY'

  }

})
```

```python
import requests

response = requests.get(

  'https://unavatar.io/github/kikobeats',

  headers={'x-api-key': 'sk_YOUR_SECRET_KEY'}

)
```

```golang
package main

import "net/http"

func main() {

  req, _ := http.NewRequest("GET", "https://unavatar.io/github/kikobeats", nil)

  req.Header.Set("x-api-key", "sk_YOUR_SECRET_KEY")

  resp, _ := http.DefaultClient.Do(req)

  defer resp.Body.Close()

}
```

```ruby
require 'net/http'

require 'uri'

uri = URI('https://unavatar.io/github/kikobeats')

request = Net::HTTP::Get.new(uri)

request['x-api-key'] = 'sk_YOUR_SECRET_KEY'

response = Net::HTTP.start(uri.hostname, uri.port, use_ssl: true) do |http|

  http.request(request)

end
```

```php
$ch = curl_init('https://unavatar.io/github/kikobeats');

curl_setopt($ch, CURLOPT_HTTPHEADER, [

  'x-api-key: sk_YOUR_SECRET_KEY',

]);

curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);

curl_close($ch);
```

### Publishable keys

Publishable keys (`pk_`) are safe to use in client-side code. They can **only** fetch avatars — any attempt to call management endpoints (key add/remove/rotate, usage, billing) returns an error.

Pass them as a `token` query parameter, which makes them easy to use directly in HTML markup:

```html
<img src="https://unavatar.io/github/kikobeats?token=pk_YOUR_PUBLISHABLE_KEY" />
```

### Domain restrictions

Publishable keys support optional domain restrictions to prevent unauthorized use. When domain restrictions are configured, requests with that publishable key are only accepted from matching `Origin` or `Referer` domains.

Domains can be managed from the [dashboard](https://unavatar.io/dashboard?tab=credentials). Valid values include:

- `example.com` — exact domain match
- `*.example.com` — all subdomains of example.com
- `app.example.com` — a specific subdomain
- `localhost` — local development, on any port

Only the hostname is compared, so ports, protocols and paths are ignored: `localhost:3000` and `http://localhost:3000` are both stored as `localhost`. `127.0.0.1` is a different hostname than `localhost`; add it as its own entry if you browse your local site that way.

`localhost` is never allowed implicitly. A key with domain restrictions rejects local requests with [`EPKDOMAIN`](https://unavatar.io/docs#response-errors) until you add it.

## Pricing

Unavatar pricing is simple: you can start on the anonymous free tier, then authenticate with `x-api-key` to get additional included usage and metered billing for higher volume.

| Scenario                                     | Included free usage    | Billing                          |
| -------------------------------------------- | ---------------------- | -------------------------------- |
| Anonymous (no API key)                       | 25 requests/day per IP | Free                             |
| Authenticated origin requests (`x-api-key`)  | 50 origin requests/day | Metered monthly after free quota |
| Proxy requests (`datacenter`, `residential`) | None                   | Always metered                   |

For higher usage, the **[PRO](https://unavatar.io/checkout)** plan is usage-based billing that includes the 50 free daily origin requests, metered overage, and custom TTL.

Every request has a cost in tokens (**\$0.010 per token**) based on the proxy tier needed to resolve the avatar:

| Proxy tier  | Tokens | Cost    |
| ----------- | :----: | :-----: |
| Origin      | 1      | \$0.010 |
| Datacenter  | +2     | \$0.030 |
| Residential | +4     | \$0.050 |

The proxy tier used is returned in the `x-proxy-tier` response header, and the total cost in the `x-unavatar-cost` header.

```bash
curl -I -H "x-api-key: sk_YOUR_SECRET_KEY" https://unavatar.io/instagram/kikobeats

x-pricing-tier: pro

x-proxy-tier: origin

x-unavatar-cost: 1
```

To upgrade, visit [unavatar.io/checkout](https://unavatar.io/checkout) . After completing the payment, you'll receive an API key.

## Cache

Unavatar caches avatar lookups to make repeated requests fast and stable:

- The first request for a resource fetches the avatar from upstream and stores it in cache
- Following requests are served from cache until the [TTL](https://unavatar.io/docs#ttl) expires.

For example, if you set `ttl=1h`, the cache behavior looks like this:

| Time  | Request                 | Cache status                        | Plan impact                |
| ----- | ----------------------- | ----------------------------------- | -------------------------- |
| 10:00 | `GET /github/kikobeats` | MISS (fetched from upstream)        | Counts as 1 origin request |
| 10:05 | `GET /github/kikobeats` | HIT (served from cache)             | No usage consumed, no cost |
| 10:40 | `GET /github/kikobeats` | HIT (served from cache)             | No usage consumed, no cost |
| 11:02 | `GET /github/kikobeats` | MISS (TTL expired, cache refreshed) | Counts as 1 origin request |
| 11:10 | `GET /github/kikobeats` | HIT (served from cache)             | No usage consumed, no cost |

To check the cache status in real requests, inspect these response headers:

| Header           | What to look for                                                                        |
| ---------------- | --------------------------------------------------------------------------------------- |
| `x-cache-status` | `HIT` means served from cache. `MISS` means fetched/refreshed from upstream.            |
| `cache-control`  | Shows cache policy and effective TTL (for example `public, max-age=3600` for `ttl=1h`). |

```bash
curl -I -H "x-api-key: sk_YOUR_SECRET_KEY" "https://unavatar.io/github/kikobeats?ttl=1h"

cache-control: public, max-age=3600

x-cache-status: HIT
```

The same rule applies to anonymous requests: cache hits are free and do not consume the `25 requests/day` limit.

After TTL expiration, the next request refreshes the cache and is billed/rate-limited according to the request tier (`anonymous`, `origin`, `datacenter`, or `residential`).

## Query parameters

### TTL

Type: `number` or `string`\
Default: `'24h'`\
Range: from `'1h'` to `'28d'`

It determines the maximum quantity of time an avatar is considered fresh.

e.g., [unavatar.io/github/kikobeats?ttl=1h](https://unavatar.io/github/kikobeats?ttl=1h)

When you look up for a user avatar for the very first time, the service will determine it and cache it respecting TTL value.

The same resource will continue to be used until reach TTL expiration. After that, the resource will be computed, and cache as fresh, starting the cycle.

### Fallback

Type: `string` or `boolean`

When it can't be possible to get a user avatar, a fallback image is returned instead, and it can be personalized to fit better with your website or application style.

You can get one from **boringavatars.com**:

e.g., [unavatar.io/github/37t?fallback=https://source.boringavatars.com/marble/120/1337_user?colors=264653r,2a9d8f,e9c46a,f4a261,e76f51](https://unavatar.io/github/37t?fallback=https://source.boringavatars.com/marble/120/1337_user?colors=264653r,2a9d8f,e9c46a,f4a261,e76f51)

or **avatar.vercel.sh**:

e.g., [unavatar.io/github/37t?fallback=https://avatar.vercel.sh/37t?size=400](https://unavatar.io/github/37t?fallback=https://avatar.vercel.sh/37t?size=400)

or a static image:

e.g., [unavatar.io/github/37t?fallback=https://avatars.githubusercontent.com/u/66378906?v=4](https://unavatar.io/github/37t?fallback=https://avatars.githubusercontent.com/u/66378906?v=4)

or even a base64 encoded image. This allows you to return a transparent, base64 encoded 1x1 pixel GIF, which can be useful when you want to use your own background colour or image as a fallback.

e.g., [unavatar.io/github/37t?fallback=data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==](https://unavatar.io/github/37t?fallback=data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==)

You can pass `fallback=false` to explicitly disable this behavior. In this case, a *404 Not Found* HTTP status code will returned when is not possible to get the user avatar.

### Token

Type: `string`

Authenticates the request with a [publishable key](https://unavatar.io/docs#publishable-keys). This is an alternative to the `x-api-key` header, designed for contexts where headers cannot be set (e.g., `<img>` tags).

e.g., [unavatar.io/github/kikobeats?token=pk_YOUR_PUBLISHABLE_KEY](https://unavatar.io/github/kikobeats?token=pk_YOUR_PUBLISHABLE_KEY)

Secret keys (`sk_`) also work as a `token` value, but should only be passed via the `x-api-key` header to avoid exposing them in URLs.

### JSON

The service returns media content by default.

This makes the service easier to consume directly from HTML markup.

In case you want to get a JSON payload as response, just pass `json=true`:

e.g., [unavatar.io/github/kikobeats?json](https://unavatar.io/github/kikobeats?json)

## Providers

### Apple Music

Get artwork for any Apple Music artist, album, or song. Search by name or look up directly by numeric Apple Music ID.

The endpoint supports explicit type as part of the input.

If explicit type is not provided, it searches `artist` and `song` (in that order).

Available inputs:

- artist
  - by artist name: [unavatar.io/apple-music/artist:daft%20punk](https://unavatar.io/apple-music/artist:daft%20punk)
  - by numeric artist ID: [unavatar.io/apple-music/artist:5468295](https://unavatar.io/apple-music/artist:5468295)
- album
  - by album name: [unavatar.io/apple-music/album:discovery](https://unavatar.io/apple-music/album:discovery)
  - by album ID: [unavatar.io/apple-music/album:78691923](https://unavatar.io/apple-music/album:78691923)
- song
  - by song name: [unavatar.io/apple-music/song:harder%20better%20faster%20stronger](https://unavatar.io/apple-music/song:harder%20better%20faster%20stronger)
  - by song ID: [unavatar.io/apple-music/song:697195787](https://unavatar.io/apple-music/song:697195787)

Try lookups live on the [Apple Music artwork API](https://unavatar.io/apple-music) page.

### Apple Store

Get the icon for any iOS or macOS app on the App Store by numeric Apple ID.

The endpoint supports explicit type as part of the input.

If explicit type is not provided, it defaults to `id`.

Available inputs:

- `id` (default): [unavatar.io/apple-store/id:529479190](https://unavatar.io/apple-store/id:529479190) or [unavatar.io/apple-store/id:6474323148@es](https://unavatar.io/apple-store/id:6474323148@es)
- `name`: [unavatar.io/apple-store/name:pokemon%20go](https://unavatar.io/apple-store/name:pokemon%20go)

Try lookups live on the [Apple Store app icon API](https://unavatar.io/apple-store) page.

### Behance

Get any Behance user's profile picture by their username.

e.g., [unavatar.io/behance/vitormatosinhos](https://unavatar.io/behance/vitormatosinhos)

Try lookups live on the [Behance avatar API](https://unavatar.io/behance) page.

### Bilibili

Get any Bilibili user's profile picture by their numeric member ID.

e.g., [unavatar.io/bilibili/2](https://unavatar.io/bilibili/2)

Try lookups live on the [Bilibili avatar API](https://unavatar.io/bilibili) page.

### BIMI

Get the official brand logo published via Brand Indicators for Message Identification (BIMI) for a domain or email address.

Available inputs:

- Domain, e.g., [unavatar.io/bimi/cnn.com](https://unavatar.io/bimi/cnn.com)
- Email address, e.g., [unavatar.io/bimi/support@ebay.com](https://unavatar.io/bimi/support@ebay.com)

Try lookups live on the [BIMI site icon API](https://unavatar.io/bimi) page.

### Bitbucket

Get any Bitbucket workspace's avatar by its workspace slug, which matches the owner's username.

e.g., [unavatar.io/bitbucket/atlassian](https://unavatar.io/bitbucket/atlassian)

Try lookups live on the [Bitbucket avatar API](https://unavatar.io/bitbucket) page.

### Bluesky

Get any Bluesky user's profile picture by their handle. Domain-style handles are supported.

Available inputs:

- User handle, e.g., [unavatar.io/bluesky/pfrazee.com](https://unavatar.io/bluesky/pfrazee.com)
- Domain handle, e.g., [unavatar.io/bluesky/bsky.app](https://unavatar.io/bluesky/bsky.app)

Try lookups live on the [Bluesky avatar API](https://unavatar.io/bluesky) page.

### Buy Me a Coffee

Get any Buy Me a Coffee creator's profile picture by their username.

e.g., [unavatar.io/buymeacoffee/mikebarnesdrums](https://unavatar.io/buymeacoffee/mikebarnesdrums)

Try lookups live on the [Buy Me a Coffee avatar API](https://unavatar.io/buymeacoffee) page.

### Cash App

Get any Cash App user's profile picture by their Cashtag.

e.g., [unavatar.io/cashapp/ninja](https://unavatar.io/cashapp/ninja)

Try lookups live on the [Cash App avatar API](https://unavatar.io/cashapp) page.

### Chess.com

Get any Chess.com player's profile picture by their username.

e.g., [unavatar.io/chesscom/hikaru](https://unavatar.io/chesscom/hikaru)

Try lookups live on the [Chess.com avatar API](https://unavatar.io/chesscom) page.

### Codeforces

Get any Codeforces user's profile picture by their handle.

e.g., [unavatar.io/codeforces/tourist](https://unavatar.io/codeforces/tourist)

Try lookups live on the [Codeforces avatar API](https://unavatar.io/codeforces) page.

### CodePen

Get any CodePen user's profile picture by their username.

e.g., [unavatar.io/codepen/chriscoyier](https://unavatar.io/codepen/chriscoyier)

Try lookups live on the [CodePen avatar API](https://unavatar.io/codepen) page.

### Cults3D

Get any Cults3D creator's profile picture by username.

e.g., [unavatar.io/cults3d/RaBros](https://unavatar.io/cults3d/RaBros)

Try lookups live on the [Cults3D avatar API](https://unavatar.io/cults3d) page.

### Cursor

Get any Cursor user's profile picture by their username.

e.g., [unavatar.io/cursor/leerob](https://unavatar.io/cursor/leerob)

Try lookups live on the [Cursor avatar API](https://unavatar.io/cursor) page.

### Dailymotion

Get any Dailymotion user's or channel's avatar by their username.

e.g., [unavatar.io/dailymotion/dailymotion](https://unavatar.io/dailymotion/dailymotion)

Try lookups live on the [Dailymotion avatar API](https://unavatar.io/dailymotion) page.

### Deezer

Get artwork for any Deezer artist, album, playlist, or track by ID.

The endpoint supports explicit type as part of the input.

If explicit type is not provided, it defaults to `artist`.

Available inputs:

- `artist` (default): [unavatar.io/deezer/27](https://unavatar.io/deezer/27) or [unavatar.io/deezer/artist:27](https://unavatar.io/deezer/artist:27)
- `album`: [unavatar.io/deezer/album:302127](https://unavatar.io/deezer/album:302127)
- `playlist`: [unavatar.io/deezer/playlist:908622995](https://unavatar.io/deezer/playlist:908622995)
- `track`: [unavatar.io/deezer/track:3135556](https://unavatar.io/deezer/track:3135556)

Try lookups live on the [Deezer artwork API](https://unavatar.io/deezer) page.

### DEV

Get any DEV Community member's or organization's profile picture by their username or organization slug.

Available inputs:

- Username, e.g., [unavatar.io/devto/ben](https://unavatar.io/devto/ben)
- Organization, e.g., [unavatar.io/devto/devteam](https://unavatar.io/devto/devteam)

Try lookups live on the [DEV avatar API](https://unavatar.io/devto) page.

### DeviantArt

Get any DeviantArt user's profile picture by their username.

e.g., [unavatar.io/deviantart/spyed](https://unavatar.io/deviantart/spyed)

Try lookups live on the [DeviantArt avatar API](https://unavatar.io/deviantart) page.

### Discord

Get a Discord server's icon by server name or server ID.

Available inputs:

- Server name, e.g., [unavatar.io/discord/lilnasx](https://unavatar.io/discord/lilnasx)
- Server ID, e.g., [unavatar.io/discord/uW6Hyf3E9r](https://unavatar.io/discord/uW6Hyf3E9r)

Try lookups live on the [Discord server icon API](https://unavatar.io/discord) page.

### Docker Hub

Get any Docker Hub user's profile picture by username or organization.

e.g., [unavatar.io/dockerhub/tensorflow](https://unavatar.io/dockerhub/tensorflow)

Try lookups live on the [Docker Hub avatar API](https://unavatar.io/dockerhub) page.

### Domain

Retrieve [logos and favicons from any hostname](https://unavatar.io/domain) with a single URL. Domain-shaped paths try BIMI, DuckDuckGo, Google, Microlink in order until one returns an image, same as the explicit `/domain/:key` route.

e.g., [unavatar.io/domain/microlink.io](https://unavatar.io/domain/microlink.io)

### Dribbble

Get any Dribbble designer's profile picture by their username.

e.g., [unavatar.io/dribbble/omidnikrah](https://unavatar.io/dribbble/omidnikrah)

Try lookups live on the [Dribbble avatar API](https://unavatar.io/dribbble) page.

### DuckDuckGo

Get the favicon or logo for any domain via DuckDuckGo's icon service. Useful as a fallback when a domain doesn't expose its favicon directly.

e.g., [unavatar.io/duckduckgo/microsoft.com](https://unavatar.io/duckduckgo/microsoft.com)

Try lookups live on the [DuckDuckGo site icon API](https://unavatar.io/duckduckgo) page.

### Duolingo

Get any Duolingo learner's avatar by their username.

e.g., [unavatar.io/duolingo/luis](https://unavatar.io/duolingo/luis)

Try lookups live on the [Duolingo avatar API](https://unavatar.io/duolingo) page.

### Email

Resolve user avatars [from an email address](https://unavatar.io/email) with a single URL. The `/email/:key` route uses the same provider chain as a bare `/user@domain` path: the service tries Gravatar, GitHub, Libravatar, BIMI in order until one returns an image. No API keys and no SDK are required.

When the path looks like an email, unavatar walks that chain until a provider succeeds. You can also skip the chain and call a named email provider directly when you know where the avatar should come from.

Automatic resolution

Pass the address as the only path segment, or prefix it with `email/`. The API auto-detects email-shaped inputs and runs the same chain (Gravatar, GitHub, Libravatar, BIMI).

- Typed route `unavatar.io/email/{email}`: [unavatar.io/email/hello@microlink.io](https://unavatar.io/email/hello@microlink.io)
- Bare path `unavatar.io/{email}`: [unavatar.io/hello@microlink.io](https://unavatar.io/hello@microlink.io)

Explicit providers

Target a specific provider when you know where the avatar comes from.

- Gravatar (`unavatar.io/gravatar/{email-or-hash}`) — email is normalized and SHA-256 hashed; 64-hex SHA-256 or 32-hex MD5 passes through. Example: [unavatar.io/gravatar/hello@microlink.io](https://unavatar.io/gravatar/hello@microlink.io)
- GitHub (`unavatar.io/github/{email}`) — public profile email or commit history: [unavatar.io/github/sindresorhus@gmail.com](https://unavatar.io/github/sindresorhus@gmail.com)
- BIMI (`unavatar.io/bimi/{email}`) — official brand logo from the address domain: [unavatar.io/bimi/support@ebay.com](https://unavatar.io/bimi/support@ebay.com)

e.g., [unavatar.io/email/hello@microlink.io](https://unavatar.io/email/hello@microlink.io)

### ENS

Get the avatar record of any ENS name, including `.base.eth` subnames. A bare label resolves as a `.eth` name, and `.eth` inputs are detected automatically without the provider prefix.

Available inputs:

- ENS name, e.g., [unavatar.io/ens/vitalik.eth](https://unavatar.io/ens/vitalik.eth)
- Subname, e.g., [unavatar.io/ens/jesse.base.eth](https://unavatar.io/ens/jesse.base.eth)

Try lookups live on the [ENS avatar API](https://unavatar.io/ens) page.

### Facebook

Get any Facebook user, page, or group profile picture by their username or ID.

Available inputs:

- Username, e.g., [unavatar.io/facebook/zuck](https://unavatar.io/facebook/zuck)
- Page, e.g., [unavatar.io/facebook/windtodayco](https://unavatar.io/facebook/windtodayco)

Try lookups live on the [Facebook avatar API](https://unavatar.io/facebook) page.

### Farcaster

Get any Farcaster user's profile picture by their username.

e.g., [unavatar.io/farcaster/dwr](https://unavatar.io/farcaster/dwr)

Try lookups live on the [Farcaster avatar API](https://unavatar.io/farcaster) page.

### Flickr

Get any Flickr user's buddy icon or group icon by username or group slug.

The input supports a URI format `type:id`.

When no type is provided, it defaults to `user` (user profile).

Available inputs:

- `user` (default): [unavatar.io/flickr/user:elizabethgadd](https://unavatar.io/flickr/user:elizabethgadd)
- `group`: [unavatar.io/flickr/group:allthingsearthy](https://unavatar.io/flickr/group:allthingsearthy)

Try lookups live on the [Flickr avatar API](https://unavatar.io/flickr) page.

### Gitee

Get any Gitee user's profile picture by their username.

e.g., [unavatar.io/gitee/y_project](https://unavatar.io/gitee/y_project)

Try lookups live on the [Gitee avatar API](https://unavatar.io/gitee) page.

### GitHub

Get any GitHub user or organization's profile picture by username, or resolve an avatar from a public email via GitHub search when the address matches a profile or commit history.

Available inputs:

- User, e.g., [unavatar.io/github/mdo](https://unavatar.io/github/mdo)
- Organization, e.g., [unavatar.io/github/vercel](https://unavatar.io/github/vercel)
- Email address, e.g., [unavatar.io/github/sindresorhus@gmail.com](https://unavatar.io/github/sindresorhus@gmail.com)

Try lookups live on the [GitHub avatar API](https://unavatar.io/github) page.

### GitLab

Get any GitLab user or organization's profile picture by their username.

Available inputs:

- User, e.g., [unavatar.io/gitlab/sytses](https://unavatar.io/gitlab/sytses)
- Organization, e.g., [unavatar.io/gitlab/inkscape](https://unavatar.io/gitlab/inkscape)

Try lookups live on the [GitLab avatar API](https://unavatar.io/gitlab) page.

### Goodreads

Get any Goodreads reader's or author's photo by username, user ID, or author ID.

The input supports a URI format `type:id`.

When no type is provided, it defaults to `user`.

Available inputs:

- `user` (default): [unavatar.io/goodreads/otis](https://unavatar.io/goodreads/otis) or [unavatar.io/goodreads/1](https://unavatar.io/goodreads/1)
- `author`: [unavatar.io/goodreads/author:4](https://unavatar.io/goodreads/author:4)

Try lookups live on the [Goodreads avatar API](https://unavatar.io/goodreads) page.

### Google

Get the favicon or logo for any domain using Google's favicon service.

e.g., [unavatar.io/google/stremio.com](https://unavatar.io/google/stremio.com)

Try lookups live on the [Google site icon API](https://unavatar.io/google) page.

### Google Play

Get the icon for any Android app on Google Play by its package name, or get a developer icon by numeric ID.

The input supports a URI format `type:id`.

When no type is provided, the input is treated as a package name (`app`).

Available inputs:

- `app` (default): [unavatar.io/google-play/app:com.devolver.grispaid](https://unavatar.io/google-play/app:com.devolver.grispaid)
- `dev`: [unavatar.io/google-play/dev:6592603558263828430](https://unavatar.io/google-play/dev:6592603558263828430)

Try lookups live on the [Google Play app icon API](https://unavatar.io/google-play) page.

### Gravatar

Resolve avatars via Gravatar using a plain email or a precomputed hash. Emails are trimmed, lowercased, and hashed with SHA-256 for the Gravatar URL; 64-hex SHA-256 and 32-hex MD5 values are passed through (normalized to lowercase).

Available inputs:

- Email address, e.g., [unavatar.io/gravatar/hello@microlink.io](https://unavatar.io/gravatar/hello@microlink.io)
- SHA-256 hash, e.g., [unavatar.io/gravatar/b1f507c7a29adfa84eaa521036774b0577c58f23f2f3f42e068d6ac256cffae2](https://unavatar.io/gravatar/b1f507c7a29adfa84eaa521036774b0577c58f23f2f3f42e068d6ac256cffae2)
- MD5 hash, e.g., [unavatar.io/gravatar/3f293df98a473eae038deabe430a1e30](https://unavatar.io/gravatar/3f293df98a473eae038deabe430a1e30)

When you pass an email address directly in the URL, it is visible in plain text — both in server logs and to any intermediary that inspects the request.

To avoid this, pass a pre-computed `MD5` or `SHA256` hash of the email instead. Unavatar detects the hash automatically and routes it to Gravatar, which natively supports both hash formats.

Try lookups live on the [Gravatar avatar API](https://unavatar.io/gravatar) page.

### Gumroad

Get any Gumroad creator's profile picture by their username.

e.g., [unavatar.io/gumroad/sahil](https://unavatar.io/gumroad/sahil)

Try lookups live on the [Gumroad avatar API](https://unavatar.io/gumroad) page.

### Hevy

Get any Hevy user's profile picture by their username.

e.g., [unavatar.io/hevy/om_giigo](https://unavatar.io/hevy/om_giigo)

Try lookups live on the [Hevy avatar API](https://unavatar.io/hevy) page.

### Hugging Face

Get profile pictures for Hugging Face users or organizations by their handle.

Available inputs:

- User, e.g., [unavatar.io/huggingface/jonatasgrosman](https://unavatar.io/huggingface/jonatasgrosman)
- Organization, e.g., [unavatar.io/huggingface/nvidia](https://unavatar.io/huggingface/nvidia)

Try lookups live on the [Hugging Face avatar API](https://unavatar.io/huggingface) page.

### Instagram

Get any Instagram user's profile picture by their username. No authentication or API tokens needed — just pass the username.

e.g., [unavatar.io/instagram/willsmith](https://unavatar.io/instagram/willsmith)

Try lookups live on the [Instagram avatar API](https://unavatar.io/instagram) page.

### Juejin

Get any Juejin user's profile picture by their numeric user ID.

e.g., [unavatar.io/juejin/1556564194374926](https://unavatar.io/juejin/1556564194374926)

Try lookups live on the [Juejin avatar API](https://unavatar.io/juejin) page.

### Kaggle

Get any Kaggle user's profile picture by their username.

e.g., [unavatar.io/kaggle/jhoward](https://unavatar.io/kaggle/jhoward)

Try lookups live on the [Kaggle avatar API](https://unavatar.io/kaggle) page.

### Keybase

Get any Keybase user's profile picture by their username.

e.g., [unavatar.io/keybase/chris](https://unavatar.io/keybase/chris)

Try lookups live on the [Keybase avatar API](https://unavatar.io/keybase) page.

### Kick

Get any Kick streamer's profile picture by their username.

e.g., [unavatar.io/kick/xqc](https://unavatar.io/kick/xqc)

Try lookups live on the [Kick avatar API](https://unavatar.io/kick) page.

### Ko-fi

Get any Ko-fi page's profile picture by the creator username.

e.g., [unavatar.io/ko-fi/geekshock](https://unavatar.io/ko-fi/geekshock)

Try lookups live on the [Ko-fi avatar API](https://unavatar.io/ko-fi) page.

### Lemmy

Get any Lemmy user's avatar from their home instance by their `user@instance` handle.

e.g., [unavatar.io/lemmy/ruud@lemmy.world](https://unavatar.io/lemmy/ruud@lemmy.world)

Try lookups live on the [Lemmy avatar API](https://unavatar.io/lemmy) page.

### Libravatar

Resolve avatars via Libravatar, the federated open-source avatar service, using an email or a precomputed MD5 or SHA-256 hash. Emails on domains that run their own Libravatar server are resolved from that server.

Available inputs:

- MD5 hash, e.g., [unavatar.io/libravatar/7cc352a2907216992f0f16d2af50b070](https://unavatar.io/libravatar/7cc352a2907216992f0f16d2af50b070)
- SHA-256 hash, e.g., [unavatar.io/libravatar/857915e8681217376523fa2c4653a499a7dc6826197b077d35fc029d7c38bda1](https://unavatar.io/libravatar/857915e8681217376523fa2c4653a499a7dc6826197b077d35fc029d7c38bda1)

Try lookups live on the [Libravatar avatar API](https://unavatar.io/libravatar) page.

### LinkedIn

Get any LinkedIn user or company profile picture by username or company slug.

The endpoint supports explicit type as part of the input.

Available inputs:

- `user` (default): [unavatar.io/linkedin/user:wesbos](https://unavatar.io/linkedin/user:wesbos)
- `company`: [unavatar.io/linkedin/company:microlinkhq](https://unavatar.io/linkedin/company:microlinkhq)

Try lookups live on the [LinkedIn avatar API](https://unavatar.io/linkedin) page.

### Mastodon

Get any Mastodon user's profile picture from any instance using the public account lookup API. Pass the handle as `user@server` so the account resolves on the correct home instance.

e.g., [unavatar.io/mastodon/kpwags@hachyderm.io](https://unavatar.io/mastodon/kpwags@hachyderm.io)

Try lookups live on the [Mastodon avatar API](https://unavatar.io/mastodon) page.

### Matrix

Get any Matrix user's avatar by their Matrix ID, resolved from their homeserver.

e.g., [unavatar.io/matrix/@matthew:matrix.org](https://unavatar.io/matrix/@matthew:matrix.org)

Try lookups live on the [Matrix avatar API](https://unavatar.io/matrix) page.

### Medium

Get any Medium author's profile picture by their username.

e.g., [unavatar.io/medium/juancalmaraz](https://unavatar.io/medium/juancalmaraz)

Try lookups live on the [Medium avatar API](https://unavatar.io/medium) page.

### Microlink

Extract the logo or representative image from any URL. The page is rendered and the best available image is selected — useful for getting brand logos from any website.

e.g., [unavatar.io/microlink/microlink.io](https://unavatar.io/microlink/microlink.io)

Try lookups live on the [Microlink site icon API](https://unavatar.io/microlink) page.

### Minecraft

Get any Minecraft Java Edition player's face by their username or UUID.

Available inputs:

- Username, e.g., [unavatar.io/minecraft/notch](https://unavatar.io/minecraft/notch)
- UUID, e.g., [unavatar.io/minecraft/069a79f4-44e9-4726-a5be-fca90e38aaf5](https://unavatar.io/minecraft/069a79f4-44e9-4726-a5be-fca90e38aaf5)

Try lookups live on the [Minecraft avatar API](https://unavatar.io/minecraft) page.

### Mixcloud

Get any Mixcloud user's profile picture by their username.

e.g., [unavatar.io/mixcloud/spartacus](https://unavatar.io/mixcloud/spartacus)

Try lookups live on the [Mixcloud avatar API](https://unavatar.io/mixcloud) page.

### NetEase Music

Get any NetEase Music user's profile picture by their numeric user ID.

e.g., [unavatar.io/netease-music/32953014](https://unavatar.io/netease-music/32953014)

Try lookups live on the [NetEase Music avatar API](https://unavatar.io/netease-music) page.

### note

Get any note creator's profile picture by their note ID.

e.g., [unavatar.io/note/info](https://unavatar.io/note/info)

Try lookups live on the [note avatar API](https://unavatar.io/note) page.

### npm

Get any npm user's profile picture by their username, including scoped handles.

e.g., [unavatar.io/npm/mafintosh](https://unavatar.io/npm/mafintosh)

Try lookups live on the [npm avatar API](https://unavatar.io/npm) page.

### OnlyFans

Get any OnlyFans creator's profile picture by their username.

e.g., [unavatar.io/onlyfans/amandaribas](https://unavatar.io/onlyfans/amandaribas)

Try lookups live on the [OnlyFans avatar API](https://unavatar.io/onlyfans) page.

### Open Collective

Get any Open Collective account's avatar by its slug, for collectives, organizations, and individuals.

e.g., [unavatar.io/opencollective/webpack](https://unavatar.io/opencollective/webpack)

Try lookups live on the [Open Collective avatar API](https://unavatar.io/opencollective) page.

### OpenStreetMap

Get any OpenStreetMap contributor's profile picture. Accepts either a numeric user ID or a username.

Available inputs:

- Numeric user ID, e.g., [unavatar.io/openstreetmap/98672](https://unavatar.io/openstreetmap/98672)
- Username, e.g., [unavatar.io/openstreetmap/Terence%20Eden](https://unavatar.io/openstreetmap/Terence%20Eden)

Try lookups live on the [OpenStreetMap avatar API](https://unavatar.io/openstreetmap) page.

### osu!

Get any osu! player's profile picture by their username or user ID.

Available inputs:

- Username, e.g., [unavatar.io/osu/peppy](https://unavatar.io/osu/peppy)
- User ID, e.g., [unavatar.io/osu/7562902](https://unavatar.io/osu/7562902)

Try lookups live on the [osu! avatar API](https://unavatar.io/osu) page.

### Patreon

Get any Patreon creator's profile picture by their username.

e.g., [unavatar.io/patreon/gametestro](https://unavatar.io/patreon/gametestro)

Try lookups live on the [Patreon avatar API](https://unavatar.io/patreon) page.

### PayPal

Get any PayPal user's profile picture by their PayPal.Me username.

e.g., [unavatar.io/paypal/kikobeats](https://unavatar.io/paypal/kikobeats)

Try lookups live on the [PayPal avatar API](https://unavatar.io/paypal) page.

### Pinterest

Get any Pinterest user's profile picture by their username.

e.g., [unavatar.io/pinterest/ohjoy](https://unavatar.io/pinterest/ohjoy)

Try lookups live on the [Pinterest avatar API](https://unavatar.io/pinterest) page.

### Primal

Get any Primal user's profile picture by their username.

e.g., [unavatar.io/primal/jack](https://unavatar.io/primal/jack)

Try lookups live on the [Primal avatar API](https://unavatar.io/primal) page.

### Printables

Get any Printables user's profile picture by their username.

e.g., [unavatar.io/printables/DukeDoks](https://unavatar.io/printables/DukeDoks)

Try lookups live on the [Printables avatar API](https://unavatar.io/printables) page.

### Product Hunt

Get profile pictures for Product Hunt users or logos for Product Hunt products.

The endpoint supports explicit type as part of the input.

If explicit type is not provided, it defaults to `user`.

Available inputs:

- `user` (default): [unavatar.io/producthunt/rajiv_ayyangar](https://unavatar.io/producthunt/rajiv_ayyangar)
- `product`: [unavatar.io/producthunt/product:optimo](https://unavatar.io/producthunt/product:optimo)

Try lookups live on the [Product Hunt avatar API](https://unavatar.io/producthunt) page.

### PSN Profiles

Get any PlayStation Network user's profile picture by their PSN username.

e.g., [unavatar.io/psnprofiles/Duff85](https://unavatar.io/psnprofiles/Duff85)

Try lookups live on the [PSN Profiles avatar API](https://unavatar.io/psnprofiles) page.

### QQ

Get a QQ user's profile picture by their QQ number.

e.g., [unavatar.io/qq/10001](https://unavatar.io/qq/10001)

Try lookups live on the [QQ avatar API](https://unavatar.io/qq) page.

### Raycast

Get any Raycast user's profile picture by their username.

e.g., [unavatar.io/raycast/peduarte](https://unavatar.io/raycast/peduarte)

Try lookups live on the [Raycast avatar API](https://unavatar.io/raycast) page.

### Reddit

Get any Reddit user's avatar by their username.

Available inputs:

- Username, e.g., [unavatar.io/reddit/thisisbillgates](https://unavatar.io/reddit/thisisbillgates)
- Organization, e.g., [unavatar.io/reddit/nasa](https://unavatar.io/reddit/nasa)

Try lookups live on the [Reddit avatar API](https://unavatar.io/reddit) page.

### Revolut

Get any Revolut user's profile picture by their Revolut.Me username.

e.g., [unavatar.io/revolut/midudev](https://unavatar.io/revolut/midudev)

Try lookups live on the [Revolut avatar API](https://unavatar.io/revolut) page.

### Roblox

Get any Roblox player's avatar headshot by username or user ID.

The input supports a URI format `type:id`.

When no type is provided, it defaults to `username`.

Available inputs:

- `username` (default): [unavatar.io/roblox/builderman](https://unavatar.io/roblox/builderman)
- `id`: [unavatar.io/roblox/id:156](https://unavatar.io/roblox/id:156)

Try lookups live on the [Roblox avatar API](https://unavatar.io/roblox) page.

### Sketchfab

Get any Sketchfab creator's profile picture by their username.

e.g., [unavatar.io/sketchfab/nasa](https://unavatar.io/sketchfab/nasa)

Try lookups live on the [Sketchfab avatar API](https://unavatar.io/sketchfab) page.

### Snapchat

Get any Snapchat user's profile picture by their username.

e.g., [unavatar.io/snapchat/teddysdaytoday](https://unavatar.io/snapchat/teddysdaytoday)

Try lookups live on the [Snapchat avatar API](https://unavatar.io/snapchat) page.

### SoundCloud

Get any SoundCloud artist's profile picture by their username.

e.g., [unavatar.io/soundcloud/gorillaz](https://unavatar.io/soundcloud/gorillaz)

Try lookups live on the [SoundCloud avatar API](https://unavatar.io/soundcloud) page.

### Speedrun.com

Get any Speedrun.com runner's profile picture by their username.

e.g., [unavatar.io/speedrun/cheese](https://unavatar.io/speedrun/cheese)

Try lookups live on the [Speedrun.com avatar API](https://unavatar.io/speedrun) page.

### Spotify

Get artwork for any Spotify entity — users, artists, albums, playlists, shows, episodes, or tracks. Look up by username or Spotify ID.

The endpoint supports explicit type as part of the input.

If explicit type is not provided, it defaults to `user`.

Available inputs:

- `album`: [unavatar.io/spotify/album:7I9Wh2IgvI3Nnr8Z1ZSWby](https://unavatar.io/spotify/album:7I9Wh2IgvI3Nnr8Z1ZSWby)
- `artist`: [unavatar.io/spotify/artist:1vCWHaC5f2uS3yhpwWbIA6](https://unavatar.io/spotify/artist:1vCWHaC5f2uS3yhpwWbIA6)
- `episode`: [unavatar.io/spotify/episode:1YNm34Q8ofC2CDTYYLaFMj](https://unavatar.io/spotify/episode:1YNm34Q8ofC2CDTYYLaFMj)
- `playlist`: [unavatar.io/spotify/playlist:37i9dQZF1DZ06evO3KIUZW](https://unavatar.io/spotify/playlist:37i9dQZF1DZ06evO3KIUZW)
- `show`: [unavatar.io/spotify/show:0iykbhPkRz53QF8LR2UyNO](https://unavatar.io/spotify/show:0iykbhPkRz53QF8LR2UyNO)
- `track`: [unavatar.io/spotify/track:4OROzZUy6gOWN4UGQVaZMF](https://unavatar.io/spotify/track:4OROzZUy6gOWN4UGQVaZMF)
- `user` (default): [unavatar.io/spotify/user:kikobeats](https://unavatar.io/spotify/user:kikobeats)

Try lookups live on the [Spotify image API](https://unavatar.io/spotify) page.

### Stack Overflow

Get any Stack Overflow user's profile picture by their numeric user ID only (slug paths are not supported).

e.g., [unavatar.io/stackoverflow/19082](https://unavatar.io/stackoverflow/19082)

Try lookups live on the [Stack Overflow avatar API](https://unavatar.io/stackoverflow) page.

### Steam

Get any Steam player or community group profile picture by public profile name, numeric account ID, or group name.

The input supports a URI format `type:value`.

When no type is provided, it defaults to `id` (player profile name).

Available inputs:

- `id` (default): [unavatar.io/steam/id:gabelogannewell](https://unavatar.io/steam/id:gabelogannewell)
- `profile`: [unavatar.io/steam/profile:76561198044605749](https://unavatar.io/steam/profile:76561198044605749)
- `group`: [unavatar.io/steam/group:murcia-gaming](https://unavatar.io/steam/group:murcia-gaming)

Try lookups live on the [Steam avatar API](https://unavatar.io/steam) page.

### Strava

Get any Strava athlete's profile picture by their username or athlete ID.

e.g., [unavatar.io/strava/kikobeats](https://unavatar.io/strava/kikobeats)

Try lookups live on the [Strava avatar API](https://unavatar.io/strava) page.

### Stripe

Get any Stripe user's profile picture by their username.

e.g., [unavatar.io/stripe/levelsio](https://unavatar.io/stripe/levelsio)

Try lookups live on the [Stripe avatar API](https://unavatar.io/stripe) page.

### Substack

Get any Substack author's profile picture by their publication username.

e.g., [unavatar.io/substack/bankless](https://unavatar.io/substack/bankless)

Try lookups live on the [Substack avatar API](https://unavatar.io/substack) page.

### Telegram

Get any Telegram user's profile picture by their username.

e.g., [unavatar.io/telegram/drsdavidsoft](https://unavatar.io/telegram/drsdavidsoft)

Try lookups live on the [Telegram avatar API](https://unavatar.io/telegram) page.

### Thingiverse

Get any Thingiverse maker's profile picture by their username.

e.g., [unavatar.io/thingiverse/vitaminrad](https://unavatar.io/thingiverse/vitaminrad)

Try lookups live on the [Thingiverse avatar API](https://unavatar.io/thingiverse) page.

### Threads

Get any Threads user's profile picture by their username.

e.g., [unavatar.io/threads/zuck](https://unavatar.io/threads/zuck)

Try lookups live on the [Threads avatar API](https://unavatar.io/threads) page.

### Tidal

Get artwork for any Tidal artist, album, or playlist by ID.

The endpoint supports explicit type as part of the input.

If explicit type is not provided, it defaults to `artist`.

Available inputs:

- `artist` (default): [unavatar.io/tidal/1566](https://unavatar.io/tidal/1566) or [unavatar.io/tidal/artist:1566](https://unavatar.io/tidal/artist:1566)
- `album`: [unavatar.io/tidal/album:1765857](https://unavatar.io/tidal/album:1765857)
- `playlist`: [unavatar.io/tidal/playlist:c3c18106-c4f5-4021-bb18-108255c1f450](https://unavatar.io/tidal/playlist:c3c18106-c4f5-4021-bb18-108255c1f450)

Try lookups live on the [Tidal artwork API](https://unavatar.io/tidal) page.

### Tieba

Get any Baidu Tieba user's profile picture by their username.

e.g., [unavatar.io/tieba/Mojang](https://unavatar.io/tieba/Mojang)

Try lookups live on the [Tieba avatar API](https://unavatar.io/tieba) page.

### TikTok

Get any TikTok user's profile picture by their username. No authentication or API tokens needed — just pass the username.

e.g., [unavatar.io/tiktok/carlosazaustre](https://unavatar.io/tiktok/carlosazaustre)

Try lookups live on the [TikTok avatar API](https://unavatar.io/tiktok) page.

### Tumblr

Get any Tumblr blog's profile picture by their username.

e.g., [unavatar.io/tumblr/nasa](https://unavatar.io/tumblr/nasa)

Try lookups live on the [Tumblr avatar API](https://unavatar.io/tumblr) page.

### Twitch

Get any Twitch streamer's profile picture by their username.

e.g., [unavatar.io/twitch/midudev](https://unavatar.io/twitch/midudev)

Try lookups live on the [Twitch avatar API](https://unavatar.io/twitch) page.

### Venmo

Get any Venmo user's profile picture by their username.

e.g., [unavatar.io/venmo/Jessica-Lee-77](https://unavatar.io/venmo/Jessica-Lee-77)

Try lookups live on the [Venmo avatar API](https://unavatar.io/venmo) page.

### Vimeo

Get any Vimeo user's profile picture by their username.

e.g., [unavatar.io/vimeo/ladieswithlenses](https://unavatar.io/vimeo/ladieswithlenses)

Try lookups live on the [Vimeo avatar API](https://unavatar.io/vimeo) page.

### Wattpad

Get any Wattpad writer's profile picture by their username.

e.g., [unavatar.io/wattpad/Wattpad](https://unavatar.io/wattpad/Wattpad)

Try lookups live on the [Wattpad avatar API](https://unavatar.io/wattpad) page.

### Weibo

Get any Weibo user's profile picture by numeric user ID or screen name.

Available inputs:

- User ID, e.g., [unavatar.io/weibo/2803301701](https://unavatar.io/weibo/2803301701)
- Screen name, e.g., [unavatar.io/weibo/%E4%BA%BA%E6%B0%91%E6%97%A5%E6%8A%A5](https://unavatar.io/weibo/%E4%BA%BA%E6%B0%91%E6%97%A5%E6%8A%A5)

Try lookups live on the [Weibo avatar API](https://unavatar.io/weibo) page.

### WhatsApp

Get the profile picture for a WhatsApp channel or chat by ID.

The input supports a URI format `type:id`.

If no type is provided, the input is treated as a phone number.

Available inputs:

- `phone`: [unavatar.io/whatsapp/phone:34660021551](https://unavatar.io/whatsapp/phone:34660021551)
- `channel`: [unavatar.io/whatsapp/channel:0029VaARuQ7KwqSXh9fiMc0m](https://unavatar.io/whatsapp/channel:0029VaARuQ7KwqSXh9fiMc0m)
- `chat`: [unavatar.io/whatsapp/chat:D2FFycjQXrEIKG8qQjbwZz](https://unavatar.io/whatsapp/chat:D2FFycjQXrEIKG8qQjbwZz)

Try lookups live on the [WhatsApp channel image API](https://unavatar.io/whatsapp) page.

### Wise

Get any Wise user's profile picture by their Wisetag.

e.g., [unavatar.io/wise/josev2264](https://unavatar.io/wise/josev2264)

Try lookups live on the [Wise avatar API](https://unavatar.io/wise) page.

### X/Twitter

Get any X (formerly Twitter) user's profile picture by their username.

e.g., [unavatar.io/x/elonmusk](https://unavatar.io/x/elonmusk)

Try lookups live on the [X/Twitter avatar API](https://unavatar.io/x) page.

### Xbox Gamertag

Get any Xbox player's profile picture by their gamertag.

e.g., [unavatar.io/xboxgamertag/GD-BerserkerTTD](https://unavatar.io/xboxgamertag/GD-BerserkerTTD)

Try lookups live on the [Xbox Gamertag avatar API](https://unavatar.io/xboxgamertag) page.

### YouTube

Get any YouTube channel's thumbnail by their handle, legacy username, or channel ID.

The endpoint supports specific input formats.

If the input starts with `UC` and has 24 characters, it is treated as a channel ID. Otherwise, it is treated as a handle.

Available inputs:

- `username`: [unavatar.io/youtube/casey](https://unavatar.io/youtube/casey)
- `channel`: [unavatar.io/youtube/UC_x5XG1OV2P6uZZ5FSM9Ttw](https://unavatar.io/youtube/UC_x5XG1OV2P6uZZ5FSM9Ttw)

Try lookups live on the [YouTube channel thumbnail API](https://unavatar.io/youtube) page.

### Zhihu

Get any Zhihu user's profile picture by their username.

e.g., [unavatar.io/zhihu/kaifulee](https://unavatar.io/zhihu/kaifulee)

Try lookups live on the [Zhihu avatar API](https://unavatar.io/zhihu) page.

## Response Format

A response is returning the user avatar by default.

However, you can get a [json](https://unavatar.io/docs#json) as response payload.

When an endpoint returns JSON, the shape is predictable so you can parse it reliably in your app:

| Field     | Type           | Present in                    | Description                                      |
| --------- | -------------- | ----------------------------- | ------------------------------------------------ |
| `status`  | `string`       | all JSON responses            | One of: `success`, `fail`, `error`.              |
| `message` | `string`       | all JSON responses            | Human-readable summary for display/logging.      |
| `data`    | `object`       | `success`                     | Response payload for successful requests.        |
| `code`    | `string`       | `fail`, `error`               | Stable machine-readable error code.              |
| `more`    | `string (URL)` | most `fail`/`error` responses | Documentation URL with troubleshooting details.  |
| `report`  | `string`       | some `error` responses        | Support contact channel (for example `mailto:`). |

## Response Headers

These headers help you understand pricing, limits, and request diagnostics.

| Header                   | Purpose                                                   |
| ------------------------ | --------------------------------------------------------- |
| `x-pricing-tier`         | `free` or `pro` — the plan used for this request          |
| `x-timestamp`            | Server timestamp when request was received                |
| `x-unavatar-cost`        | Token cost of the request (avatar routes only)            |
| `x-proxy-tier`           | Proxy tier used: `origin`, `datacenter`, or `residential` |
| `x-rate-limit-limit`     | Maximum requests allowed per window (free tier only)      |
| `x-rate-limit-remaining` | Remaining requests in current window (free tier only)     |
| `x-rate-limit-reset`     | UTC epoch seconds when window resets (free tier only)     |
| `retry-after`            | Seconds until rate limit resets (only on 429 responses)   |

```bash
curl -I -H "x-api-key: sk_YOUR_SECRET_KEY" https://unavatar.io/github/kikobeats

x-pricing-tier: pro

x-timestamp: 1744209600

x-unavatar-cost: 1

x-proxy-tier: origin

x-rate-limit-limit: 50

x-rate-limit-remaining: 49

x-rate-limit-reset: 1744243200
```

## Response Errors

Expected errors are known operational cases returned with stable codes.

- **Client-side issues** return `status: "fail"` (HTTP `4xx`).
- **Service-side issues** return `status: "error"` (HTTP `5xx`).
- Unknown failures return `EINTERNAL` (HTTP `500`).
- Use the `code` for programmatic handling in clients.
- Use the `message` to show user-facing feedback.
- `more` links to documentation for common fixes.
- `report` (when present) indicates how to contact support for server errors.

| HTTP | Code                 | Typical trigger                                         |
| ---- | -------------------- | ------------------------------------------------------- |
| 400  | `ESESSIONID`         | Missing `session_id` in `/checkout/success`             |
| 400  | `ESESSION`           | Checkout session not paid or not found                  |
| 400  | `ESIGNATURE`         | Missing `stripe-signature` header                       |
| 400  | `EWEBHOOK`           | Invalid/failed Stripe webhook processing                |
| 400  | `EAPIKEYVALUE`       | Missing `apiKey` query parameter                        |
| 400  | `EAPIKEYLABEL`       | Missing `label` query parameter                         |
| 400  | `EAUTOROUTE`         | `/:key` used with a username instead of email/domain    |
| 400  | `EPKREMOVE`          | Attempted to remove a publishable key directly          |
| 400  | `EPKUPDATE`          | Attempted to update a publishable key directly          |
| 400  | `EPKINVALID`         | Publishable key does not start with `pk_`               |
| 401  | `EEMAIL`             | Invalid or missing authenticated email                  |
| 401  | `EUSERUNAUTHORIZED`  | Missing/invalid auth for protected routes               |
| 401  | `EAPIKEY`            | Invalid API key via header or `?token` query param      |
| 403  | `ETTL`               | Custom `ttl` requested without pro plan                 |
| 403  | `EPRO`               | Provider restricted to pro plan                         |
| 403  | `EPKNOTALLOWED`      | Publishable key used on a secret-key-only endpoint      |
| 403  | `EPKDOMAIN`          | Request origin not in publishable key's allowed domains |
| 404  | `ENOTFOUND`          | Route not found                                         |
| 404  | `EAPIKEYNOTFOUND`    | API key not found                                       |
| 409  | `EAPIKEYEXISTS`      | Custom API key already exists                           |
| 409  | `EAPIKEYLABELEXISTS` | API key label already exists                            |
| 409  | `EAPIKEYMIN`         | Attempt to remove last remaining key                    |
| 429  | `ERATE`              | Anonymous daily rate limit exceeded                     |
| 500  | `ECHECKOUT`          | Stripe checkout session creation failed                 |
| 500  | `EAPIKEYFAILED`      | API key retrieval after checkout failed                 |
| 500  | `EINTERNAL`          | Unexpected internal server failure                      |

## AI agents

unavatar.io publishes machine-readable descriptions of the API so agents can discover and call it without scraping these docs:

| Resource                                                            | URL                                                                                                                        |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| OpenAPI 3.1 document                                                | [unavatar.io/openapi.json ✓](https://unavatar.io/openapi.json)                                                             |
| API catalog ([RFC 9727 ✓](https://www.rfc-editor.org/rfc/rfc9727) ) | [unavatar.io/.well-known/api-catalog ✓](https://unavatar.io/.well-known/api-catalog)                                       |
| Agent skill                                                         | [unavatar.io/.well-known/agent-skills/unavatar/SKILL.md ✓](https://unavatar.io/.well-known/agent-skills/unavatar/SKILL.md) |
| Agent skills index                                                  | [unavatar.io/.well-known/agent-skills/index.json ✓](https://unavatar.io/.well-known/agent-skills/index.json)               |
| AI catalog ([ARD ✓](https://agenticresourcediscovery.org/) )        | [unavatar.io/.well-known/ai-catalog.json ✓](https://unavatar.io/.well-known/ai-catalog.json)                               |
| Full docs as markdown                                               | [unavatar.io/llms.txt ✓](https://unavatar.io/llms.txt)                                                                     |

The homepage, these docs and every provider page return markdown when requested with `Accept: text/markdown`:

```bash
curl -H "Accept: text/markdown" https://unavatar.io/github
```

In browsers that support [WebMCP](https://webmachinelearning.github.io/webmcp/) , the site registers `get_avatar_url`, `resolve_avatar` and `list_providers` tools for in-page agents.

## Contact

If you have a suggestion or need to report a bug, contact us at <hello@unavatar.io> .