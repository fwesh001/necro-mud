'use client';

import { useEffect, useRef, useCallback } from 'react';
import { Terminal as XTerm, type ITheme } from '@xterm/xterm';
import '@xterm/xterm/css/xterm.css';
import {
  VGA_THEME,
  type CommandPacket,
  type CommandType,
  type ServerEventPacket,
} from '@necro-mud/shared';
import type { PhosphorMode } from './CrtBezel';
import type { ConnectionState } from './TacticalHud';
import { getClientWsUrl } from '../lib/endpoints';
import { getSoundEngine } from '../lib/sound-engine';

const PHOSPHOR_XTERM_THEMES: Record<PhosphorMode, ITheme> = {
  vga: { ...VGA_THEME },
  green: {
    ...VGA_THEME,
    background: '#020502',
    foreground: '#55FF55',
    cursor: '#00FF41',
    white: '#33CC33',
    brightWhite: '#77FF77',
    cyan: '#22BB44',
    brightCyan: '#00FF41',
    yellow: '#88DD22',
    brightYellow: '#AAFF44',
  },
  amber: {
    ...VGA_THEME,
    background: '#050300',
    foreground: '#FFB000',
    cursor: '#FFD066',
    white: '#DD8800',
    brightWhite: '#FFD277',
    cyan: '#CC7700',
    brightCyan: '#FFB000',
    green: '#EE9900',
    brightGreen: '#FFCC33',
    yellow: '#FFAA00',
    brightYellow: '#FFE066',
  },
  blood: {
    ...VGA_THEME,
    background: '#050002',
    foreground: '#FF6688',
    cursor: '#FF3366',
    white: '#CC4466',
    brightWhite: '#FF99B3',
    cyan: '#BB2255',
    brightCyan: '#FF3366',
    green: '#EE4477',
    brightGreen: '#FF5588',
    yellow: '#FF6644',
    brightYellow: '#FFAA88',
  },
};

interface TerminalProps {
  wsUrl?: string;
  phosphorMode: PhosphorMode;
  onServerEvent?: (packet: ServerEventPacket) => void;
  onConnectionChange?: (state: ConnectionState, latencyMs?: number | null) => void;
  onRegisterSender?: (sendFn: (rawCommand: string) => void) => void;
}

const TERMINAL_COLS = 80;
const TERMINAL_MIN_ROWS = 24;
const TERMINAL_FONT_FAMILY = '"Courier New", "Lucida Console", Monaco, monospace';

/**
 * Compute optimal fontSize and proportional row count so all 80 columns
 * fill the CRT container horizontally without expanding past 80 cols.
 */
function computeScaledGrid(
  containerWidth: number,
  containerHeight: number,
  measureCtx: CanvasRenderingContext2D | null,
): { fontSize: number; rows: number } {
  const usableWidth = Math.max(320, containerWidth - 32);
  let fontSize = Math.max(9, Math.min(22, Math.floor(usableWidth / (TERMINAL_COLS * 0.6))));

  if (measureCtx) {
    while (fontSize > 9) {
      measureCtx.font = `${fontSize}px ${TERMINAL_FONT_FAMILY}`;
      const cellWidth = measureCtx.measureText('0000000000').width / 10;
      if (cellWidth * TERMINAL_COLS <= containerWidth - 22) break;
      fontSize -= 1;
    }
  }

  const approxLineHeight = Math.ceil(fontSize * 1.2);
  const rows = Math.max(
    TERMINAL_MIN_ROWS,
    Math.min(48, Math.floor(Math.max(0, containerHeight - 16) / approxLineHeight)),
  );

  return { fontSize, rows };
}

/**
 * Terminal — XTerm.js terminal component with WebSocket connection.
 *
 * Connects to NEXT_PUBLIC_WS_URL (default ws://localhost:4000), locks the
 * grid at 80 columns while dynamically scaling fontSize to fill the CRT
 * monitor horizontally, triggers WebAudio SFX, and forwards Wave 3+ events.
 */
