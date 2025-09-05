// This file extends Express's Request interface to include our user property
import { User } from '../entities/User';

declare global {
  namespace Express {
    // Extend Express's User interface
    interface User extends Omit<import('../entities/User').User, 'id'> {
      id: string;
      role: string;
    }
  }
}

// This export is needed to make this a module
export {};
