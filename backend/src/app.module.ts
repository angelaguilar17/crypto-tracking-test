import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoinsModule } from './coins/coins.module.js';
import { ItemsModule } from './items/items.module.js';
import { ScheduleModule } from '@nestjs/schedule';
import { SyncModule } from './sync/sync.module.js';

@Module({
  imports: [
    // Lee variables del .env
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['../.env'],
    }),

    // Conexión a PostgreSQL
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.getOrThrow<string>('DB_HOST'),
        port: Number(config.getOrThrow<string>('DB_PORT')),
        username: config.getOrThrow<string>('DB_USER'),
        password: config.getOrThrow<string>('DB_PASSWORD'),
        database: config.getOrThrow<string>('DB_NAME'),
        autoLoadEntities: true, // registra las entidades de cada módulo
        synchronize: false,     // la estructura se maneja con MIGRACIONES
        migrations: ['dist/database/migrations/*.js'],
        migrationsRun: true,
      }),
      
    }),

    ScheduleModule.forRoot(), // Habilita tareas programadas

    CoinsModule,
    ItemsModule,
    SyncModule,
  ],
})
export class AppModule {}