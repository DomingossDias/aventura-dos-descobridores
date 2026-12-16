import { audio, stopSpeaking } from '../audio/audio';
import { avatarSVG } from '../art/avatar';
import { makeRng, newSeed } from '../core/rng';
import { store } from '../core/store';
import { dialogue } from '../ui/dialogue';
import { setScreen } from '../ui/dom';
import { regionDone, regionOfMission } from './regions';
import { bridgeEngine } from './engines/bridge';
import { Engine } from './engines/common';
import { sequenceEngine } from './engines/sequence';
import { shareEngine } from './engines/share';
import { syllablesEngine } from './engines/syllables';
import { orderEngine } from './engines/order';
import { choiceEngine } from './engines/choice';
import { createShell, resultScreen } from './shell';
import { EngineId, MissionDef } from './types';

const ENGINES: Record<EngineId, Engine> = {
  bridge: bridgeEngine, sequence: sequenceEngine, share: shareEngine,
  syllables: syllablesEngine, order: orderEngine, choice: choiceEngine,
};

const GIVERS: Record<string, { skin: number; hairStyle: number; hairColor: number; outfit: number; accessory: number }> = {
  'Mãe Luzia': { skin: 4, hairStyle: 3, hairColor: 0, outfit: 4, accessory: 3 },
  'Mestre Bongo': { skin: 5, hairStyle: 2, hairColor: 0, outfit: 2, accessory: 0 },
  'Tio Kito': { skin: 3, hairStyle: 0, hairColor: 1, outfit: 0, accessory: 1 },
  'Avó Nzinga': { skin: 5, hairStyle: 3, hairColor: 0, outfit: 4, accessory: 1 },
  Kiala: { skin: 4, hairStyle: 1, hairColor: 0, outfit: 3, accessory: 3 },
  'Tio Lemba': { skin: 2, hairStyle: 0, hairColor: 1, outfit: 5, accessory: 2 },
};

/** Corre uma missão completa. `onFinish` é chamado ao sair (concluída ou não). */
export async function runMission(def: MissionDef, onFinish: (completed: boolean) => void): Promise<void> {
  const shell = createShell(def, makeRng(newSeed()), () => {
    stopSpeaking();
    onFinish(false);
  });
  setScreen(shell.el);
  shell.setProgress(0, def.rounds);

  const giver = GIVERS[def.giver] ?? GIVERS['Tio Kito'];
  await dialogue({ name: def.giver, portrait: avatarSVG(giver) }, def.intro);
  if (shell.exited) return;

  const mistakes = await ENGINES[def.engine]({
    def,
    shell,
    level: () => store.skill(def.skill).level,
    record: (firstTry) => store.answer(def.skill, firstTry),
  });
  if (shell.exited) return;

  const { stars, first } = store.completeMission(def.id, mistakes);
  store.addItem(def.reward.item);
  let medal: { id: string; name: string } | null = null;
  const region = regionOfMission(def);
  if (regionDone(region) && !store.data.medals.includes(region.medal.id)) {
    store.addMedal(region.medal.id);
    medal = region.medal;
  }
  await dialogue({ name: def.giver, portrait: avatarSVG(giver) }, [def.outro]);
  audio.play('star');
  setScreen(await resultScreen(def, stars, first, medal, () => onFinish(true)));
}
