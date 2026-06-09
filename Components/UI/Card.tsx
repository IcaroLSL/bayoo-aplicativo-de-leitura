import React from 'react';
import { TextApp } from 'Components/UI/Text';
import { View, Image, useColorScheme } from 'react-native';
import { MaterialCommunityIcons, FontAwesome } from '@expo/vector-icons';

type CardProps = {
  name: string;
  imageUrl: string;
};

export function Card({ name, imageUrl }: CardProps) {
  const colorScheme = useColorScheme();
  const iconColor = colorScheme === 'dark' ? 'white' : 'black';

  if (imageUrl === '') {
    return (
      <View>
        <View className='w-[10em] h-[14em] bg-gray-300 rounded-md flex items-center justify-center'>
          <Image className='w-[10em] h-[14em] object-cover rounded-md' source={require('../../Assets/no-image.jpg')} />
          <MaterialCommunityIcons name="heart" size={24} color="red" className='absolute top-2 right-2' />
        </View>
        <View className='flex-row justify-center mt-2 space-x-4'>
          <FontAwesome name="pencil-square-o" size={24} color={iconColor} className='mr-2'/>
          <MaterialCommunityIcons name="delete-forever" size={24} color={iconColor} className='ml-2'/>
        </View>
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
        <FontAwesome name="pencil-square-o" size={24} color={iconColor} className='mr-2'/>
        <MaterialCommunityIcons name="delete-forever" size={24} color={iconColor} className='ml-2'/>
      </View>
    </View>
  );
}

