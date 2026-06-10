import * as yup from 'yup';
import { useEffect, useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useForm, FieldErrors } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useLocalSearchParams } from 'expo-router';

import { ScreenContent } from 'Components/Page/ScreenContent';
import { EmptyLine } from 'Components/UI/EmptyLine';
import { TextApp } from 'Components/UI/Text';
import { Button } from 'Components/UI/Button';
import { ToastNotification } from 'Components/UI/ToastNotification';
import { TextField } from 'Components/UI/FormFields/TextField';
import { SelectField } from 'Components/UI/FormFields/SelectField';
import { cadastroMangaSchema } from 'Schemas/cadastroMangaSchemas';
import { useGetMangaById } from 'Hooks/useGetMangaById';
import { useUpdateManga } from 'Hooks/useUpdateManga';
import { useToastNotification } from 'Hooks/useToastNotification';
import { UpdateMangaRequest } from 'interface/manga';

type MangaData = Omit<yup.InferType<typeof cadastroMangaSchema>, 'image'> & {
  image: string | undefined;
};

type MangaStatus = 'ongoing' | 'completed' | 'hiatus';

function isMangaStatus(value: string | undefined): value is MangaStatus {
  return value === 'ongoing' || value === 'completed' || value === 'hiatus';
}

const genreOptions = [
  { label: 'Action', value: 'action' },
  { label: 'Adventure', value: 'adventure' },
  { label: 'Comedy', value: 'comedy' },
  { label: 'Drama', value: 'drama' },
  { label: 'Fantasy', value: 'fantasy' },
  { label: 'Horror', value: 'horror' },
  { label: 'Mystery', value: 'mystery' },
  { label: 'Romance', value: 'romance' },
  { label: 'Sci-Fi', value: 'sci-fi' },
  { label: 'Slice of Life', value: 'slice-of-life' },
  { label: 'Sports', value: 'sports' },
  { label: 'Supernatural', value: 'supernatural' },
  { label: 'Thriller', value: 'thriller' },
  { label: 'Historical', value: 'historical' },
  { label: 'Mecha', value: 'mecha' },
  { label: 'Psychological', value: 'psychological' },
  { label: 'Seinen', value: 'seinen' },
  { label: 'Shoujo', value: 'shoujo' },
  { label: 'Shounen', value: 'shounen' },
  { label: 'Superhero', value: 'superhero' },
  { label: 'Tragedy', value: 'tragedy' },
  { label: 'Yaoi', value: 'yaoi' },
  { label: 'Yuri', value: 'yuri' },
  { label: 'Isekai', value: 'isekai' },
  { label: 'Harem', value: 'harem' },
  { label: 'Gore', value: 'gore' },
  { label: 'Ecchi', value: 'ecchi' },
  { label: 'Hentai', value: 'hentai' },
  { label: 'Martial Arts', value: 'martial-arts' },
  { label: 'Music', value: 'music' },
  { label: 'Parody', value: 'parody' },
  { label: 'School Life', value: 'school-life' },
  { label: 'Workplace', value: 'workplace' },
  { label: 'Survival', value: 'survival' },
  { label: 'Military', value: 'military' },
  { label: 'Space', value: 'space' },
  { label: 'Vampire', value: 'vampire' },
  { label: 'Zombie', value: 'zombie' },
  { label: 'Demon', value: 'demon' },
  { label: 'Angel', value: 'angel' },
  { label: 'Cyberpunk', value: 'cyberpunk' },
  { label: 'Post-Apocalyptic', value: 'post-apocalyptic' },
  { label: 'Steampunk', value: 'steampunk' },
  { label: 'Historical Fantasy', value: 'historical-fantasy' },
  { label: 'Dark Fantasy', value: 'dark-fantasy' },
  { label: 'Urban Fantasy', value: 'urban-fantasy' },
  { label: 'Comedy Fantasy', value: 'comedy-fantasy' },
];

const statusOptions = [
  { label: 'Ongoing', value: 'ongoing' },
  { label: 'Completed', value: 'completed' },
  { label: 'Hiatus', value: 'hiatus' },
];

