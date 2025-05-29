/**
 * CLT Service - Browser System Information Service
 * 获取用户本地系统信息（在浏览器安全限制下）
 */

export interface SystemInfo {
  browser: BrowserInfo;
  hardware: HardwareInfo;
  network: NetworkInfo;
  performance: PerformanceInfo;
  screen: ScreenInfo;
  geolocation?: GeolocationInfo;
  timestamp: string;
}

export interface BrowserInfo {
  name: string;
  version: string;
  userAgent: string;
  platform: string;
  language: string;
  languages: string[];
  cookieEnabled: boolean;
  onLine: boolean;
  vendor: string;
}

export interface HardwareInfo {
  cpuCores: number;
  deviceMemory?: number; // GB
  connection?: {
    effectiveType?: string;
    downlink?: number;
    rtt?: number;
    saveData?: boolean;
  };
  battery?: {
    charging: boolean;
    level: number;
    chargingTime: number;
    dischargingTime: number;
  };
}

export interface NetworkInfo {
  onLine: boolean;
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
  localIP?: string;
}

export interface PerformanceInfo {
  memory?: {
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
  };
  navigation: PerformanceNavigationTiming;
  timeOrigin: number;
  now: number;
}

export interface ScreenInfo {
  width: number;
  height: number;
  availWidth: number;
  availHeight: number;
  colorDepth: number;
  pixelDepth: number;
  devicePixelRatio: number;
}

export interface GeolocationInfo {
  latitude: number;
  longitude: number;
  accuracy: number;
  altitude?: number;
  heading?: number;
  speed?: number;
  timestamp: number;
}

export interface MockSystemData {
  cpu: {
    usage: number;
    temperature: number;
    processes: MockProcess[];
  };
  memory: {
    total: number;
    used: number;
    available: number;
    cached: number;
  };
  disk: {
    total: number;
    used: number;
    available: number;
    readSpeed: number;
    writeSpeed: number;
  };
  network: {
    upload: number;
    download: number;
    ping: number;
    packetsIn: number;
    packetsOut: number;
  };
}

export interface MockProcess {
  pid: number;
  name: string;
  cpu: number;
  memory: number;
  status: 'running' | 'sleeping' | 'stopped';
}

class SystemInfoService {
  private updateInterval: number = 1000;
  private listeners: ((info: SystemInfo & { mock: MockSystemData }) => void)[] = [];

  constructor() {
    this.startRealtimeUpdates();
  }

  // 获取浏览器信息
  private getBrowserInfo(): BrowserInfo {
    const ua = navigator.userAgent;
    let browserName = 'Unknown';
    let browserVersion = 'Unknown';

    // 简单的浏览器检测
    if (ua.includes('Chrome')) {
      browserName = 'Chrome';
      const match = ua.match(/Chrome\/(\d+)/);
      browserVersion = match ? match[1] : 'Unknown';
    } else if (ua.includes('Firefox')) {
      browserName = 'Firefox';
      const match = ua.match(/Firefox\/(\d+)/);
      browserVersion = match ? match[1] : 'Unknown';
    } else if (ua.includes('Safari')) {
      browserName = 'Safari';
      const match = ua.match(/Version\/(\d+)/);
      browserVersion = match ? match[1] : 'Unknown';
    } else if (ua.includes('Edge')) {
      browserName = 'Edge';
      const match = ua.match(/Edge\/(\d+)/);
      browserVersion = match ? match[1] : 'Unknown';
    }

    return {
      name: browserName,
      version: browserVersion,
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      languages: navigator.languages as string[],
      cookieEnabled: navigator.cookieEnabled,
      onLine: navigator.onLine,
      vendor: navigator.vendor
    };
  }

  // 获取硬件信息
  private async getHardwareInfo(): Promise<HardwareInfo> {
    const info: HardwareInfo = {
      cpuCores: navigator.hardwareConcurrency || 4
    };

    // 设备内存（部分浏览器支持）
    if ('deviceMemory' in navigator) {
      info.deviceMemory = (navigator as any).deviceMemory;
    }

    // 网络连接信息
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      info.connection = {
        effectiveType: connection.effectiveType,
        downlink: connection.downlink,
        rtt: connection.rtt,
        saveData: connection.saveData
      };
    }

    // 电池信息（部分浏览器支持）
    if ('getBattery' in navigator) {
      try {
        const battery = await (navigator as any).getBattery();
        info.battery = {
          charging: battery.charging,
          level: battery.level,
          chargingTime: battery.chargingTime,
          dischargingTime: battery.dischargingTime
        };
      } catch (e) {
        // 电池API不可用
      }
    }

