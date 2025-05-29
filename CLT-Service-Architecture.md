# CLT Service (Command Line Terminal Service) 架构设计

## 🎯 项目概述

CLT Service 是一个基于 Web 的科幻风格终端服务平台，提供社交功能和系统监控界面。

## 📊 本地信息获取策略

### 1. 真实可获取的信息

#### ✅ 完全支持
```typescript
interface RealSystemInfo {
    // 浏览器信息
    browser: {
        name: string;
        version: string;
        userAgent: string;
        platform: string;
        language: string;
        cookieEnabled: boolean;
        onLine: boolean;
    };
    
    // 屏幕信息
    screen: {
        width: number;
        height: number;
        colorDepth: number;
        pixelRatio: number;
    };
    
    // 硬件信息（有限）
    hardware: {
        cpuCores: number; // navigator.hardwareConcurrency
        deviceMemory?: number; // 部分浏览器支持
        connection?: NetworkInformation; // 网络连接类型
    };
    
    // 性能信息
    performance: {
        jsHeapSize: number; // Chrome支持
        navigationTiming: PerformanceNavigationTiming;
        memoryUsage: number; // 页面内存使用
    };
    
    // 网络信息
    network: {
        onLine: boolean;
        effectiveType?: string; // 4g, 3g, etc.
        downlink?: number; // 下载速度估计
        rtt?: number; // 往返时间
        localIP?: string; // 通过WebRTC获取
    };
    
    // 地理位置（需要授权）
    geolocation?: {
        latitude: number;
        longitude: number;
        accuracy: number;
    };
}
```

#### ⚠️ 混合方案（真实数据 + 模拟数据）
```typescript
interface HybridSystemInfo {
    // 真实数据
    realData: RealSystemInfo;
    
    // 模拟数据（用于演示效果）
    simulatedData: {
        cpu: {
            usage: number; // 基于页面性能模拟
            temperature: number; // 随机生成
            processes: MockProcess[];
        };
        memory: {
            total: number; // 基于 deviceMemory 或默认值
            used: number; // 基于 jsHeapSize 放大模拟
            available: number;
        };
        disk: {
            total: number; // 模拟数据
            used: number;
            available: number;
        };
        processes: MockProcess[]; // 模拟进程列表
    };
}
```

### 2. 增强方案

#### 方案A：浏览器扩展
```typescript
// Chrome Extension Manifest V3
interface CLTServiceExtension {
    permissions: [
        "system.cpu",
        "system.memory", 
        "system.storage",
        "activeTab",
        "background"
    ];
    
    // 可获取真实系统信息
    realSystemAccess: {
        cpuUsage: () => Promise<number>;
        memoryInfo: () => Promise<MemoryInfo>;
        storageInfo: () => Promise<StorageInfo>;
    };
}
```

#### 方案B：桌面客户端集成
```typescript
// Electron/Tauri 轻量级客户端
interface CLTServiceClient {
    // 本地服务器，提供系统信息API
    localServer: {
        port: 7777;
        endpoints: {
            '/api/system/cpu': CPUInfo;
            '/api/system/memory': MemoryInfo;
            '/api/system/processes': ProcessInfo[];
            '/api/system/network': NetworkInfo;
        };
    };
    
    // 与Web版本通信
    webIntegration: {
        cors: true;
        allowedOrigins: ['https://clt-service.com'];
    };
}
```

#### 方案C：WebAssembly增强
```typescript
// WASM模块获取更多系统信息
interface WASMSystemInfo {
    // 编译的C/Rust代码，可能获取更多信息
    wasmModule: {
        getCPUInfo: () => CPUInfo;
        getMemoryInfo: () => MemoryInfo;
        getNetworkStats: () => NetworkStats;
    };
}
```

## 🎨 CLT Service UI 设计

### 主界面布局
```typescript
interface CLTServiceLayout {
    // 保留eDEX-UI的科幻风格
    mainTerminal: {
        position: 'center';
        width: '60%';
        height: '70%';
        features: [
            'command_input',
            'output_display', 
            'tab_support',
            'syntax_highlighting'
        ];
    };
    
    // 系统监控面板
    systemMonitor: {
        position: 'left';
        width: '20%';
        modules: [
            'cpu_usage_chart',
            'memory_usage_chart',
            'network_activity',
            'system_info_display'
        ];
    };
    
    // 社交面板
    socialPanel: {
        position: 'right';
        width: '20%';
        modules: [
            'chat_rooms',
            'online_users',
            'friend_list',
            'notifications'
        ];
    };
    
    // 底部状态栏
    statusBar: {
        position: 'bottom';
        height: '5%';
        info: [
            'current_user',
            'connection_status',
            'system_time',
            'theme_selector'
        ];
    };
}
```

