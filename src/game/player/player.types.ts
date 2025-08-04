import { Socket } from 'socket.io';
import { Attributes } from '../spells/spells.enums';

export interface Player {
  id: string;
  socket: Socket;
  hp: number;
  shields: {
    [key in Attributes]: number;
  };
}
