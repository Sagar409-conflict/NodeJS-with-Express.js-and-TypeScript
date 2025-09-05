import { Repository } from 'typeorm';
import { AppDataSource } from '../config/typeorm';
import { User } from '../entities/User';
import { UserResponse } from '../interfaces/user';

export class UserRepository {
  private repository: Repository<User>;

  constructor() {
    this.repository = AppDataSource.getRepository(User);
  }

  async findById(id: string): Promise<User | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.repository.findOne({ where: { email } });
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.repository.findOne({ where: { username } });
  }

  async findByResetToken(resetPasswordToken: string): Promise<User | null> {
    return this.repository
      .createQueryBuilder('user')
      .where('user.resetPasswordToken = :resetPasswordToken', { resetPasswordToken })
      .andWhere('user.resetPasswordExpires > :now', { now: new Date() })
      .getOne();
  }

  async findByEmailVerificationToken(emailVerificationToken: string): Promise<User | null> {
    return this.repository
      .createQueryBuilder('user')
      .where('user.emailVerificationToken = :emailVerificationToken', { emailVerificationToken })
      .andWhere('user.emailVerificationExpires > :now', { now: new Date() })
      .getOne();
  }

  async create(userData: Partial<User>): Promise<User> {
    const user = this.repository.create(userData);
    return this.repository.save(user);
  }

  async update(id: string, userData: Partial<User>): Promise<User | null> {
    await this.repository.update(id, userData);
    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return result.affected !== 0;
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.repository.update(id, { lastLogin: new Date() });
  }

  async updateRefreshToken(id: string, refreshToken: string | null): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .update(User)
      .set({ refreshToken: refreshToken || undefined })
      .where('id = :id', { id })
      .execute();
  }

  async setResetPasswordToken(
    id: string,
    resetPasswordToken: string,
    resetPasswordExpires: Date,
  ): Promise<void> {
    await this.repository.update(id, { resetPasswordToken, resetPasswordExpires });
  }

  async clearResetPasswordToken(id: string): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .update(User)
      .set({
        resetPasswordToken: undefined,
        resetPasswordExpires: undefined,
      })
      .where('id = :id', { id })
      .execute();
  }

  async setEmailVerificationToken(
    id: string,
    emailVerificationToken: string,
    emailVerificationExpires: Date,
  ): Promise<void> {
    await this.repository.update(id, { emailVerificationToken, emailVerificationExpires });
  }

  async verifyEmail(id: string): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .update(User)
      .set({
        isVerified: true,
        emailVerificationToken: undefined,
        emailVerificationExpires: undefined,
      })
      .where('id = :id', { id })
      .execute();
  }

  async updatePassword(id: string, hashedPassword: string): Promise<void> {
    await this.repository.update(id, { password: hashedPassword });
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
  ): Promise<{ users: UserResponse[]; total: number }> {
    const [users, total] = await this.repository.findAndCount({
      select: [
        'id',
        'username',
        'firstName',
        'lastName',
        'email',
        'phone',
        'isActive',
        'isVerified',
        'role',
        'createdAt',
        'updatedAt',
        'lastLogin',
        'profileImage',
        'address',
        'referralCode',
        'socialProvider',
      ],
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return { users: users as UserResponse[], total };
  }
}

export default new UserRepository();