    return info;
  }

  // 获取网络信息
  private async getNetworkInfo(): Promise<NetworkInfo> {
    const info: NetworkInfo = {
      onLine: navigator.onLine
    };

    // 网络连接详情
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      info.effectiveType = connection.effectiveType;
      info.downlink = connection.downlink;
      info.rtt = connection.rtt;
    }

    // 尝试获取本地IP（通过WebRTC）
    try {
      info.localIP = await this.getLocalIP();
    } catch (e) {
      info.localIP = 'Permission denied';
    }

    return info;
  }

  // 通过WebRTC获取本地IP
  private getLocalIP(): Promise<string> {
    return new Promise((resolve, reject) => {
      const pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
      });

      pc.createDataChannel('');
      pc.createOffer().then(offer => pc.setLocalDescription(offer));

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          const candidate = event.candidate.candidate;
          const match = candidate.match(/(\d+\.\d+\.\d+\.\d+)/);
          if (match) {
            resolve(match[1]);
            pc.close();
          }
        }
      };

      setTimeout(() => {
        reject('Timeout');
        pc.close();
      }, 5000);
    });
  }

  // 获取性能信息
  private getPerformanceInfo(): PerformanceInfo {
    const memory = (performance as any).memory;
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

    return {
      memory: memory ? {
        usedJSHeapSize: memory.usedJSHeapSize,
        totalJSHeapSize: memory.totalJSHeapSize,
        jsHeapSizeLimit: memory.jsHeapSizeLimit
      } : undefined,
      navigation,
      timeOrigin: performance.timeOrigin,
      now: performance.now()
    };
  }

  // 获取屏幕信息
  private getScreenInfo(): ScreenInfo {
    return {
      width: screen.width,
      height: screen.height,
      availWidth: screen.availWidth,
      availHeight: screen.availHeight,
      colorDepth: screen.colorDepth,
      pixelDepth: screen.pixelDepth,
      devicePixelRatio: window.devicePixelRatio || 1
    };
  }

  // 获取地理位置
  private getGeolocation(): Promise<GeolocationInfo> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject('Geolocation not supported');
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            altitude: position.coords.altitude || undefined,
            heading: position.coords.heading || undefined,
            speed: position.coords.speed || undefined,
            timestamp: position.timestamp
          });
        },
        (error) => {
          reject(error.message);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    });
  }

  // 生成模拟系统数据
  private generateMockSystemData(): MockSystemData {
    const baseTime = Date.now();
    
    // 生成模拟进程
    const processes: MockProcess[] = [
      { pid: 1, name: 'systemd', cpu: 0.1, memory: 8.2, status: 'running' },
      { pid: 123, name: 'chrome', cpu: 15.3, memory: 256.7, status: 'running' },
      { pid: 456, name: 'firefox', cpu: 8.9, memory: 189.4, status: 'running' },
      { pid: 789, name: 'vscode', cpu: 12.1, memory: 145.8, status: 'running' },
      { pid: 1011, name: 'node', cpu: 5.6, memory: 89.3, status: 'running' },
      { pid: 1213, name: 'docker', cpu: 3.2, memory: 67.1, status: 'running' },
      { pid: 1415, name: 'nginx', cpu: 1.8, memory: 23.4, status: 'running' },
      { pid: 1617, name: 'postgres', cpu: 2.4, memory: 156.9, status: 'running' }
    ].map(p => ({
      ...p,
      cpu: p.cpu + (Math.random() - 0.5) * 5, // 添加随机波动
      memory: p.memory + (Math.random() - 0.5) * 20
    }));

    return {
      cpu: {
        usage: 20 + Math.sin(baseTime / 10000) * 15 + Math.random() * 10,
        temperature: 45 + Math.sin(baseTime / 20000) * 10 + Math.random() * 5,
        processes
      },
      memory: {
        total: 16 * 1024 * 1024 * 1024, // 16GB
        used: 8 * 1024 * 1024 * 1024 + Math.sin(baseTime / 15000) * 2 * 1024 * 1024 * 1024,
        available: 8 * 1024 * 1024 * 1024 - Math.sin(baseTime / 15000) * 2 * 1024 * 1024 * 1024,
        cached: 2 * 1024 * 1024 * 1024 + Math.random() * 1024 * 1024 * 1024
      },
      disk: {
        total: 500 * 1024 * 1024 * 1024, // 500GB
        used: 250 * 1024 * 1024 * 1024 + Math.sin(baseTime / 30000) * 50 * 1024 * 1024 * 1024,
        available: 250 * 1024 * 1024 * 1024 - Math.sin(baseTime / 30000) * 50 * 1024 * 1024 * 1024,
        readSpeed: 100 + Math.random() * 50, // MB/s
        writeSpeed: 80 + Math.random() * 40   // MB/s
      },
      network: {
        upload: Math.random() * 100,   // KB/s
        download: Math.random() * 1000, // KB/s
        ping: 20 + Math.random() * 30,  // ms
        packetsIn: Math.floor(Math.random() * 1000),
        packetsOut: Math.floor(Math.random() * 800)
      }
    };
  }

  // 获取完整系统信息
  public async getSystemInfo(): Promise<SystemInfo & { mock: MockSystemData }> {
    const [hardware, network] = await Promise.all([
      this.getHardwareInfo(),
      this.getNetworkInfo()
    ]);

    let geolocation: GeolocationInfo | undefined;
    try {
      geolocation = await this.getGeolocation();
    } catch (e) {
      // 地理位置不可用
    }

    const systemInfo: SystemInfo = {
      browser: this.getBrowserInfo(),
      hardware,
      network,
      performance: this.getPerformanceInfo(),
      screen: this.getScreenInfo(),
      geolocation,
      timestamp: new Date().toISOString()
    };

    const mockData = this.generateMockSystemData();

    return {
      ...systemInfo,
      mock: mockData
    };
  }

  // 订阅实时更新
  public subscribe(callback: (info: SystemInfo & { mock: MockSystemData }) => void) {
    this.listeners.push(callback);
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // 开始实时更新
  private startRealtimeUpdates() {
    setInterval(async () => {
      if (this.listeners.length > 0) {
        try {
          const info = await this.getSystemInfo();
          this.listeners.forEach(callback => callback(info));
        } catch (error) {
          console.error('Failed to update system info:', error);
        }
      }
    }, this.updateInterval);
  }

  // 设置更新间隔
  public setUpdateInterval(interval: number) {
    this.updateInterval = Math.max(100, interval); // 最小100ms
  }
}

export const systemInfoService = new SystemInfoService();
export default SystemInfoService;