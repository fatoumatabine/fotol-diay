"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateRequest = exports.validate = exports.validateQuery = exports.validateParams = exports.validateBody = void 0;
const zod_1 = require("zod");
const errorHandler_1 = require("./errorHandler");
// Middleware factory for validating request body
const validateBody = (schema) => {
    return (req, res, next) => {
        try {
            const validatedData = schema.parse(req.body);
            req.body = validatedData;
            next();
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                const validationErrors = error.errors.map(err => ({
                    field: err.path.join('.'),
                    message: err.message,
                }));
                next(new errorHandler_1.ValidationError('Validation failed', validationErrors));
            }
            else {
                next(error);
            }
        }
    };
};
exports.validateBody = validateBody;
// Middleware factory for validating request parameters
const validateParams = (schema) => {
    return (req, res, next) => {
        try {
            const validatedData = schema.parse(req.params);
            req.params = validatedData;
            next();
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                const validationErrors = error.errors.map(err => ({
                    field: err.path.join('.'),
                    message: err.message,
                }));
                next(new errorHandler_1.ValidationError('Invalid parameters', validationErrors));
            }
            else {
                next(error);
            }
        }
    };
};
exports.validateParams = validateParams;
// Middleware factory for validating request query
const validateQuery = (schema) => {
    return (req, res, next) => {
        try {
            const validatedData = schema.parse(req.query);
            req.query = validatedData;
            next();
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                const validationErrors = error.errors.map(err => ({
                    field: err.path.join('.'),
                    message: err.message,
                }));
                next(new errorHandler_1.ValidationError('Invalid query parameters', validationErrors));
            }
            else {
                next(error);
            }
        }
    };
};
exports.validateQuery = validateQuery;
// Combined validation middleware
exports.validate = {
    body: exports.validateBody,
    params: exports.validateParams,
    query: exports.validateQuery,
};
// Universal validation middleware that accepts source type
const validateRequest = (schema, source = 'body') => {
    return (req, res, next) => {
        try {
            let dataToValidate;
            switch (source) {
                case 'body':
                    dataToValidate = req.body;
                    break;
                case 'query':
                    dataToValidate = req.query;
                    break;
                case 'params':
                    dataToValidate = req.params;
                    break;
                default:
                    dataToValidate = req.body;
            }
            const validatedData = schema.parse(dataToValidate);
            switch (source) {
                case 'body':
                    req.body = validatedData;
                    break;
                case 'query':
                    req.query = validatedData;
                    break;
                case 'params':
                    req.params = validatedData;
                    break;
            }
            next();
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                const validationErrors = error.errors.map(err => ({
                    field: err.path.join('.'),
                    message: err.message,
                }));
                next(new errorHandler_1.ValidationError(`Invalid ${source} data`, validationErrors));
            }
            else {
                next(error);
            }
        }
    };
};
exports.validateRequest = validateRequest;
