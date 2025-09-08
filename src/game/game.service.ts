import { Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { Spells } from './spells/spells.enums';
import { Player } from './player/player.types';
import { DEFAULT_HP, DEFAULT_SHIELDS } from './player/player.constants';
import { SpellService } from './spells/spells.service';

export interface Game {
  id: string;
  players: [Player, Player];
}

@Injectable()
export class GameService {
  private server: Server;
  private waitingPlayer: Player | null = null;
  private games: Map<string, Game> = new Map();
  private playerToGame: Map<string, string> = new Map();

  constructor(private readonly spellService: SpellService) {}

  setServer(server: Server) {
    this.server = server;
  }

  addPlayer(playerSocket: Socket, pseudo: string) {
    const player: Player = {
      id: playerSocket.id,
      pseudo,
      socket: playerSocket,
      hp: DEFAULT_HP,
      shields: { ...DEFAULT_SHIELDS },
      lastSpell: null,
    };

    if (this.waitingPlayer) {
      this.createGame(this.waitingPlayer, player);
      this.waitingPlayer = null;
    } else {
      this.waitingPlayer = player;
      player.socket.emit('status', {
        message: 'Waiting for another player...',
      });
    }
  }

  removePlayer(playerId: string) {
    if (this.waitingPlayer && this.waitingPlayer.id === playerId) {
      this.waitingPlayer = null;
    }

    const gameId = this.playerToGame.get(playerId);
    if (gameId) {
      const game = this.games.get(gameId);
      if (game) {
        const opponent = game.players.find((p) => p.id !== playerId);
        if (opponent) {
          opponent.socket.emit('opponentDisconnected', {
            message: 'Your opponent has disconnected.',
          });
        }
        this.games.delete(gameId);
        this.playerToGame.delete(game.players[0].id);
        this.playerToGame.delete(game.players[1].id);
      }
    }
  }

  castSpell(casterId: string, spellName: Spells): string {
    const gameId = this.playerToGame.get(casterId);
    if (!gameId) return 'Player not in a game';

    const game = this.games.get(gameId);
    if (!game) return 'Game not found';

    const casterIndex = game.players.findIndex((p) => p.id === casterId);
    const targetIndex = game.players.findIndex((p) => p.id !== casterId);
    if (casterIndex === -1 || targetIndex === -1)
      return 'Could not find players in game';

    game.players[casterIndex].lastSpell = spellName;

    const { updatedCaster, updatedTarget } =
      this.spellService.applySpellEffects(
        game.players[casterIndex],
        game.players[targetIndex],
        spellName,
      );

    game.players[casterIndex] = updatedCaster;
    game.players[targetIndex] = updatedTarget;

    const gameState = {
      players: game.players.map((p) => ({
        id: p.id,
        pseudo: p.pseudo,
        hp: p.hp,
        shields: p.shields,
        lastSpell: p.lastSpell,
      })),
    };

    this.server.to(gameId).emit('gameStateUpdate', gameState);

    if (updatedTarget.hp === 0) {
      this.endGame(gameId, casterId);
    }
    return 'ok';
  }

  private createGame(player1: Player, player2: Player) {
    const gameId = `game_${Date.now()}`;
    const game: Game = {
      id: gameId,
      players: [player1, player2],
    };
    this.games.set(gameId, game);
    this.playerToGame.set(player1.id, gameId);
    this.playerToGame.set(player2.id, gameId);

    void player1.socket.join(gameId);
    void player2.socket.join(gameId);

    this.server.to(gameId).emit('gameStarted', {
      gameId: gameId,
      players: game.players.map((p) => ({
        id: p.id,
        pseudo: p.pseudo,
        hp: p.hp,
        shields: p.shields,
        lastSpell: p.lastSpell,
      })),
    });
  }

  private endGame(gameId: string, winnerId: string) {
    const game = this.games.get(gameId);
    if (game) {
      this.server.to(gameId).emit('gameOver', { winner: winnerId });
      this.games.delete(gameId);
      this.playerToGame.delete(game.players[0].id);
      this.playerToGame.delete(game.players[1].id);
    }
  }
}
