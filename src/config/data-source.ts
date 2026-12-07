import {config} from 'dotenv';
import { DataSource } from 'typeorm';

// Membaca file .env
config();
export default new DataSource({
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432',10),
    username: process.env.DB_USERNAME || '',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_DATABASE || '',

    // Lokasi berkas entitas hasil kompilasi TypeScript
  entities: ['dist/**/*.entity.js'],

  // Folder penyimpanan berkas migrasi
  migrations: ['dist/migrations/*.js'],

  // Wajib bernilai false agar migrasi memegang kendali penuh!
  synchronize: false,
});