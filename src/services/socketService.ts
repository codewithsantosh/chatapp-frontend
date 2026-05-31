import { io, Socket } from 'socket.io-client';
import { SOCKET_URL } from '../utils/constants';

type SocketStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

class SocketService {
  private socket: Socket | null = null;
  private statusListeners: ((status: SocketStatus) => void)[] = [];
  private messageListeners: ((msg: any) => void)[] = [];
  private usersCountListeners: ((count: number) => void)[] = [];

  connect(token: string): void {
    if (this.socket?.connected) return;

    this.notifyStatus('connecting');

    this.socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    this.socket.on('connect', () => {
      this.notifyStatus('connected');
    });

    this.socket.on('disconnect', () => {
      this.notifyStatus('disconnected');
    });

    this.socket.on('connect_error', () => {
      this.notifyStatus('error');
    });

    this.socket.io.on('reconnect_attempt', () => {
      this.notifyStatus('connecting');
    });

    this.socket.on('new_message', (msg: any) => {
      this.messageListeners.forEach((cb) => cb(msg));
    });

    this.socket.on('users_count', ({ count }: { count: number }) => {
      this.usersCountListeners.forEach((cb) => cb(count));
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.notifyStatus('disconnected');
  }

  sendMessage(text: string, callback?: (res: any) => void): void {
    if (!this.socket?.connected) return;
    this.socket.emit('send_message', { text }, callback);
  }

  onStatus(cb: (status: SocketStatus) => void): () => void {
    this.statusListeners.push(cb);
    return () => {
      this.statusListeners = this.statusListeners.filter((l) => l !== cb);
    };
  }

  onMessage(cb: (msg: any) => void): () => void {
    this.messageListeners.push(cb);
    return () => {
      this.messageListeners = this.messageListeners.filter((l) => l !== cb);
    };
  }

  onUsersCount(cb: (count: number) => void): () => void {
    this.usersCountListeners.push(cb);
    return () => {
      this.usersCountListeners = this.usersCountListeners.filter((l) => l !== cb);
    };
  }

  private notifyStatus(status: SocketStatus): void {
    this.statusListeners.forEach((cb) => cb(status));
  }

  isConnected(): boolean {
    return !!this.socket?.connected;
  }
}

// Singleton
export const socketService = new SocketService();
export type { SocketStatus };
