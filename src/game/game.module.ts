import { Module } from '@nestjs/common';
import { GameGateway } from './game.gateway';
import { GameService } from './game.service';
import { SpellService } from './spells/spells.service';

@Module({
  providers: [GameGateway, GameService, SpellService],
})
export class GameModule {}
