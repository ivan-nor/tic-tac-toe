import { UserRepository } from './user.repository';
import { UserStorage } from './user.storage';
import { UserMapper } from './user.mapper';
import { compareSync } from 'bcrypt';
import { BOT_USER_ID, BOT_LOGIN } from 'domain/constants/bot.constants';

function makeRepo(): UserRepository {
  return new UserRepository(new UserStorage(), new UserMapper());
}

describe('UserRepository (BU-27)', () => {
  it('onModuleInit сидит бота со стабильным uuid и логином', () => {
    const repo = makeRepo();
    repo.onModuleInit();
    const bot = repo.get(BOT_USER_ID);
    expect(bot).toBeDefined();
    expect(bot?.login).toBe(BOT_LOGIN);
    expect(bot?.isBot).toBe(true);
    expect(bot?.password).toBeNull();
  });

  it('onModuleInit идемпотентен: повторный вызов не перезаписывает', () => {
    const repo = makeRepo();
    repo.onModuleInit();
    const first = repo.get(BOT_USER_ID);
    repo.onModuleInit();
    const second = repo.get(BOT_USER_ID);
    expect(second).toEqual(first);
  });

  it('getBot без onModuleInit → бросает ошибку', () => {
    expect(() => makeRepo().getBot()).toThrow('Bot user is not seeded');
  });

  it('getBot после onModuleInit возвращает бота', () => {
    const repo = makeRepo();
    repo.onModuleInit();
    expect(repo.getBot().uuid).toBe(BOT_USER_ID);
  });

  it('get несуществующего пользователя → undefined', () => {
    expect(makeRepo().get('missing')).toBeUndefined();
  });

  it('findByLogin несуществующего → undefined', () => {
    expect(makeRepo().findByLogin('nobody')).toBeUndefined();
  });

  it('createHuman: uuid, trim логина, хэш пароля, isBot=false', () => {
    const repo = makeRepo();
    const user = repo.createHuman('  alice  ', 'secret');
    expect(user.login).toBe('alice');
    expect(user.password).not.toBe('secret');
    expect(compareSync('secret', user.password!)).toBe(true);
    expect(user.isBot).toBe(false);
    expect(user.uuid).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('verifyHuman: верный пароль → пользователь, неверный → undefined', () => {
    const repo = makeRepo();
    repo.createHuman('alice', 'secret');
    expect(repo.verifyHuman('alice', 'secret')?.login).toBe('alice');
    expect(repo.verifyHuman('alice', 'wrong')).toBeUndefined();
    expect(repo.verifyHuman('nobody', 'secret')).toBeUndefined();
  });

  it('createHuman сохраняет пользователя: get и findByLogin находят', () => {
    const repo = makeRepo();
    const created = repo.createHuman('alice', 'secret');
    expect(repo.get(created.uuid)?.login).toBe('alice');
    expect(repo.findByLogin('alice')?.uuid).toBe(created.uuid);
  });

  it('createHuman не мешает найти бота по логину после onModuleInit', () => {
    const repo = makeRepo();
    repo.onModuleInit();
    repo.createHuman('alice', 'secret');
    expect(repo.findByLogin(BOT_LOGIN)?.uuid).toBe(BOT_USER_ID);
    expect(repo.findByLogin('alice')?.login).toBe('alice');
  });

  it('два createHuman с одним логином создают разные uuid', () => {
    const repo = makeRepo();
    const a = repo.createHuman('alice', 'p1');
    const b = repo.createHuman('alice', 'p2');
    expect(a.uuid).not.toBe(b.uuid);
  });
});
