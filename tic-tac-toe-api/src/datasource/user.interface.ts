import { User } from 'domain/model/user.model';

export interface IUserRepository {
  get(uuid: string): User | undefined;

  findByLogin(login: string): User | undefined;

  set(user: User): void;

  createHuman(login: string, password: string): User;

  getBot(): User;
}
