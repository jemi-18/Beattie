# BEATTIE build plan (from the app mockup)

Built one section at a time. Each section is its own branch and pull request.

| # | Section | Mockup screens | Status |
|---|---|---|---|
| 0 | Welcome, Login, Sign up, accounts | (done earlier) | Done |
| 1 | App shell + Today | Bottom tabs, Today (greeting, next eat window, urge card, today's meals, nutrition card) | Done |
| 2 | Log a meal | Meal type tabs, food search, tags, "Calories hidden by design", staying power | Done |
| 3 | Meal check-ins | "How are you arriving?" (hunger 1–5, feelings, body/mind), "How do you feel now?" (fullness, mood shift, how did you eat), pattern spotted | Done |
| 4 | Urge | Urge check (tap button, this week), "What's underneath?", how strong, what would help, ride-the-wave timer | Done |
| 5 | Rhythm + nudges | Time since eating ring, eating windows, nudge settings, phone notifications | Done |
| 6 | Wins | Streak, levels, points, badges, spend points | Done |
| 7 | Calm sounds (extra, not in mockup) | Calm sounds screen, card on Urge tab, sound chips on the urge timer | Done |
| 8 | Settings + Get support (extra) | Settings screen (profile, export, delete logs, log out, delete account), Get support screen, trusted contact | Done |
| 9 | Separate accounts on one phone | Each account's logs, points, nudges and trusted contact are kept apart; profile details saved at sign-up | Done |
| 10 | Your own windows, edit/delete, intro | Custom eating-window times, History + edit/delete one meal or urge, 3-screen onboarding | **Done** |

## Decisions made in Section 2 (change if the team disagrees)

- Foods come from a built-in list (`src/data/foods.ts`, about 70 foods), plus "Add your own".
- A meal stores only its meal type and the foods' names and nutrition tags
  (migration 3 in `db.ts`). Portions like "1 bowl" are shown as hints only, never stored,
  so the "no food quantity" rule in `types.ts` still holds. No calories anywhere.
- "Staying power" is worked out from the tags and shown in words.

## Decisions made in Section 3 (team answers)

- Hunger and fullness stay on a **1–5** scale (1 empty / still hungry, 3 ready / satisfied, 5 very full).
- Feelings **before** and **after** a meal are stored separately but on the same meal entry:
  `emotions` = before, `feelings_after` = after (migration 4 in `db.ts`, which also adds
  `hunger_source` and `eating_style`).
- Flow: Log → "How are you arriving?" → Start eating → Today shows "How did it land? Check in"
  → "How do you feel now?" → Save meal. The 20-minute phone reminder comes in Section 5.
- "Pattern spotted" appears only after 3+ similar check-ins, and only for encouraging patterns.

## Decisions made in Section 4

- Tapping the big button saves the urge immediately ("logging the moment is the win"),
  then asks what's underneath. Closing at any point keeps the urge logged.
- Urge feelings go in `emotions`; strength (1–5, Light → Very strong) in the new
  `intensity` column (migration 5); the chosen help in `coping_used`.
- Every help option starts a 10-minute timer with a breathing circle. "Planned snack" also
  offers "Log my snack". Afterwards: "The urge passed" (outcome resisted, helped yes),
  "It eased a little" (helped somewhat) or "I ate, and that's okay" (outcome acted).
- "This week" groups the last 7 days by time of day: Morn 5–11, Midday 11–3, 3 to 5,
  Eve 5–9, Late 9–5.
- The timer only runs while the screen is open; a background reminder comes with
  notifications in Section 5.

## Decisions made in Section 5

- Eating windows are fixed for now: Breakfast 8:30, Lunch 12:30, Snack 3:30 pm, Dinner 7:00 pm,
  45 min each (`src/utils/rhythm.ts`). Today and Rhythm both use them.
- "Time since eating" uses the typical gap learned from the last 2 weeks (median of gaps
  between 1.5 and 6 hrs, needs 3+), otherwise 3.5 hrs.
- Nudges are local notifications (`expo-notifications`), which work in Expo Go and on the
  phone without a server. Settings are saved with `expo-sqlite/kv-store`.
  - Eat-window reminder: 10 min before each window not yet eaten.
  - Long-gap alert: 4 hrs after the last meal.
  - After-meal check-in: 20 min after "Start eating" (opens the After screen).
  - Urge timer: when the 10 minutes are up.
  - Quiet hours 10 pm to 7 am skip all nudges.
- Tapping a nudge opens the related screen. Notifications don't run in the web preview.

## Decisions made in Section 6

- Rewards are for showing up, never for eating less: every meal earns the same points, and an
  urge earns the same points whatever happened (`src/data/wins.ts`).
  - Meal 10, before check-in 5, after check-in 10, urge 15 (+5 if named, +10 if a coping step was chosen).
- Points, streak, level and badges are worked out from the logs each time, so they can't drift
  out of sync. Only points spent and rewards unlocked are saved (`src/storage/rewards.ts`).
- Streak: days in a row with any log; it isn't broken until a whole day passes without one.
- Levels: Seedling 0, Sprout 150, Steady 400, Rooted 900, Flourishing 1600.
- 12 badges, including the mockup's Urge spotter, Wave rider, On rhythm, Mood mapper,
  Present plate and Night owl.
- Themes can be unlocked with points, but applying a theme to the whole app is a follow-up
  (every screen would need to read colours from a theme instead of fixed values).

## Decisions made in Section 7 (calm sounds)

- Four looping sounds: soft piano, gentle rain, ocean waves, warm hum. We made them ourselves with `scripts/make_sounds.py`, so there are no licence questions. Each file is under 0.5 MB.
- They live in `assets/sounds/` and play on the phone, with no internet and no account needed.
- One sound plays at a time. Tap it to play, tap again to pause, or tap a different one to switch.
- The sounds play even when the iPhone ring switch is on silent, and they mix with other audio rather than stopping it.
- The Calm sounds screen fades out after 5, 10 or 20 minutes (10 is the default), or you can choose "Keep playing".
- On the urge timer, the sound fades out when the timer ends or when you tap "I'm ready to check in".
- Sounds stop when you leave the screen. There's no background playback and no microphone permission.

## Decisions made in Section 8 (settings and support)

- Settings opens from the person icon at the top right of Today. The temporary "Log out" link on Today is gone.
- Get support is at the top of Settings and also linked from the Urge tab ("Feeling overwhelmed? Get support").
- Get support shows:
  - an emergency card (911)
  - NEDIC (1-866-633-4220, plus live chat on nedic.ca)
  - the 9-8-8 Suicide Crisis Helpline (call or text)
  - a note that Beattie isn't medical advice
- These helpline details were checked on each service's own website in November 2026. **Re-check them before any public release.**
- "Your person" is one trusted contact, saved only on the phone. They appear on the urge timer when someone chooses "Text someone", with Text and Call buttons. The text message is pre-filled with a short hello.
- Export my data:
  - On a phone, it opens the share sheet with a JSON copy of every log.
  - On web, it downloads `beattie-export-YYYY-MM-DD.json`.
- Delete all logs erases meals, check-ins, urges and points spent. The account stays.
- Delete account erases everything: logs, points, nudge settings and the trusted contact. It also cancels any scheduled nudges and signs out of Google or Facebook.
- Both delete buttons ask "Keep it / Yes, delete" right below the button first. We didn't use a pop-up because pop-ups don't work in the web preview.

## Decisions made in Section 9 (accounts and user data)

- Storage stays **local-only**, with no cloud backend. The team chose this for privacy and offline use.
- **What we save at registration** (in `beattie-auth.db`):
  - id, email, first name (optional)
  - how they signed up (`email`, `google` or `facebook`)
  - when they joined and when they last logged in
  - for email accounts, a PBKDF2 password hash and salt, never the password itself
- Google and Facebook logins are linked in `user_identities`.
- **Each person's data is kept separate.**
  - Every log now has a `user_id` (entries migration 6), and every read, update and delete only touches the signed-in person's rows.
  - Points spent, nudge settings and the trusted contact are saved per account, under keys like `beattie.rewards.v1:<user id>`.
- **Upgrading from an older version:** logs and settings saved before this change are claimed by the first person to log in, so nobody loses data.
- Log out also cancels that person's scheduled reminders.
- **Settings** shows how the account signs in, e.g. "Signs in with Email and Google".
- **Remember my email**:
  - The login screen fills in the last email used on this phone, with the hint "Filled in from your last visit."
  - Only the email is kept, never the password.
  - It's on by default, and unticking it before logging in forgets the email.
  - It's also saved right after sign-up, and cleared when that account is deleted.
- **Sign in with Apple:** skipped for now, because it needs a paid Apple Developer account. The database already allows `apple`, so it can be added later.

## Decisions made in Section 10

**Custom eating windows** (Rhythm → "Edit times"):

- The − / + buttons move a window by 15 minutes. We didn't use a native clock picker because that needs a new build; this way it works in Expo Go and on web.
- Breakfast, lunch and dinner are always on, and the afternoon snack can be turned off.
- Times must be between 5 am and 11 pm, at least an hour apart, and in order.
- Saved per account under `beattie.windows.v1:<user id>`.
- Today's next-window card, the Rhythm list, the meal type picked on Log, the window reminders and the "On rhythm" badge all follow these times.

**Edit or delete one meal or urge:**

- **History** (`/history`) lists every meal and urge by day, with All / Meals / Urges tabs. Open it from Settings, from "See all" on Today, or from "Your urges" on the Urge tab.
- Tapping a meal on Today or a row in History opens the edit screen (`/entry/[id]`).
  - For a meal you can change the time, meal type, foods, hunger, feelings before and after, and how you ate.
  - For an urge you can change the time, feelings, strength, what you tried and how it went.
- A meal needs at least one food, and a time can't be in the future.
- Delete asks "Keep it / Yes, delete" first. It also cancels any reminder linked to that log.
- Points and badges are worked out from the logs, so they update on their own.

**"Other" food** (Log a meal):

- The last row of the food list, below the suggestions, is **Other: "Not on the list? Type what you ate."**
- Tapping it opens a box with an **Add** button (up to 40 characters). The food is added like any other, with no nutrition tags.
- The meal types stay Breakfast / Lunch / Dinner / Snack.
- An earlier version had an "Other" meal-type tab, which the team replaced with this. The `meal_label` column (entries migration 7) stays so old data still loads, but the app no longer sets it.

**Onboarding:**

- Three intro screens on the first open of the app on a phone: "A calmer way to eat", "No calories. No judgment.", "Private, and here for you".
- There's Skip, Back and Next, then "Get started" goes to Welcome.
- It's shown once per phone (`beattie.onboarded.v1`). Settings → "See the intro again" replays it.

## Calm sounds: "Your music" (Spotify / YouTube Music)

- A **Your music** card on the Calm sounds screen has four moods: Peaceful piano, Rain & nature, Lo-fi chill, Meditation.
- Each button opens a **search** for that mood in Spotify or YouTube Music. The person picks the app with a toggle, and the choice is remembered on the phone (`beattie.musicApp.v1`).
- We open a search, not a fixed playlist, so a deleted or renamed playlist can't break a button.
- On a phone, Spotify opens through `spotify:search:…` if the app is installed, otherwise through open.spotify.com in the browser.
- **No Spotify login or API.** From February 2026, Spotify's developer mode needs Premium, allows only 5 users, and needs a registered business with 250k monthly users to go public. Opening links avoids all of that, works with free accounts, and works in Expo Go.
- Any built-in sound stops before the music app opens.
- The built-in sounds stay, because they work offline and inside the urge timer, so nobody gets sent out of the app mid-urge.

## Insights, "What works for you" and My calm plan

**Insights** (`/insights`): open it from the card on Today, "See your insights" on the Urge tab, or Settings.

- Covers the last 7 or 30 days.
- Shows counts of meals logged, urges noticed and full check-ins.
- **What we noticed** gives short, kind sentences, and only once there's enough data: when urges show up, the top feeling underneath, what helped, how many urges passed or eased, and how meals left the person feeling.
- Charts show urges by time of day, how urges went after pausing, a "helped X of Y" bar for each coping option, and a meals-and-mood shift (more settled / same / less settled).
- No scores, calories or weights. All of it is worked out on the phone (`src/data/insights.ts`).

**What works for you:**

- On "What's underneath?", if an option has helped this person at least half the time over at least 2 tries in the last 60 days, a card says e.g. "Step outside helped 2 of the 2 times you tried it", with a **Try it** button.
- "Helped" means the urge passed or eased.

**My calm plan** (`/calm-plan`, from the Urge tab):

- Up to 6 short steps the person writes in a calm moment, with idea chips to start from. Steps can be reordered and removed.
- Saved per account (`beattie.calmPlan.v1:<user id>`).
- Shown on the urge timer under the calm sounds. If there's no plan yet, a link offers to make one.

## Everyday quick wins, smarter nudges, themes, app icon

- **Kinder streaks:** one missed day in a row is a rest day and doesn't break the streak. Two in a row do. Rest days aren't counted (`streakDays` in `src/data/wins.ts`).
- **Short notes:** an optional note of up to 120 characters on the before check-in, on "What's underneath?" and on the edit screen. It's saved in the entry's existing `situation` field, so the database didn't change. It shows in italics on Today and in History.
- **Quick log:** on Log a meal:
  - "Same as last <meal>" fills in the foods from the last meal of that type.
  - Any meal can be **saved as a favourite** (up to 8 per account, `beattie.favourites.v1:<user id>`). Tapping a favourite fills in its foods.
  - "Edit favourites" removes them.
- **Urge heads-up:**
  - If urges cluster in a 2-hour stretch (at least 4 urges on 3+ days, with 3+ and 40%+ of them in that stretch, over the last 30 days), a nudge comes 15 minutes before, e.g. "A heads-up: evenings can be harder".
  - Tapping it opens My calm plan. It respects quiet hours and has its own switch on Rhythm.
- **Weekly reflection:** Sunday at 6:30 pm, "Your week in Beattie" opens Insights. It has its own switch on Rhythm.
- **Themes:**
  - Unlocked themes (Olive grove, Lavender dusk, Peach sunrise) can be used from Wins, and "Beattie (original)" switches back.
  - A theme swaps a few colour tokens (`src/constants/themes.ts`). It's read when the app starts, so choosing one restarts the app.
  - Logging out goes back to the original look.
- **App icon and splash:**
  - The Beattie logo on cream for the app icon and the Android adaptive icon (with a monochrome version), plus a cream splash screen with the logo through `expo-splash-screen`.
  - Needs a new `eas build` to show on phones.
- **Fix:** after a restart, the app works out who is signed in from the result directly (`src/storage/activeUser.ts`), so logs and points always load.
- **Known web-preview limit:** in the laptop browser preview, saved data may not survive a page refresh. Phones use native storage and keep everything.

## Ideas for after the mockup

- Let people set their own eating-window times.
- Apply unlocked themes.
- Settings screen (name, log out, export or delete data using `exportAllData` / `deleteAllData`).
- Real Google/Facebook sign-in once keys and a development build exist (`docs/social-sign-in.md`).
