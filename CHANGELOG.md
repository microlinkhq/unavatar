## 4.3.4 (2027-01-01)

## 4.3.3 (2026-12-31)

## 4.3.2 (2026-12-29)

## 4.3.1 (2026-12-28)

## 4.3.0 (2026-12-28)

### Features

* **github:** skip the commit search for emails with no account ([#761](https://github.com/Kikobeats/unavatar/issues/761)) ([5dc0f7c](https://github.com/Kikobeats/unavatar/commit/5dc0f7c1dd7242341b44729e9fb2dc0fcb20384b))

## 4.2.0 (2026-12-28)

### Features

* **github:** remember emails with no avatar for a day ([#759](https://github.com/Kikobeats/unavatar/issues/759)) ([c8a589f](https://github.com/Kikobeats/unavatar/commit/c8a589f5da3b2d5113ef7fdceeb2cd1c308cda7b))

## 4.1.0 (2026-12-27)

### Features

* **github:** find a public email with one GraphQL request ([#758](https://github.com/Kikobeats/unavatar/issues/758)) ([774eaf9](https://github.com/Kikobeats/unavatar/commit/774eaf90fa6414ec9a21833d59134b4ab421262f))

## 4.0.1 (2026-12-27)

## 4.0.0 (2026-12-26)

### ⚠ BREAKING CHANGES

* `unavatar.got` and `unavatar.got.gotOpts` are got 16.
  `timeout` and `retry` have to be objects, `lookup` is `dnsLookup`, there is
  no `request` option, unknown options throw, a buffer body is a Uint8Array,
  and the promise has no `cancel()`. A refused reserved address is named in
  `error.cause.hostname`, no longer in `options.context.reservedAddress`.

### Features

* move to got 16 ([#756](https://github.com/Kikobeats/unavatar/issues/756)) ([d5175a1](https://github.com/Kikobeats/unavatar/commit/d5175a187cff8cf403698402d160daa68ca46670))

## 3.74.9 (2026-12-25)

## 3.74.8 (2026-12-21)

## 3.74.7 (2026-12-21)

## 3.74.6 (2026-12-19)

### Bug Fixes

* **snapchat:** read the profile picture instead of the share preview ([#752](https://github.com/Kikobeats/unavatar/issues/752)) ([f20dc33](https://github.com/Kikobeats/unavatar/commit/f20dc33dd840dde3501653bc00578b9c45a5aa66))

## 3.74.5 (2026-12-18)

## 3.74.4 (2026-12-17)

## 3.74.3 (2026-12-16)

## 3.74.2 (2026-12-15)

## 3.74.1 (2026-12-14)

## 3.74.0 (2026-12-12)

### Features

* **api-provider:** let a proxy tier add got hooks ([#746](https://github.com/Kikobeats/unavatar/issues/746)) ([b8a4690](https://github.com/Kikobeats/unavatar/commit/b8a469063caf8a70f788e9324e865eb31fa3e7fe)), references [microlinkhq/unavatar-api#323](https://github.com/microlinkhq/unavatar-api/issues/323)

## 3.73.3 (2026-12-11)

## 3.73.2 (2026-12-11)

## 3.73.1 (2026-12-11)

## 3.73.0 (2026-12-10)

### Features

* **providers:** every provider reports blocks so PRO lookups retry through the proxy ([#744](https://github.com/Kikobeats/unavatar/issues/744)) ([e978dca](https://github.com/Kikobeats/unavatar/commit/e978dcae4e19bbd8b20ef3c56c470d494a1e6159))

## 3.72.24 (2026-12-10)

## 3.72.23 (2026-12-10)

## 3.72.22 (2026-12-10)

## 3.72.21 (2026-12-10)

## 3.72.20 (2026-12-07)

## 3.72.19 (2026-12-07)

## 3.72.18 (2026-12-07)

## 3.72.17 (2026-12-06)

## 3.72.16 (2026-12-03)

## 3.72.15 (2026-12-01)

## 3.72.14 (2026-11-30)

## 3.72.13 (2026-11-26)

## 3.72.12 (2026-11-25)

## 3.72.11 (2026-11-25)

## 3.72.10 (2026-11-24)

## 3.72.9 (2026-11-23)

## 3.72.8 (2026-11-19)

### Bug Fixes

* **ssrf:** connect with the address the reserved-IP check saw ([#722](https://github.com/Kikobeats/unavatar/issues/722)) ([1f8ed68](https://github.com/Kikobeats/unavatar/commit/1f8ed68d2492f8dd8ca7f1a47520be2a27270f52))

## 3.72.7 (2026-11-19)

## 3.72.6 (2026-11-16)

## 3.72.5 (2026-11-12)

## 3.72.4 (2026-11-12)

## 3.72.3 (2026-11-12)

### Bug Fixes

* **reachable-url:** don't cache refused pings, rate limits by Retry-After ([#719](https://github.com/Kikobeats/unavatar/issues/719)) ([c912711](https://github.com/Kikobeats/unavatar/commit/c912711ee8f7e3cec104e55bf12e4dfbce0a2f76))

## 3.72.2 (2026-11-12)

## 3.72.1 (2026-11-12)

## 3.72.0 (2026-11-11)

### Features

* proxy fallback for JSON API providers ([#718](https://github.com/Kikobeats/unavatar/issues/718)) ([a6a39f1](https://github.com/Kikobeats/unavatar/commit/a6a39f1268fc157fe92f6a8a9b23fc80f26d4443))

## 3.71.12 (2026-11-10)

## 3.71.11 (2026-11-05)

## 3.71.10 (2026-11-03)

## 3.71.9 (2026-11-02)

## 3.71.8 (2026-10-28)

### Bug Fixes

* **codeforces:** serve userpics through codeforces.com mirror ([#714](https://github.com/Kikobeats/unavatar/issues/714)) ([588494e](https://github.com/Kikobeats/unavatar/commit/588494eeaee8d8e81fcc5914daacb86e61a2efe4))

## 3.71.7 (2026-10-26)

## 3.71.6 (2026-10-19)

## 3.71.5 (2026-10-19)

## 3.71.4 (2026-10-18)

## 3.71.3 (2026-10-15)

## 3.71.2 (2026-10-15)

## 3.71.1 (2026-10-14)

### Bug Fixes

* request tieba and zhihu with desktop user agents ([#708](https://github.com/Kikobeats/unavatar/issues/708)) ([0a272bb](https://github.com/Kikobeats/unavatar/commit/0a272bb59456159d5269f836bc89b1f33043eaa6))

## 3.71.0 (2026-10-14)

### Features

* add matrix provider ([#707](https://github.com/Kikobeats/unavatar/issues/707)) ([7d04ba1](https://github.com/Kikobeats/unavatar/commit/7d04ba1fde8983e6217823b9c7cc5bcc163e6ca5))

## 3.70.0 (2026-10-14)

### Features

* add goodreads provider ([#705](https://github.com/Kikobeats/unavatar/issues/705)) ([46d9ff2](https://github.com/Kikobeats/unavatar/commit/46d9ff21ab7b5fbf568f71f39f313abcd830c531))

## 3.69.0 (2026-10-14)

### Features

* add ens provider ([#704](https://github.com/Kikobeats/unavatar/issues/704)) ([0464066](https://github.com/Kikobeats/unavatar/commit/0464066a05eaab69a00b0b90a6ced023508ce92e))

## 3.68.0 (2026-10-14)

### Features

* add lemmy provider ([#703](https://github.com/Kikobeats/unavatar/issues/703)) ([0ac105e](https://github.com/Kikobeats/unavatar/commit/0ac105e28205ed0ad0a747c234cd641734c79a8f))

## 3.67.0 (2026-10-14)

### Features

* add wattpad provider ([#702](https://github.com/Kikobeats/unavatar/issues/702)) ([54e7d9e](https://github.com/Kikobeats/unavatar/commit/54e7d9e3aeb9a736c870dbab4e8f47ba21523cba))

## 3.66.0 (2026-10-14)

### Features

* add speedrun provider ([#701](https://github.com/Kikobeats/unavatar/issues/701)) ([d8d7b58](https://github.com/Kikobeats/unavatar/commit/d8d7b58449de3d53e2075cea0323c9ad7bbadbfa))

## 3.65.0 (2026-10-14)

### Features

* add farcaster provider ([#700](https://github.com/Kikobeats/unavatar/issues/700)) ([66b3ced](https://github.com/Kikobeats/unavatar/commit/66b3cedc8ecbaed0654d181556c45719c9dc63cb))

## 3.64.0 (2026-10-14)

### Features

* add duolingo provider ([#699](https://github.com/Kikobeats/unavatar/issues/699)) ([b0345dc](https://github.com/Kikobeats/unavatar/commit/b0345dcb3e6c28eb833bdea8e6715c45b885a43f))

## 3.63.0 (2026-10-14)

### Features

* add libravatar provider ([#698](https://github.com/Kikobeats/unavatar/issues/698)) ([a6ad2dd](https://github.com/Kikobeats/unavatar/commit/a6ad2ddfda6cd83332e1c0575ed912f55dd3a482))

## 3.62.0 (2026-10-14)

### Features

* add gumroad provider ([#697](https://github.com/Kikobeats/unavatar/issues/697)) ([77e4391](https://github.com/Kikobeats/unavatar/commit/77e4391e044619833784c443c142c0a548a0c3c6))

## 3.61.0 (2026-10-14)

### Features

* add sketchfab provider ([#696](https://github.com/Kikobeats/unavatar/issues/696)) ([4026cbb](https://github.com/Kikobeats/unavatar/commit/4026cbb248a26bb4c072b1fdf1b10e5350fb19fe))

## 3.60.0 (2026-10-14)

### Features

* add bitbucket provider ([#695](https://github.com/Kikobeats/unavatar/issues/695)) ([5bd2317](https://github.com/Kikobeats/unavatar/commit/5bd23177194bedb54d3d99facbb5495c163ad524))

## 3.59.0 (2026-10-14)

### Features

* add opencollective provider ([#694](https://github.com/Kikobeats/unavatar/issues/694)) ([3bf6e0a](https://github.com/Kikobeats/unavatar/commit/3bf6e0a810426028d34597b4ac129bab73165277))

## 3.58.0 (2026-10-14)

### Features

* add devto provider ([#692](https://github.com/Kikobeats/unavatar/issues/692)) ([8bd0159](https://github.com/Kikobeats/unavatar/commit/8bd01597dce2cf9732ecc79c92f451f575371ffb))

## 3.57.0 (2026-10-14)

### Features

* add osu provider ([#691](https://github.com/Kikobeats/unavatar/issues/691)) ([649a99c](https://github.com/Kikobeats/unavatar/commit/649a99cd476ea0156aef3e6231cbc284a2981ba5))

## 3.56.0 (2026-10-14)

### Features

* add mixcloud provider ([#690](https://github.com/Kikobeats/unavatar/issues/690)) ([52d13e2](https://github.com/Kikobeats/unavatar/commit/52d13e2582b0ed4c0f2fdc4eecdb9aef9e80b873))

## 3.55.0 (2026-10-14)

### Features

* add chesscom provider ([#689](https://github.com/Kikobeats/unavatar/issues/689)) ([8f8aa81](https://github.com/Kikobeats/unavatar/commit/8f8aa815667f60af044a9d183b37dc0541343cf3))

## 3.54.0 (2026-10-14)

### Features

* add minecraft provider ([#688](https://github.com/Kikobeats/unavatar/issues/688)) ([88d3e26](https://github.com/Kikobeats/unavatar/commit/88d3e26d885c8b23e46e5eb06067f30fd719d77c))

## 3.53.0 (2026-10-14)

### Features

* add dailymotion provider ([#687](https://github.com/Kikobeats/unavatar/issues/687)) ([e90d32d](https://github.com/Kikobeats/unavatar/commit/e90d32d42a7aa2c7e892a985b675f5fc5ba1cfa7))

## 3.52.0 (2026-10-14)

### Features

* add keybase provider ([#686](https://github.com/Kikobeats/unavatar/issues/686)) ([3257b16](https://github.com/Kikobeats/unavatar/commit/3257b1610d9423298d799955e8becf986ea1d214))

## 3.51.0 (2026-10-14)

### Features

* add roblox provider ([#685](https://github.com/Kikobeats/unavatar/issues/685)) ([ee139da](https://github.com/Kikobeats/unavatar/commit/ee139da5750e11eee30ba559b3bbb14bdfcfba4d))

## 3.50.0 (2026-10-14)

### Features

* add codeforces provider ([#684](https://github.com/Kikobeats/unavatar/issues/684)) ([bd70ccc](https://github.com/Kikobeats/unavatar/commit/bd70ccc4e3492a65ef29a3a1ac677aa52f6a86a5))

## 3.49.9 (2026-10-13)

## 3.49.8 (2026-10-05)

## 3.49.7 (2026-09-30)

## 3.49.6 (2026-09-30)

## 3.49.5 (2026-09-28)

## 3.49.4 (2026-09-24)

## 3.49.3 (2026-09-21)

## 3.49.2 (2026-09-18)

## 3.49.1 (2026-09-16)

## 3.49.0 (2026-09-16)

### Features

* **providers:** add Stripe avatar provider ([#668](https://github.com/Kikobeats/unavatar/issues/668)) ([82f7461](https://github.com/Kikobeats/unavatar/commit/82f7461b607145ed7be2aba9ac5871aa6812446e))

## 3.48.8 (2026-09-07)

## 3.48.7 (2026-09-04)

## 3.48.6 (2026-09-03)

## 3.48.5 (2026-08-31)

## 3.48.4 (2026-08-31)

## 3.48.3 (2026-08-31)

## 3.48.2 (2026-08-31)

## 3.48.1 (2026-08-31)

## 3.48.0 (2026-08-31)

### Features

* **providers:** resolve Bluesky, Deezer, GitLab via API ([#663](https://github.com/Kikobeats/unavatar/issues/663)) ([31d738c](https://github.com/Kikobeats/unavatar/commit/31d738ca6faf21719a6e177d9140cf7ee145c140))

## 3.47.0 (2026-08-31)

### Features

* **providers:** add Kick avatar provider ([#661](https://github.com/Kikobeats/unavatar/issues/661)) ([6c0ec2a](https://github.com/Kikobeats/unavatar/commit/6c0ec2abe7952854146fa24bc218c36c094f735a))

## 3.46.17 (2026-08-27)

## 3.46.16 (2026-08-26)

## 3.46.15 (2026-08-21)

## 3.46.14 (2026-08-19)
## 3.46.13 (2026-08-17)
## 3.46.12 (2026-08-14)
## 3.46.11 (2026-08-12)
## 3.46.10 (2026-08-12)
## 3.46.9 (2026-08-11)
## 3.46.8 (2026-08-10)
## 3.46.7 (2026-08-08)
## 3.46.6 (2026-08-07)
## 3.46.5 (2026-08-06)
## 3.46.4 (2026-08-05)
## 3.46.3 (2026-08-03)
## 3.46.2 (2026-08-03)
## 3.46.1 (2026-08-01)
## 3.46.0 (2026-07-30)
## 3.45.26 (2026-07-30)
## 3.45.25 (2026-07-28)
## 3.45.24 (2026-07-16)
## 3.45.23 (2026-07-12)
## 3.45.22 (2026-07-10)
## 3.45.21 (2026-07-08)
## 3.45.20 (2026-07-08)
## 3.45.19 (2026-07-06)
## 3.45.18 (2026-07-03)
## 3.45.17 (2026-07-02)
## 3.45.16 (2026-07-02)
## 3.45.15 (2026-07-02)
## 3.45.14 (2026-07-02)
## 3.45.13 (2026-07-01)
## 3.45.12 (2026-06-29)
## 3.45.11 (2026-06-23)
## 3.45.10 (2026-06-22)
## 3.45.9 (2026-06-19)
## 3.45.8 (2026-06-19)
## 3.45.7 (2026-06-17)
## 3.45.6 (2026-06-15)
## 3.45.5 (2026-06-14)
## 3.45.4 (2026-06-12)

### Bug Fixes

* **dribbble:** use desktop browser user agent ([#615](https://github.com/Kikobeats/unavatar/issues/615)) ([df37683](https://github.com/Kikobeats/unavatar/commit/df3768317f078520e6260abd7f9d49fda15225bb))
## 3.45.3 (2026-06-12)
## 3.45.2 (2026-06-12)

### Bug Fixes

* **cli:** render url as fallaback ([#613](https://github.com/Kikobeats/unavatar/issues/613)) ([58afa8e](https://github.com/Kikobeats/unavatar/commit/58afa8e65aa447d9505c98ad146db0111ed4e9e1))
## 3.45.1 (2026-06-12)
## 3.45.0 (2026-06-12)

### Features

* add chinese providers ([#612](https://github.com/Kikobeats/unavatar/issues/612)) ([6f0169b](https://github.com/Kikobeats/unavatar/commit/6f0169b14d845251e52247dd71a7a64561a2f722)), closes [#587](https://github.com/Kikobeats/unavatar/issues/587)
## 3.44.0 (2026-06-12)

### Features

* add deezer provider ([#611](https://github.com/Kikobeats/unavatar/issues/611)) ([b358a4e](https://github.com/Kikobeats/unavatar/commit/b358a4e08b303932de08fe110a11777b475ecfce))
## 3.43.0 (2026-06-11)

### Features

* add tidal provider ([#610](https://github.com/Kikobeats/unavatar/issues/610)) ([9c7819c](https://github.com/Kikobeats/unavatar/commit/9c7819c51816ba472959e34835bff5083187d34e))
## 3.42.1 (2026-06-11)
## 3.42.0 (2026-06-11)

### Features

* add cashapp provider ([#608](https://github.com/Kikobeats/unavatar/issues/608)) ([bc07059](https://github.com/Kikobeats/unavatar/commit/bc07059c92261f6fb24a8122cf5846b795b37723))
## 3.41.0 (2026-06-11)

### Features

* add venmo provider ([#609](https://github.com/Kikobeats/unavatar/issues/609)) ([ff15170](https://github.com/Kikobeats/unavatar/commit/ff151708ecb6f2b651320e3ec0b40bfbcb4a9bd5))
## 3.40.0 (2026-06-11)

### Features

* add wise provider ([#607](https://github.com/Kikobeats/unavatar/issues/607)) ([3fd5f41](https://github.com/Kikobeats/unavatar/commit/3fd5f413d59712fa6ddf5ff2ef8e81a7a2a96516))
## 3.39.0 (2026-06-11)

### Features

* add paypal provider ([#606](https://github.com/Kikobeats/unavatar/issues/606)) ([b4ba02d](https://github.com/Kikobeats/unavatar/commit/b4ba02d345991de0dae3c8bd8adc1d7b7ce949f4))
## 3.38.0 (2026-06-11)

### Features

* add revolut provider ([#605](https://github.com/Kikobeats/unavatar/issues/605)) ([b059039](https://github.com/Kikobeats/unavatar/commit/b059039913f056ad21dd030ef0cdaa7f53ddf8a9))
## 3.37.1 (2026-06-11)
## 3.37.0 (2026-06-07)

### Features

* add raycast support ([#600](https://github.com/Kikobeats/unavatar/issues/600)) ([7753ed1](https://github.com/Kikobeats/unavatar/commit/7753ed1fef90b48f9f4e493083e0980deae23e68))
## 3.36.0 (2026-06-07)

### Features

* add strava support ([#599](https://github.com/Kikobeats/unavatar/issues/599)) ([8587b5a](https://github.com/Kikobeats/unavatar/commit/8587b5a80782028528636296899ebf0d8ab9ae7d))
## 3.35.0 (2026-06-07)

### Features

* add cursor support ([#598](https://github.com/Kikobeats/unavatar/issues/598)) ([c1096a2](https://github.com/Kikobeats/unavatar/commit/c1096a226d4d155369ec83b2a428208dbc76ef2a))
## 3.34.0 (2026-06-07)

### Features

* add hevy support ([#597](https://github.com/Kikobeats/unavatar/issues/597)) ([73ab902](https://github.com/Kikobeats/unavatar/commit/73ab9021cb37c301dba6fa0f8cb66201f408a77e))
## 3.33.0 (2026-06-07)

### Features

* add primal provider ([#596](https://github.com/Kikobeats/unavatar/issues/596)) ([856fd9c](https://github.com/Kikobeats/unavatar/commit/856fd9cc5e50ea5958d757d00b5f88e28ca9855a))
## 3.32.22 (2026-06-02)

### Bug Fixes

* **x:** use intent URL for profile lookup ([#595](https://github.com/Kikobeats/unavatar/issues/595)) ([ad4e59c](https://github.com/Kikobeats/unavatar/commit/ad4e59c6c495484d52bcad9e530c66ede070cbe7)), closes [#594](https://github.com/Kikobeats/unavatar/issues/594)
## 3.32.21 (2026-06-01)
## 3.32.20 (2026-05-27)
## 3.32.19 (2026-05-26)
## 3.32.18 (2026-05-20)
## 3.32.17 (2026-05-19)
## 3.32.16 (2026-05-18)
## 3.32.15 (2026-05-18)
## 3.32.14 (2026-05-15)
## 3.32.13 (2026-05-13)
## 3.32.12 (2026-05-12)
## 3.32.11 (2026-05-07)
## 3.32.10 (2026-05-06)
## 3.32.9 (2026-05-05)
## 3.32.8 (2026-05-05)
## 3.32.7 (2026-05-05)
## 3.32.6 (2026-05-04)
## 3.32.5 (2026-05-04)
## 3.32.4 (2026-05-04)
## 3.32.3 (2026-05-04)
## 3.32.2 (2026-05-03)
## 3.32.1 (2026-05-03)
## 3.32.0 (2026-05-03)

### Features

* add npm support ([#577](https://github.com/Kikobeats/unavatar/issues/577)) ([9936692](https://github.com/Kikobeats/unavatar/commit/993669262fc7160fa46513d7da5012b7e193d930))
## 3.31.1 (2026-05-03)
## 3.31.0 (2026-05-03)

### Features

* add ProductHunt ([#575](https://github.com/Kikobeats/unavatar/issues/575)) ([be825cf](https://github.com/Kikobeats/unavatar/commit/be825cf113edf1c9419466df9fef04ce992b992f))
## 3.30.0 (2026-05-03)

### Features

* add dockerhub ([#573](https://github.com/Kikobeats/unavatar/issues/573)) ([4da4d9b](https://github.com/Kikobeats/unavatar/commit/4da4d9bfb26e7a9e5b9e1ddcdd682496b308df85))
## 3.29.0 (2026-05-03)

### Features

* add CodePen ([#574](https://github.com/Kikobeats/unavatar/issues/574)) ([dfcc505](https://github.com/Kikobeats/unavatar/commit/dfcc505e5de30aa74d6210f10afec824ae60023a))
## 3.28.0 (2026-05-03)

### Features

* add huggingface support ([#572](https://github.com/Kikobeats/unavatar/issues/572)) ([1a30f65](https://github.com/Kikobeats/unavatar/commit/1a30f65ea4d9f414a824858d259f239ac2d8d2c6))
## 3.27.0 (2026-05-02)

### Features

* add cults3d ([#571](https://github.com/Kikobeats/unavatar/issues/571)) ([ad778f4](https://github.com/Kikobeats/unavatar/commit/ad778f41cb40d7fd677a10d95342d9816e937404))
## 3.26.0 (2026-05-02)

### Features

* add thingiverse support ([#570](https://github.com/Kikobeats/unavatar/issues/570)) ([68c0d50](https://github.com/Kikobeats/unavatar/commit/68c0d5034ec0ddaabec568388dde8d9993a6f22b))
## 3.25.7 (2026-04-25)
## 3.25.6 (2026-04-23)
## 3.25.5 (2026-04-22)
## 3.25.4 (2026-04-22)
## 3.25.3 (2026-04-22)
## 3.25.2 (2026-04-22)
## 3.25.1 (2026-04-22)
## 3.25.0 (2026-04-22)

### Features

* **gravatar:** accept pre-computed MD5/SHA256 hash as input ([#564](https://github.com/Kikobeats/unavatar/issues/564)) ([7bc1f6b](https://github.com/Kikobeats/unavatar/commit/7bc1f6b40524556fdcf1bbd37fe349003cdb98b1)), closes [#430](https://github.com/Kikobeats/unavatar/issues/430) [#19](https://github.com/Kikobeats/unavatar/issues/19)
## 3.24.1 (2026-04-22)
## 3.24.0 (2026-04-22)

### Features

* add apple store support ([#565](https://github.com/Kikobeats/unavatar/issues/565)) ([8352f80](https://github.com/Kikobeats/unavatar/commit/8352f80315699d9aa8cd077947380f06968b1cb0))
## 3.23.0 (2026-04-21)

### Features

* add google play support ([#563](https://github.com/Kikobeats/unavatar/issues/563)) ([ae0802a](https://github.com/Kikobeats/unavatar/commit/ae0802a83e13ec658925e4b532a8859a0a8cbf0b))
## 3.22.0 (2026-04-21)

### Features

* add stackoverflow ([#561](https://github.com/Kikobeats/unavatar/issues/561)) ([8c08935](https://github.com/Kikobeats/unavatar/commit/8c08935da9ae60d3acb290ad231c4d9c8ff8d1c2))
## 3.21.0 (2026-04-21)

### Features

* add buymeacoffee support ([#562](https://github.com/Kikobeats/unavatar/issues/562)) ([52c1b26](https://github.com/Kikobeats/unavatar/commit/52c1b260beb951cec7e6c7d08acdecae44f13a76))
## 3.20.0 (2026-04-21)

### Features

* add flickr support ([#560](https://github.com/Kikobeats/unavatar/issues/560)) ([1832d3a](https://github.com/Kikobeats/unavatar/commit/1832d3aa0a407ae4d38ca733e36eda9314371f2e))
## 3.19.8 (2026-04-21)
## 3.19.7 (2026-04-18)
## 3.19.6 (2026-04-17)
## 3.19.5 (2026-04-16)

### Bug Fixes

* **github:** use type user ([#558](https://github.com/Kikobeats/unavatar/issues/558)) ([7c6aa81](https://github.com/Kikobeats/unavatar/commit/7c6aa81cf84e75af8a967a74e7f4e5caceec4680))
## 3.19.4 (2026-04-16)
## 3.19.3 (2026-04-15)

### Bug Fixes

* **psnprofiles:** handle 404 ([#555](https://github.com/Kikobeats/unavatar/issues/555)) ([f7d57a4](https://github.com/Kikobeats/unavatar/commit/f7d57a43aca8b4bdb88f66596b89c2667e4052b5))
## 3.19.2 (2026-04-15)
## 3.19.1 (2026-04-15)
## 3.19.0 (2026-04-15)

### Features

* add xboxgamertag support ([#554](https://github.com/Kikobeats/unavatar/issues/554)) ([9c32a0c](https://github.com/Kikobeats/unavatar/commit/9c32a0c9eaec753924c04c72195c431dda5c2587))
## 3.18.0 (2026-04-15)

### Features

* add psnprofiles ([#553](https://github.com/Kikobeats/unavatar/issues/553)) ([6b57e0b](https://github.com/Kikobeats/unavatar/commit/6b57e0bae2b182e9833d6936391f031ee66e4f80))
## 3.17.1 (2026-04-15)
## 3.17.0 (2026-04-15)

### Features

* add Facebook support ([#552](https://github.com/Kikobeats/unavatar/issues/552)) ([f21f733](https://github.com/Kikobeats/unavatar/commit/f21f73346e9bc1be1388af7055bb1e859597a66f))
## 3.16.0 (2026-04-15)

### Features

* add tumblr support ([#551](https://github.com/Kikobeats/unavatar/issues/551)) ([897b73a](https://github.com/Kikobeats/unavatar/commit/897b73af965b3d133a8729789adeed6621d947d7))
## 3.15.6 (2026-04-14)
## 3.15.5 (2026-04-13)
## 3.15.4 (2026-04-12)
## 3.15.3 (2026-04-11)
## 3.15.2 (2026-04-11)
## 3.15.1 (2026-04-11)

### Bug Fixes

* **steam:** private profiles ([#547](https://github.com/Kikobeats/unavatar/issues/547)) ([672b991](https://github.com/Kikobeats/unavatar/commit/672b99175f8998108078870213e713126bbb802d))
## 3.15.0 (2026-04-10)

### Features

* add Steam support ([#546](https://github.com/Kikobeats/unavatar/issues/546)) ([dba04d2](https://github.com/Kikobeats/unavatar/commit/dba04d217b3888e03a3b4dc626fb0af36cd275e7))
## 3.14.2 (2026-04-09)
## 3.14.1 (2026-04-09)
## 3.14.0 (2026-04-09)

### Features

* behance ([#545](https://github.com/Kikobeats/unavatar/issues/545)) ([c7da4cd](https://github.com/Kikobeats/unavatar/commit/c7da4cd51e48b1501e2004c0c8278e93102a7510))
## 3.13.0 (2026-04-09)

### Features

* discord ([#544](https://github.com/Kikobeats/unavatar/issues/544)) ([61d3f20](https://github.com/Kikobeats/unavatar/commit/61d3f200e513cc2ad56a2e1f6fea376199dcf3ec))
## 3.12.0 (2026-04-09)

### Features

* snapchat ([#543](https://github.com/Kikobeats/unavatar/issues/543)) ([e9eda1b](https://github.com/Kikobeats/unavatar/commit/e9eda1be305d9bf62d1e93cce866f150fbce8a93))
## 3.11.0 (2026-04-09)

### Features

* add threads.com ([#542](https://github.com/Kikobeats/unavatar/issues/542)) ([720fbc6](https://github.com/Kikobeats/unavatar/commit/720fbc6d8ac9ddef0cb2a5516bfd8c35e902608e))
## 3.10.0 (2026-04-09)

### Features

* pinterest ([#541](https://github.com/Kikobeats/unavatar/issues/541)) ([8e3b520](https://github.com/Kikobeats/unavatar/commit/8e3b5209aafbb548379a81282772b7dc8d42cd4d))
## 3.9.35 (2026-04-09)
## 3.9.34 (2026-04-09)
## 3.9.33 (2026-04-07)
## 3.9.32 (2026-04-06)
## 3.9.31 (2026-04-05)
## 3.9.30 (2026-04-05)

### Bug Fixes

* **linkedin:** detect 999 status code ([#535](https://github.com/Kikobeats/unavatar/issues/535)) ([92d3982](https://github.com/Kikobeats/unavatar/commit/92d3982721b21e908a0a6d1102342822bd94b19f))
## 3.9.29 (2026-04-05)
## 3.9.28 (2026-04-05)
## 3.9.27 (2026-04-05)
## 3.9.26 (2026-04-05)
## 3.9.25 (2026-04-05)
## 3.9.24 (2026-04-05)
## 3.9.23 (2026-04-05)
## 3.9.22 (2026-04-05)
## 3.9.21 (2026-04-05)
## 3.9.20 (2026-04-05)
## 3.9.19 (2026-04-05)
## 3.9.18 (2026-04-05)
## 3.9.17 (2026-04-05)
## 3.9.16 (2026-04-05)
## 3.9.15 (2026-04-05)
## 3.9.14 (2026-04-05)
## 3.9.13 (2026-04-05)
## 3.9.12 (2026-04-05)
## 3.9.11 (2026-04-05)
## 3.9.10 (2026-04-05)
## 3.9.9 (2026-04-05)
## 3.9.8 (2026-04-05)

### Bug Fixes

* **instagram:** handle login wall ([#534](https://github.com/Kikobeats/unavatar/issues/534)) ([f09101c](https://github.com/Kikobeats/unavatar/commit/f09101c746eb899ba9f1891686954f8c9a766d5f))
## 3.9.7 (2026-04-05)
## 3.9.6 (2026-04-05)
## 3.9.5 (2026-04-05)
## 3.9.4 (2026-04-03)
## 3.9.3 (2026-03-31)
## 3.9.2 (2026-03-30)
## 3.9.1 (2026-03-29)
## 3.9.0 (2026-03-29)

### Features

* better provider contract ([#523](https://github.com/Kikobeats/unavatar/issues/523)) ([794cbfb](https://github.com/Kikobeats/unavatar/commit/794cbfb665267396945aa380c8cc762ea220d6b7))
## 3.8.0 (2026-03-27)

### Features

* add medium ([#522](https://github.com/Kikobeats/unavatar/issues/522)) ([b107943](https://github.com/Kikobeats/unavatar/commit/b1079433707efc95397379025165981c480e3d94))
## 3.7.80 (2026-03-26)
## 3.7.79 (2026-03-26)
## 3.7.78 (2026-03-26)
## 3.7.77 (2026-03-26)
## 3.7.76 (2026-03-26)
## 3.7.75 (2026-03-26)
## 3.7.74 (2026-03-26)

### Bug Fixes

* **antibot:** pass headers and url ([40316e1](https://github.com/Kikobeats/unavatar/commit/40316e1f9ea8d6f27ef296b827580b22bffb28d9))
## 3.7.73 (2026-03-26)
## 3.7.72 (2026-03-25)
## 3.7.71 (2026-03-25)

### Bug Fixes

* **linkedin:** return false if value is not get ([eddb0f4](https://github.com/Kikobeats/unavatar/commit/eddb0f42e6ccb74e46d321449bfa0dc99c9021a5))
## 3.7.70 (2026-03-25)
## 3.7.69 (2026-03-25)
## 3.7.68 (2026-03-24)
## 3.7.67 (2026-03-24)

### Bug Fixes

* **instagram:** use crawler user agent ([db0bce3](https://github.com/Kikobeats/unavatar/commit/db0bce3d8d19f042aeadf4e879c8c39a4b145d72))
## 3.7.66 (2026-03-24)

### Bug Fixes

* **onlyfans:** race condition ([1356beb](https://github.com/Kikobeats/unavatar/commit/1356beb11c979edd500d1b6b9e75577095bf1f74))
## 3.7.65 (2026-03-23)
## 3.7.64 (2026-03-20)
## 3.7.63 (2026-03-20)
## 3.7.62 (2026-03-20)
## 3.7.61 (2026-03-18)
## 3.7.60 (2026-03-16)
## 3.7.59 (2026-03-16)
## 3.7.58 (2026-03-12)
## 3.7.57 (2026-03-11)
## 3.7.56 (2026-03-09)
## 3.7.55 (2026-03-06)
## 3.7.54 (2026-03-05)
## 3.7.53 (2026-03-05)
## 3.7.52 (2026-03-05)
## 3.7.51 (2026-03-05)
## 3.7.50 (2026-03-05)
## 3.7.49 (2026-03-05)
## 3.7.48 (2026-03-05)
# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

### [3.7.47](https://github.com/Kikobeats/unavatar/compare/v3.7.46...v3.7.47) (2026-02-20)

### 3.7.46 (2025-11-21)

### 3.7.45 (2025-10-16)

### 3.7.44 (2025-09-04)

### 3.7.43 (2025-09-03)

### 3.7.42 (2025-09-03)

### 3.7.41 (2025-08-25)

### 3.7.40 (2025-08-21)

### 3.7.39 (2025-08-17)

### 3.7.38 (2025-08-17)

### 3.7.37 (2025-08-17)

### 3.7.36 (2025-08-17)

### 3.7.35 (2025-08-17)

### 3.7.34 (2025-08-17)

### 3.7.33 (2025-06-09)

### 3.7.32 (2025-06-05)

### 3.7.31 (2025-06-03)

### 3.7.30 (2025-06-02)

### 3.7.29 (2025-05-20)

### 3.7.28 (2025-05-20)

### 3.7.27 (2025-05-05)

### 3.7.26 (2025-05-01)

### 3.7.25 (2025-04-29)

### 3.7.24 (2025-04-24)

### 3.7.23 (2025-04-09)

### 3.7.22 (2025-04-04)

### 3.7.21 (2025-04-02)

### 3.7.20 (2025-03-28)

### 3.7.19 (2025-03-21)

### 3.7.18 (2025-03-18)

### 3.7.17 (2025-03-14)

### 3.7.16 (2025-03-13)

### 3.7.15 (2025-03-12)

### 3.7.14 (2025-03-06)


### Bug Fixes

* flyio configuration ([5e1fdc6](https://github.com/Kikobeats/unavatar/commit/5e1fdc6b031cd79157eea9c1fac9aac651a5a144))

### 3.7.13 (2025-02-09)

### 3.7.12 (2025-01-30)

### 3.7.11 (2025-01-16)

### 3.7.10 (2025-01-04)

### 3.7.9 (2024-12-19)

### 3.7.8 (2024-12-06)

### 3.7.7 (2024-12-04)

### 3.7.6 (2024-11-14)

### 3.7.5 (2024-11-05)

### 3.7.4 (2024-10-22)

### 3.7.3 (2024-10-17)

### 3.7.2 (2024-10-08)

### 3.7.1 (2024-10-03)

## 3.7.0 (2024-10-01)


### Features

* add onlyfans ([0cfe669](https://github.com/Kikobeats/unavatar/commit/0cfe669ed2c090915846069781aead93ff4f20fc))

### 3.6.36 (2024-09-30)

### 3.6.35 (2024-09-30)

### 3.6.34 (2024-09-30)

### 3.6.33 (2024-09-19)

### 3.6.32 (2024-09-15)


### Bug Fixes

* handle no data no fallback ([3ddeb1a](https://github.com/Kikobeats/unavatar/commit/3ddeb1a13dae2d3b3f2a4ec330872ebf273021da))

### 3.6.31 (2024-09-13)

### 3.6.30 (2024-09-10)

### 3.6.29 (2024-09-08)

### 3.6.28 (2024-09-03)

### 3.6.27 (2024-08-27)

### 3.6.26 (2024-08-15)

### 3.6.25 (2024-08-13)

### 3.6.24 (2024-08-12)

### 3.6.23 (2024-08-12)

### 3.6.22 (2024-08-12)

### 3.6.21 (2024-08-10)

### 3.6.20 (2024-08-07)

### 3.6.19 (2024-08-01)

### 3.6.18 (2024-07-26)

### 3.6.17 (2024-07-12)

### 3.6.16 (2024-06-24)

### 3.6.15 (2024-06-15)

### 3.6.14 (2024-06-13)

### 3.6.13 (2024-06-06)

### 3.6.12 (2024-06-06)

### 3.6.11 (2024-05-27)

### 3.6.10 (2024-05-27)

### 3.6.9 (2024-05-24)

### 3.6.8 (2024-05-17)

### 3.6.7 (2024-05-11)

### 3.6.6 (2024-05-08)

### 3.6.5 (2024-05-07)

### 3.6.4 (2024-05-06)

### 3.6.3 (2024-04-24)

### 3.6.2 (2024-04-24)

### 3.6.1 (2024-04-24)

## 3.6.0 (2024-04-21)


### Features

* better flyio pattern ([ed2326e](https://github.com/Kikobeats/unavatar/commit/ed2326e6257067143548f94e5b6d12884b4a4e91))

### 3.5.6 (2024-04-21)


### Bug Fixes

* skip ua if REDIS_URI_UA is missing ([df8481c](https://github.com/Kikobeats/unavatar/commit/df8481c667ac7983e000d67312358c36f2fcbea7))

### 3.5.5 (2024-04-17)

### [3.5.4](https://github.com/Kikobeats/unavatar/compare/v3.5.2...v3.5.4) (2024-04-03)

### 3.5.2 (2024-03-30)

### 3.5.1 (2024-01-15)

## 3.5.0 (2024-01-15)


### Features

* add req-frequency ([32bf91e](https://github.com/Kikobeats/unavatar/commit/32bf91ebed11d084748c825a0d72e0cd955b6ac6))


### Bug Fixes

* ensure fallback url is reachable ([c173f3c](https://github.com/Kikobeats/unavatar/commit/c173f3c858324d085a6aac85760fb41e4079ea25))

## 3.4.0 (2024-01-09)


### Features

* use in memory rate limiter ([416c978](https://github.com/Kikobeats/unavatar/commit/416c9785701a15922390ba5da895de590efe8f9d))

### [3.3.13](https://github.com/Kikobeats/unavatar/compare/v3.3.12...v3.3.13) (2024-01-08)

### 3.3.12 (2024-01-07)

### 3.3.11 (2024-01-05)

### 3.3.10 (2024-01-04)

### 3.3.9 (2024-01-01)

### 3.3.8 (2023-12-31)

### 3.3.7 (2023-12-28)

### 3.3.6 (2023-12-28)


### Bug Fixes

* minor issues ([#297](https://github.com/Kikobeats/unavatar/issues/297)) ([99bcbdb](https://github.com/Kikobeats/unavatar/commit/99bcbdb89ba16d4cd9f5dd70f3c179e1cb4cc212))

### [3.3.5](https://github.com/Kikobeats/unavatar/compare/v3.3.4...v3.3.5) (2023-12-28)


### Bug Fixes

* linter ([66bba8c](https://github.com/Kikobeats/unavatar/commit/66bba8c31320ca8de0ca9a19351621164269d888))
* puppeteer setup ([2a02c22](https://github.com/Kikobeats/unavatar/commit/2a02c227ad9e6f060a7e7f502e1e73ae72c1f6e0))

### 3.3.4 (2023-06-28)

### 3.3.3 (2023-06-28)

### 3.3.2 (2023-06-13)

### 3.3.1 (2023-06-04)


### Bug Fixes

* pass arguments properly ([6991992](https://github.com/Kikobeats/unavatar/commit/6991992a6b3d449c8486dbc8bd4ea3c1bb7e80c1)), closes [#252](https://github.com/Kikobeats/unavatar/issues/252)

## 3.3.0 (2023-06-04)


### Features

* requests are cancelables ([#251](https://github.com/Kikobeats/unavatar/issues/251)) ([8ed1878](https://github.com/Kikobeats/unavatar/commit/8ed187897886aa1cd0d24f1f22b0bb48eaed8e52))

### 3.2.7 (2023-05-14)

### 3.2.6 (2023-05-05)

### 3.2.5 (2023-05-05)

### 3.2.4 (2023-05-04)

### 3.2.3 (2023-05-03)

### 3.2.2 (2023-04-23)

### 3.2.1 (2023-04-23)

## [3.2.0](https://github.com/Kikobeats/unavatar/compare/v3.1.0...v3.2.0) (2023-04-10)


### Features

* add tiktok support ([#230](https://github.com/Kikobeats/unavatar/issues/230)) ([02750a8](https://github.com/Kikobeats/unavatar/commit/02750a88b6577535607227aac65b5db0b392a0c0)), closes [#225](https://github.com/Kikobeats/unavatar/issues/225)
* revamp website ([#231](https://github.com/Kikobeats/unavatar/issues/231)) ([d2dda16](https://github.com/Kikobeats/unavatar/commit/d2dda16cfe679c40e2140d85331893db8eadf2d7))

## [3.1.0](https://github.com/Kikobeats/unavatar/compare/v3.0.0...v3.1.0) (2023-03-08)


### Features

* add readcv support ([#228](https://github.com/Kikobeats/unavatar/issues/228)) ([e2cd2f6](https://github.com/Kikobeats/unavatar/commit/e2cd2f684cb238d7b44d80b0d08299d7df698265))

## [3.0.0](https://github.com/Kikobeats/unavatar/compare/v2.11.19...v3.0.0) (2023-03-05)


### Features

* revamp project ([b4d3185](https://github.com/Kikobeats/unavatar/commit/b4d3185ceb41f628b15e8c48116759149a96eb69))

### 2.11.19 (2023-02-25)

### 2.11.18 (2023-02-25)


### Bug Fixes

* gitlab selector ([275f9b9](https://github.com/Kikobeats/unavatar/commit/275f9b9626bee46b03afee4c7f348f896455ea59))

### 2.11.17 (2023-02-24)


### Bug Fixes

* user the right reachable method ([#219](https://github.com/Kikobeats/unavatar/issues/219)) ([af958b1](https://github.com/Kikobeats/unavatar/commit/af958b1915f31385e3d1a0a318d727b4a82280e1)), closes [#218](https://github.com/Kikobeats/unavatar/issues/218)

### 2.11.16 (2023-02-22)

### 2.11.15 (2023-02-22)

### 2.11.14 (2023-02-22)

### 2.11.13 (2023-02-22)

### 2.11.12 (2023-02-05)

### 2.11.11 (2023-01-26)

### 2.11.10 (2023-01-10)

### 2.11.9 (2023-01-02)

### 2.11.8 (2023-01-02)

### 2.11.7 (2022-12-21)

### 2.11.6 (2022-12-21)

### 2.11.5 (2022-12-21)

### 2.11.4 (2022-12-21)

### 2.11.3 (2022-12-21)

### 2.11.2 (2022-12-21)

### 2.11.1 (2022-12-20)

## 2.11.0 (2022-12-20)


### Features

* add traffic control ([#205](https://github.com/Kikobeats/unavatar/issues/205)) ([9865f54](https://github.com/Kikobeats/unavatar/commit/9865f54e6b1b20a118a88a83e523aa952246571a))

### 2.10.13 (2022-12-20)

### 2.10.12 (2022-11-19)

### 2.10.11 (2022-07-06)

### 2.10.10 (2022-06-11)

### 2.10.9 (2022-05-29)

### 2.10.8 (2022-05-17)

### 2.10.7 (2022-02-25)

### 2.10.6 (2022-02-14)

### 2.10.5 (2022-01-11)

### 2.10.4 (2022-01-11)

### 2.10.3 (2022-01-11)

### 2.10.2 (2022-01-11)


### Bug Fixes

* regions should be an array ([fd24093](https://github.com/Kikobeats/unavatar/commit/fd24093d9229d77097be694f970ca26987248530))

### 2.10.1 (2022-01-11)

## 2.10.0 (2022-01-11)


### Features

* use polka instead of express ([c680e04](https://github.com/Kikobeats/unavatar/commit/c680e04b3578bafda1d05b45119ae5e955f15abb))

## 2.9.0 (2022-01-10)


### Features

* add rate limiter ([99ae399](https://github.com/Kikobeats/unavatar/commit/99ae3991d2560611fa1d75d13144dc86bd8f9fbf))

### 2.8.7 (2022-01-08)


### Bug Fixes

* ensure to wait until twitter dom is loaded ([#177](https://github.com/Kikobeats/unavatar/issues/177)) ([dbea09f](https://github.com/Kikobeats/unavatar/commit/dbea09f26ab495e961580f93f4036fcf3f4dd1cc))

### 2.8.6 (2022-01-08)


### Bug Fixes

* rename fallback into data variable ([d98cdf2](https://github.com/Kikobeats/unavatar/commit/d98cdf2c1a755c3942af39e80e9b92f5a3b584ab))

### 2.8.5 (2022-01-08)

### 2.8.4 (2022-01-07)


### Bug Fixes

* ensure fallback is present ([a50d505](https://github.com/Kikobeats/unavatar/commit/a50d505a7a873ff82c3434c361dc30375958c25e))

### 2.8.3 (2022-01-06)


### Bug Fixes

* disable crossOriginResourcePolicy ([#176](https://github.com/Kikobeats/unavatar/issues/176)) ([12475c5](https://github.com/Kikobeats/unavatar/commit/12475c575ab0d7a566bf110fff9356c84d953a10))

### 2.8.2 (2022-01-03)

### 2.8.1 (2021-11-21)


### Bug Fixes

* ensure input is not empty ([da1693d](https://github.com/Kikobeats/unavatar/commit/da1693d584b12ee62d9c4cb2b3a2e0d4dc3c20af))

## 2.8.0 (2021-11-21)


### Features

* add base64 URLs support ([814b76c](https://github.com/Kikobeats/unavatar/commit/814b76ca3647e2f8c7cb334095c6f7cb840e0a7e))

### 2.7.3 (2021-11-21)

### 2.7.2 (2021-11-20)

### 2.7.1 (2021-11-20)

## 2.7.0 (2021-10-24)


### Features

* add google as provider ([7507977](https://github.com/Kikobeats/unavatar/commit/75079777297bec72fdfa2f197bc5413df36c6417))

### 2.6.22 (2021-10-24)

### 2.6.21 (2021-10-10)

### 2.6.20 (2021-09-27)

### 2.6.19 (2021-09-27)

### 2.6.18 (2021-09-05)

### 2.6.17 (2021-09-02)

### 2.6.16 (2021-09-02)

### 2.6.15 (2021-08-27)

### 2.6.14 (2021-08-27)


### Bug Fixes

* pass mongo uri connection ([83273e2](https://github.com/Kikobeats/unavatar/commit/83273e245652d30e79fa250b00fda78e434a8925))

### 2.6.13 (2021-08-27)

### 2.6.12 (2021-08-26)

### 2.6.11 (2021-08-19)

### 2.6.10 (2021-08-19)

### 2.6.9 (2021-08-19)

### 2.6.8 (2021-07-17)

### 2.6.7 (2021-07-17)

### 2.6.6 (2021-07-17)

### 2.6.5 (2021-07-16)

### 2.6.4 (2021-07-16)

### 2.6.3 (2021-07-16)


### Bug Fixes

* ensure optimized URL is reachabel ([0db0b1a](https://github.com/Kikobeats/unavatar/commit/0db0b1acc74ecce0463c0f808251403cfa279965))

### 2.6.2 (2021-07-16)


### Bug Fixes

* avoid unnecessary avatar URL calls ([a8c7bef](https://github.com/Kikobeats/unavatar/commit/a8c7bef3b7842019033e999844a367c70ddb0ac5))

### 2.6.1 (2021-07-16)

## 2.6.0 (2021-07-16)


### Features

* use a image optimizer service ([bda2e68](https://github.com/Kikobeats/unavatar/commit/bda2e680e508f50373371cfade0838a2a2f6d817))

### 2.5.10 (2021-07-13)

### 2.5.9 (2021-07-13)

### 2.5.8 (2021-07-12)

### 2.5.7 (2021-07-12)

### 2.5.6 (2021-07-12)


### Bug Fixes

* linter ([fc8e3d0](https://github.com/Kikobeats/unavatar/commit/fc8e3d0bfabdf800c412469a9f88d70c4883e645))

### 2.5.5 (2021-07-09)

### 2.5.4 (2021-07-09)


### Bug Fixes

* use microlink for getting twitter avatar ([3f6569c](https://github.com/Kikobeats/unavatar/commit/3f6569c4acd50103d3f012260d4cf5088ea379f0)), closes [#121](https://github.com/Kikobeats/unavatar/issues/121)

### 2.5.3 (2021-07-09)

### 2.5.2 (2021-07-09)

### [2.5.1](https://github.com/Kikobeats/unavatar/compare/v2.5.0...v2.5.1) (2021-06-29)

## [2.5.0](https://github.com/Kikobeats/unavatar/compare/v2.4.2...v2.5.0) (2021-04-23)


### Features

* improve substack implementation ([#129](https://github.com/Kikobeats/unavatar/issues/129)) ([d8b532c](https://github.com/Kikobeats/unavatar/commit/d8b532c927e4ab746b36741b8d570cfad0402247))


### Bug Fixes

* interface ([005b66e](https://github.com/Kikobeats/unavatar/commit/005b66e43419b7b9effccdf8518b4183d1be9f89))

### [2.4.2](https://github.com/Kikobeats/unavatar/compare/v2.4.1...v2.4.2) (2021-01-18)

### [2.4.1](https://github.com/Kikobeats/unavatar/compare/v2.4.0...v2.4.1) (2020-12-17)

## [2.4.0](https://github.com/Kikobeats/unavatar/compare/v2.2.29...v2.4.0) (2020-12-17)


### Features

* add domain fallback/favicon DuckDuckGo provider ([#120](https://github.com/Kikobeats/unavatar/issues/120)) ([d441229](https://github.com/Kikobeats/unavatar/commit/d4412293d1d381acf36ed90e47ce8c60acfcd09a))

## [2.3.0](https://github.com/Kikobeats/unavatar/compare/v2.2.29...v2.3.0) (2020-12-14)


### Features

* add domain fallback/favicon DuckDuckGo provider ([#120](https://github.com/Kikobeats/unavatar/issues/120)) ([d441229](https://github.com/Kikobeats/unavatar/commit/d4412293d1d381acf36ed90e47ce8c60acfcd09a))

### [2.2.29](https://github.com/Kikobeats/unavatar/compare/v2.2.28...v2.2.29) (2020-12-08)


### Bug Fixes

* instagram image fetch ([#118](https://github.com/Kikobeats/unavatar/issues/118)) ([167037d](https://github.com/Kikobeats/unavatar/commit/167037d4c8d4b7f627466fb48b9a0b1a5df82f9b))
* linter ([65f6306](https://github.com/Kikobeats/unavatar/commit/65f630686695b8d72c132a02c5adb934f7c5c47c))

### [2.2.28](https://github.com/Kikobeats/unavatar/compare/v2.2.27...v2.2.28) (2020-12-07)


### Bug Fixes

* instagram provider ([#117](https://github.com/Kikobeats/unavatar/issues/117)) ([387815d](https://github.com/Kikobeats/unavatar/commit/387815d8d9e8b88ffe90bb21e155b41f33b072b7))

### [2.2.27](https://github.com/Kikobeats/unavatar/compare/v2.2.26...v2.2.27) (2020-08-15)

### [2.2.26](https://github.com/Kikobeats/unavatar/compare/v2.2.25...v2.2.26) (2020-08-14)

### [2.2.25](https://github.com/Kikobeats/unavatar/compare/v2.2.24...v2.2.25) (2020-07-19)

### [2.2.24](https://github.com/Kikobeats/unavatar/compare/v2.2.23...v2.2.24) (2020-07-19)

### [2.2.23](https://github.com/Kikobeats/unavatar/compare/v2.2.22...v2.2.23) (2020-07-19)

### [2.2.22](https://github.com/Kikobeats/unavatar/compare/v2.2.21...v2.2.22) (2020-06-28)

### [2.2.21](https://github.com/Kikobeats/unavatar/compare/v2.2.20...v2.2.21) (2020-06-09)

### [2.2.20](https://github.com/Kikobeats/unavatar/compare/v2.2.19...v2.2.20) (2020-06-09)

### [2.2.19](https://github.com/Kikobeats/unavatar/compare/v2.2.18...v2.2.19) (2020-06-09)

### [2.2.18](https://github.com/Kikobeats/unavatar/compare/v2.2.17...v2.2.18) (2020-06-07)

### [2.2.17](https://github.com/Kikobeats/unavatar/compare/v2.2.16...v2.2.17) (2020-05-28)

### [2.2.16](https://github.com/Kikobeats/unavatar/compare/v2.2.15...v2.2.16) (2020-05-16)

### [2.2.15](https://github.com/Kikobeats/unavatar/compare/v2.2.14...v2.2.15) (2020-05-12)

### [2.2.14](https://github.com/Kikobeats/unavatar/compare/v2.2.13...v2.2.14) (2020-05-04)

### [2.2.13](https://github.com/Kikobeats/unavatar/compare/v2.2.12...v2.2.13) (2020-03-28)

### [2.2.12](https://github.com/Kikobeats/unavatar/compare/v2.2.11...v2.2.12) (2020-03-25)

### [2.2.11](https://github.com/Kikobeats/unavatar/compare/v2.2.10...v2.2.11) (2020-02-04)

### [2.2.10](https://github.com/Kikobeats/unavatar/compare/v2.2.9...v2.2.10) (2020-02-03)

### [2.2.9](https://github.com/Kikobeats/unavatar/compare/v2.2.8...v2.2.9) (2020-01-31)

### [2.2.8](https://github.com/Kikobeats/unavatar/compare/v2.2.7...v2.2.8) (2020-01-28)

### [2.2.7](https://github.com/Kikobeats/unavatar/compare/v2.2.6...v2.2.7) (2020-01-27)

### [2.2.6](https://github.com/Kikobeats/unavatar/compare/v2.2.5...v2.2.6) (2020-01-27)


### Bug Fixes

* gravatar respects default avatar ([fecfebc](https://github.com/Kikobeats/unavatar/commit/fecfebcaa5e02f909de4da8a2cf904e105023adf)), closes [#66](https://github.com/Kikobeats/unavatar/issues/66)

### [2.2.5](https://github.com/Kikobeats/unavatar/compare/v2.2.4...v2.2.5) (2020-01-23)

### [2.2.4](https://github.com/Kikobeats/unavatar/compare/v2.2.3...v2.2.4) (2020-01-20)

### [2.2.3](https://github.com/Kikobeats/unavatar/compare/v2.2.2...v2.2.3) (2020-01-14)

### [2.2.2](https://github.com/Kikobeats/unavatar/compare/v2.2.1...v2.2.2) (2020-01-14)

### [2.2.1](https://github.com/Kikobeats/unavatar/compare/v2.2.0...v2.2.1) (2020-01-14)

## [2.2.0](https://github.com/Kikobeats/unavatar/compare/v2.1.3...v2.2.0) (2019-11-01)


### Features

* add gitlab support ([8fc7ed0](https://github.com/Kikobeats/unavatar/commit/8fc7ed07263baed6e9dcf8340511e1bed4c9525c)), closes [#63](https://github.com/Kikobeats/unavatar/issues/63)

### [2.1.3](https://github.com/Kikobeats/unavatar/compare/v2.1.2...v2.1.3) (2019-10-31)

### [2.1.2](https://github.com/Kikobeats/unavatar/compare/v2.1.1...v2.1.2) (2019-10-11)

### [2.1.1](https://github.com/Kikobeats/unavatar/compare/v2.1.0...v2.1.1) (2019-10-10)

## [2.1.0](https://github.com/Kikobeats/unavatar/compare/v2.0.6...v2.1.0) (2019-10-10)


### Features

* telegram provider ([#61](https://github.com/Kikobeats/unavatar/issues/61)) ([2332e05](https://github.com/Kikobeats/unavatar/commit/2332e053eaf56b3934d056d09142f1b591877e04))

### [2.0.6](https://github.com/Kikobeats/unavatar/compare/v2.0.5...v2.0.6) (2019-08-20)

### [2.0.5](https://github.com/Kikobeats/unavatar/compare/v2.0.4...v2.0.5) (2019-08-20)

### [2.0.4](https://github.com/Kikobeats/unavatar/compare/v2.0.3...v2.0.4) (2019-08-15)

### [2.0.3](https://github.com/Kikobeats/unavatar/compare/v2.0.2...v2.0.3) (2019-08-15)

### [2.0.2](https://github.com/Kikobeats/unavatar/compare/v2.0.1...v2.0.2) (2019-08-14)

### [2.0.1](https://github.com/Kikobeats/unavatar/compare/v2.0.0...v2.0.1) (2019-08-14)

## [2.0.0](https://github.com/Kikobeats/unavatar/compare/v1.2.28...v2.0.0) (2019-08-11)

### [1.2.28](https://github.com/Kikobeats/unavatar/compare/v1.2.27...v1.2.28) (2019-08-11)

### [1.2.27](https://github.com/Kikobeats/unavatar/compare/v1.2.26...v1.2.27) (2019-06-28)


### Build System

* remove github icon ([d4e6970](https://github.com/Kikobeats/unavatar/commit/d4e6970))



### [1.2.26](https://github.com/Kikobeats/unavatar/compare/v1.2.24...v1.2.26) (2019-06-28)


### Bug Fixes

* typo ([80e6590](https://github.com/Kikobeats/unavatar/commit/80e6590))


### Build System

* migrate to gulp v4 ([a1e0eb4](https://github.com/Kikobeats/unavatar/commit/a1e0eb4))
* update travis ([3a792b9](https://github.com/Kikobeats/unavatar/commit/3a792b9))



### [1.2.25](https://github.com/Kikobeats/unavatar/compare/v1.2.24...v1.2.25) (2019-06-19)


### Bug Fixes

* typo ([80e6590](https://github.com/Kikobeats/unavatar/commit/80e6590))


### Build System

* update travis ([3a792b9](https://github.com/Kikobeats/unavatar/commit/3a792b9))



### [1.2.24](https://github.com/Kikobeats/unavatar/compare/v1.2.23...v1.2.24) (2019-06-09)


### Bug Fixes

* github icon ([100e34c](https://github.com/Kikobeats/unavatar/commit/100e34c))



### [1.2.23](https://github.com/Kikobeats/unavatar/compare/v1.2.22...v1.2.23) (2019-06-09)


### Bug Fixes

* setup clearbit fallback properly ([da0464d](https://github.com/Kikobeats/unavatar/commit/da0464d))



### [1.2.22](https://github.com/Kikobeats/unavatar/compare/v1.2.21...v1.2.22) (2019-05-28)



### [1.2.21](https://github.com/Kikobeats/unavatar/compare/v1.2.20...v1.2.21) (2019-05-20)


### Build System

* change git-authors-cli position ([efd9908](https://github.com/Kikobeats/unavatar/commit/efd9908))



### [1.2.20](https://github.com/Kikobeats/unavatar/compare/v1.2.19...v1.2.20) (2019-05-20)



### [1.2.19](https://github.com/Kikobeats/unavatar/compare/v1.2.18...v1.2.19) (2019-05-17)



### [1.2.18](https://github.com/Kikobeats/unavatar/compare/v1.2.17...v1.2.18) (2019-05-13)



### [1.2.17](https://github.com/Kikobeats/unavatar/compare/v1.2.16...v1.2.17) (2019-05-05)



## [1.2.16](https://github.com/Kikobeats/unavatar/compare/v1.2.15...v1.2.16) (2019-05-05)



## [1.2.15](https://github.com/Kikobeats/unavatar/compare/v1.2.14...v1.2.15) (2019-05-03)



## [1.2.14](https://github.com/Kikobeats/unavatar/compare/v1.2.13...v1.2.14) (2019-04-22)



## [1.2.13](https://github.com/Kikobeats/unavatar/compare/v1.2.12...v1.2.13) (2019-04-21)



<a name="1.2.12"></a>
## [1.2.12](https://github.com/Kikobeats/unavatar/compare/v1.2.11...v1.2.12) (2019-04-06)



<a name="1.2.11"></a>
## [1.2.11](https://github.com/Kikobeats/unavatar/compare/v1.2.10...v1.2.11) (2019-04-06)


### Bug Fixes

* **package:** update cacheable-response to version 1.4.0 ([#45](https://github.com/Kikobeats/unavatar/issues/45)) ([65ede42](https://github.com/Kikobeats/unavatar/commit/65ede42))



<a name="1.2.10"></a>
## [1.2.10](https://github.com/Kikobeats/unavatar/compare/v1.2.9...v1.2.10) (2019-04-06)



<a name="1.2.9"></a>
## [1.2.9](https://github.com/Kikobeats/unavatar/compare/v1.2.8...v1.2.9) (2019-04-04)



<a name="1.2.8"></a>
## [1.2.8](https://github.com/Kikobeats/unavatar/compare/v1.2.7...v1.2.8) (2019-03-13)


### Bug Fixes

* **package:** update p-timeout to version 3.0.0 ([#38](https://github.com/Kikobeats/unavatar/issues/38)) ([7201b1e](https://github.com/Kikobeats/unavatar/commit/7201b1e))



<a name="1.2.7"></a>
## [1.2.7](https://github.com/Kikobeats/unavatar/compare/v1.2.6...v1.2.7) (2019-03-10)


### Bug Fixes

* **package:** update jsdom to version 14.0.0 ([#36](https://github.com/Kikobeats/unavatar/issues/36)) ([95f02bf](https://github.com/Kikobeats/unavatar/commit/95f02bf))



<a name="1.2.6"></a>
## [1.2.6](https://github.com/Kikobeats/unavatar/compare/v1.2.5...v1.2.6) (2019-03-04)



<a name="1.2.5"></a>
## [1.2.5](https://github.com/Kikobeats/unavatar/compare/v1.2.4...v1.2.5) (2019-02-23)



<a name="1.2.4"></a>
## [1.2.4](https://github.com/Kikobeats/unavatar/compare/v1.2.3...v1.2.4) (2019-01-17)



<a name="1.2.3"></a>
## [1.2.3](https://github.com/Kikobeats/unavatar/compare/v1.2.2...v1.2.3) (2018-12-19)



<a name="1.2.2"></a>
## [1.2.2](https://github.com/Kikobeats/unavatar/compare/v1.2.1...v1.2.2) (2018-12-12)


### Bug Fixes

* **package:** update memoize-one to version 4.1.0 ([#27](https://github.com/Kikobeats/unavatar/issues/27)) ([e5d49fa](https://github.com/Kikobeats/unavatar/commit/e5d49fa))



<a name="1.2.1"></a>
## [1.2.1](https://github.com/Kikobeats/unavatar/compare/v1.2.0...v1.2.1) (2018-12-11)



<a name="1.2.0"></a>
# [1.2.0](https://github.com/Kikobeats/unavatar/compare/v1.1.0...v1.2.0) (2018-11-07)


### Features

* add disable fallback ([9139375](https://github.com/Kikobeats/unavatar/commit/9139375))



<a name="1.1.0"></a>
# [1.1.0](https://github.com/Kikobeats/unavatar/compare/v1.0.4...v1.1.0) (2018-11-07)


### Features

* add youtube support ([3706ce5](https://github.com/Kikobeats/unavatar/commit/3706ce5)), closes [#13](https://github.com/Kikobeats/unavatar/issues/13)



<a name="1.0.4"></a>
## [1.0.4](https://github.com/Kikobeats/unavatar/compare/v1.0.3...v1.0.4) (2018-11-05)



<a name="1.0.3"></a>
## [1.0.3](https://github.com/Kikobeats/unavatar/compare/v1.0.2...v1.0.3) (2018-10-30)


### Bug Fixes

* **package:** update got to version 9.3.0 ([9f9ff96](https://github.com/Kikobeats/unavatar/commit/9f9ff96))



<a name="1.0.2"></a>
## 1.0.2 (2018-10-30)



<a name="1.0.1"></a>
## 1.0.1 (2018-05-03)



<a name="1.0.0"></a>
# 1.0.0 (2018-04-26)



<a name="1.0.1"></a>
## 1.0.1 (2018-05-03)

* Fix return avatar url ([10264d1](https://github.com/Kikobeats/unavatar/commit/10264d1))
* Refactor ([7ac7e02](https://github.com/Kikobeats/unavatar/commit/7ac7e02))
* Remove publish step ([4e921b1](https://github.com/Kikobeats/unavatar/commit/4e921b1))
* Rename domain → clearbit ([f438bb5](https://github.com/Kikobeats/unavatar/commit/f438bb5))



<a name="1.0.0"></a>
# 1.0.0 (2018-04-26)

* Add caching strategy ([aaf3881](https://github.com/Kikobeats/unavatar/commit/aaf3881))
* Add cheerio dep ([22415ad](https://github.com/Kikobeats/unavatar/commit/22415ad))
* Add domain support ([2c160af](https://github.com/Kikobeats/unavatar/commit/2c160af)), closes [#3](https://github.com/Kikobeats/unavatar/issues/3)
* Add facebook support ([223f898](https://github.com/Kikobeats/unavatar/commit/223f898))
* Add fallback support ([aea735f](https://github.com/Kikobeats/unavatar/commit/aea735f)), closes [#2](https://github.com/Kikobeats/unavatar/issues/2)
* Add in memory cache ([a2bc487](https://github.com/Kikobeats/unavatar/commit/a2bc487))
* Add instagram support ([e0780c0](https://github.com/Kikobeats/unavatar/commit/e0780c0))
* Add logo banner ([2018bb2](https://github.com/Kikobeats/unavatar/commit/2018bb2))
* Add site ([167bbbe](https://github.com/Kikobeats/unavatar/commit/167bbbe))
* Add travis integration ([0adb091](https://github.com/Kikobeats/unavatar/commit/0adb091))
* Better example ([2965408](https://github.com/Kikobeats/unavatar/commit/2965408))
* Ensure GitHub url exists ([5e18aa8](https://github.com/Kikobeats/unavatar/commit/5e18aa8))
* Ensure url to resolve is absolute ([040567f](https://github.com/Kikobeats/unavatar/commit/040567f))
* First commit ([83372e5](https://github.com/Kikobeats/unavatar/commit/83372e5))
* Fix gravatar url ([b1ee418](https://github.com/Kikobeats/unavatar/commit/b1ee418)), closes [#1](https://github.com/Kikobeats/unavatar/issues/1)
* Fix link ([dbdbe4a](https://github.com/Kikobeats/unavatar/commit/dbdbe4a))
* Get Instagram full size avatar ([da04a11](https://github.com/Kikobeats/unavatar/commit/da04a11)), closes [#5](https://github.com/Kikobeats/unavatar/issues/5)
* Handle stream errors ([56cf241](https://github.com/Kikobeats/unavatar/commit/56cf241))
* Handle timeouts ([01e07ed](https://github.com/Kikobeats/unavatar/commit/01e07ed))
* Improve deploy process ([b848588](https://github.com/Kikobeats/unavatar/commit/b848588))
* Only add urls that exists ([9ae0b3b](https://github.com/Kikobeats/unavatar/commit/9ae0b3b))
* Refactor ([42d8674](https://github.com/Kikobeats/unavatar/commit/42d8674))
* Refactor ([fd54287](https://github.com/Kikobeats/unavatar/commit/fd54287))
* Rename ([8ea2e4f](https://github.com/Kikobeats/unavatar/commit/8ea2e4f))
* Set the private property to avoid NPM to try to pulish the package ([0e5220f](https://github.com/Kikobeats/unavatar/commit/0e5220f))
* Tweaks ([c356313](https://github.com/Kikobeats/unavatar/commit/c356313))
* Update images ([a11e07b](https://github.com/Kikobeats/unavatar/commit/a11e07b))
* Update README.md ([80e6afa](https://github.com/Kikobeats/unavatar/commit/80e6afa))
* User better twitter strategy ([a680cf9](https://github.com/Kikobeats/unavatar/commit/a680cf9))
* Wrap into try/catch ([46a40e1](https://github.com/Kikobeats/unavatar/commit/46a40e1))
