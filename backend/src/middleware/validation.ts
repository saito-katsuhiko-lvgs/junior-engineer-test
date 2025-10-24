import { Request, Response, NextFunction } from 'express';

export interface ValidationRule {
  field: string;
  required?: boolean;
  type?: 'string' | 'number' | 'boolean' | 'email' | 'uuid';
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean | string;
}

export class ValidationError extends Error {
  public details: any;
  
  constructor(message: string, details: any) {
    super(message);
    this.name = 'ValidationError';
    this.details = details;
  }
}

const validateRequest = (rules: ValidationRule[], source: 'body' | 'params' | 'query' = 'body') => {
  return (req: Request, res: Response, next: NextFunction) => {
    const data = req[source];
    const errors: any = {};

    for (const rule of rules) {
      const value = data[rule.field];

      // Check required fields
      if (rule.required && (value === undefined || value === null || value === '')) {
        errors[rule.field] = `${rule.field} is required`;
        continue;
      }

      // Skip validation if field is not required and empty
      if (!rule.required && (value === undefined || value === null || value === '')) {
        continue;
      }

      // Type validation
      if (rule.type) {
        switch (rule.type) {
          case 'string':
            if (typeof value !== 'string') {
              errors[rule.field] = `${rule.field} must be a string`;
              continue;
            }
            break;
          case 'number':
            if (typeof value !== 'number' && isNaN(Number(value))) {
              errors[rule.field] = `${rule.field} must be a number`;
              continue;
            }
            break;
          case 'boolean':
            if (typeof value !== 'boolean') {
              errors[rule.field] = `${rule.field} must be a boolean`;
              continue;
            }
            break;
          case 'email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
              errors[rule.field] = `${rule.field} must be a valid email`;
              continue;
            }
            break;
          case 'uuid':
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
            if (!uuidRegex.test(value)) {
              errors[rule.field] = `${rule.field} must be a valid UUID`;
              continue;
            }
            break;
        }
      }

      // String length validation
      if (rule.minLength && typeof value === 'string' && value.length < rule.minLength) {
        errors[rule.field] = `${rule.field} must be at least ${rule.minLength} characters`;
        continue;
      }

      if (rule.maxLength && typeof value === 'string' && value.length > rule.maxLength) {
        errors[rule.field] = `${rule.field} must be no more than ${rule.maxLength} characters`;
        continue;
      }

      // Number range validation
      const numValue = Number(value);
      if (rule.min !== undefined && !isNaN(numValue) && numValue < rule.min) {
        errors[rule.field] = `${rule.field} must be at least ${rule.min}`;
        continue;
      }

      if (rule.max !== undefined && !isNaN(numValue) && numValue > rule.max) {
        errors[rule.field] = `${rule.field} must be no more than ${rule.max}`;
        continue;
      }

      // Pattern validation
      if (rule.pattern && typeof value === 'string' && !rule.pattern.test(value)) {
        errors[rule.field] = `${rule.field} format is invalid`;
        continue;
      }

      // Custom validation
      if (rule.custom) {
        const result = rule.custom(value);
        if (result !== true) {
          errors[rule.field] = typeof result === 'string' ? result : `${rule.field} is invalid`;
          continue;
        }
      }
    }

    if (Object.keys(errors).length > 0) {
      return next(new ValidationError('Validation failed', errors));
    }

    next();
  };
};

export default validateRequest;