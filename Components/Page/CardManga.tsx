import React, { useState } from 'react';
import { Button } from 'Components/UI/Button';
import { TextApp } from 'Components/UI/Text';
import { Pressable, View, Image, useColorScheme, Text } from 'react-native';
import { MaterialCommunityIcons, FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useDeleteManga } from 'Hooks/useDeleteManga';
import ModalComponent from 'Components/UI/Modal';
import { string } from 'yup';

type CardProps = {
  id?: string;
  name: string;
  imageUrl: string;
};

export function Card({ id, name, imageUrl }: CardProps) {
  const [excludeModalVisible, setExcludeModalVisible] = useState(false);
  const { DeleteManga } = useDeleteManga();
  
  const colorScheme = useColorScheme();
  const iconColor = colorScheme === 'dark' ? 'white' : 'black';

  const handleExcludeModal = () => {
    setExcludeModalVisible(true);
  };

  if (imageUrl === '') {
    return (
      <View>
        <View className='w-[10em] h-[14em] bg-gray-300 rounded-md flex items-center justify-center'>
          <Image className='w-[10em] h-[14em] object-cover rounded-md' source={require('../../Assets/no-image.jpg')} />
          <MaterialCommunityIcons name="heart" size={24} color="red" className='absolute top-2 right-2' />
        </View>
        <View className='flex-row justify-center mt-2 space-x-4'>
          <Pressable onPress={() => id && (router.push as any)({ pathname: '/manga/editar/[id]', params: { id } })}>
            <FontAwesome name="pencil-square-o" size={24} color={iconColor} className='mr-2'/>
          </Pressable>
          <Pressable onPress={handleExcludeModal}>
            <MaterialCommunityIcons name="delete-forever" size={24} color={iconColor} className='ml-2'/>
          </Pressable>
        </View>
        { excludeModalVisible && (
          <ModalComponent visible={excludeModalVisible} onClose={() => setExcludeModalVisible(false)} title="Excluir Manga">
            <Text className='text-black dark:text-white'>Deseja excluir este manga?</Text>
            <View className='flex-row gap-4 mt-4 justify-end'>
              <Button onPress={() => setExcludeModalVisible(false)} variant="outline"><Text className='text-black dark:text-white'>Cancelar</Text></Button>
              <Button onPress={() => { setExcludeModalVisible(false); id && DeleteManga?.(id); router.replace('/manga'); }} variant="default"><Text className='text-white'>Excluir</Text></Button>
            </View>
          </ModalComponent>
        )}
      </View>
    );
  }
  
  return (
    <View>
      <View>
          <Image className='w-[10em] h-[14em] object-cover rounded-md' source={{ uri: imageUrl }} />
          <MaterialCommunityIcons name="heart" size={24} color="red" className='absolute top-2 right-2' />
      </View>
      <View className='flex-row justify-center mt-2 space-x-4'>
        <Pressable onPress={() => id && (router.push as any)({ pathname: '/manga/editar/[id]', params: { id } })}>
          <FontAwesome name="pencil-square-o" size={24} color={iconColor} className='mr-2'/>
        </Pressable>
        <Pressable onPress={handleExcludeModal}>
          <MaterialCommunityIcons name="delete-forever" size={24} color={iconColor} className='ml-2'/>
        </Pressable>
      </View>
      { excludeModalVisible && (
        <ModalComponent visible={excludeModalVisible} onClose={() => setExcludeModalVisible(false)} title="Excluir Manga">
          <Text className='text-black dark:text-white'>Deseja excluir este manga?</Text>
          <View className='flex-row gap-4 mt-4 justify-end'>
            <Button onPress={() => setExcludeModalVisible(false)} variant="outline"><Text className='text-black dark:text-white'>Cancelar</Text></Button>
            <Button onPress={() => { setExcludeModalVisible(false); id && DeleteManga?.(id); router.replace('/manga'); }} variant="default"><Text className='text-white'>Excluir</Text></Button>
          </View>
        </ModalComponent>
      )}
    </View>

    
  );
}
