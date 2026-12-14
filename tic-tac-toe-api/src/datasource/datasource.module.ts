import { Module } from '@nestjs/common';
import { DatasourceMapper } from './datasource.mapper';
import { GameRepository } from './datasource.repository';
import { GameStorage } from './datasource.storage';
import { UserMapper } from './user.mapper';
import { UserRepository } from './user.repository';
import { UserStorage } from './user.storage';

@Module({
  providers: [
    GameStorage,
    DatasourceMapper,
    GameRepository,
    UserStorage,
    UserMapper,
    UserRepository,
  ],
  exports: [GameRepository, UserRepository],
})
export class DatasourceModule {}
