/**
 * Jest Setup File
 * Global configuration dan mocks untuk semua tests
 */
/// <reference types="jest" />

// Mock Web Audio API untuk musik engine tests
(global as any).AudioContext = jest.fn().mockImplementation(() => ({
  createOscillator: jest.fn().mockReturnValue({
    type: 'sine',
    frequency: { setValueAtTime: jest.fn() },
    start: jest.fn(),
    stop: jest.fn(),
    connect: jest.fn(),
  }),
  createGain: jest.fn().mockReturnValue({
    gain: { setValueAtTime: jest.fn() },
    connect: jest.fn(),
  }),
  createBiquadFilter: jest.fn().mockReturnValue({
    type: 'lowpass',
    frequency: { setValueAtTime: jest.fn() },
    Q: { setValueAtTime: jest.fn() },
    connect: jest.fn(),
  }),
  createConvolver: jest.fn().mockReturnValue({
    buffer: null,
    connect: jest.fn(),
  }),
  destination: {},
  currentTime: 0,
  state: 'running',
  resume: jest.fn(),
})) as any;

// Mock Blockly API untuk maze engine tests
(global as any).Blockly = {
  Xml: {
    workspaceToDom: jest.fn(),
    domToWorkspace: jest.fn(),
  },
  JavaScript: {
    workspaceToCode: jest.fn(),
  },
  getMainWorkspace: jest.fn(),
} as any;

// Mock matchMedia untuk responsive components
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock IntersectionObserver
(global as any).IntersectionObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
})) as any;

// Suppress console errors during tests (optional)
const originalError = console.error;
beforeAll(() => {
  console.error = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: ReactDOM.render')
    ) {
      return;
    }
    originalError.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
});
