import { Module } from '@nestjs/common';
import { GameServiceImpl } from './service/game.service';

@Module({
  imports: [],
  controllers: [],
  providers: [GameServiceImpl],
  exports: [GameServiceImpl],
})
export class DomainModule {}
