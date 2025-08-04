import { Attributes, Spells, SpellTypes } from './spells.enums';

export type Spell = {
  name: Spells;
  type: SpellTypes;
  damage: number;
  attribut: Attributes;
  shields?: {
    [key in Attributes]?: number;
  };
};

export type SpellsListType = {
  [key in Spells]: Spell;
};
