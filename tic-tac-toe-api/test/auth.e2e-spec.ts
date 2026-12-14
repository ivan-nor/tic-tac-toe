import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Auth API (e2e)', () => {
  let app: INestApplication<App>;
  let server: App;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    server = app.getHttpServer();
  });

  afterEach(async () => {
    await app.close();
  });

  it('register → login → игра с тем же логином', async () => {
    await request(server)
      .post('/auth/register')
      .send({ login: 'alice', password: 'secret1' })
      .expect(201)
      .expect({ login: 'alice' });

    await request(server)
      .post('/auth/login')
      .send({ login: 'alice', password: 'secret1' })
      .expect(200)
      .expect({ login: 'alice' });

    const game = await request(server)
      .post('/game')
      .send({ login: 'alice', vsComputer: true })
      .expect(201);

    expect(game.body.creatorLogin).toBe('alice');
  });

  it('register duplicate → 409 UserAlreadyExists', async () => {
    await request(server)
      .post('/auth/register')
      .send({ login: 'bob', password: 'passw1' })
      .expect(201);

    const dup = await request(server)
      .post('/auth/register')
      .send({ login: 'bob', password: 'passw2' })
      .expect(409);

    expect(dup.body.message).toBe('UserAlreadyExists');
  });

  it('login неверный пароль → 401 InvalidCredentials', async () => {
    await request(server)
      .post('/auth/register')
      .send({ login: 'carol', password: 'right1' })
      .expect(201);

    const wrong = await request(server)
      .post('/auth/login')
      .send({ login: 'carol', password: 'wrong1' })
      .expect(401);

    expect(wrong.body.message).toBe('InvalidCredentials');
  });
});
