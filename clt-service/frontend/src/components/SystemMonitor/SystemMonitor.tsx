import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import { SystemInfo, MockSystemData } from '../../services/SystemInfoService';

const MonitorContainer = styled.div`
  height: 100%;
  padding: 1vh;
  display: flex;
  flex-direction: column;
  gap: 1vh;
  overflow-y: auto;
`;

const MonitorSection = styled.div`
  background: rgba(${props => props.theme.colors.r}, ${props => props.theme.colors.g}, ${props => props.theme.colors.b}, 0.05);
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 0.2vh;
  padding: 1vh;
  
  h4 {
    color: ${props => props.theme.colors.primary};
    font-size: 1.2vh;
    margin-bottom: 0.5vh;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    text-shadow: 0 0 5px ${props => props.theme.colors.primary};
  }
`;

const MetricRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.3vh;
  font-size: 1vh;
  
  .label {
    color: ${props => props.theme.colors.primary};
    opacity: 0.8;
  }
  
  .value {
    color: ${props => props.theme.colors.primaryBright};
    font-weight: bold;
    
    &.success { color: ${props => props.theme.colors.success}; }
    &.warning { color: ${props => props.theme.colors.warning}; }
    &.error { color: ${props => props.theme.colors.error}; }
    &.info { color: ${props => props.theme.colors.info}; }
  }
`;

const ProgressBar = styled.div<{ value: number; max: number }>`
  width: 100%;
  height: 0.8vh;
  background: ${props => props.theme.colors.light_black};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 0.4vh;
  overflow: hidden;
  margin: 0.3vh 0;
  
  .fill {
    height: 100%;
    width: ${props => (props.value / props.max) * 100}%;
    background: linear-gradient(90deg, 
      ${props => props.theme.colors.primary}, 
      ${props => props.theme.colors.primaryBright}
    );
    transition: width 0.3s ease;
    box-shadow: 0 0 5px ${props => props.theme.colors.primary};
  }
`;

const ChartContainer = styled.div`
  width: 100%;
  height: 8vh;
  background: ${props => props.theme.colors.black};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 0.2vh;
  margin: 0.5vh 0;
  position: relative;
  overflow: hidden;
`;

const ProcessList = styled.div`
  max-height: 15vh;
  overflow-y: auto;
  font-size: 0.9vh;
  
  .process {
    display: grid;
    grid-template-columns: 1fr 2fr 1fr 1fr;
    gap: 0.5vh;
    padding: 0.2vh 0;
    border-bottom: 1px solid rgba(${props => props.theme.colors.r}, ${props => props.theme.colors.g}, ${props => props.theme.colors.b}, 0.1);
    
    .pid { color: ${props => props.theme.colors.info}; }
    .name { color: ${props => props.theme.colors.primary}; }
    .cpu { color: ${props => props.theme.colors.warning}; }
    .memory { color: ${props => props.theme.colors.success}; }
  }
  
  .header {
    font-weight: bold;
    color: ${props => props.theme.colors.primaryBright};
    border-bottom: 2px solid ${props => props.theme.colors.border};
    margin-bottom: 0.3vh;
  }
`;

const DataSourceIndicator = styled.div<{ type: 'real' | 'simulated' | 'unavailable' }>`
  display: inline-block;
  width: 0.8vh;
  height: 0.8vh;
  border-radius: 50%;
  margin-right: 0.5vh;
  background: ${props => {
    switch (props.type) {
      case 'real': return props.theme.colors.success;
      case 'simulated': return props.theme.colors.warning;
      case 'unavailable': return props.theme.colors.error;
      default: return props.theme.colors.grey;
    }
  }};
  box-shadow: 0 0 3px currentColor;
