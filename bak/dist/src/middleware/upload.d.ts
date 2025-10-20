import { Request, Response, NextFunction } from 'express';
export declare const uploadSingleImage: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, ParsedQs, Record<string, any>>;
export declare const uploadMultipleImages: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, ParsedQs, Record<string, any>>;
export interface CloudinaryFile extends Express.Multer.File {
    path: string;
    filename: string;
    public_id: string;
}
export declare const handleUploadError: (error: any, req: Request, res: Response, next: NextFunction) => Response<any, Record<string, any>> | undefined;
export declare const deleteImage: (publicId: string) => Promise<void>;
//# sourceMappingURL=upload.d.ts.map