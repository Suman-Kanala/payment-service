import { Module, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async (cs: ConfigService) => {
        const uri = cs.get('database.uri');
        const dbName = cs.get('database.dbName');
        if (!uri) {
          new Logger('DatabaseModule').warn('MONGODB_URI not set - using mongo-payment');
          return { uri: 'mongodb://mongo-payment:27017', dbName, serverSelectionTimeoutMS: 5000 };
        }
        return { uri, dbName, serverSelectionTimeoutMS: 5000 };
      },
    }),
  ],
  exports: [MongooseModule],
})
export class DatabaseModule {}
