export type CheckStatus = "idle" | "running" | "success" | "warning" | "error";

export type ConnectionQualityLevel = "excellent" | "good" | "fair" | "poor" | "offline";

export type PermissionStateLike = PermissionState | "unsupported" | "unknown";

export interface NetworkSnapshot {
  online: boolean;
  connectionType: string;
  effectiveType: string;
  downlinkMbps: number | null;
  rttMs: number | null;
  latencyMs: number | null;
  jitterMs: number | null;
  packetLossPercent: number | null;
  uploadMbps: number | null;
  downloadMbps: number | null;
  reconnecting: boolean;
  quality: ConnectionQualityLevel;
  lastUpdatedAt: number;
}

export interface CameraDeviceInfo {
  deviceId: string;
  label: string;
}

export interface MicrophoneDeviceInfo {
  deviceId: string;
  label: string;
}

export interface SpeakerDeviceInfo {
  deviceId: string;
  label: string;
}

export interface CameraState {
  status: CheckStatus;
  permission: PermissionStateLike;
  devices: CameraDeviceInfo[];
  selectedDeviceId: string | null;
  stream: MediaStream | null;
  width: number | null;
  height: number | null;
  frameRate: number | null;
  error: string | null;
}

export interface MicrophoneState {
  status: CheckStatus;
  permission: PermissionStateLike;
  devices: MicrophoneDeviceInfo[];
  selectedDeviceId: string | null;
  stream: MediaStream | null;
  level: number;
  muted: boolean;
  error: string | null;
}

export interface SpeakerState {
  status: CheckStatus;
  supported: boolean;
  devices: SpeakerDeviceInfo[];
  selectedDeviceId: string | null;
  playing: boolean;
  error: string | null;
}

export interface PermissionStateMap {
  camera: PermissionStateLike;
  microphone: PermissionStateLike;
  notifications: PermissionStateLike;
  clipboardRead: PermissionStateLike;
}

export interface BrowserSupportState {
  webrtc: boolean;
  mediaDevices: boolean;
  permissionsApi: boolean;
  mediaRecorder: boolean;
  screenShare: boolean;
  audioOutputSelection: boolean;
  networkInformation: boolean;
  supported: boolean;
  unsupportedFeatures: string[];
}

export interface TechCheckOptions {
  pingUrl?: string;
  speedTestDownloadUrl?: string;
  speedTestUploadUrl?: string;
  autoStart?: boolean;
}

export interface StepResult {
  name: string;
  status: CheckStatus;
  message: string;
}

export type VerificationAnswer = boolean | null;

export interface ProgressState {
  label: string;
  percent: number;
  active: boolean;
}

export interface SummaryItem {
  key: string;
  label: string;
  status: CheckStatus;
  value?: string;
}

export type WizardStep = "camera" | "microphone" | "internet" | "summary";

export interface WizardProgressItem {
  id: WizardStep;
  label: string;
  status: "pending" | "current" | "complete";
}

export interface TechCheckWizardResult {
  cameraVerified: boolean;
  microphoneVerified: boolean;
  speakerVerified: boolean;
  networkPassed: boolean;
  readyToJoin: boolean;
  downloadSpeed: number | null;
  uploadSpeed: number | null;
  pingMs: number | null;
  latencyMs: number | null;
  jitterMs: number | null;
  connectionType: string;
  quality: ConnectionQualityLevel;
}

export interface TechCheckResult {
  network: NetworkSnapshot;
  camera: CameraState;
  microphone: MicrophoneState;
  speaker: SpeakerState;
  permissions: PermissionStateMap;
  browser: BrowserSupportState;
  score: number;
  overallStatus: CheckStatus;
  steps: StepResult[];
}

export interface QueueItem<T = unknown> {
  id: string;
  createdAt: number;
  payload: T;
}

export interface TechCheckTheme {
  primary: string;
  success: string;
  warning: string;
  danger: string;
  surface: string;
  text: string;
  radius: string;
}
