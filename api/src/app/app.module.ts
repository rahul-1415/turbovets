// import { Module } from '@nestjs/common';
// import { AppController } from './app.controller';
// import { AppService } from './app.service';

// @Module({
//   imports: [],
//   controllers: [AppController],
//   providers: [AppService],
// })
// export class AppModule {}


// apps/api/src/app/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { TasksModule } from './tasks/tasks.module';
import { User } from './entities/user.entity';
import { Organization } from './entities/org.entity';
import { Task } from './entities/task.entity';

@Module({
  imports: [
    // Load .env configuration globally
    ConfigModule.forRoot({ isGlobal: true, envFilePath: 'apps/api/.env' }),
    // Database connection
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT) || 5432,
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
      entities: [User, Organization, Task],
      synchronize: true,  // auto-create tables in development (disable in production)
    }),
    AuthModule,
    TasksModule,
  ],
})
export class AppModule {}
