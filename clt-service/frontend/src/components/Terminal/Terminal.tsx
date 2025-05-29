import React, { useEffect, useRef, useState } from 'react';
import { Terminal as XTerm } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import { WebLinksAddon } from 'xterm-addon-web-links';
import styled from 'styled-components';
import 'xterm/css/xterm.css';

const TerminalContainer = styled.div`
  flex: 1;
  padding: 1vh;
  display: flex;
  flex-direction: column;
  background: ${props => props.theme.colors.background};
`;

const TerminalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5vh 1vh;
  background: rgba(${props => props.theme.colors.r}, ${props => props.theme.colors.g}, ${props => props.theme.colors.b}, 0.1);
  border-bottom: 1px solid ${props => props.theme.colors.border};
  margin-bottom: 1vh;
  
  h3 {
    color: ${props => props.theme.colors.primary};
    font-size: 1.4vh;
    font-weight: normal;
  }
  
  .tabs {
    display: flex;
    gap: 1vh;
    
    .tab {
      padding: 0.3vh 1vh;
      background: rgba(${props => props.theme.colors.r}, ${props => props.theme.colors.g}, ${props => props.theme.colors.b}, 0.2);
      border: 1px solid ${props => props.theme.colors.border};
      color: ${props => props.theme.colors.primary};
      cursor: pointer;
      font-size: 1.2vh;
      
      &.active {
        background: rgba(${props => props.theme.colors.r}, ${props => props.theme.colors.g}, ${props => props.theme.colors.b}, 0.4);
        box-shadow: 0 0 5px ${props => props.theme.colors.primary};
      }
      
      &:hover {
        background: rgba(${props => props.theme.colors.r}, ${props => props.theme.colors.g}, ${props => props.theme.colors.b}, 0.3);
      }
    }
  }
`;

const TerminalWrapper = styled.div`
  flex: 1;
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: 0.2vh;
  overflow: hidden;
  
  .xterm {
    padding: 1vh;
  }
  
  .xterm-viewport {
    background: transparent !important;
  }
  
  .xterm-screen {
    background: transparent !important;
  }
`;

interface TerminalProps {}

const Terminal: React.FC<TerminalProps> = () => {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const [activeTab, setActiveTab] = useState('main');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [currentInput, setCurrentInput] = useState('');

  useEffect(() => {
    if (!terminalRef.current) return;

    // 创建终端实例
    const terminal = new XTerm({
      theme: {
        background: '#05080d',
        foreground: '#aacfd1',
        cursor: '#aacfd1',
        cursorAccent: '#aacfd1',
        selection: 'rgba(170,207,209,0.3)',
        black: '#000000',
        red: '#ff0000',
        green: '#00ff00',
        yellow: '#ffff00',
        blue: '#0000ff',
        magenta: '#ff00ff',
        cyan: '#00ffff',
        white: '#ffffff',
        brightBlack: '#808080',
        brightRed: '#ff8080',
        brightGreen: '#80ff80',
        brightYellow: '#ffff80',
        brightBlue: '#8080ff',
        brightMagenta: '#ff80ff',
        brightCyan: '#80ffff',
        brightWhite: '#ffffff'
      },
      fontFamily: 'Fira Mono, monospace',
      fontSize: 14,
      lineHeight: 1.2,
      cursorBlink: true,
      cursorStyle: 'block',
      scrollback: 1000,
      tabStopWidth: 4
    });

    // 添加插件
    const fitAddon = new FitAddon();
    const webLinksAddon = new WebLinksAddon();
    
    terminal.loadAddon(fitAddon);
    terminal.loadAddon(webLinksAddon);

    // 打开终端
    terminal.open(terminalRef.current);
    fitAddon.fit();

    // 保存引用
    xtermRef.current = terminal;
    fitAddonRef.current = fitAddon;

    // 显示欢迎信息
    showWelcomeMessage(terminal);

    // 显示提示符
    showPrompt(terminal);

    // 处理用户输入
    let currentLine = '';
    terminal.onData((data) => {
      const code = data.charCodeAt(0);
      
      if (code === 13) { // Enter
        terminal.writeln('');
        if (currentLine.trim()) {
          handleCommand(terminal, currentLine.trim());
          setCommandHistory(prev => [...prev, currentLine.trim()]);
          setHistoryIndex(-1);
        }
        currentLine = '';
        showPrompt(terminal);
      } else if (code === 127) { // Backspace
        if (currentLine.length > 0) {
          currentLine = currentLine.slice(0, -1);
          terminal.write('\b \b');
        }
      } else if (code === 27) { // Escape sequences (arrow keys)
        // Handle arrow keys for command history
        if (data === '\x1b[A') { // Up arrow
          if (historyIndex < commandHistory.length - 1) {
            const newIndex = historyIndex + 1;
            setHistoryIndex(newIndex);
            const command = commandHistory[commandHistory.length - 1 - newIndex];
            if (command) {
              // Clear current line
              terminal.write('\r\x1b[K');
              showPrompt(terminal);
              terminal.write(command);
              currentLine = command;
            }
          }
        } else if (data === '\x1b[B') { // Down arrow
          if (historyIndex > 0) {
            const newIndex = historyIndex - 1;
            setHistoryIndex(newIndex);
            const command = commandHistory[commandHistory.length - 1 - newIndex];
            if (command) {
              // Clear current line
              terminal.write('\r\x1b[K');
              showPrompt(terminal);
              terminal.write(command);
              currentLine = command;
            }
          } else if (historyIndex === 0) {
            setHistoryIndex(-1);
            // Clear current line
            terminal.write('\r\x1b[K');
            showPrompt(terminal);
            currentLine = '';
          }
        }
      } else if (code >= 32) { // Printable characters
        currentLine += data;
        terminal.write(data);
      }
    });

    // 处理窗口大小变化
    const handleResize = () => {
      fitAddon.fit();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      terminal.dispose();
    };
  }, [commandHistory, historyIndex]);

  const showWelcomeMessage = (terminal: XTerm) => {
    const welcome = `
