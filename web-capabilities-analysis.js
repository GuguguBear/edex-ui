// CLT Service - 浏览器环境下可获取的系统信息分析

class BrowserSystemInfo {
    constructor() {
        this.capabilities = {
            // ✅ 完全可获取
            fullyAvailable: [
                'browser_info',
                'screen_resolution', 
                'timezone',
                'language',
                'network_status',
                'geolocation', // 需要用户授权
                'page_performance'
            ],
            
            // ⚠️ 部分可获取
            partiallyAvailable: [
                'memory_info', // 有限的内存信息
                'cpu_cores', // 逻辑核心数
                'device_memory', // 设备内存（部分浏览器）
                'connection_info', // 网络连接类型
                'battery_status' // 部分浏览器支持
            ],
            
            // ❌ 无法获取（安全限制）
            notAvailable: [
                'detailed_cpu_usage',
                'detailed_memory_usage', 
                'process_list',
                'file_system_access',
                'installed_software',
                'system_services'
            ]
        };
    }

    // 获取浏览器和系统基本信息
    async getBrowserInfo() {
        return {
            userAgent: navigator.userAgent,
            platform: navigator.platform,
            language: navigator.language,
            languages: navigator.languages,
            cookieEnabled: navigator.cookieEnabled,
            onLine: navigator.onLine,
            vendor: navigator.vendor,
            vendorSub: navigator.vendorSub,
            product: navigator.product,
            productSub: navigator.productSub
        };
    }

    // 获取屏幕信息
    getScreenInfo() {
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

    // 获取性能信息
    getPerformanceInfo() {
        const memory = (performance as any).memory;
        return {
            // 页面性能
            navigation: performance.getEntriesByType('navigation')[0],
            
            // 内存信息（Chrome支持）
            memory: memory ? {
                usedJSHeapSize: memory.usedJSHeapSize,
                totalJSHeapSize: memory.totalJSHeapSize,
                jsHeapSizeLimit: memory.jsHeapSizeLimit
            } : null,
            
            // 时间信息
            timeOrigin: performance.timeOrigin,
            now: performance.now()
        };
    }

    // 获取硬件信息（有限）
    async getHardwareInfo() {
        const info = {
            // CPU核心数
            hardwareConcurrency: navigator.hardwareConcurrency || 'Unknown',
            
            // 设备内存（部分浏览器支持）
            deviceMemory: (navigator as any).deviceMemory || 'Unknown',
            
            // 网络连接信息
            connection: (navigator as any).connection || null
        };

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
                info.battery = 'Not available';
            }
        }

        return info;
    }

    // 获取网络信息
    async getNetworkInfo() {
        const info = {
            onLine: navigator.onLine,
            connection: (navigator as any).connection,
            effectiveType: (navigator as any).connection?.effectiveType,
            downlink: (navigator as any).connection?.downlink,
            rtt: (navigator as any).connection?.rtt
        };

        // 通过WebRTC获取本地IP（需要用户授权）
        try {
            const localIP = await this.getLocalIP();
            info.localIP = localIP;
        } catch (e) {
            info.localIP = 'Permission denied';
        }

        return info;
    }

    // 通过WebRTC获取本地IP
    getLocalIP() {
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

    // 获取地理位置（需要用户授权）
    getGeolocation() {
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
                        altitude: position.coords.altitude,
                        heading: position.coords.heading,
                        speed: position.coords.speed,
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

    // 模拟系统监控数据（用于演示效果）
    generateMockSystemData() {
        return {
            cpu: {
                usage: Math.random() * 100,
                cores: navigator.hardwareConcurrency || 4,
                temperature: 45 + Math.random() * 20 // 模拟温度
            },
            memory: {
                total: (navigator as any).deviceMemory ? 
                       (navigator as any).deviceMemory * 1024 * 1024 * 1024 : 
                       8 * 1024 * 1024 * 1024, // 默认8GB
                used: Math.random() * 0.7 * 8 * 1024 * 1024 * 1024,
                available: 8 * 1024 * 1024 * 1024 - Math.random() * 0.7 * 8 * 1024 * 1024 * 1024
            },
            disk: {
                // 无法获取真实磁盘信息，使用模拟数据
                total: 500 * 1024 * 1024 * 1024, // 500GB
                used: Math.random() * 0.6 * 500 * 1024 * 1024 * 1024,
                available: 500 * 1024 * 1024 * 1024 - Math.random() * 0.6 * 500 * 1024 * 1024 * 1024
            },
            network: {
                upload: Math.random() * 100, // KB/s
                download: Math.random() * 1000, // KB/s
                ping: 20 + Math.random() * 50 // ms
            }
        };
    }

    // 综合获取所有可用信息
    async getAllAvailableInfo() {
        try {
            const [
                browserInfo,
                screenInfo,
                performanceInfo,
                hardwareInfo,
                networkInfo
            ] = await Promise.all([
                this.getBrowserInfo(),
                this.getScreenInfo(),
                this.getPerformanceInfo(),
                this.getHardwareInfo(),
                this.getNetworkInfo()
            ]);

            let geolocation = null;
            try {
                geolocation = await this.getGeolocation();
            } catch (e) {
                geolocation = { error: e };
            }

            return {
                browser: browserInfo,
                screen: screenInfo,
                performance: performanceInfo,
                hardware: hardwareInfo,
                network: networkInfo,
                geolocation,
                mockSystem: this.generateMockSystemData(),
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            console.error('Error gathering system info:', error);
            throw error;
        }
    }
}

// 使用示例
const systemInfo = new BrowserSystemInfo();

// 在控制台中测试
console.log('=== CLT Service - Browser System Info ===');
systemInfo.getAllAvailableInfo().then(info => {
    console.log('Complete system information:', info);
}).catch(error => {
    console.error('Failed to gather system info:', error);
});

export default BrowserSystemInfo;