export const tronTheme = {
  colors: {
    r: 170,
    g: 207,
    b: 209,
    primary: '#aacfd1',
    primaryBright: '#c5e4e6',
    black: '#000000',
    light_black: '#05080d',
    grey: '#262828',
    background: '#05080d',
    border: 'rgba(170, 207, 209, 0.5)',
    selection: 'rgba(170, 207, 209, 0.3)',
    success: '#00ff00',
    warning: '#ffff00',
    error: '#ff0000',
    info: '#00ffff'
  },
  fonts: {
    main: 'United Sans Medium',
    mainLight: 'United Sans Light',
    terminal: 'Fira Mono'
  },
  terminal: {
    fontFamily: 'Fira Mono',
    cursorStyle: 'block',
    foreground: '#aacfd1',
    background: '#05080d',
    cursor: '#aacfd1',
    cursorAccent: '#aacfd1',
    selection: 'rgba(170,207,209,0.3)'
  },
  globe: {
    base: '#000000',
    marker: '#aacfd1',
    pin: '#aacfd1',
    satellite: '#aacfd1'
  },
  animations: {
    glow: `
      @keyframes glow {
        0%, 100% { text-shadow: 0 0 5px currentColor; }
        50% { text-shadow: 0 0 20px currentColor, 0 0 30px currentColor; }
      }
    `,
    pulse: `
      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
      }
    `,
    dataStream: `
      @keyframes dataStream {
        0% { transform: translateY(-100%); opacity: 0; }
        10% { opacity: 1; }
        90% { opacity: 1; }
        100% { transform: translateY(100vh); opacity: 0; }
      }
    `
  }
};

export type Theme = typeof tronTheme;