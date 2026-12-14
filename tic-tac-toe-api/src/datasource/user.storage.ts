import { Injectable } from '@nestjs/common';
import { StorageUser } from './datasource.model';

@Injectable()
export class UserStorage {
  users = new Map<string, StorageUser>();

  set(user: StorageUser): void {
    this.users.set(user.uuid, user);
  }

  get(uuid: string): StorageUser | undefined {
    return this.users.get(uuid);
  }

  findByLogin(login: string): StorageUser | undefined {
    for (const user of this.users.values()) {
      if (user.login === login) {
        return user;
      }
    }
    return undefined;
  }
}
