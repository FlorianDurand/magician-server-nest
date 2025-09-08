import { Test, TestingModule } from '@nestjs/testing';
import { SpellService } from './spells.service';
import { Player } from '../player/player.types';
import { Spells } from './spells.enums';
import { DEFAULT_HP, DEFAULT_SHIELDS } from '../player/player.constants';
import { Socket } from 'socket.io';

describe('SpellService', () => {
  let service: SpellService;
  let mockPlayer1: Player;
  let mockPlayer2: Player;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SpellService],
    }).compile();

    service = module.get<SpellService>(SpellService);

    mockPlayer1 = {
      id: 'player1',
      pseudo: 'player1',
      socket: {} as Socket,
      hp: DEFAULT_HP,
      shields: { ...DEFAULT_SHIELDS },
      lastSpell: null,
    };
    mockPlayer2 = {
      id: 'player2',
      pseudo: 'player2',
      socket: {} as Socket,
      hp: DEFAULT_HP,
      shields: { ...DEFAULT_SHIELDS },
      lastSpell: null,
    };
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should apply attack spell damage correctly when target has no shields', () => {
    const { updatedTarget } = service.applySpellEffects(
      mockPlayer1,
      mockPlayer2,
      Spells.FIREBALL,
    );
    expect(updatedTarget.hp).toBe(DEFAULT_HP - 6);
  });

  it('should apply defense spell shields correctly to the caster', () => {
    const { updatedCaster } = service.applySpellEffects(
      mockPlayer1,
      mockPlayer2,
      Spells.FIREWALL,
    );
    expect(updatedCaster.shields.fire).toBe(3);
    expect(updatedCaster.shields.physical).toBe(3);
    expect(updatedCaster.hp).toBe(DEFAULT_HP);
  });

  it('should partially absorb attack damage with a matching shield', () => {
    mockPlayer2.shields.fire = 2;
    const { updatedTarget } = service.applySpellEffects(
      mockPlayer1,
      mockPlayer2,
      Spells.FIREBALL,
    );
    expect(updatedTarget.hp).toBe(DEFAULT_HP - 4);
    expect(updatedTarget.shields.fire).toBe(0);
  });

  it('should fully absorb attack damage with a strong matching shield', () => {
    mockPlayer2.shields.fire = 10;
    const { updatedTarget } = service.applySpellEffects(
      mockPlayer1,
      mockPlayer2,
      Spells.FIREBALL,
    );
    expect(updatedTarget.hp).toBe(DEFAULT_HP);
    expect(updatedTarget.shields.fire).toBe(4);
  });

  it('should not be affected by a non-matching shield', () => {
    mockPlayer2.shields.water = 10;
    const { updatedTarget } = service.applySpellEffects(
      mockPlayer1,
      mockPlayer2,
      Spells.FIREBALL,
    );
    expect(updatedTarget.hp).toBe(DEFAULT_HP - 6);
    expect(updatedTarget.shields.water).toBe(10);
  });
});
