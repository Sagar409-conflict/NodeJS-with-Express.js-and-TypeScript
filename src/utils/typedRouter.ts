import { Router as ExpressRouter, RequestHandler } from 'express';

// Create a wrapper around Express Router that properly types all methods
export class TypedRouter {
  private router: ExpressRouter;

  constructor() {
    this.router = ExpressRouter();
  }

  // HTTP methods with correct typings
  get(path: string, ...handlers: RequestHandler[]): TypedRouter {
    this.router.get(path, ...handlers);
    return this;
  }

  post(path: string, ...handlers: RequestHandler[]): TypedRouter {
    this.router.post(path, ...handlers);
    return this;
  }

  put(path: string, ...handlers: RequestHandler[]): TypedRouter {
    this.router.put(path, ...handlers);
    return this;
  }

  delete(path: string, ...handlers: RequestHandler[]): TypedRouter {
    this.router.delete(path, ...handlers);
    return this;
  }

  patch(path: string, ...handlers: RequestHandler[]): TypedRouter {
    this.router.patch(path, ...handlers);
    return this;
  }

  // Apply middleware to all routes below
  use(...handlers: RequestHandler[]): TypedRouter {
    this.router.use(...handlers);
    return this;
  }

  // Return the underlying router for Express app to use
  getRouter(): ExpressRouter {
    return this.router;
  }
}

// Helper function to create a new typed router
export function createRouter(): TypedRouter {
  return new TypedRouter();
}
