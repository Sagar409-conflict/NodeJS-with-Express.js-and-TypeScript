import { User } from '../entities/User';

declare global {
  namespace Express {
    // Extend Express's Request interface to include our User type
    interface Request {
      user?: User;
    }
  }
}

// This export is needed to make this a module
export {};
