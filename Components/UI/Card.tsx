import React from 'react';
import { TextApp } from 'Components/UI/Text';
import { View, Image } from 'react-native';

type CardProps = {
  name: string;
  imageUrl: string;
};

export function Card({ name, imageUrl }: CardProps) {
  return (
    <View>
        <Image className='w-[10em] h-[14em] object-cover rounded-md' source={{ uri: imageUrl }} />
        <TextApp className='semi-bold'>{name}</TextApp>
    </View>
  );
}

