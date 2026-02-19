// Type declarations for APIs exposed by the Electron preload script
export {};

declare global {
  interface Window {
    electronAPI?: {
      clearTileCache: () => Promise<{ ok: boolean }>;
    };
  }
}
