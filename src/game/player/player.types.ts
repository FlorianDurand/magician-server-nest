import { Socket } from 'socket.io';
import { Attributes, Spells } from '../spells/spells.enums';

export interface Player {
  id: string;
  pseudo: string;
  socket: Socket;
  hp: number;
  shields: {
    [key in Attributes]: number;
  };
  lastSpell?: Spells | null;
}
