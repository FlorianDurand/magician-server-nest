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
      let remainingDamage = spell.damage;
      const spellAttribute = spell.attribut;

      // 1. Elemental Shield
      if (target.shields[spellAttribute] > 0) {
        const absorbedByElemental = Math.min(
          remainingDamage,
          target.shields[spellAttribute],
        );
        target.shields[spellAttribute] -= absorbedByElemental;
        remainingDamage -= absorbedByElemental;
      }

      // 2. Physical Shield
      if (remainingDamage > 0 && target.shields.physical > 0) {
        const absorbedByPhysical = Math.min(
          remainingDamage,
          target.shields.physical,
        );
        target.shields.physical -= absorbedByPhysical;
        remainingDamage -= absorbedByPhysical;
      }

      // 3. HP
      if (remainingDamage > 0) {
        target.hp -= remainingDamage;
        target.hp = Math.max(0, target.hp);
      }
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
