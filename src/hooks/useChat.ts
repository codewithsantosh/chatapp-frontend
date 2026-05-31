import { useState, useEffect, useCallback, useRef } from 'react';
import { socketService, SocketStatus } from '../services/socketService';
import messageService, { Message } from '../services/messageService';

export function useChat(token: string | null, currentUserId: string | null) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<SocketStatus>('disconnected');
  const [loading, setLoading] = useState(true);
  const [usersOnline, setUsersOnline] = useState(0);
  const seenIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!token) return;

    let mounted = true;

    const loadHistory = async () => {
      try {
        const history = await messageService.fetchHistory(token);
        if (mounted) {
          history.forEach((m) => seenIds.current.add(m.id));
          setMessages(history);
        }
      } catch (err) {
        console.warn('Failed to load history:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadHistory();

    socketService.connect(token);

    const unsubStatus = socketService.onStatus((s) => {
      if (mounted) setStatus(s);
    });

    const unsubMsg = socketService.onMessage((msg: Message) => {
      if (!mounted) return;
      if (seenIds.current.has(msg.id)) return;
      seenIds.current.add(msg.id);
      setMessages((prev) => [...prev, msg]);
    });

    const unsubUsers = socketService.onUsersCount((count) => {
      if (mounted) setUsersOnline(count);
    });

    return () => {
      mounted = false;
      unsubStatus();
      unsubMsg();
      unsubUsers();
    };
  }, [token]);

  const sendMessage = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      socketService.sendMessage(text.trim());
    },
    []
  );

  return { messages, status, loading, usersOnline, sendMessage };
}
