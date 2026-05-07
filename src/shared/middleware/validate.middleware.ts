import type { Request, Response, NextFunction } from "express";
import type { z } from "zod";

type ValidationSchemas = {
  body?: z.ZodTypeAny;
  query?: z.ZodTypeAny;
  params?: z.ZodTypeAny;
}

export function validate(schemas: ValidationSchemas) {
  return (_req: Request, res: Response, next: NextFunction) => {
    try {
      res.locals.validated = {
        body: schemas.body ? schemas.body.parse(_req.body) : undefined,
        query: schemas.query ? schemas.query.parse(_req.query) : undefined,
        params: schemas.params ? schemas.params.parse(_req.params) : undefined,
      };
      
      next();
    } catch (error) {
      next(error);
    }
  }
}