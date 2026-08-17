# API Overview

## Hooks

- `useTechCheck(options)` orchestrates full sequential diagnostics.
- `useNetwork(options)` online state, quality metrics, speed tests.
- `useConnectionQuality(input)` converts raw network metrics to quality and score.
- `useSpeedTest(options)` upload/download benchmark.
- `useCamera(autoStart)` camera list, stream, switching.
- `useMicrophone(autoStart)` microphone list, level meter, mute, switching.
- `useSpeaker()` output devices and playback test.
- `usePermissions()` camera/mic/notification/clipboard permission states.
- `useBrowserSupport()` browser API feature checks.
- `useReconnect()` reconnect activity timestamps.
- `useOfflineQueue(storageKey)` offline-safe queue helper.

## Components

- `TechCheck`
- `CameraPreview`
- `MicrophoneMeter`
- `SpeakerTest`
- `NetworkStatus`
- `InternetSpeed`
- `ConnectionQuality`
- `PermissionStatus`
- `ReadinessScore`
- `TechSummary`
- `ProgressSteps`

## Styling

Import `react-tech-check/styles.css` and override CSS variables:

- `--rtc-primary`
- `--rtc-success`
- `--rtc-warning`
- `--rtc-danger`
- `--rtc-surface`
- `--rtc-text`
- `--rtc-radius`
