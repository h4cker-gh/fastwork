// Made by Hexo
import os from "os";

/** Returns the first non-localhost IPv4 address found on the machine's network interfaces. */
export function getLocalNetworkIP(): string | null {
  const interfaces = os.networkInterfaces();

  for (const _name of Object.keys(interfaces)) {
    const addrs = interfaces[_name];
    if (!addrs) continue;

    for (const info of addrs) {
      if (info.family === "IPv4" && !info.internal) {
        return info.address;
      }
    }
  }

  return null;
}
