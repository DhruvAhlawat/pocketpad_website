# PocketPad Pro: per-country prices

Product: `pocketpad_pro` ("PocketPad Pro"), one-time in-app product (remove ads + unlimited play).
Sheet: `pocketpad_pro_prices.csv` (UTF-8, comma separated, one row per country where Play purchases work). Built 2026-12-12.

## Rules

1. Default price is USD 2.99. Countries the World Bank classifies as **high income** keep Play's automatic conversion of that default (`auto_usd_2.99`). For these rows `price_local` is blank on purpose: do not type anything. `price_display` shows a plain FX reference figure (2.99 x rate) only; Play applies its own rounding and taxes.
2. India: exactly INR 149 (`india_149`).
3. Every other country (low, lower-middle and upper-middle income):
   - local buyer currency: about US$0.99, rounded to a natural local price point (`approx_usd_0.99`). All chosen prices land between US$0.93 and US$1.07 and are above Play's minimum for the currency.
   - buyers charged in USD (no local currency on Play): USD 0.99 (`usd_0.99`).

How to enter: set the default price to USD 2.99, let Play convert all countries, then overwrite only the rows that have a `price_local` value. `price_local` is the number to type (dot decimal, no thousands separators, decimals as Play uses them for that currency, for example JOD has 3).

## Count per rule

| rule | countries |
|---|---|
| auto_usd_2.99 | 67 |
| approx_usd_0.99 | 45 |
| usd_0.99 | 59 |
| india_149 | 1 |
| **total in sheet** | **172** |

## Sources

- **Google Play locations, buyer currencies and price ranges:** Play Console Help "Supported locations for distribution to Google Play users" (support.google.com/googleplay/android-developer/table/3541286 and answer/10532353 now point to https://play.google.com/supported-locations). Version 2026/01, published September 28, 2026, read on 2026-12-12. The price range minimum for each currency is copied into the notes column.
- **Income groups:** World Bank FY27 classification (in effect 1 July 2026 to 30 June 2027), from the World Bank API (https://api.worldbank.org/v2/country), read 2026-12-12. FY27 moves: Jordan, Micronesia, Philippines, Sri Lanka and Viet Nam went from lower-middle to upper-middle; Togo from low to lower-middle; Ethiopia (low) and Venezuela (lower-middle) are newly classified.
- **Exchange rates:** https://open.er-api.com/v6/latest/USD (ExchangeRate-API), last update Sat, 12 Dec 2026 00:02:32 UTC. Spot-checked against https://api.frankfurter.app (ECB reference rates, 2026-12-11): the major currencies agree within 0.4%.

## Left out (Play purchases unavailable)

- **Russia:** Google Play billing paused since 10 March 2022 (free apps only).
- **Cuba, Iran, Sudan:** listed by Play with free downloads but no purchases (sanctions).
- **China:** listed with no Play purchases.
- **"Rest of the world" locations** (free downloads only, purchases fail): Afghanistan, Andorra, Anguilla, Antarctica, Barbados, Bhutan, Bouvet Island, British Indian Ocean Territory, Brunei, Burundi, Central African Republic, Christmas Island, Cocos (Keeling) Islands, Cook Islands, Curacao, East Timor, Equatorial Guinea, Eswatini, Falkland Islands, French Southern and Antarctic Lands, Guernsey, Guyana, Heard Island and McDonald Islands, Isle of Man, Jersey, Kiribati, Kosovo, Lesotho, Madagascar, Malawi, Mauritania, Montenegro, Montserrat, Nauru, Niue, Norfolk Island, Palestinian Territory, Pitcairn, Saba (Caribbean Netherlands), Saint Helena, South Georgia and the South Sandwich Islands, South Sudan, St. Vincent and Grenadines, Sao Tome and Principe, Tokelau, Tuvalu, US Minor Outlying Islands, Western Sahara.
- **Not on Play at all:** Syria, North Korea (Sint Maarten is not listed separately either).

Territories bundled into a country by Play (for example Puerto Rico and Guam with the United States, Greenland with Denmark, Reunion with France) follow that country's price; see the notes column.

## Unsure, check before publishing

- **Belarus:** the table shows purchases as available, but Play notes that paid-app purchases are blocked there for compliance. Kept in the sheet at USD 0.99 (harmless if purchases are blocked).
- **Vatican City:** no World Bank classification; treated as high income (auto).
- **Taiwan:** not in the World Bank API list; the World Bank CLASS table lists "Taiwan, China" as high income, so auto.
- **Myanmar:** the rate used is near the official kyat rate; the parallel market rate is much weaker, so MMK 2,100 may be worth well under US$0.99 in practice.
- **Volatile currencies:** ARS, NGN, EGP and ETB move quickly; recheck those rates on the day you publish.
- **Countries charged in EUR without a local currency** (Benin, Burkina Faso, Gabon, Guinea-Bissau, Mali, Niger, Togo): EUR 0.99 was used as the natural euro price point (about US$1.07). Play says the USD or EUR fallback currency can depend on the merchant account; if Play Console shows USD for any starred country, enter 0.99 in that currency.
- **Price point taste calls:** BRL 5.49 (not 5.99), MXN 19.00, IDR 18,000 (IDR 15,000 would now be about US$0.81, below the floor), NGN 1,400 (1,500 would be about US$1.08), VND 25,000, TZS 2,500 (about US$0.93), PHP 65.00. All are within the US$0.85 to 1.20 band.
