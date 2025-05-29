import React, { useEffect, useState } from 'react';
import styled, { ThemeProvider, createGlobalStyle } from 'styled-components';
import { systemInfoService, SystemInfo, MockSystemData } from './services/SystemInfoService';
import Terminal from './components/Terminal/Terminal';
import SystemMonitor from './components/SystemMonitor/SystemMonitor';
import SocialPanel from './components/Social/SocialPanel';
import StatusBar from './components/StatusBar/StatusBar';
import { tronTheme } from './assets/themes/tron';

const GlobalStyle = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: 'Fira Mono', 'Courier New', monospace;
    background: linear-gradient(90deg, ${props => props.theme.colors.light_black} 1.85vh, transparent 1%) center,
                linear-gradient(${props => props.theme.colors.light_black} 1.85vh, transparent 1%) center,
                ${props => props.theme.colors.grey};
    background-size: 2.04vh 2.04vh;
    color: ${props => props.theme.colors.primary};
    overflow: hidden;
    height: 100vh;
    width: 100vw;
  }

  ::-webkit-scrollbar {
    width: 8px;
  }

  ::-webkit-scrollbar-track {
    background: ${props => props.theme.colors.black};
  }

  ::-webkit-scrollbar-thumb {
    background: ${props => props.theme.colors.primary};
    border-radius: 4px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: ${props => props.theme.colors.primaryBright};
  }
`;

const AppContainer = styled.div`
  display: grid;
  grid-template-columns: 20% 60% 20%;
  grid-template-rows: 1fr 5%;
  height: 100vh;
  width: 100vw;
  gap: 1vh;
  padding: 1vh;
`;

const MainContent = styled.div`
  grid-column: 2;
  grid-row: 1;
  display: flex;
  flex-direction: column;
  background: rgba(5, 8, 13, 0.9);
  border: 0.18vh solid rgba(${props => props.theme.colors.r}, ${props => props.theme.colors.g}, ${props => props.theme.colors.b}, 0.5);
  border-radius: 0.278vh;
  backdrop-filter: blur(10px);
  overflow: hidden;
`;

const LeftPanel = styled.div`
  grid-column: 1;
  grid-row: 1;
  background: rgba(5, 8, 13, 0.9);
  border: 0.18vh solid rgba(${props => props.theme.colors.r}, ${props => props.theme.colors.g}, ${props => props.theme.colors.b}, 0.5);
  border-radius: 0.278vh;
  backdrop-filter: blur(10px);
  overflow: hidden;
`;

const RightPanel = styled.div`
  grid-column: 3;
  grid-row: 1;
  background: rgba(5, 8, 13, 0.9);
  border: 0.18vh solid rgba(${props => props.theme.colors.r}, ${props => props.theme.colors.g}, ${props => props.theme.colors.b}, 0.5);
  border-radius: 0.278vh;
  backdrop-filter: blur(10px);
  overflow: hidden;
`;

const StatusBarContainer = styled.div`
  grid-column: 1 / -1;
  grid-row: 2;
  background: rgba(5, 8, 13, 0.9);
  border: 0.18vh solid rgba(${props => props.theme.colors.r}, ${props => props.theme.colors.g}, ${props => props.theme.colors.b}, 0.5);
  border-radius: 0.278vh;
  backdrop-filter: blur(10px);
`;

const LoadingScreen = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: ${props => props.theme.colors.black};
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  
  h1 {
    font-size: 4vh;
    margin-bottom: 2vh;
    color: ${props => props.theme.colors.primary};
    text-shadow: 0 0 10px ${props => props.theme.colors.primary};
  }
  
  .loading-bar {
    width: 50vw;
    height: 0.5vh;
    background: ${props => props.theme.colors.light_black};
    border: 0.1vh solid ${props => props.theme.colors.primary};
    border-radius: 0.25vh;
    overflow: hidden;
    
    .progress {
      height: 100%;
      background: linear-gradient(90deg, 
        ${props => props.theme.colors.primary}, 
        ${props => props.theme.colors.primaryBright}
      );
      width: ${props => props.progress}%;
      transition: width 0.3s ease;
      box-shadow: 0 0 10px ${props => props.theme.colors.primary};
    }
  }
  
  .status {
    margin-top: 2vh;
    font-size: 1.5vh;
    color: ${props => props.theme.colors.primary};
    opacity: 0.8;
  }
`;

interface AppProps {}

const App: React.FC<AppProps> = () => {
  const [systemInfo, setSystemInfo] = useState<(SystemInfo & { mock: MockSystemData }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingStatus, setLoadingStatus] = useState('Initializing CLT Service...');

  useEffect(() => {
    // 模拟启动序列
    const bootSequence = async () => {
      const steps = [
        { progress: 10, status: 'Loading system modules...' },
        { progress: 25, status: 'Initializing terminal interface...' },
        { progress: 40, status: 'Connecting to system APIs...' },
        { progress: 60, status: 'Gathering system information...' },
        { progress: 80, status: 'Starting real-time monitoring...' },
        { progress: 95, status: 'Finalizing setup...' },
        { progress: 100, status: 'CLT Service ready!' }
      ];

      for (const step of steps) {
        setLoadingProgress(step.progress);
        setLoadingStatus(step.status);
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // 获取初始系统信息
      try {
        const info = await systemInfoService.getSystemInfo();
        setSystemInfo(info);
      } catch (error) {
        console.error('Failed to get system info:', error);
      }

      setTimeout(() => setLoading(false), 500);
    };

    bootSequence();

    // 订阅系统信息更新
    const unsubscribe = systemInfoService.subscribe((info) => {
      setSystemInfo(info);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <ThemeProvider theme={tronTheme}>
        <GlobalStyle />
        <LoadingScreen progress={loadingProgress}>
          <h1>CLT SERVICE</h1>
          <div className="loading-bar">
            <div className="progress" />
          </div>
          <div className="status">{loadingStatus}</div>
        </LoadingScreen>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={tronTheme}>
      <GlobalStyle />
      <AppContainer>
        <LeftPanel>
          <SystemMonitor systemInfo={systemInfo} />
        </LeftPanel>
        
        <MainContent>
          <Terminal />
        </MainContent>
        
        <RightPanel>
          <SocialPanel />
        </RightPanel>
        
        <StatusBarContainer>
          <StatusBar systemInfo={systemInfo} />
        </StatusBarContainer>
      </AppContainer>
    </ThemeProvider>
  );
};

export default App;