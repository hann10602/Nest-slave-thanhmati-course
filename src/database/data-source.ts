import { MongooseModuleOptions } from '@nestjs/mongoose';
import { databaseConfig } from '@/config/database.config';

export const mongooseConfig: MongooseModuleOptions = {
  uri: databaseConfig.url,
};
