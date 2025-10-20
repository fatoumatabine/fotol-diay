export interface AnnonceImage {
    url: string;
    publicId: string;
    isMain: boolean;
}
export interface CreateAnnonceInput {
    title: string;
    description: string;
    price: number;
    category: string;
    condition: string;
    location: string;
    images: AnnonceImage[];
}
export interface UpdateAnnonceInput extends Partial<CreateAnnonceInput> {
    id: string;
}
export interface CloudinaryResponse {
    path: string;
    filename: string;
    public_id: string;
}
//# sourceMappingURL=annonce.types.d.ts.map