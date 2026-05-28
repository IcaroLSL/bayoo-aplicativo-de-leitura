import axios from 'axios';
import * as SecureStore from 'expo-secure-store';import { useState } from 'react';
import { LoginResponse } from 'interface/login';
import { getAmbientVariables } from 'ambientVariable';

const { baseUrl } = getAmbientVariables();

async function save(key: string, value: string) {
  await SecureStore.setItemAsync(key, value);
}

interface UseValidateLoginResult {
  validateLogin: (username: string, password: string) => Promise<LoginResponse>;
  loading: boolean;
}

export function useValidateLogin(): UseValidateLoginResult {
  const [loading, setLoading] = useState(false);

  const validateLogin = async (username: string, password: string): Promise<LoginResponse> => {
    setLoading(true);
    try {
    const res = await axios.get(`${baseUrl}/v1/login?username=${username}&password=${password}`)
      if (res.status === 200) {
        res.data.sucess = true;
        await save('user_id', res.data.id);
        await save('user_name', res.data.name);

        return res.data;
      } 
      else if (res.status === 404) {
        return { sucess: false, name: '', id: '' };
      } else {
        return { sucess: false, name: '', id: '' };
      }
    } catch (error) {
      console.error('Erro ao validar login:', error);
      return { sucess: false, name: '', id: '' }; // Em caso de erro, considerar o login como falhado
    }
    finally {
      setLoading(false);
    }

  };

  return { validateLogin, loading };
}