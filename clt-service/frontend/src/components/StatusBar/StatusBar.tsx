import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { SystemInfo, MockSystemData } from '../../services/SystemInfoService';

const StatusContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 2vh;
  height: 100%;
  background: rgba(${props => props.theme.colors.r}, ${props => props.theme.colors.g}, ${props => props.theme.colors.b}, 0.05);
  font-size: 1.2vh;
`;

const StatusSection = styled.div`
  display: flex;
  align-items: center;
  gap: 2vh;
`;

const StatusItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5vh;
  color: ${props => props.theme.colors.primary};
  
  .label {
    opacity: 0.8;
  }
  
  .value {
    font-weight: bold;
    color: ${props => props.theme.colors.primaryBright};
    
    &.success { color: ${props => props.theme.colors.success}; }
    &.warning { color: ${props => props.theme.colors.warning}; }
    &.error { color: ${props => props.theme.colors.error}; }
    &.info { color: ${props => props.theme.colors.info}; }
  }
  
  .indicator {
    width: 0.8vh;
    height: 0.8vh;
    border-radius: 50%;
    background: ${props => props.theme.colors.success};
    box-shadow: 0 0 3px ${props => props.theme.colors.success};
    animation: pulse 2s infinite;
    
    &.warning {
      background: ${props => props.theme.colors.warning};
      box-shadow: 0 0 3px ${props => props.theme.colors.warning};
    }
    
    &.error {
      background: ${props => props.theme.colors.error};
      box-shadow: 0 0 3px ${props => props.theme.colors.error};
    }
  }
  
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
`;

const ThemeSelector = styled.select`
  background: rgba(${props => props.theme.colors.r}, ${props => props.theme.colors.g}, ${props => props.theme.colors.b}, 0.2);
  border: 1px solid ${props => props.theme.colors.border};
  color: ${props => props.theme.colors.primary};
  padding: 0.3vh 0.5vh;
  border-radius: 0.2vh;
  font-size: 1vh;
  cursor: pointer;
  
  option {
    background: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.primary};
  }
  
  &:focus {
    outline: none;
    box-shadow: 0 0 5px ${props => props.theme.colors.primary};
  }
`;

const SystemStats = styled.div`
  display: flex;
  align-items: center;
  gap: 1vh;
  font-size: 1vh;
  
  .stat {
    display: flex;
    align-items: center;
    gap: 0.3vh;
    
    .icon {
      width: 1vh;
      height: 1vh;
      background: ${props => props.theme.colors.primary};
      border-radius: 0.1vh;
    }
    
    .cpu { background: ${props => props.theme.colors.warning}; }
    .memory { background: ${props => props.theme.colors.success}; }
    .network { background: ${props => props.theme.colors.info}; }
  }
`;

interface StatusBarProps {
  systemInfo: (SystemInfo & { mock: MockSystemData }) | null;
}

const StatusBar: React.FC<StatusBarProps> = ({ systemInfo }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      setUptime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('en-US', { 
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatUptime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getConnectionStatus = () => {
    if (!systemInfo) return { status: 'CONNECTING', class: 'warning' };
    return systemInfo.network.onLine 
      ? { status: 'ONLINE', class: 'success' }
      : { status: 'OFFLINE', class: 'error' };
  };

  const connectionStatus = getConnectionStatus();

  return (
    <StatusContainer>
      {/* Left Section - User and Connection */}
      <StatusSection>
        <StatusItem>
          <div className={`indicator ${connectionStatus.class}`} />
          <span className="label">Status:</span>
          <span className={`value ${connectionStatus.class}`}>{connectionStatus.status}</span>
        </StatusItem>
        
        <StatusItem>
          <span className="label">User:</span>
          <span className="value info">guest@clt-service</span>
        </StatusItem>
        
        <StatusItem>
          <span className="label">Session:</span>
          <span className="value">{formatUptime(uptime)}</span>
        </StatusItem>
      </StatusSection>

      {/* Center Section - System Stats */}
      <StatusSection>
        {systemInfo && (
          <SystemStats>
            <div className="stat">
              <div className="icon cpu" />
              <span>CPU: {Math.round(systemInfo.mock.cpu.usage)}%</span>
            </div>
            <div className="stat">
              <div className="icon memory" />
              <span>MEM: {Math.round((systemInfo.mock.memory.used / systemInfo.mock.memory.total) * 100)}%</span>
            </div>
            <div className="stat">
              <div className="icon network" />
              <span>NET: {Math.round(systemInfo.mock.network.download)}KB/s</span>
            </div>
          </SystemStats>
        )}
      </StatusSection>

      {/* Right Section - Time and Theme */}
      <StatusSection>
        <StatusItem>
          <span className="label">Local Time:</span>
          <span className="value info">{formatTime(currentTime)}</span>
        </StatusItem>
        
        <StatusItem>
          <span className="label">Theme:</span>
          <ThemeSelector defaultValue="tron">
            <option value="tron">TRON</option>
            <option value="blade">Blade Runner</option>
            <option value="matrix">Matrix</option>
            <option value="cyberpunk">Cyberpunk</option>
            <option value="neon">Neon</option>
            <option value="terminal">Terminal</option>
          </ThemeSelector>
        </StatusItem>
        
        <StatusItem>
          <span className="label">Version:</span>
          <span className="value">v1.0.0</span>
        </StatusItem>
      </StatusSection>
    </StatusContainer>
  );
};

export default StatusBar;