# Build & Release

## Local Dev

```bash
npm install
npx expo start              # Expo Go on device (scan QR)
npx expo start --ios        # iOS Simulator
npx expo start --android    # Android Emulator
```

## EAS Build (for Store submission)

```bash
npm install -g eas-cli
eas login

# Configure first time
eas build:configure

# Build for both stores
eas build --platform all --profile production

# Submit to stores after build
eas submit --platform ios
eas submit --platform android
```

## App Store Checklist (iOS)

- [ ] Bundle ID set: `com.lingualoop.app`
- [ ] App icon: 1024×1024 PNG (no alpha)
- [ ] Screenshots for iPhone 6.7", 6.5", 5.5"
- [ ] Privacy policy URL live on website
- [ ] App description written (see below)
- [ ] Keywords: "vocabulary, language learning, flashcards, spaced repetition, translation"
- [ ] Age rating: 4+
- [ ] Push notifications usage string: "LinguaLoop sends daily reminders to review your vocabulary"
- [ ] Test on physical iPhone before submission

## Play Store Checklist (Android)

- [ ] Package name: `com.lingualoop.app`
- [ ] Feature graphic: 1024×500px
- [ ] Screenshots for phone + 7" tablet
- [ ] Privacy policy URL
- [ ] Content rating: Everyone
- [ ] Data safety form completed (we collect: email, saved words, review history)

## App Store Description

```
LinguaLoop — Capture while you read. Remember for life.

Stop losing words you look up. LinguaLoop captures vocabulary as you browse,
then teaches you how those words actually live in language — through lyrics,
poems, books, and proverbs.

Every word comes with:
• Translation in your language
• The sentence it appeared in
• Tone and register (formal? poetic? slang?)
• Common phrases it pairs with
• Cultural notes
• Two AI-written example sentences

Smart spaced repetition reviews it at exactly the right time.
A daily streak keeps you coming back.

Available for iOS, Android, and as a Chrome Extension.
```
