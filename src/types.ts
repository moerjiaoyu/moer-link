export type ConfigType = 'neko' | 'browserserver' | 'browseract' | 'custom-electron';
export type PlatformType = 'windows' | 'linux' | 'macos' | 'wsl';
export type TunnelType = 'cpolar' | 'chmlfrp' | 'custom-ip';
export type BrowserType = 'chrome' | 'firefox' | 'chromium';

export interface VBrowserConfig {
  configType: ConfigType;
  platform: PlatformType;
  tunnelType: TunnelType;
  browserType: BrowserType;
  password: string;
  adminPassword: string;
  customPort: number;
  maxViewers: number;
}

export interface GeneratedFiles {
  dockerCompose?: string;
  electronMain?: string;
  launchScript?: string;
  launchScriptBat?: string;
  packageJson?: string;
  readme?: string;
  explanation?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  loading?: boolean;
  generatedFiles?: GeneratedFiles;
}

export interface SimulationSession {
  url: string;
  sharingCode: string;
  sharingLink: string;
  controlHeldBy: 'host' | 'guest' | 'ai';
  activeViewers: number;
  historyLogs: string[];
}
