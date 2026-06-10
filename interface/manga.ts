export interface Manga {
    id: string;
    userId?: string;
    name: string;
    url: string;
    author: string;
    status: string;
    image: string;
    genre: string[];
    timestamp?: string;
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

export interface UpdateMangaRequest {
    name?: string;
    url?: string;
    author?: string;
    image?: string;
    status?: string;
    genre?: string[];
}