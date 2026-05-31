import { API_BASE_URL } from '../utils/constants';

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
}

const messageService = {
  async fetchHistory(token: string, limit = 100): Promise<Message[]> {
    const res = await fetch(`${API_BASE_URL}/messages?limit=${limit}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Failed to fetch messages');
    const data = await res.json();
    return data.messages as Message[];
  },
};

export default messageService;