`;

interface SystemMonitorProps {
  systemInfo: (SystemInfo & { mock: MockSystemData }) | null;
}

const SystemMonitor: React.FC<SystemMonitorProps> = ({ systemInfo }) => {
  const cpuChartRef = useRef<HTMLCanvasElement>(null);
  const memoryChartRef = useRef<HTMLCanvasElement>(null);
  const networkChartRef = useRef<HTMLCanvasElement>(null);

  const cpuHistory = useRef<number[]>([]);
  const memoryHistory = useRef<number[]>([]);
  const networkHistory = useRef<{ upload: number; download: number }[]>([]);

  useEffect(() => {
    if (!systemInfo) return;

    // 更新历史数据
    cpuHistory.current.push(systemInfo.mock.cpu.usage);
    if (cpuHistory.current.length > 50) cpuHistory.current.shift();

    const memoryUsagePercent = (systemInfo.mock.memory.used / systemInfo.mock.memory.total) * 100;
    memoryHistory.current.push(memoryUsagePercent);
    if (memoryHistory.current.length > 50) memoryHistory.current.shift();

    networkHistory.current.push({
      upload: systemInfo.mock.network.upload,
      download: systemInfo.mock.network.download
    });
    if (networkHistory.current.length > 50) networkHistory.current.shift();

    // 绘制图表
    drawChart(cpuChartRef.current, cpuHistory.current, '#aacfd1');
    drawChart(memoryChartRef.current, memoryHistory.current, '#00ff00');
    drawNetworkChart(networkChartRef.current, networkHistory.current);
  }, [systemInfo]);

  const drawChart = (canvas: HTMLCanvasElement | null, data: number[], color: string) => {
    if (!canvas || data.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.shadowColor = color;
    ctx.shadowBlur = 5;

    const maxValue = Math.max(...data, 100);
    const stepX = canvas.width / (data.length - 1);

    ctx.beginPath();
    data.forEach((value, index) => {
      const x = index * stepX;
      const y = canvas.height - (value / maxValue) * canvas.height;
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();
  };

  const drawNetworkChart = (canvas: HTMLCanvasElement | null, data: { upload: number; download: number }[]) => {
    if (!canvas || data.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const maxValue = Math.max(...data.flatMap(d => [d.upload, d.download]), 100);
    const stepX = canvas.width / (data.length - 1);

    // Draw upload (red)
    ctx.strokeStyle = '#ff6b6b';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#ff6b6b';
    ctx.shadowBlur = 3;
    ctx.beginPath();
    data.forEach((value, index) => {
      const x = index * stepX;
      const y = canvas.height - (value.upload / maxValue) * canvas.height;
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();

    // Draw download (green)
    ctx.strokeStyle = '#51cf66';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#51cf66';
    ctx.shadowBlur = 3;
    ctx.beginPath();
    data.forEach((value, index) => {
      const x = index * stepX;
      const y = canvas.height - (value.download / maxValue) * canvas.height;
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();
  };

  const formatBytes = (bytes: number): string => {
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 B';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatPercent = (value: number): string => {
    return `${Math.round(value * 100) / 100}%`;
  };

  if (!systemInfo) {
    return (
      <MonitorContainer>
        <MonitorSection>
          <h4>System Monitor</h4>
          <div style={{ textAlign: 'center', color: '#666', padding: '2vh' }}>
            Loading system information...
          </div>
        </MonitorSection>
      </MonitorContainer>
    );
  }

  return (
    <MonitorContainer>
      {/* CPU Monitor */}
      <MonitorSection>
        <h4>
          <DataSourceIndicator type="simulated" />
          CPU Usage
        </h4>
        <MetricRow>
          <span className="label">Usage:</span>
          <span className="value">{formatPercent(systemInfo.mock.cpu.usage)}</span>
        </MetricRow>
        <ProgressBar value={systemInfo.mock.cpu.usage} max={100}>
          <div className="fill" />
        </ProgressBar>
        <MetricRow>
          <span className="label">Cores:</span>
          <span className="value info">{systemInfo.hardware.cpuCores}</span>
        </MetricRow>
        <MetricRow>
          <span className="label">Temperature:</span>
          <span className="value warning">{Math.round(systemInfo.mock.cpu.temperature)}°C</span>
        </MetricRow>
        <ChartContainer>
          <canvas ref={cpuChartRef} style={{ width: '100%', height: '100%' }} />
        </ChartContainer>
      </MonitorSection>

      {/* Memory Monitor */}
      <MonitorSection>
        <h4>
          <DataSourceIndicator type="simulated" />
          Memory Usage
        </h4>
        <MetricRow>
          <span className="label">Used:</span>
          <span className="value">{formatBytes(systemInfo.mock.memory.used)}</span>
        </MetricRow>
        <MetricRow>
          <span className="label">Total:</span>
          <span className="value">{formatBytes(systemInfo.mock.memory.total)}</span>
        </MetricRow>
        <ProgressBar value={systemInfo.mock.memory.used} max={systemInfo.mock.memory.total}>
          <div className="fill" />
        </ProgressBar>
        <MetricRow>
          <span className="label">Cached:</span>
          <span className="value info">{formatBytes(systemInfo.mock.memory.cached)}</span>
        </MetricRow>
        <ChartContainer>
          <canvas ref={memoryChartRef} style={{ width: '100%', height: '100%' }} />
        </ChartContainer>
      </MonitorSection>

      {/* Network Monitor */}
      <MonitorSection>
        <h4>
          <DataSourceIndicator type="real" />
          Network Status
        </h4>
        <MetricRow>
          <span className="label">Status:</span>
          <span className={`value ${systemInfo.network.onLine ? 'success' : 'error'}`}>
            {systemInfo.network.onLine ? 'ONLINE' : 'OFFLINE'}
          </span>
        </MetricRow>
        <MetricRow>
          <span className="label">Type:</span>
          <span className="value info">{systemInfo.network.effectiveType || 'Unknown'}</span>
        </MetricRow>
        <MetricRow>
          <span className="label">Upload:</span>
          <span className="value warning">{Math.round(systemInfo.mock.network.upload)} KB/s</span>
        </MetricRow>
        <MetricRow>
          <span className="label">Download:</span>
          <span className="value success">{Math.round(systemInfo.mock.network.download)} KB/s</span>
        </MetricRow>
        <ChartContainer>
          <canvas ref={networkChartRef} style={{ width: '100%', height: '100%' }} />
        </ChartContainer>
      </MonitorSection>

      {/* Browser Info */}
      <MonitorSection>
        <h4>
          <DataSourceIndicator type="real" />
          Browser Info
        </h4>
        <MetricRow>
          <span className="label">Browser:</span>
          <span className="value">{systemInfo.browser.name} {systemInfo.browser.version}</span>
        </MetricRow>
        <MetricRow>
          <span className="label">Platform:</span>
          <span className="value">{systemInfo.browser.platform}</span>
        </MetricRow>
        <MetricRow>
          <span className="label">Language:</span>
          <span className="value">{systemInfo.browser.language}</span>
        </MetricRow>
      </MonitorSection>

      {/* Process List */}
      <MonitorSection>
        <h4>
          <DataSourceIndicator type="simulated" />
          Processes
        </h4>
        <ProcessList>
          <div className="process header">
            <div className="pid">PID</div>
            <div className="name">Name</div>
            <div className="cpu">CPU%</div>
            <div className="memory">MEM</div>
          </div>
          {systemInfo.mock.cpu.processes.slice(0, 8).map((process) => (
            <div key={process.pid} className="process">
              <div className="pid">{process.pid}</div>
              <div className="name">{process.name}</div>
              <div className="cpu">{formatPercent(process.cpu)}</div>
              <div className="memory">{Math.round(process.memory)}MB</div>
            </div>
          ))}
        </ProcessList>
      </MonitorSection>
    </MonitorContainer>
  );
};

export default SystemMonitor;