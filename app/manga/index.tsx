import { ScreenContent } from 'Components/Page/ScreenContent';
import { router, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Text, View, StyleSheet, ScrollView, Pressable } from 'react-native';
import { Card } from 'Components/Page/CardManga';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import * as SecureStore from 'expo-secure-store';
import { useGetManga } from 'Hooks/useGetManga';


const styles = StyleSheet.create({
  logo: {
    width: 192,
    height: 192,
    marginBottom: 16,
  },
});

export default function HomeManga() {
  const { GetManga, mangas, loading, error } = useGetManga();
  const [userId, setUserId] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadUserId = async () => {
      const storedUserId = (await SecureStore.getItemAsync('user_id')) || '';
      if (isMounted) {
        setUserId(storedUserId);
      }
    };

    void loadUserId();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!userId) {
      return;
    }

    if (GetManga) {
      void GetManga(userId);
    }
  }, [GetManga, userId]);

  return (
    <ScreenContent title='Bayoo' path="manga.tsx">
      <View className='flex-1 w-full gap-4'>
        <View className="flex items-center justify-self-start w-full flex-row gap-4">
            <Pressable onPress={() => router.push('/manga/cadastro-manga')} className='w-[8em] h-[3em] bg-dark-blue-500 active:bg-dark-blue-600 active:opacity-75 rounded-lg flex items-center justify-center'>
                <View className='flex-row items-center'>
                   <MaterialCommunityIcons name='book-plus' size={15} color="white" />
                    <Text className='text-white text-sm font-bold ml-2'>Add Manga</Text>
                </View>
            </Pressable>
        </View>
        <ScrollView className='flex-1'>
            <View className='flex-row flex-wrap justify-center gap-3'>
                {/* <Card name="100th regression of max level" imageUrl="https://preview.redd.it/100th-regression-of-max-level-player-who-is-the-main-love-v0-n3o016ly9rxb1.jpg?width=640&crop=smart&auto=webp&s=887277e113760e52427165d723c8e656ba6d2a70" />
                <Card name="Manga 2" imageUrl="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRHaQJoPV5R_ZDGYPiUJ-A32xdeIrBPaa6NMsny7J8lpoj4XJnO" />
                <Card name="Manga 3" imageUrl="https://preview.redd.it/im-the-max-level-newbie-i-havent-seen-this-manhwa-talked-v0-2oi9wee6xo8d1.jpeg?auto=webp&s=4af9687ba8e32354e2f5f3c54a259d44ebac8b7c" />
                <Card name="Manga 4" imageUrl="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTxjv5T6Um6Wj9btn0FCcfSKB4U6w8gUCJxoQ&s" />
                <Card name="Manga 5" imageUrl="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ3lzwqNgF1CjHgtvMneWUjpM8Tp6VFvUYNgA&s" />
                <Card name="Manga 6" imageUrl="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRNsYZd-_LLhLOijomtHslahOG_0_KRBeGw4Q&s" />
                <Card name="Manga 7" imageUrl="https://media.istockphoto.com/id/931643150/pt/vetorial/picture-icon.jpg?s=170x170&k=20&c=rVzo2MKG9QDCefF9bVf5lll_wbL0Avu-maf73rXBj0U=" /> */}
                {loading && <Text className='text-black dark:text-white'>Carregando mangas...</Text>}
                {!loading && error && <Text className='text-red-600 dark:text-red-400'>{error}</Text>}
                {!loading && !error && mangas.length === 0 && (
                  <Text className='text-black dark:text-white'>Nenhum manga encontrado.</Text>
                )}
                {!loading && !error && mangas.map((manga) => (
                  <Card
                    key={manga.id}
                    id={manga.id}
                    name={manga.name}
                    imageUrl={manga.image || ''}
                  />
                ))}
            </View>
        </ScrollView>
      </View>
    </ScreenContent>
  );
}
