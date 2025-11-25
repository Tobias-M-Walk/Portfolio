# DontForgetToEat

A React Native (Expo) application for tracking personal nutrition goals, meal times, and daily calorie intake.

## Tech Stack
- Expo / React Native
- TypeScript
- React Navigation (Drawer + conditional onboarding gating)
- AsyncStorage for persistence

## Getting Started
1. Install dependencies:
   npm install
2. Configure the app (if needed):
   - Update app.json for app-specific settings
   - create a app.config.js if not already present:
   ```javascript
      export default ({ config }) => ({
         ...config,
         extra: {
            USDA_FDC_API_KEY: process.env.USDA_FDC_API_KEY ?? 'DEMO_KEY',
         },
      });
   ```
   - Set up any required API keys or secrets.
   - Create an .env file storing your key.
   - create a tsconfig.json if not already present:
   ```JSON
      {
         "extends": "expo/tsconfig.base",
         "compilerOptions": {
            "strict": true
         }
      }
   ```
   

## Features
- Onboarding flow for initial profile setup
- Site navigation accessed from the top left.
- View your profile on the profile page and access food tracker profile information from there.
- Set and edit daily calorie target and preferred meal times and get suggested intake through the goals page.
- - Log meals (morning, noon, evening) and snacks with calories
- USDA FoodData Central search integration for quick calorie lookup, accessed through the Quick lookup or when adding meals or snacks.
- Progress visualization toward daily goal
- Profile reset functionality removing only user data
- Light/dark theming system and design, accessed and changed in the settings page.



3. Run the app:
   npx expo start
   npm run start
4. Use a simulator or Expo Go to open the project.

## Project Scripts
- start: Launch Metro bundler
- android / ios: Platform-specific launch helpers
- web: Run web build

## Environment
If API keys or secrets are added in the future, create an `.env` based on `env.example` (not committed).

## Folder Structure (excerpt)
- src/constants: design tokens, theming, data structures and types.
- src/helpers: data management, hooks, services, UI atoms, input components, form validation, API handling.
- src/navigation: navigators
- src/pages: screen components

## License
Internal/private project.
