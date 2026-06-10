import axios from 'axios';
import { useCallback, useState } from 'react';
import { getAmbientVariables } from 'ambientVariable';

const { baseUrl } = getAmbientVariables();

interface UseMangaDeleteResult {
  DeleteManga?: (id: string) => Promise<boolean>;
  loading: boolean;
  error: string | null;
}

export function useDeleteManga(): UseMangaDeleteResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const DeleteManga = useCallback(async (id: string): Promise<boolean> => {
    setLoading(true);
    try {
      const res = await axios.delete(`${baseUrl}/v1/manga/${id}`);
      if (res.status === 200) {
        setError(null);
        return true;
      }

      setError('Erro externo ao excluir manga');
      return false;
    } catch (error) {
      console.error('Erro ao excluir manga:', error);
      setError('Erro interno ao excluir manga');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return { DeleteManga, loading, error };
}
