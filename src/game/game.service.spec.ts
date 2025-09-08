import { Test, TestingModule } from '@nestjs/testing';
import { GameService } from './game.service';
import { SpellService } from './spells/spells.service';
import { Server, Socket } from 'socket.io';
import { Spells } from './spells/spells.enums';
import { Player } from './player/player.types';

describe('GameService', () => {
  let gameService: GameService;
  let spellService: SpellService;
  let mockSocket: Partial<Socket>;
  let mockServer: Partial<Server>;

  beforeEach(async () => {
    mockSocket = {
      id: 'player1',
      join: jest.fn(),
      emit: jest.fn(),
    };

    mockServer = {
      to: jest.fn().mockReturnThis(),
      emit: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GameService,
        {
          provide: SpellService,
          useValue: {
            applySpellEffects: jest.fn((caster: Player, target: Player) => ({
              updatedCaster: caster,
              updatedTarget: { ...target, hp: target.hp - 10 },
            })),
          },
        },
      ],
    }).compile();

    gameService = module.get<GameService>(GameService);
    spellService = module.get<SpellService>(SpellService);
    gameService.setServer(mockServer as Server);
  });

  it('should put a single player in the waiting queue', () => {
    gameService.addPlayer(mockSocket as Socket, 'player1');
    expect(mockSocket.emit).toHaveBeenCalledWith('status', {
      message: 'Waiting for another player...',
    });
  });

  it('should create a game when a second player connects', () => {
    const player1Socket = {
      id: 'player1',
      join: jest.fn(),
      emit: jest.fn(),
    } as Partial<Socket>;
    const player2Socket = {
      id: 'player2',
      join: jest.fn(),
      emit: jest.fn(),
    } as Partial<Socket>;

    gameService.addPlayer(player1Socket as Socket, 'player1');
    gameService.addPlayer(player2Socket as Socket, 'player2');

    expect(player1Socket.join).toHaveBeenCalledWith(expect.any(String));
    expect(player2Socket.join).toHaveBeenCalledWith(expect.any(String));
    expect(mockServer.to).toHaveBeenCalledWith(expect.any(String));
    expect(mockServer.emit).toHaveBeenCalledWith(
      'gameStarted',
      expect.any(Object),
    );
  });

  it('should call spellService and emit updates when a spell is cast', () => {
    const player1Socket = {
      id: 'player1',
      join: jest.fn(),
      emit: jest.fn(),
    } as Partial<Socket>;
    const player2Socket = {
      id: 'player2',
      join: jest.fn(),
      emit: jest.fn(),
    } as Partial<Socket>;
    gameService.addPlayer(player1Socket as Socket, 'player1');
    gameService.addPlayer(player2Socket as Socket, 'player2');

    gameService.castSpell('player1', Spells.FIREBALL);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(spellService.applySpellEffects).toHaveBeenCalled();
    expect(mockServer.emit).toHaveBeenCalledWith(
      'gameStateUpdate',
      expect.any(Object),
    );
  });
});
