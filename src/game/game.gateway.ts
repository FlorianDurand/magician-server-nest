import {
  SubscribeMessage,
  WebSocketGateway,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketServer,
} from '@nestjs/websockets';
import { Socket, Server } from 'socket.io';
import { GameService } from './game.service';
import { Spells } from './spells/spells.enums';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class GameGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;

  constructor(private readonly gameService: GameService) {}

  afterInit(server: Server) {
    this.gameService.setServer(server);
  }

  handleConnection(client: Socket) {
    const pseudo = client.handshake.query.pseudo as string;
    this.gameService.addPlayer(client, pseudo);
  }

  handleDisconnect(client: Socket) {
    this.gameService.removePlayer(client.id);
  }

  @SubscribeMessage('castSpell')
  handleCastSpell(
    client: Socket,
    payload: { spell: Spells },
  ): { status: string } {
    const result = this.gameService.castSpell(client.id, payload.spell);
    return { status: result };
  }
}
