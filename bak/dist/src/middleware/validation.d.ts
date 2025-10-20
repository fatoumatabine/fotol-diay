import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
export declare const validateBody: (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => void;
export declare const validateParams: (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => void;
export declare const validateQuery: (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => void;
export declare const validate: {
    body: (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => void;
    params: (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => void;
    query: (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => void;
};
export declare const validateRequest: (schema: ZodSchema, source?: "body" | "query" | "params") => (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=validation.d.ts.map