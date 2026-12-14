import { Injectable, OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { User } from 'domain/model/user.model';
import { BOT_LOGIN, BOT_USER_ID } from 'domain/constants/bot.constants';
import { IUserRepository } from './user.interface';
import { UserMapper } from './user.mapper';
import { UserStorage } from './user.storage';
import { compareSync, hashSync } from 'bcrypt';

@Injectable()
export class UserRepository implements IUserRepository, OnModuleInit {
  constructor(
    private readonly storage: UserStorage,
    private readonly mapper: UserMapper,
  ) {}

  onModuleInit(): void {
    if (this.storage.get(BOT_USER_ID)) {
      return;
    }

    this.storage.set(
      this.mapper.toStorage({
        uuid: BOT_USER_ID,
        login: BOT_LOGIN,
        password: null,
        isBot: true,
      }),
    );
  }

  set(user: User): void {
    this.storage.set(this.mapper.toStorage(user));
  }

  get(uuid: string): User | undefined {
    const stored = this.storage.get(uuid);
    if (!stored) {
      return;
    }
    return this.mapper.toDomain(stored);
  }

  findByLogin(login: string): User | undefined {
    const stored = this.storage.findByLogin(login);
    if (!stored) {
      return;
    }
    return this.mapper.toDomain(stored);
  }

  getBot(): User {
    const bot = this.get(BOT_USER_ID);
    if (!bot) {
      throw new Error('Bot user is not seeded');
    }
    return bot;
  }

  createHuman(login: string, plainPassword: string): User {
    const user: User = {
      uuid: randomUUID(),
      login: login.trim(),
      password: hashSync(plainPassword, 10),
      isBot: false,
    };
    this.set(user);
    return user;
  }

  verifyHuman(login: string, plainPassword: string): User | undefined {
    const user = this.findByLogin(login.trim());
    if (!user || user.isBot) {
      return undefined;
    }
    if (!user.password || !compareSync(plainPassword, user.password)) {
      return undefined;
    }
    return user;
  }
}
