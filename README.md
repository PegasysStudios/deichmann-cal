# Deichmann Family calendar

An Expo prototype for a wall-mounted Android tablet that also runs on iOS and the web. It opens to Home, with a calendar overview and a whiteboard. The Calendar tab opens the full schedule. The navigation moves to the bottom in portrait.

## Run locally

Use Node.js LTS and a device or simulator with Expo Go for the project’s SDK.

```sh
npm ci
npm run android
npm run ios
npm run web
```

Run one platform command at a time. Start an Android emulator in Android Studio or an iOS Simulator in Xcode, or run `npm start` and open the project in Expo Go on the wall tablet. Android and iOS orientation follow the device. On web, resize the browser to try both layouts.

The Home whiteboard starts at the center of a canvas you can pan in any direction. Drag with two fingers on a touchscreen, or hold the middle mouse button and drag on web. Use the crosshair button to return to center. Draw with one finger or the primary mouse button, choose from three brush widths, or erase part of a stroke. Full screen reveals more canvas at the same drawing scale. The canvas position, drawing, and undo history are shared across views for the current app session.

The sample schedule, profiles, and weather live in `src/calendar/mock-data.ts`. The Calendar tab starts with today in the device’s local time and shows the following four dates on a wide display. Scroll sideways to browse dates and vertically to browse the 24-hour timeline. The hour labels stay pinned to the left. Each event retains its time and column while fading in or out as you change filters. Tap member pills to toggle whose events appear. With several members selected, events for any of them appear alongside the filters set in **Filter**.

**Filter → Important only** shows the flagged events in the selected categories. Use the image button in the Home header to preview a board backdrop and switch the header text between Dark and Light. The selected backdrop and contrast carry across tabs during the current app session.

The **Tasks** tab shows four member columns at a time. Scroll across for more members and inside a column for more tasks. Use the date controls to view daily and date-specific tasks. Checking a rewarded task adds its stars to the member’s balance, and unchecking it takes those stars back. Task progress is saved on the device and feeds the Calendar’s member pills for today.

**Rewards** uses the same star balances as Tasks. Cleo and Dawson are enabled by default. Change visibility under **Settings → Rewards**. Redeeming spends stars. After confirming, choose a date and time to add an hour-long event and open Calendar at that time. Reopen the redeemed reward to reschedule it, or unredeem it to remove the event and get the stars back. Reward settings and redemptions are saved on the device.

Open **Settings → Display size** for the wall tablet. The 27-inch and 32-inch presets enlarge text to 145% and 165%, respectively, and increase the size of the navigation icons and touch targets. The choice is saved on the device and works in either orientation.

**Auto** reads the Android display's reported physical size in a native build. Rebuild with `npm run android` to add that detection to an existing installation. Choose a manual preset in Expo Go, on iOS or web, or when the detected size shown in Settings differs from the actual panel.

```sh
npm run typecheck
npx expo export --platform all
```
