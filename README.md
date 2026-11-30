# React Native Audio Recorder

A cross-platform voice note app built with Expo and React Native. It lets users record, name, organize, play, rename, and delete voice recordings on Android, iOS, and web.

## Features

- Record high-quality audio
- Pause and resume recordings
- Store recordings and keep a save draft while navigation continues
- Name voice notes before saving
- Search voice notes by name
- Sort by newest, oldest, or name
- Play, pause, and replay saved recordings
- Rename or delete recordings
- Automatic light and dark color scheme support
- Microphone permission handling and links to device settings

## Tech Stack

- Expo SDK 58
- React 19 and React Native 0.88
- Expo Router
- Expo Audio
- AsyncStorage
- TypeScript

## Prerequisites

- Node.js 20 or newer
- npm
- A microphone-capable device or browser

For an Android or iOS build, a configured Expo development environment or a physical device is required.

## Getting Started

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd -Task-3---React-Native-Audio-Recorder
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the Expo development server:

   ```bash
   npm start
   ```

4. Open the app using Expo Go, an Android emulator, an iOS simulator, or press `w` to open the web version.

## Available Scripts

| Command                 | Description                       |
| ----------------------- | --------------------------------- |
| `npm start`             | Start the Expo development server |
| `npm run android`       | Start and open the app on Android |
| `npm run ios`           | Start and open the app on iOS     |
| `npm run web`           | Start the web app                 |
| `npm run lint`          | Run Expo ESLint checks            |
| `npm run reset-project` | Run the project reset script      |

## Project Structure

```text
src/
├── app/              File-based Expo Router screens
├── components/       Reusable UI and recorder components
├── constants/        Theme and storage constants
├── hooks/            Recording, playback, and library hooks
├── services/         Audio, file, and persistent storage services
├── types/            Shared TypeScript types
└── utils/            Formatting and filename helpers
```

## Recording Permissions

The app requests microphone access before recording. If permission is denied, the recording screen explains the issue and provides a settings action on supported native platforms.

Browser microphone access is subject to browser permission settings and requires a supported secure context.

## Author

- **Name:** Boipelo Harry Motileng
- **GitHub:** [github.com/boipelo](https://github.com/Boipelo-85)
- **LinkedIn:** [linkedin.com/in/boipelo](https://www.linkedin.com/in/boipelo-motileng)
