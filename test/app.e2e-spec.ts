import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { io, Socket } from 'socket.io-client';
import { AppModule } from '../src/app.module';
import { Spells } from '../src/game/spells/spells.enums';
import { Game } from 'src/game/game.service';

describe('Game E2E', () => {
  let app: INestApplication;
  let clientSocket1: Socket;
  let clientSocket2: Socket;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.listen(3001);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach((done) => {
    // eslint-disable-next-line
    const port = app.getHttpServer()?.address().port;
    clientSocket1 = io(`http://localhost:${port}`);
    clientSocket2 = io(`http://localhost:${port}`);
    let connectCount = 0;
    const onConnect = () => {
      connectCount++;
      if (connectCount === 2) {
        done();
      }
    };
    clientSocket1.on('connect', onConnect);
    clientSocket2.on('connect', onConnect);
  });

  afterEach(() => {
    clientSocket1.disconnect();
    clientSocket2.disconnect();
  });

  it('should start a game when two players connect and update state after a spell cast', (done) => {
    clientSocket1.on('gameStarted', (game: Game) => {
      expect(game).toBeDefined();
      expect(game.players).toHaveLength(2);
      clientSocket1.emit('castSpell', { spell: Spells.FIREBALL });
    });

    clientSocket2.on('gameStateUpdate', (gameState: Game) => {
      expect(gameState).toBeDefined();
      const targetPlayer = gameState.players.find(
        (p) => p.id === clientSocket2.id,
      );
      expect(targetPlayer?.hp).toBeLessThan(100);
      done();
    });
  });
});
