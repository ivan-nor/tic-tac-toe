import { Injectable } from '@nestjs/common';
import { User } from 'domain/model/user.model';
import { StorageUser } from './datasource.model';

@Injectable()
export class UserMapper {
  toStorage(user: User): StorageUser {
    return { ...user };
  }

  toDomain(user: StorageUser): User {
    return { ...user };
  }
}
