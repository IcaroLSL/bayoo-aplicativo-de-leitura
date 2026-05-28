export interface Manga {
    id: string;
    name: string;
    url: string;
    author: string;
    status: string;
    image: string;
    genre: string[];
}

export interface CreateMangaRequest {
    name: string;
    url: string;
    author: string;
    status: string;
    image?: string;
    genre: string[];
    userId: string;
}