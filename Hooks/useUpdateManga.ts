import axios from 'axios';
import { useState } from 'react';
import { getAmbientVariables } from 'ambientVariable';
import { Manga, UpdateMangaRequest } from 'interface/manga';

const { baseUrl } = getAmbientVariables();

interface UseUpdateMangaResult {
  updateManga: (id: string, payload: UpdateMangaRequest) => Promise<{ success: boolean; manga?: Manga; error?: string }>;
  loading: boolean;
}

export function useUpdateManga(): UseUpdateMangaResult {
  const [loading, setLoading] = useState(false);

  const updateManga = async (id: string, payload: UpdateMangaRequest) => {
    setLoading(true);
    try {
      const response = await axios.patch(`${baseUrl}/v1/manga/${id}`, payload);
      if (response.status === 200) {
        return { success: true, manga: response.data };
      }

      return { success: false, error: 'Failed to update manga.' };
    } catch (error) {
      let message = 'Failed to update manga.';
      if (axios.isAxiosError(error)) {
        const apiMessage = error.response?.data?.error;
        if (typeof apiMessage === 'string' && apiMessage.trim().length > 0) {
          message = apiMessage;
        }
      }

      console.error('Erro ao atualizar manga:', error);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  return { updateManga, loading };
}