### 系统监控组件
```typescript
class SystemMonitorComponent {
    private realInfo: BrowserSystemInfo;
    private mockData: MockSystemData;
    
    constructor() {
        this.realInfo = new BrowserSystemInfo();
        this.mockData = new MockSystemData();
    }
    
    // 混合显示真实和模拟数据
    async renderSystemStats() {
        const real = await this.realInfo.getAllAvailableInfo();
        const mock = this.mockData.generateRealtimeData();
        
        return {
            // 真实数据优先
            cpu: {
                cores: real.hardware.hardwareConcurrency,
                usage: mock.cpu.usage, // 模拟，因为无法获取真实CPU使用率
                temperature: mock.cpu.temperature // 模拟
            },
            
            memory: {
                // 如果有真实数据就用真实的，否则用模拟
                total: real.hardware.deviceMemory ? 
                       real.hardware.deviceMemory * 1024 * 1024 * 1024 : 
                       mock.memory.total,
                used: real.performance.memory?.usedJSHeapSize || mock.memory.used,
                jsHeap: real.performance.memory // 真实的JS堆信息
            },
            
            network: {
                // 真实网络信息
                onLine: real.network.onLine,
                effectiveType: real.network.effectiveType,
                downlink: real.network.downlink,
                rtt: real.network.rtt,
                // 模拟流量数据
                upload: mock.network.upload,
                download: mock.network.download
            },
            
            browser: real.browser, // 完全真实
            screen: real.screen,   // 完全真实
            geolocation: real.geolocation // 真实（如果授权）
        };
    }
    
    // 实时更新显示
    startRealtimeUpdates() {
        setInterval(async () => {
            const stats = await this.renderSystemStats();
            this.updateUI(stats);
        }, 1000);
    }
    
    private updateUI(stats: SystemStats) {
        // 更新CPU图表
        this.updateCPUChart(stats.cpu);
        
        // 更新内存图表  
        this.updateMemoryChart(stats.memory);
        
        // 更新网络图表
        this.updateNetworkChart(stats.network);
        
        // 更新系统信息显示
        this.updateSystemInfo(stats);
    }
}
```

## 🚀 实现策略

### 阶段1：基础Web版本
- 使用浏览器API获取所有可获取的真实信息
- 对无法获取的信息使用高质量模拟数据
- 实现完整的UI和社交功能

### 阶段2：增强版本
- 开发浏览器扩展版本（可选安装）
- 提供桌面客户端（获取完整系统信息）
- WebAssembly模块增强

### 阶段3：混合部署
- Web版本：适合大多数用户，快速访问
- 扩展版本：适合需要真实系统信息的用户
- 桌面版本：适合专业用户和开发者

## 📱 用户体验设计

### 信息透明度
```typescript
interface InfoTransparency {
    // 明确标识数据来源
    dataSource: {
        real: '🟢 Real Data';
        simulated: '🟡 Simulated Data';
        unavailable: '🔴 Not Available';
    };
    
    // 用户可选择显示级别
    displayLevel: {
        'basic': 'Only real data';
        'enhanced': 'Real + high-quality simulation';
        'demo': 'Full simulation for demo purposes';
    };
}
```

### 权限请求
```typescript
interface PermissionManager {
    // 渐进式权限请求
    permissions: {
        geolocation: 'For location-based features';
        notifications: 'For chat and system alerts';
        camera: 'For video chat (optional)';
        microphone: 'For voice chat (optional)';
    };
    
    // 优雅降级
    fallbacks: {
        noGeolocation: 'Use IP-based location';
        noNotifications: 'Use in-app notifications';
        noMediaAccess: 'Text-only communication';
    };
}
```

## 🎯 结论

CLT Service 可以在Web环境中提供：

1. **完全真实的信息**：浏览器、屏幕、网络状态、部分硬件信息
2. **高质量模拟信息**：CPU使用率、详细内存信息、进程列表
3. **可选增强功能**：通过扩展或桌面客户端获取完整系统信息
4. **透明的用户体验**：明确标识数据来源，让用户知道哪些是真实的

这种混合方案既保持了Web的便利性，又提供了丰富的系统监控体验！