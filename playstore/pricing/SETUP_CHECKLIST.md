# PocketPad Pro and ads: setup before the release

The app code is on branch `monetization` (worktree `gc_worktrees/monetization`). These are the
steps outside the code. A release build refuses to build until steps 2 and 3 are done.

## 1. Play Console: the Pro product

Monetize > Products > One-time products > Create product.

- Product ID: `pocketpad_pro` (must match exactly; the app looks it up by this ID)
- Name: `PocketPad Pro`
- Description: `No ads, unlimited gamepad play, and the Golden Trim and Chrome Steel skins. One-time purchase.`
- Purchase option: buy (non-consumable), default price **USD 2.99**
- Prices per country: open `pocketpad_pro_prices.csv` next to this file. Keep Play's automatic
  conversion for every row where `price_local` is empty (high-income countries). For every row
  with a `price_local`, type that number in that country's currency (India 149, Brazil 5.49,
  Indonesia 18000, ...). Rows marked `usd_0.99` are charged in USD: type 0.99.
- Activate the product.

Recheck the fast-moving currencies (ARS, NGN, EGP, ETB) on the day you enter them.

## 2. AdMob

1. Create the app in AdMob (Android, linked to the Play listing `com.datron.pocketpad`).
2. Create two ad units: **Banner** (one unit for menus and for keyboard/mouse and remote layouts)
   and **Rewarded** (reward amount 30, item "minutes"; the app adds the minutes itself).
3. Put the AdMob **app ID** in `android/app/src/main/AndroidManifest.xml`
   (`com.google.android.gms.ads.APPLICATION_ID`), and the two **unit IDs** in
   `lib/config/app_config.dart` (`_releaseBannerAdUnitId`, `_releaseRewardedAdUnitId`).
4. Privacy & messaging > GDPR: create and publish the consent message (the app shows it to
   EEA/UK users through Google's UMP SDK, and lists "Ad privacy choices" in Settings for them).
5. Link AdMob to the Firebase project `pocketpad`, so ad revenue shows up in GA4.

## 3. app-ads.txt

Put AdMob's `app-ads.txt` line in an `app-ads.txt` file at the root of the developer website
listed in Play Console (store listing > contact details), for example
`https://datronapps.com/app-ads.txt` if that is the listed site. Ads may serve less until AdMob has
verified it.

## 4. Play Console: declarations

- App content > Ads: **Yes, my app contains ads**.
- Data safety: the app now collects the advertising ID and shares device and usage data with
  Google for advertising (AdMob), and handles purchases (Google Play billing).
- Check App content > Target audience: if under-13s are included, Families ad rules apply.

## 5. Website privacy policy

`pocketpad_website` privacy page still says "full-screen ads during long play sessions". With this
version there are none: banners on menus and on keyboard/mouse/remote layouts, and video ads only
when the person taps "watch an ad" for more gamepad time. Update it (all 15 translations) before
the release goes out.

## 6. GA4

Register the event-scoped custom dimensions `phase` and `placement` (see
`docs/ANALYTICS_EVENTS.md`, section "Free tier").

## Kill switches (Remote Config, no release needed)

- `monetization_enabled = false`: no ads, no time limit, every skin free again.
- `gamepad_time_enabled = false`: keep ads and Pro, drop the gamepad time limit.
- `gamepad_top_up_enabled = false`: no free minutes on opening a gamepad layout after an hour; out of time always needs an ad.
- `gamepad_top_up_minutes` (5), `gamepad_top_up_interval_minutes` (60), `gamepad_free_minutes_existing` (30), `gamepad_low_notice_minutes` (5).
- `gamepad_free_minutes` (10), `gamepad_ad_reward_minutes` (31),
  `gamepad_max_balance_minutes` (120), `gamepad_grant_without_ad` (true),
  `banner_ad_enabled` (menus), `session_banner_ad_enabled` (keyboard/mouse and remote layouts).
