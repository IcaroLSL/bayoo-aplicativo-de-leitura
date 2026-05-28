import axios from 'axios';
import { useCallback, useState } from 'react';
import { getAmbientVariables } from 'ambientVariable';

const { baseUrl } = getAmbientVariables();

interface UseNotificationsResult {
  GetNotifications?: (id: string) => Promise<UseNotificationsResult>;
  notifications: Notification[];
  loading: boolean;
  error: string | null;
}

interface Notification {
    id: string;
    title: string;
    message: string;
    read: boolean;
    timestamp: Date;
    priority: 'info' | 'low' | 'medium' | 'high' | 'warning' | 'critical';
}

export function useGetNotifications(): UseNotificationsResult {
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [error, setError] = useState<string | null>(null);

  const GetNotifications = useCallback(async (id: string): Promise<UseNotificationsResult> => {
    setLoading(true);
    try {
      const res = await axios.get(`${baseUrl}/v1/notifications?id=${id}`);
      if (res.status === 200) {
        const data = res.data as { notifications?: Notification[] };
        setNotifications(data.notifications ?? []);
        setError(null);
        return { GetNotifications, notifications: data.notifications ?? [], loading: false, error: null };
      } else {
        setError('Erro externo ao buscar notificações');
        return { GetNotifications, notifications: [], loading: false, error: 'Erro externo ao buscar notificações' }
      }
    } catch (error) {
      console.error('Erro ao buscar notificações:', error);
      setError('Erro interno ao buscar notificações');
      return { GetNotifications, notifications: [], loading: false, error: 'Erro interno ao buscar notificações' };
    }
    finally {
      setLoading(false);
    }

  }, []);

  return { GetNotifications, notifications, loading, error };
}