import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { WebController } from './web.controller';
import { WebMapper } from './web.mapper';
import { DomainModule } from 'domain/domain.module';
import { DatasourceModule } from 'datasource/datasource.module';

@Module({
  imports: [DomainModule, DatasourceModule],
  controllers: [AuthController, WebController],
  providers: [WebMapper],
})
export class WebModule {}
