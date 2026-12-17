Set up the release of my Android app PocketPad 6.7.0 (package `com.datron.pocketpad`) in my browser. Do the steps in this order. Use the accounts I'm already signed in to. If a page asks for a password or a verification code, stop and let me do it.

## Background

- 6.7.0 contains an A/B test of two interfaces: A = `control` (current look), B = `simple`. **Both are inside one app bundle.** The app picks one itself, 50/50, on first start, for new installs only. Existing users always keep A. Play Console does not split users into A and B and needs nothing set up for that.
- The release goes out as a **partial (staged) rollout**. While it is partial, some people are on 6.7.0 and the rest stay on the earlier version, so I can compare A with the earlier version and find bugs in the new one.
- The file to upload is `C:\Users\admin\Documents\Projects\gamepad\playstore\release-6.7.0\PocketPad-6.7.0-35.aab` (version name 6.7.0, version code 35).
- Never upload anything from the folder `phone-test-only-do-not-upload`. Those APKs are locked to one interface and would ruin the test.
- Don't create a store listing experiment, a second release or a second track for the test.
- Don't create an experiment in Firebase A/B Testing. The split is already in the app.

## Step 1: Google Analytics (must be finished before step 3)

Go to analytics.google.com, account 375445275, property 543448912 (PocketPad). Open Admin > Data display > Custom definitions > Custom dimensions.

1. Look for a dimension with the **user property** `ui_variant`. If it already exists with scope User, change nothing and go to step 2.
2. Otherwise create one:
   - Dimension name: `ui_variant`
   - Scope: **User** (not Event)
   - Description: `Simple UI A/B test variant`
   - User property: `ui_variant` (type it by hand if it isn't in the list)
3. Save, then check that it's listed with scope User. Tell me if it says the limit is reached. Don't archive or delete another definition to make room.

Analytics doesn't fill in this value for earlier data, so don't continue to step 3 until this is done.

## Step 2: Firebase Remote Config (the off switch)

Go to console.firebase.google.com, project `pocketpad`, Remote Config, the client template.

1. If the parameter `simple_ui_mode` already exists, tell me its value and its conditions. If it is the plain value `ab`, change nothing. If it is anything else, stop and ask me.
2. Otherwise add a parameter:
   - Name: `simple_ui_mode`
   - Data type: String
   - Default value: `ab`
   - Description: `Simple UI A/B test. ab = run the test, control = everyone gets the current UI, simple = everyone gets the simple UI`
   - No conditions
3. Leave every other parameter as it is. Show me the list of pending changes. It must contain only `simple_ui_mode`. Wait for my OK before you publish.

## Step 3: Play Console

Go to play.google.com/console and open PocketPad.

1. First tell me, without changing anything: which version is live in production, at what rollout percentage, whether a change is in review, and whether Managed publishing is on. If a release is in review, or a rollout is still below 100%, stop and ask me.
2. Open Test and release > Production > Create new release.
3. Upload `PocketPad-6.7.0-35.aab`. If you can't attach the file yourself, ask me to drop it on the page and wait.
4. Check that Play shows version code **35** and version name **6.7.0**. If it says the version code is already used, stop and tell me.
5. Release name: `35 (6.7.0)`
6. Release notes, for the store's default language. Leave the other languages empty unless Play requires them. If it does, ask me.

   ```
   • Bluetooth pairing is more reliable, with clearer steps and better help when something fails
   • PocketPad now shows how to pair from inside the app
   • The Wi-Fi code is only asked for when your PC requires it
   • Reconnecting to saved PCs is more reliable
   ```

7. Next. List every error and warning for me, word for word. Don't dismiss any of them yourself.
8. Set a **staged rollout of 20%**, all countries as they are now. Make sure it is not a full rollout: the percentage must be shown on the review page.
9. Save as a draft and **stop**. Show me a summary: version, percentage, countries, notes, warnings, and whether steps 1 and 2 are done. Only send it for review or start the rollout after I say yes.

Don't change the store listing, the prices, the countries, the Data safety form, the content rating, the signing settings or anything else that isn't named here. The app collects the same kinds of data as before, so the Data safety answers stay as they are.

## Step 4: The rollout plan (nothing to do now)

Don't change the percentage yourself. I will ask you for each step later:

| When | Rollout | Why |
|------|---------|-----|
| Start | 20% | Catch crashes while few people are affected |
| About day 3, if nothing is wrong | 50% | Enough people on both versions to compare A with the earlier version |
| About day 10, if A is no worse than the earlier version | 100% | Let the A/B test reach its numbers |

When I ask for a check, read these for 6.7.0 and the version before it, and report the numbers side by side without changing anything: user-perceived crash rate and ANR rate (Monitor and improve > Android vitals, filtered by version code 35), new 1 and 2 star reviews that mention 6.7.0, and any policy message. If a crash or ANR rate is clearly higher on 35, tell me straight away and show me where "Halt rollout" is. Only press it after I say yes.

## Step 5: Report back

In a short list: what you created, what already existed, what you left as a draft, and anything that looked different from these instructions.
