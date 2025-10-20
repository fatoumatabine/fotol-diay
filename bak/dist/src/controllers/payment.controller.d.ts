import { Request, Response } from 'express';
export declare const createPayment: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getPaymentById: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getPaymentsByUser: (req: Request, res: Response) => Promise<void>;
export declare const handlePaymentWebhook: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getPaymentMethods: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=payment.controller.d.ts.map