import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
  clearTileCache: (): Promise<{ ok: boolean }> =>
    ipcRenderer.invoke("tile-cache:clear"),
});
