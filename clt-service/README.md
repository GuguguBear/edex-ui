# CLT Service (Command Line Terminal Service)

A futuristic web-based terminal interface with social features and real-time system monitoring, inspired by sci-fi aesthetics.

## 🚀 Features

### 🖥️ Terminal Interface
- **Full-featured terminal emulator** using xterm.js
- **Command-line driven** social interactions
- **Multiple themes** (TRON, Matrix, Cyberpunk, etc.)
- **Tab support** for multiple sessions
- **Command history** with arrow key navigation

### 📊 System Monitoring
- **Real-time system information** (browser capabilities)
- **Live performance charts** (CPU, Memory, Network)
- **Process monitoring** (simulated for demo)
- **Hardware detection** (what's available in browser)
- **Network status** monitoring

### 👥 Social Features
- **Terminal-based authentication** (`register`, `login` commands)
- **Chat rooms** with real-time messaging
- **Forum system** for discussions
- **User presence** indicators
- **Friend system** and private messaging
- **Global network visualization**

### 🎨 Sci-Fi Aesthetics
- **Authentic terminal feel** with glowing effects
- **Animated backgrounds** and data streams
- **Sound effects** for interactions
- **Multiple sci-fi themes** to choose from
- **Responsive design** for all devices

## 🏗️ Architecture

### Frontend (React + TypeScript)
```
frontend/
├── src/
│   ├── components/
│   │   ├── Terminal/          # xterm.js terminal component
│   │   ├── SystemMonitor/     # Real-time system monitoring
│   │   ├── Social/            # Social features panel
│   │   └── StatusBar/         # System status display
│   ├── services/
│   │   └── SystemInfoService.ts  # Browser system info API
│   ├── assets/
│   │   └── themes/            # Sci-fi theme definitions
│   └── App.tsx                # Main application
```

### Backend (Node.js + Express)
```
backend/
├── src/
│   ├── routes/
│   │   ├── auth.ts            # Authentication endpoints
│   │   ├── chat.ts            # Chat room management
│   │   └── forum.ts           # Forum system
│   ├── websocket/
│   │   └── chat.ts            # Real-time chat via WebSocket
│   └── models/                # Database models
```

## 🌐 Browser System Information

CLT Service can access the following **real** system information through browser APIs:

### ✅ Fully Available
- **Browser information** (name, version, user agent)
- **Screen resolution** and display properties
- **Network status** (online/offline, connection type)
- **Hardware cores** (logical CPU count)
- **Language and timezone** settings
- **Performance metrics** (page load times, JS heap)

### ⚠️ Partially Available
- **Device memory** (supported in some browsers)
- **Network connection details** (speed estimates)
- **Battery status** (limited browser support)
- **Geolocation** (requires user permission)

### 🎭 Simulated for Demo
- **Detailed CPU usage** (real-time simulation)
- **Memory usage details** (based on available info)
- **Process lists** (realistic mock data)
- **Disk usage** (simulated)
- **Network traffic** (simulated)

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/GuguguBear/clt-service.git
cd clt-service
```

2. **Install dependencies**
```bash
npm run install:all
```

3. **Start development servers**
```bash
npm run dev
```

This will start:
- Frontend: http://localhost:12000
- Backend: http://localhost:12001

### Production Build

```bash
npm run build
npm start
```

## 🎮 Usage

### Basic Commands

```bash
# Account management
register --username=alice --email=alice@example.com --password=secret123
login --username=alice --password=secret123
logout

# Social features
chat --list                    # List available chat rooms
chat --join=general           # Join a chat room
chat --private=username       # Start private chat
forum --list-boards           # List forum boards
forum --board=general         # View board posts

# System information
sysinfo                       # Display system information
help [command]                # Show help
clear                         # Clear terminal
exit                          # Exit CLT Service
```

### Chat Room Commands

```bash
# Once in a chat room
/users                        # List users in room
/topic                        # Show room topic
/leave                        # Leave current room
/whisper username message     # Send private message
```

### Forum Commands

```bash
# Forum interaction
forum --post --title="Hello" --content="My first post"
forum --reply --post-id=123 --content="Great post!"
forum --search="keyword"
```

## 🎨 Themes

CLT Service includes multiple sci-fi themes:

- **TRON** - Classic blue grid aesthetic
- **Matrix** - Green terminal style
- **Blade Runner** - Orange cyberpunk vibes
- **Cyberpunk** - Neon purple and pink
- **Terminal** - Classic green on black
- **Neon** - Bright electric colors

Switch themes using: `theme --set=matrix`

## 🔧 Configuration

### Environment Variables

```bash
# Frontend (.env)
VITE_API_URL=http://localhost:12001
VITE_WS_URL=ws://localhost:12001

# Backend (.env)
PORT=12001
DATABASE_URL=postgresql://user:pass@localhost:5432/cltservice
JWT_SECRET=your-secret-key
REDIS_URL=redis://localhost:6379
```

## 🚀 Deployment

### Docker Deployment

```bash
docker-compose up -d
```

### Manual Deployment

1. Build the frontend:
```bash
cd frontend && npm run build
```

2. Start the backend:
```bash
cd backend && npm start
```

3. Serve frontend static files through nginx or similar.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **eDEX-UI** - Original inspiration for the sci-fi terminal aesthetic
- **xterm.js** - Excellent terminal emulator for the web
- **React** - UI framework
- **styled-components** - CSS-in-JS styling
- **Socket.io** - Real-time communication

## 🔮 Future Features

- [ ] **Browser extension** for real system monitoring
- [ ] **Desktop client** for full system access
- [ ] **Mobile app** with touch-optimized terminal
- [ ] **Plugin system** for custom commands
- [ ] **AI assistant** integration
- [ ] **File sharing** between users
- [ ] **Screen sharing** for collaboration
- [ ] **Voice chat** integration

---

**CLT Service** - Where retro-futurism meets modern web technology! 🚀✨