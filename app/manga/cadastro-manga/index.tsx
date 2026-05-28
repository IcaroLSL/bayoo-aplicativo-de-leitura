import * as yup from 'yup';
import * as SecureStore from 'expo-secure-store';
import { cadastroMangaSchema } from 'Schemas/cadastroMangaSchemas';
import { yupResolver } from '@hookform/resolvers/yup';
import { TextField } from 'Components/UI/FormFields/TextField';
import { SelectField } from 'Components/UI/FormFields/SelectField';
import { TextApp } from 'Components/UI/Text';
import { Button } from 'Components/UI/Button';
import { ToastNotification } from 'Components/UI/ToastNotification';
import { EmptyLine } from 'Components/UI/EmptyLine';
import { ScreenContent } from 'Components/Page/ScreenContent';
import { FieldErrors, useForm } from 'react-hook-form';
import { useCreateManga } from 'Hooks/useCreateManga';
import { useToastNotification } from 'Hooks/useToastNotification';
import { CreateMangaRequest } from 'interface/manga';
import { View, Text, ScrollView } from 'react-native';

type MangaData = Omit<yup.InferType<typeof cadastroMangaSchema>, 'image'> & {
    image: string | undefined;
};

export default function Manga() {
    const allowMultipleGenres = true;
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

    const { control, handleSubmit, watch } = useForm<MangaData>({
        resolver: yupResolver(cadastroMangaSchema, undefined, { raw: true }),
        defaultValues: { name: '', genre: allowMultipleGenres ? [] : '', url: '', author: '', status: undefined, image: '' },
    });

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

    const { createManga, loading } = useCreateManga();
    const {
        toast,
        toastProgress,
        toastOpacity,
        toastTranslateY,
        toastScale,
        showToast,
        hideToast,
    } = useToastNotification();

    const onSubmit = async (formData: MangaData) => {
        const genreValues = Array.isArray(formData.genre)
            ? formData.genre
            : formData.genre
                ? [formData.genre]
                : [];

        const payload: CreateMangaRequest = {
            name: formData.name,
            url: formData.url,
            author: formData.author,
            status: formData.status ?? '',
            image: formData.image?.trim() || undefined,
            genre: genreValues,
            userId: await SecureStore.getItemAsync('user_id') || '',
        };

        const result = await createManga(payload);
        if (result.success) {
            showToast('Manga created successfully!', 'success');
            return;
        }

        showToast(result.error ?? 'Failed to create manga.', 'error');
    };

    const onInvalid = (formErrors: FieldErrors<MangaData>) => {
        showToast('Please correct the highlighted fields.', 'error');
        console.log('Form validation errors:', formErrors);
    };

	return (
		<ScreenContent title='Manga' path='manga/index'>
			<ToastNotification
                toast={toast}
                toastProgress={toastProgress}
                toastOpacity={toastOpacity}
                toastTranslateY={toastTranslateY}
                toastScale={toastScale}
                onClose={hideToast}
            />
			<TextApp className='text-2xl font-bold'>Register your manga</TextApp>
            <ScrollView className='flex-1 w-full' showsVerticalScrollIndicator={false} >
                <View className='gap-4 flex items-center w-full'>
                  <EmptyLine size='small' />
                    <View className='w-full'>
                        <View className='flex-row items-center gap-1'>
                            <TextApp className='font-bold '>Name: </TextApp>
                            <TextApp className='font-bold text-red-600'>*</TextApp>
                        </View>
    	    		    <TextField<MangaData> control={control}	name='name'	placeholder='Enter manga name'	/>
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
                        <SelectField<MangaData> control={control} name='status' placeholder='Select status' multiple={false} options={[
                            { label: 'Ongoing', value: 'ongoing' }, 
                            { label: 'Completed', value: 'completed' }, 
                            { label: 'Hiatus', value: 'hiatus' }
                        ]} />
                    </View>
                    <View className='w-full'>
                        <View className='flex-row items-center gap-1'>
                            <TextApp className='font-bold'>Genre:</TextApp>
                            <TextApp className='font-bold text-red-600'>*</TextApp>
                        </View>
                        <SelectField<MangaData> control={control} name='genre' placeholder='Select genre' multiple={allowMultipleGenres} options={genreOptions} />
                    </View>
                        <Text className='w-full text-gray-600 dark:text-gray-400'>
                            {selectedGenreLabels ? `Selecionado: ${selectedGenreLabels}` : 'No genre selected'}
                        </Text>

                    <View className='w-full'>
                        <Button className='w-full' onPress={handleSubmit(onSubmit, onInvalid)} variant="default" disabled={loading}>
                            <TextApp className='text-white font-bold'>
                                {loading ? 'Sending...' : 'Submit'}
                            </TextApp>
                        </Button>
                    </View>
                </View>
            </ScrollView>
        </ScreenContent>
	);
}
