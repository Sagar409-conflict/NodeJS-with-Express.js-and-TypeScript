# NodeJS-with-Express.js-and-TypeScript

## Database & ORM Setup

### Prisma (PostgreSQL/MySQL/SQLite)

1. Configure your `DATABASE_URL` in `.env`.
2. Edit `prisma/schema.prisma` for your models.
3. Run migrations:
   ```bash
   npx prisma migrate dev
   ```
4. Generate client:
   ```bash
   npx prisma generate
   ```
5. Seed data: Add a `prisma/seed.ts` and run:
   ```bash
   npx prisma db seed
   ```

### TypeORM (MySQL/PostgreSQL)

1. Configure TypeORM settings in `.env` and `src/config/typeorm.ts`.
2. Entities are in `src/entities/`.
3. For auto schema sync (dev only):
   - Set `synchronize: true` in `AppDataSource`.
4. For migrations:
   ```bash
   npx typeorm migration:generate -n Init
   npx typeorm migration:run
   ```

### Drizzle ORM (PostgreSQL)

1. Configure `DATABASE_URL` in `.env`.
2. Define tables in `src/repositories/userSchema.ts`.
3. Generate migrations:
   ```bash
   npx drizzle-kit generate:pg
   npx drizzle-kit migrate:pg
   ```

### Mongoose (MongoDB)

1. Set `MONGO_URI` in `.env`.
2. Models are in `src/models/`.
3. For seeding, use a script like:
   ```bash
   ts-node src/scripts/seedMongo.ts
   ```

---

For switching databases, update the config and use the corresponding repository/service implementation.