export default function EditMangaScreen() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const mangaId = useMemo(() => {
    const rawId = params.id;
    return Array.isArray(rawId) ? rawId[0] : rawId ?? '';
  }, [params.id]);

  const { GetMangaById, manga, loading: loadingManga, error: loadError } = useGetMangaById();
  const { updateManga, loading: updatingManga } = useUpdateManga();
  const {
    toast,
    toastProgress,
    toastOpacity,
    toastTranslateY,
    toastScale,
    showToast,
    hideToast,
  } = useToastNotification();

  const { control, handleSubmit, watch, reset } = useForm<MangaData>({
    resolver: yupResolver(cadastroMangaSchema, undefined, { raw: true }),
    defaultValues: { name: '', genre: [], url: '', author: '', status: undefined, image: '' },
  });

  useEffect(() => {
    if (!mangaId || !GetMangaById) {
      return;
    }

    void GetMangaById(mangaId);
  }, [GetMangaById, mangaId]);

  useEffect(() => {
    if (!manga) {
      return;
    }

    reset({
      name: manga.name ?? '',
      genre: Array.isArray(manga.genre) ? manga.genre : [],
      url: manga.url ?? '',
      author: manga.author ?? '',
      status: isMangaStatus(manga.status) ? manga.status : undefined,
      image: manga.image ?? '',
    });
    
  }, [manga, reset]);

  const selectedGenre = watch('genre');
  const selectedGenreValues = Array.isArray(selectedGenre)
    ? selectedGenre
    : typeof selectedGenre === 'string' && selectedGenre.length > 0
      ? [selectedGenre]
      : [];
  const selectedGenreLabels = genreOptions
    .filter((option) => selectedGenreValues.includes(option.value))
    .map((option) => option.label)
    .join(', ');

  const onSubmit = async (formData: MangaData) => {
    if (!mangaId) {
      showToast('Manga id is required.', 'error');
      return;
    }

    const genreValues = Array.isArray(formData.genre)
      ? formData.genre
      : formData.genre
        ? [formData.genre]
        : [];

    const payload: UpdateMangaRequest = {
      name: formData.name,
      url: formData.url,
      author: formData.author,
      status: formData.status ?? '',
      image: formData.image?.trim() || undefined,
      genre: genreValues,
    };

    const result = await updateManga(mangaId, payload);
    if (result.success) {
      showToast('Manga updated successfully!', 'success');
      return;
    }

    showToast(result.error ?? 'Failed to update manga.', 'error');
  };

  const onInvalid = (formErrors: FieldErrors<MangaData>) => {
    showToast('Please correct the highlighted fields.', 'error');
    console.log('Form validation errors:', formErrors);
  };

  return (
    <ScreenContent title='Editar Manga' path='manga/editar/[id]'>
      <ToastNotification
        toast={toast}
        toastProgress={toastProgress}
        toastOpacity={toastOpacity}
        toastTranslateY={toastTranslateY}
        toastScale={toastScale}
        onClose={hideToast}
      />
      <TextApp className='text-2xl font-bold'>Edit your manga</TextApp>
      <Text className='w-full text-gray-600 dark:text-gray-400'>
        {mangaId ? `Editing manga ID: ${mangaId}` : 'No manga id provided.'}
      </Text>

      <ScrollView className='flex-1 w-full' showsVerticalScrollIndicator={false}>
        <View className='gap-4 flex items-center w-full'>
          <EmptyLine size='small' />

          {loadingManga && <Text className='text-black dark:text-white'>Loading manga...</Text>}
          {!loadingManga && loadError && <Text className='text-red-600 dark:text-red-400'>{loadError}</Text>}

          <View className='w-full'>
            <View className='flex-row items-center gap-1'>
              <TextApp className='font-bold '>Name: </TextApp>
              <TextApp className='font-bold text-red-600'>*</TextApp>
            </View>
            <TextField<MangaData> control={control} name='name' placeholder='Enter manga name' />
          </View>

          <View className='w-full'>
            <View className='flex-row items-center gap-1'>
              <TextApp className='font-bold'>URL:</TextApp>
              <TextApp className='font-bold text-red-600'>*</TextApp>
            </View>
            <TextField<MangaData> control={control} name='url' placeholder='Enter manga URL' />
          </View>

          <View className='w-full'>
            <View className='flex-row items-center gap-1'>
              <TextApp className='font-bold'>Author:</TextApp>
              <TextApp className='font-bold text-red-600'>*</TextApp>
            </View>
            <TextField<MangaData> control={control} name='author' placeholder='Enter author name' />
          </View>

          <View className='w-full'>
            <View className='flex-row items-center gap-1'>
              <TextApp className='font-bold'>Image:</TextApp>
            </View>
            <TextField<MangaData> control={control} name='image' placeholder='Enter image URL' />
          </View>

          <View className='w-full'>
            <View className='flex-row items-center gap-1'>
              <TextApp className='font-bold'>Status:</TextApp>
              <TextApp className='font-bold text-red-600'>*</TextApp>
            </View>
            <SelectField<MangaData>
              control={control}
              name='status'
              placeholder='Select status'
              multiple={false}
              options={statusOptions}
            />
          </View>

          <View className='w-full'>
            <View className='flex-row items-center gap-1'>
              <TextApp className='font-bold'>Genre:</TextApp>
              <TextApp className='font-bold text-red-600'>*</TextApp>
            </View>
            <SelectField<MangaData>
              control={control}
              name='genre'
              placeholder='Select genre'
              multiple
              options={genreOptions}
            />
          </View>

          <Text className='w-full text-gray-600 dark:text-gray-400'>
            {selectedGenreLabels ? `Selecionado: ${selectedGenreLabels}` : 'No genre selected'}
          </Text>

          <View className='w-full'>
            <Button
              className='w-full'
              onPress={handleSubmit(onSubmit, onInvalid)}
              variant='default'
              disabled={loadingManga || updatingManga}
            >
              <TextApp className='text-white font-bold'>
                {updatingManga ? 'Saving...' : 'Save changes'}
              </TextApp>
            </Button>
          </View>
        </View>
      </ScrollView>
    </ScreenContent>
  );
}