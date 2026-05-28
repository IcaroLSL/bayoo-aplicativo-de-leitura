import axios from 'axios';
import { useCallback, useState } from 'react';
import { getAmbientVariables } from 'ambientVariable';
import { Manga } from 'interface/manga';

const { baseUrl } = getAmbientVariables();

interface UseMangaResult {
  GetManga?: (id: string) => Promise<UseMangaResult>;
  mangas: Manga[];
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

export function useGetManga(): UseMangaResult {
  const [loading, setLoading] = useState(false);
  const [mangas, setMangas] = useState<Manga[]>([]);
  const [error, setError] = useState<string | null>(null);

  const GetManga = useCallback(async (id: string): Promise<UseMangaResult> => {
    setLoading(true);
    try {
      const res = await axios.get(`${baseUrl}/v1/mangas?id=${id}`);
      if (res.status === 200) {
        const data = res.data as { mangas?: Manga[] };
        setMangas(data.mangas ?? []);
        setError(null);
        return { GetManga, mangas: data.mangas ?? [], loading: false, error: null };
      } else {
        setError('Erro externo ao buscar mangas');
        return { GetManga, mangas: [], loading: false, error: 'Erro externo ao buscar mangas' }
      }
    } catch (error) {
      console.error('Erro ao buscar mangas:', error);
      setError('Erro interno ao buscar mangas');
      return { GetManga, mangas: [], loading: false, error: 'Erro interno ao buscar mangas' };
    }
    finally {
      setLoading(false);
    }

  }, []);

  return { GetManga, mangas, loading, error };
}