import { Request, Response } from 'express';
export declare const getAllAnnonces: (req: Request, res: Response) => Promise<void>;
export declare const getAnnonceById: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const createAnnonce: (req: Request, res: Response) => Promise<void>;
export declare const updateAnnonce: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteAnnonce: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getAnnoncesByUser: (req: Request, res: Response) => Promise<void>;
export declare const searchAnnonces: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=annonce.controller.d.ts.map