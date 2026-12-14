import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { UserRepository } from 'datasource/user.repository';

describe('AuthController', () => {
  let controller: AuthController;

  const userRepository = {
    findByLogin: jest.fn(),
    createHuman: jest.fn(),
    verifyHuman: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: UserRepository, useValue: userRepository }],
    }).compile();

    controller = module.get(AuthController);
    jest.clearAllMocks();
  });

  it('register: успех → login в ответе', () => {
    userRepository.findByLogin.mockReturnValue(undefined);
    userRepository.createHuman.mockReturnValue({ login: 'alice' });

    expect(
      controller.register({ login: 'alice', password: 'secret1' }),
    ).toEqual({ login: 'alice' });
    expect(userRepository.createHuman).toHaveBeenCalledWith('alice', 'secret1');
  });

  it('register: trim login', () => {
    userRepository.findByLogin.mockReturnValue(undefined);
    userRepository.createHuman.mockReturnValue({ login: 'alice' });

    controller.register({ login: '  alice  ', password: 'secret1' });
    expect(userRepository.createHuman).toHaveBeenCalledWith('alice', 'secret1');
  });

  it('register: дубликат → 409', () => {
    userRepository.findByLogin.mockReturnValue({ login: 'alice' });

    expect(() =>
      controller.register({ login: 'alice', password: 'secret1' }),
    ).toThrow(ConflictException);
  });

  it('login: успех', () => {
    userRepository.verifyHuman.mockReturnValue({ login: 'bob' });

    expect(controller.login({ login: 'bob', password: 'passw1' })).toEqual({
      login: 'bob',
    });
  });

  it('login: неверный пароль → 401', () => {
    userRepository.verifyHuman.mockReturnValue(undefined);

    expect(() =>
      controller.login({ login: 'bob', password: 'wrong1' }),
    ).toThrow(UnauthorizedException);
  });
});
