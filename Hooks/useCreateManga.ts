import axios from 'axios';
import { useState } from 'react';
import { CreateMangaRequest, Manga } from 'interface/manga';
import { getAmbientVariables } from 'ambientVariable';

interface CreateMangaResult {
  createManga: (payload: CreateMangaRequest) => Promise<{ success: boolean; manga?: Manga; error?: string }>;
  loading: boolean;
}



const { baseUrl } = getAmbientVariables();

export function useCreateManga(): CreateMangaResult {
  const [loading, setLoading] = useState(false);

  const createManga = async (payload: CreateMangaRequest) => {
    setLoading(true);
    try {
      const response = await axios.post(`${baseUrl}/v1/manga`, payload);
      if (response.status === 201 || response.status === 200) {
        return { success: true, manga: response.data };
      }

      return { success: false, error: 'Failed to create manga.' };
    } catch (error) {
      let message = 'Failed to create manga.';
      if (axios.isAxiosError(error)) {
        const apiMessage = error.response?.data?.error;
        if (typeof apiMessage === 'string' && apiMessage.trim().length > 0) {
          message = apiMessage;
        }
      }

      console.error('Erro ao criar manga:', error);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  return { createManga, loading };
}
