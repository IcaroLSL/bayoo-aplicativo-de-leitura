import { ScreenContent } from 'Components/Page/ScreenContent';
import { router, type Href } from 'expo-router';
import { Image, Text, View, StyleSheet, ScrollView, Pressable } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

const styles = StyleSheet.create({
  logo: {
    width: 192,
    height: 192,
    marginBottom: 16,
  },
});

export default function HomeManga() {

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
                <Image className='w-[10em] h-[14em] object-cover rounded-md' source={{ uri: 'https://preview.redd.it/100th-regression-of-max-level-player-who-is-the-main-love-v0-n3o016ly9rxb1.jpg?width=640&crop=smart&auto=webp&s=887277e113760e52427165d723c8e656ba6d2a70' }} />
                <Image className='w-[10em] h-[14em] object-cover rounded-md' source={{ uri: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRHaQJoPV5R_ZDGYPiUJ-A32xdeIrBPaa6NMsny7J8lpoj4XJnO' }} />
                <Image className='w-[10em] h-[14em] object-cover rounded-md' source={{ uri: 'https://preview.redd.it/im-the-max-level-newbie-i-havent-seen-this-manhwa-talked-v0-2oi9wee6xo8d1.jpeg?auto=webp&s=4af9687ba8e32354e2f5f3c54a259d44ebac8b7c' }} />
                <Image className='w-[10em] h-[14em] object-cover rounded-md' source={{ uri: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTxjv5T6Um6Wj9btn0FCcfSKB4U6w8gUCJxoQ&s' }} />
                <Image className='w-[10em] h-[14em] object-cover rounded-md' source={{ uri: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ3lzwqNgF1CjHgtvMneWUjpM8Tp6VFvUYNgA&s' }} />
                <Image className='w-[10em] h-[14em] object-cover rounded-md' source={{ uri: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRNsYZd-_LLhLOijomtHslahOG_0_KRBeGw4Q&s' }} />
                <Image className='w-[10em] h-[14em] object-cover rounded-md' source={{ uri: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ3lzwqNgF1CjHgtvMneWUjpM8Tp6VFvUYNgA&s' }} />
                
            </View>
        </ScrollView>
      </View>
    </ScreenContent>
  );
}
