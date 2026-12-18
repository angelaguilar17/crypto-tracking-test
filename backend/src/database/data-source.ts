import { config } from 'dotenv';
import { DataSource } from 'typeorm';

config({ path: '../.env' }); 

/**
 * Configuración que usa el CLI de typeorm para generar y ejecutar migraciones.
 */
export default new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    entities: ['dist/**/*.entity.js'],
    migrations: ['dist/database/migrations/*.js'],
});