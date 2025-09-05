import { Router } from 'express';
import {
  register,
  login,
  refreshToken,
  forgotPassword,
  resetPassword,
  changePassword,
  getProfile,
  updateProfile,
  logout,
  verifyEmail,
  getAllUsers,
  getUser,
} from '../../controllers/userController';
import { uploadProfileImage, deleteProfileImage } from '../../controllers/profileImageController';
import { authenticate, authorize } from '../../middlewares/auth';
import { validateRequest } from '../../middlewares/validateRequest';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  refreshTokenSchema,
} from '../../validators/userValidators';
import fileUploadMiddleware from '../../middlewares/fileUpload';

const router = Router();

// Public routes (no authentication required)
router.post('/register', validateRequest(registerSchema), register);
router.post('/login', validateRequest(loginSchema), login);
router.post('/refresh-token', validateRequest(refreshTokenSchema), refreshToken);
router.post('/forgot-password', validateRequest(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', validateRequest(resetPasswordSchema), resetPassword);
router.get('/verify-email', verifyEmail);

// Protected routes (authentication required)
router.use(authenticate); // Apply authentication middleware to all routes below
router.post('/change-password', validateRequest(changePasswordSchema), changePassword);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/logout', logout);

// Profile image routes
router.post('/profile/image', fileUploadMiddleware.uploadSingleFile('image'), uploadProfileImage);
router.delete('/profile/image', deleteProfileImage);

// Admin routes (authentication + admin role required)
router.get('/all', authorize(['admin']), getAllUsers);
router.get('/:id', authorize(['admin']), getUser);

export default router;