export function Terminal({
  wsUrl,
  phosphorMode,
  onServerEvent,
  onConnectionChange,
  onRegisterSender,
}: TerminalProps) {
  const effectiveWsUrl = wsUrl ?? getClientWsUrl();
  const containerRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const playerIdRef = useRef<string>('pending');
  const reconnectAttemptRef = useRef(0);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const promptTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const promptShownRef = useRef(false);
  const unmountedRef = useRef(false);
  const commandBufferRef = useRef('');
  const lastCommandSentAtRef = useRef<number | null>(null);

  const onServerEventRef = useRef(onServerEvent);
  onServerEventRef.current = onServerEvent;

  const onConnectionChangeRef = useRef(onConnectionChange);
  onConnectionChangeRef.current = onConnectionChange;

  const onRegisterSenderRef = useRef(onRegisterSender);
  onRegisterSenderRef.current = onRegisterSender;

  const schedulePrompt = useCallback((terminal: XTerm) => {
    if (promptTimerRef.current) {
      clearTimeout(promptTimerRef.current);
    }
    promptTimerRef.current = setTimeout(() => {
      promptTimerRef.current = null;
      if (!promptShownRef.current) {
        terminal.write(`\x1b[1;33m> \x1b[0m${commandBufferRef.current}`);
        promptShownRef.current = true;
      }
    }, 30);
  }, []);

  const dispatchCommand = useCallback((rawInput: string, echoToTerminal: boolean) => {
    const trimmed = rawInput.trim();
    if (!trimmed) return;

    const terminal = xtermRef.current;
    const ws = wsRef.current;

    if (echoToTerminal && terminal) {
      if (promptShownRef.current) {
        terminal.write('\r\x1b[2K');
        promptShownRef.current = false;
      }
      terminal.writeln(`\x1b[1;33m> \x1b[0m${trimmed}`);
      commandBufferRef.current = '';
      terminal.focus();
    }

    if (ws && ws.readyState === WebSocket.OPEN) {
      const parts = trimmed.split(/\s+/);
      const packet: CommandPacket = {
        type: 'command',
        command: (parts[0] ?? '').toUpperCase() as CommandType,
        args: parts.slice(1),
        playerId: playerIdRef.current,
        timestamp: Date.now(),
      };
      lastCommandSentAtRef.current = performance.now();
      ws.send(JSON.stringify(packet));
    } else if (terminal) {
      terminal.writeln('\x1b[31mNot connected to server.\x1b[0m');
      terminal.write('\x1b[1;33m> \x1b[0m');
      promptShownRef.current = true;
    }
  }, []);

  // Register sender callback for TacticalHud & PatchModal
  useEffect(() => {
    onRegisterSenderRef.current?.((rawCmd: string) => {
      getSoundEngine().unlock();
      getSoundEngine().playKeystroke();
      dispatchCommand(rawCmd, true);
    });
  }, [dispatchCommand]);

  // Apply phosphor mode changes live to XTerm theme
  useEffect(() => {
    if (xtermRef.current) {
      xtermRef.current.options.theme = PHOSPHOR_XTERM_THEMES[phosphorMode];
    }
  }, [phosphorMode]);

  const scheduleReconnect = useCallback((terminal: XTerm, connectFn: (t: XTerm) => void) => {
    if (unmountedRef.current) return;
    const attempt = reconnectAttemptRef.current++;
    const delay = Math.min(1000 * Math.pow(2, attempt), 30000);

    terminal.writeln(`\r\n\x1b[90mReconnecting in ${delay / 1000}s...\x1b[0m`);

    reconnectTimerRef.current = setTimeout(() => {
      if (!unmountedRef.current && containerRef.current) {
        connectFn(terminal);
      }
    }, delay);
  }, []);

  const connect = useCallback((terminal: XTerm) => {
    if (unmountedRef.current) return;
    onConnectionChangeRef.current?.('connecting', null);

    try {
      let targetWsUrl = effectiveWsUrl;
      try {
        const savedPlayerId = typeof window !== 'undefined' ? localStorage.getItem('necro_player_id') : null;
        if (savedPlayerId) {
          const urlObj = new URL(targetWsUrl);
          urlObj.searchParams.set('playerId', savedPlayerId);
          targetWsUrl = urlObj.toString();
        }
      } catch {
        // Ignore localStorage restrictions
      }

      const ws = new WebSocket(targetWsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        reconnectAttemptRef.current = 0;
        promptShownRef.current = false;
        onConnectionChangeRef.current?.('connected', 0);
        terminal.writeln(`\r\n\x1b[1;32m✓ Connected to Necro-MUD (${effectiveWsUrl})\x1b[0m\r\n`);
      };

      ws.onmessage = (event) => {
        try {
          const packet = JSON.parse(event.data as string) as ServerEventPacket;
          if (packet.type === 'event') {
            const payload = packet.payload;

            if (lastCommandSentAtRef.current !== null) {
              const rtt = Math.max(1, Math.round(performance.now() - lastCommandSentAtRef.current));
              lastCommandSentAtRef.current = null;
              onConnectionChangeRef.current?.('connected', rtt);
            }

            if (packet.event === 'welcome' && typeof payload.playerId === 'string') {
              playerIdRef.current = payload.playerId;
              try {
                if (typeof window !== 'undefined') {
                  if (payload.reset) {
                    localStorage.removeItem('necro_player_id');
                  } else {
                    localStorage.setItem('necro_player_id', payload.playerId);
                  }
                }
              } catch {
                // Ignore storage exceptions
              }
            }

            onServerEventRef.current?.(packet);
            getSoundEngine().playEventSfx(packet.event, payload);

            // Clear active prompt line if async output arrives mid-typing
            if (promptShownRef.current) {
              terminal.write('\r\x1b[2K');
              promptShownRef.current = false;
            }

            if (typeof payload.banner === 'string') {
              terminal.write(payload.banner);
            }

            if (packet.event === 'error' && typeof payload.message === 'string') {
              terminal.writeln(`\x1b[1;31m✗ ${payload.message}\x1b[0m`);
            } else if (typeof payload.message === 'string') {
              terminal.write(payload.message);
            }

            if (typeof payload.ansi === 'string') {
              terminal.write(payload.ansi);
            }

            schedulePrompt(terminal);
          }
        } catch {
          terminal.write(event.data as string);
        }
      };

      ws.onclose = () => {
        promptShownRef.current = false;
        onConnectionChangeRef.current?.('disconnected', null);
        if (!unmountedRef.current) {
          terminal.writeln('\r\n\x1b[1;31m✗ Disconnected from server\x1b[0m');
          scheduleReconnect(terminal, connect);
        }
      };

      ws.onerror = () => {
        // onclose handles reconnection
      };
    } catch {
      onConnectionChangeRef.current?.('disconnected', null);
      terminal.writeln('\r\n\x1b[1;31m✗ Failed to connect\x1b[0m');
      scheduleReconnect(terminal, connect);
    }
  }, [effectiveWsUrl, schedulePrompt, scheduleReconnect]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || xtermRef.current) return;
    unmountedRef.current = false;

    const measureCanvas = document.createElement('canvas');
    const measureCtx = measureCanvas.getContext('2d');
    const initialRect = container.getBoundingClientRect();
    const initialGrid = computeScaledGrid(
      initialRect.width || 720,
      initialRect.height || 520,
      measureCtx,
    );

    const terminal = new XTerm({
      cursorBlink: true,
      cursorStyle: 'block',
      theme: PHOSPHOR_XTERM_THEMES[phosphorMode],
      fontSize: initialGrid.fontSize,
      fontFamily: TERMINAL_FONT_FAMILY,
      cols: TERMINAL_COLS,
      rows: initialGrid.rows,
      scrollback: 1000,
      convertEol: true,
    });

    terminal.open(container);
    xtermRef.current = terminal;

    let rafId: number | null = null;
    const applyScaledGrid = () => {
      rafId = null;
      if (unmountedRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;

      const { fontSize, rows } = computeScaledGrid(rect.width, rect.height, measureCtx);
      if (terminal.options.fontSize !== fontSize) {
        terminal.options.fontSize = fontSize;
      }
      if (terminal.cols !== TERMINAL_COLS || terminal.rows !== rows) {
        terminal.resize(TERMINAL_COLS, rows);
      }
    };

    const scheduleScale = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(applyScaledGrid);
    };

    requestAnimationFrame(() => {
      applyScaledGrid();
      terminal.focus();
    });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(scheduleScale)
        : null;
    resizeObserver?.observe(container);
    window.addEventListener('resize', scheduleScale);

    const inputDisposable = terminal.onData((data) => {
      const sound = getSoundEngine();
      sound.unlock();

      const code = data.charCodeAt(0);

      // Enter key
      if (code === 13) {
        sound.playKeystroke();
        terminal.write('\r\n');
        promptShownRef.current = false;
        const rawInput = commandBufferRef.current.trim();
        commandBufferRef.current = '';

        if (rawInput) {
          dispatchCommand(rawInput, false);
        } else {
          terminal.write('\x1b[1;33m> \x1b[0m');
          promptShownRef.current = true;
        }
      }
      // Backspace
      else if (code === 127) {
        sound.playKeystroke();
        if (commandBufferRef.current.length > 0) {
          commandBufferRef.current = commandBufferRef.current.slice(0, -1);
          terminal.write('\b \b');
        }
      }
      // Printable ASCII characters
      else if (code >= 32 && code !== 127 && !data.startsWith('\x1b')) {
        sound.playKeystroke();
        commandBufferRef.current += data;
        terminal.write(data);
      }
    });

    connect(terminal);

    return () => {
      unmountedRef.current = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (promptTimerRef.current) clearTimeout(promptTimerRef.current);
      resizeObserver?.disconnect();
      inputDisposable.dispose();
      window.removeEventListener('resize', scheduleScale);
      wsRef.current?.close();
      terminal.dispose();
      xtermRef.current = null;
    };
  }, [connect, dispatchCommand]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[68vh] p-2 overflow-hidden flex items-start justify-center"
      style={{ background: 'transparent' }}
    />
  );
}