╔══════════════════════════════════════════════════════════════╗
║                     CLT SERVICE v1.0.0                      ║
║                Command Line Terminal Service                 ║
║                                                              ║
║  Welcome to the future of terminal-based social networking  ║
╚══════════════════════════════════════════════════════════════╝

System Status: \x1b[32mONLINE\x1b[0m
Network: \x1b[32mCONNECTED\x1b[0m
User: \x1b[36mGuest\x1b[0m

Available commands:
  \x1b[33mregister\x1b[0m    - Create new account
  \x1b[33mlogin\x1b[0m       - Access your account  
  \x1b[33mchat\x1b[0m        - Enter chat rooms
  \x1b[33mforum\x1b[0m       - Browse forum boards
  \x1b[33msysinfo\x1b[0m     - Display system information
  \x1b[33mhelp\x1b[0m        - Show command help
  \x1b[33mclear\x1b[0m       - Clear terminal
  \x1b[33mexit\x1b[0m        - Exit CLT Service

Type '\x1b[33mhelp <command>\x1b[0m' for detailed information.

`;
    terminal.writeln(welcome);
  };

  const showPrompt = (terminal: XTerm) => {
    terminal.write('\x1b[36mguest\x1b[0m@\x1b[32mclt-service\x1b[0m:\x1b[34m~\x1b[0m$ ');
  };

  const handleCommand = (terminal: XTerm, command: string) => {
    const [cmd, ...args] = command.split(' ');
    
    switch (cmd.toLowerCase()) {
      case 'help':
        showHelp(terminal, args[0]);
        break;
      case 'clear':
        terminal.clear();
        break;
      case 'sysinfo':
        showSystemInfo(terminal);
        break;
      case 'register':
        showRegisterForm(terminal);
        break;
      case 'login':
        showLoginForm(terminal);
        break;
      case 'chat':
        showChatRooms(terminal);
        break;
      case 'forum':
        showForumBoards(terminal);
        break;
      case 'exit':
        terminal.writeln('\x1b[31mGoodbye! Disconnecting from CLT Service...\x1b[0m');
        setTimeout(() => {
          terminal.writeln('\x1b[90mConnection closed.\x1b[0m');
        }, 1000);
        break;
      default:
        terminal.writeln(`\x1b[31mCommand not found: ${cmd}\x1b[0m`);
        terminal.writeln(`Type '\x1b[33mhelp\x1b[0m' for available commands.`);
    }
  };

  const showHelp = (terminal: XTerm, command?: string) => {
    if (command) {
      // Show specific command help
      const helpText = getCommandHelp(command);
      terminal.writeln(helpText);
    } else {
      // Show general help
      const help = `
\x1b[33mCLT Service Commands:\x1b[0m

\x1b[36mAccount Management:\x1b[0m
  register --username=<name> --email=<email> --password=<pass>
  login --username=<name> --password=<pass>
  logout
  profile --edit

\x1b[36mSocial Features:\x1b[0m
  chat --join=<room>          Join a chat room
  chat --list                 List available rooms
  chat --private=<user>       Start private chat
  forum --list-boards         List forum boards
  forum --board=<name>        View board posts

\x1b[36mSystem Commands:\x1b[0m
  sysinfo                     Show system information
  clear                       Clear terminal
  help [command]              Show help
  exit                        Exit CLT Service

\x1b[36mExamples:\x1b[0m
  register --username=john --email=john@example.com --password=secret123
  chat --join=general
  forum --board=tech-talk
`;
      terminal.writeln(help);
    }
  };

  const getCommandHelp = (command: string): string => {
    const helpTexts: { [key: string]: string } = {
      register: `
\x1b[33mregister\x1b[0m - Create a new user account

Usage: register --username=<name> --email=<email> --password=<pass>

Options:
  --username=<name>    Your desired username (3-20 characters)
  --email=<email>      Your email address
  --password=<pass>    Your password (minimum 8 characters)

Example:
  register --username=alice --email=alice@example.com --password=mypassword123
`,
      login: `
\x1b[33mlogin\x1b[0m - Access your account

Usage: login --username=<name> --password=<pass>

Options:
  --username=<name>    Your username
  --password=<pass>    Your password

Example:
  login --username=alice --password=mypassword123
`,
      chat: `
\x1b[33mchat\x1b[0m - Chat room functionality

Usage: 
  chat --join=<room>          Join a chat room
  chat --list                 List available rooms
  chat --private=<user>       Start private chat
  chat --leave                Leave current room

Examples:
  chat --list
  chat --join=general
  chat --private=alice
`,
      sysinfo: `
\x1b[33msysinfo\x1b[0m - Display system information

Shows detailed information about your system including:
- Browser and platform details
- Hardware specifications
- Network status
- Performance metrics
- Real-time system monitoring data

Usage: sysinfo
`
    };

    return helpTexts[command] || `\x1b[31mNo help available for command: ${command}\x1b[0m`;
  };

  const showSystemInfo = (terminal: XTerm) => {
    terminal.writeln(`
\x1b[33m╔══════════════════════════════════════════════════════════════╗\x1b[0m
\x1b[33m║                      SYSTEM INFORMATION                      ║\x1b[0m
\x1b[33m╚══════════════════════════════════════════════════════════════╝\x1b[0m

\x1b[36mBrowser Information:\x1b[0m
  Platform: ${navigator.platform}
  User Agent: ${navigator.userAgent.substring(0, 60)}...
  Language: ${navigator.language}
  Online: \x1b[32m${navigator.onLine ? 'YES' : 'NO'}\x1b[0m

\x1b[36mHardware Information:\x1b[0m
  CPU Cores: ${navigator.hardwareConcurrency || 'Unknown'}
  Device Memory: ${(navigator as any).deviceMemory || 'Unknown'} GB
  Screen Resolution: ${screen.width}x${screen.height}
  Color Depth: ${screen.colorDepth} bits

\x1b[36mNetwork Information:\x1b[0m
  Connection Type: ${(navigator as any).connection?.effectiveType || 'Unknown'}
  Downlink: ${(navigator as any).connection?.downlink || 'Unknown'} Mbps
  RTT: ${(navigator as any).connection?.rtt || 'Unknown'} ms

\x1b[90mNote: Some information may be simulated for demonstration purposes.\x1b[0m
`);
  };

  const showRegisterForm = (terminal: XTerm) => {
    terminal.writeln(`
\x1b[33m╔══════════════════════════════════════════════════════════════╗\x1b[0m
\x1b[33m║                      USER REGISTRATION                       ║\x1b[0m
\x1b[33m╚══════════════════════════════════════════════════════════════╝\x1b[0m

To register a new account, use the following format:

\x1b[36mregister --username=<your_username> --email=<your_email> --password=<your_password>\x1b[0m

Requirements:
- Username: 3-20 characters, alphanumeric and underscores only
- Email: Valid email address
- Password: Minimum 8 characters

Example:
\x1b[32mregister --username=alice --email=alice@example.com --password=mypassword123\x1b[0m
`);
  };

  const showLoginForm = (terminal: XTerm) => {
    terminal.writeln(`
\x1b[33m╔══════════════════════════════════════════════════════════════╗\x1b[0m
\x1b[33m║                         USER LOGIN                           ║\x1b[0m
\x1b[33m╚══════════════════════════════════════════════════════════════╝\x1b[0m

To login to your account, use the following format:

\x1b[36mlogin --username=<your_username> --password=<your_password>\x1b[0m

Example:
\x1b[32mlogin --username=alice --password=mypassword123\x1b[0m

Don't have an account? Type '\x1b[33mregister\x1b[0m' to create one.
`);
  };

  const showChatRooms = (terminal: XTerm) => {
    terminal.writeln(`
\x1b[33m╔══════════════════════════════════════════════════════════════╗\x1b[0m
\x1b[33m║                        CHAT ROOMS                            ║\x1b[0m
\x1b[33m╚══════════════════════════════════════════════════════════════╝\x1b[0m

Available chat rooms:

\x1b[36m01.\x1b[0m \x1b[32mgeneral\x1b[0m          Users: 42    Topic: General discussion
\x1b[36m02.\x1b[0m \x1b[32mtech-talk\x1b[0m        Users: 18    Topic: Technology discussions
\x1b[36m03.\x1b[0m \x1b[32mgaming\x1b[0m           Users: 31    Topic: Gaming and esports
\x1b[36m04.\x1b[0m \x1b[32mrandom\x1b[0m           Users: 25    Topic: Random conversations
\x1b[36m05.\x1b[0m \x1b[32mhelp\x1b[0m             Users: 8     Topic: Help and support

Commands:
  \x1b[33mchat --join=<room_name>\x1b[0m    Join a chat room
  \x1b[33mchat --private=<username>\x1b[0m  Start private chat

Example:
  \x1b[32mchat --join=general\x1b[0m
`);
  };

  const showForumBoards = (terminal: XTerm) => {
    terminal.writeln(`
\x1b[33m╔══════════════════════════════════════════════════════════════╗\x1b[0m
\x1b[33m║                       FORUM BOARDS                           ║\x1b[0m
\x1b[33m╚══════════════════════════════════════════════════════════════╝\x1b[0m

Available forum boards:

\x1b[36m01.\x1b[0m \x1b[32mAnnouncements\x1b[0m     Posts: 15    Latest: System updates
\x1b[36m02.\x1b[0m \x1b[32mGeneral Discussion\x1b[0m Posts: 234   Latest: Welcome newcomers!
\x1b[36m03.\x1b[0m \x1b[32mTechnical Support\x1b[0m  Posts: 89    Latest: Login issues
\x1b[36m04.\x1b[0m \x1b[32mFeature Requests\x1b[0m   Posts: 67    Latest: Dark mode theme
\x1b[36m05.\x1b[0m \x1b[32mOff Topic\x1b[0m          Posts: 156   Latest: What's for lunch?

Commands:
  \x1b[33mforum --board=<board_name>\x1b[0m     View board posts
  \x1b[33mforum --post --title="..." --content="..."\x1b[0m  Create new post

Example:
  \x1b[32mforum --board="General Discussion"\x1b[0m
`);
  };

  return (
    <TerminalContainer>
      <TerminalHeader>
        <h3>CLT Service Terminal</h3>
        <div className="tabs">
          <div 
            className={`tab ${activeTab === 'main' ? 'active' : ''}`}
            onClick={() => setActiveTab('main')}
          >
            Main
          </div>
          <div 
            className={`tab ${activeTab === 'chat' ? 'active' : ''}`}
            onClick={() => setActiveTab('chat')}
          >
            Chat
          </div>
          <div 
            className={`tab ${activeTab === 'system' ? 'active' : ''}`}
            onClick={() => setActiveTab('system')}
          >
            System
          </div>
        </div>
      </TerminalHeader>
      <TerminalWrapper>
        <div ref={terminalRef} style={{ width: '100%', height: '100%' }} />
      </TerminalWrapper>
    </TerminalContainer>
  );
};

export default Terminal;