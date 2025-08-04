import { Injectable } from '@nestjs/common';
import { Player } from '../player/player.types';
import { SPELLS_LIST } from './spells.data';
import { Spells, SpellTypes } from './spells.enums';

@Injectable()
export class SpellService {
  applySpellEffects(
    caster: Player,
    target: Player,
    spellName: Spells,
  ): { updatedCaster: Player; updatedTarget: Player } {
    const spell = SPELLS_LIST[spellName];
    if (!spell) {
      console.warn(`Spell ${spellName} not found`);
      return { updatedCaster: caster, updatedTarget: target };
    }

    if (spell.type === SpellTypes.ATTACK) {
      const spellAttribute = spell.attribut;
      const shieldValue = target.shields[spellAttribute] || 0;

      const absorbedDamage = Math.min(shieldValue, spell.damage);
      const actualDamage = spell.damage - absorbedDamage;

      target.shields[spellAttribute] -= absorbedDamage;
      target.hp -= actualDamage;
      target.hp = Math.max(0, target.hp);
    } else if (spell.type === SpellTypes.DEFENSE && spell.shields) {
      for (const key in spell.shields) {
        const attribute = key as keyof typeof spell.shields;
        caster.shields[attribute] =
          (caster.shields[attribute] || 0) + (spell.shields[attribute] || 0);
      }
    }

    return { updatedCaster: caster, updatedTarget: target };
  }
}
