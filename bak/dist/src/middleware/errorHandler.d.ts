import { Request, Response, NextFunction } from 'express';
export interface AppError extends Error {
    statusCode?: number;
    isOperational?: boolean;
    errors?: any[];
}
export declare class ValidationError extends Error implements AppError {
    errors?: any[] | undefined;
    statusCode: number;
    isOperational: boolean;
    constructor(message: string, errors?: any[] | undefined);
}
export declare class AuthenticationError extends Error implements AppError {
    statusCode: number;
    isOperational: boolean;
    constructor(message?: string);
}
export declare class AuthorizationError extends Error implements AppError {
    statusCode: number;
    isOperational: boolean;
    constructor(message?: string);
}
export declare class NotFoundError extends Error implements AppError {
    statusCode: number;
    isOperational: boolean;
    constructor(message?: string);
}
export declare class ConflictError extends Error implements AppError {
    statusCode: number;
    isOperational: boolean;
    constructor(message?: string);
}
export declare class RateLimitError extends Error implements AppError {
    statusCode: number;
    isOperational: boolean;
    constructor(message?: string);
}
export declare const errorHandler: (err: Error | AppError, req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=errorHandler.d.ts.map