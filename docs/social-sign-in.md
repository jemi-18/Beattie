# Setting up "Continue with Google" and "Continue with Facebook"

The code is done. To make the buttons work you need to:

1. Create keys with Google and Meta (Facebook)
2. Put the keys in `.env.local` and on EAS
3. Make a **development build** of the app (Expo Go can't run these sign-in SDKs)

The app ID used everywhere below is **`com.beattie.app`** (set in `app.json` as the iOS
`bundleIdentifier` and Android `package`). If the team wants a different one, change it in
`app.json` **before** creating any keys.

---

## Step 0: Expo account and EAS

```powershell
npm install -g eas-cli
eas login            # create a free account at expo.dev if you don't have one
eas init             # links this project to your Expo account (adds a projectId to app.json)
```

## Step 1: Get the Android signing fingerprint (SHA-1)

Google and Facebook both need to know which app is asking. On Android that is the SHA-1
fingerprint of the key EAS signs your build with.

```powershell
eas credentials -p android
```

Choose the **development** build profile and let EAS generate a keystore if asked. Copy the
**SHA1 Fingerprint** it shows (looks like `AB:CD:12:...`).

## Step 2: Google

Go to <https://console.cloud.google.com/>.

1. Create a project called **Beattie** (top bar → project picker → New project).
2. **APIs & Services → OAuth consent screen**: choose **External**, app name *Beattie*, your
   email as support and developer contact. Under **Test users**, add the Google accounts the
   team will test with.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**, three times:

   | Type | Fill in | Use it for |
   |---|---|---|
   | **Web application** | Name: Beattie web | Copy the client ID into `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` |
   | **Android** | Package name `com.beattie.app`, SHA-1 from Step 1 | Nothing to copy; Google matches it automatically |
   | **iOS** | Bundle ID `com.beattie.app` | Copy the client ID into `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` |

## Step 3: Facebook (Meta)

Go to <https://developers.facebook.com/apps/>.

1. **Create app** → use case **Authenticate and request data from users with Facebook Login**
   → name it *Beattie*.
2. **App settings → Basic**: copy the **App ID** into `EXPO_PUBLIC_FACEBOOK_APP_ID`.
3. **App settings → Advanced → Security**: copy the **Client token** into `FACEBOOK_CLIENT_TOKEN`.
4. **Use cases → Facebook Login → Customize**: make sure **email** permission is added.
5. **App settings → Basic → Add platform**:
   - **Android**: package name `com.beattie.app`, class name `com.beattie.app.MainActivity`,
     key hash = your SHA-1 from Step 1 converted to Base64:
     ```powershell
     $sha1 = "AB:CD:12:..."   # paste yours
     [Convert]::ToBase64String(($sha1 -split ':' | ForEach-Object { [Convert]::ToByte($_, 16) }))
     ```
   - **iOS**: bundle ID `com.beattie.app`.
6. While the app is in **Development** mode, only people with a role on the app can log in.
   Add teammates under **App roles → Roles**.

Note: Expo's Facebook guide says Android Facebook Login may complain that the package isn't
published on Google Play. If you see that error, it's this. For a class project, testing on
iPhone (or with app-role accounts in Development mode) is usually enough.

## Step 4: Put the keys in place

**On your computer:** copy `.env.example` to `.env.local` and fill it in. `.env.local` is
git-ignored, so the keys don't get pushed.

```powershell
Copy-Item .env.example .env.local
notepad .env.local
```

**On EAS** (builds happen in the cloud, and `.env.local` isn't uploaded):

```powershell
eas env:create --environment development --visibility plaintext --name EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID --value "<web client id>"
eas env:create --environment development --visibility plaintext --name EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID --value "<ios client id>"
eas env:create --environment development --visibility plaintext --name EXPO_PUBLIC_FACEBOOK_APP_ID --value "<facebook app id>"
eas env:create --environment development --visibility sensitive --name FACEBOOK_CLIENT_TOKEN --value "<facebook client token>"
```

## Step 5: Make and install the development build

**Android** (free):

```powershell
eas build --profile development --platform android
```

When it finishes, open the link on your Android phone and install the app.

**iPhone** (needs a paid Apple Developer account, $99 USD/year):

```powershell
eas device:create     # register your iPhone (follow the link on the phone)
eas build --profile development --platform ios
```

## Step 6: Run it

```powershell
npx expo start
```

Open the **Beattie** development build on your phone (not Expo Go) and pick this computer, or
scan the QR code. Then tap **Continue with Google** or **Continue with Facebook**.

You only need a new build when native settings or keys change. Code changes reload instantly.

## What happens after sign-in

- Google/Facebook confirm who the person is and share their email and first name.
- If a Beattie account with that email exists on the phone, it's linked; otherwise a new
  account is created (with no password). See `signInWithIdentity()` in `src/storage/auth.ts`.
- Log out also signs out of Google/Facebook, so the account picker shows next time.
- Saved on the phone for these accounts:
  - email and first name, from Google/Facebook
  - sign-up method (`google` or `facebook`)
  - join date and last login
  - the provider's account ID, in `user_identities`

  No Google/Facebook password or token is stored.
- Settings shows how the account signs in, e.g. "Signs in with Google".

## Troubleshooting

| Message | Usual cause |
|---|---|
| "needs the Beattie development build" | You opened the app in Expo Go. Open the development build instead. |
| "its key is missing from .env.local" | A value in `.env.local` (or on EAS) is empty. Restart `npx expo start` after editing. |
| Google `DEVELOPER_ERROR` on Android | The SHA-1 or package name in the Android OAuth client doesn't match the build. |
| Facebook "Invalid key hash" | The key hash in Meta settings doesn't match. Redo the Base64 conversion from Step 1's SHA-1. |
| Facebook works for you but not a teammate | The app is in Development mode; add them under App roles. |

In Expo Go and the web preview the buttons stay visible and show a short note instead of
signing in, so the rest of the app can still be tested there.
