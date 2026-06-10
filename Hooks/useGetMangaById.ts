import axios from 'axios';
import { useCallback, useState } from 'react';
import { getAmbientVariables } from 'ambientVariable';
import { Manga } from 'interface/manga';

const { baseUrl } = getAmbientVariables();

interface UseMangaByIdResult {
  GetMangaById?: (id: string) => Promise<UseMangaByIdResult>;
  manga: Manga | null;
  loading: boolean;
  error: string | null;
}

export function useGetMangaById(): UseMangaByIdResult {
  const [loading, setLoading] = useState(false);
  const [manga, setManga] = useState<Manga | null>(null);
  const [error, setError] = useState<string | null>(null);

  const GetMangaById = useCallback(async (id: string): Promise<UseMangaByIdResult> => {
    setLoading(true);
    try {
      const res = await axios.get(`${baseUrl}/v1/manga/${id}`);
      if (res.status === 200) {
        const data = res.data as Manga;
        setManga(data);
        setError(null);
        return { GetMangaById, manga: data, loading: false, error: null };
      }

      setError('Erro externo ao buscar manga');
      return { GetMangaById, manga: null, loading: false, error: 'Erro externo ao buscar manga' };
    } catch (error) {
      console.error('Erro ao buscar manga por id:', error);
      setError('Erro interno ao buscar manga');
      return { GetMangaById, manga: null, loading: false, error: 'Erro interno ao buscar manga' };
    } finally {
      setLoading(false);
    }
  }, []);

  return { GetMangaById, manga, loading, error };
}