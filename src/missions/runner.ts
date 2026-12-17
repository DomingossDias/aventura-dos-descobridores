import { audio, stopSpeaking } from '../audio/audio';
import { avatarSVG } from '../art/avatar';
import { GIVERS } from '../art/npcs';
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
import { classifyEngine } from './engines/classify';
import { budgetEngine } from './engines/budget';
import { createShell, resultScreen } from './shell';
import { EngineId, MissionDef } from './types';

const ENGINES: Record<EngineId, Engine> = {
  bridge: bridgeEngine, sequence: sequenceEngine, share: shareEngine,
  syllables: syllablesEngine, order: orderEngine, choice: choiceEngine,
  classify: classifyEngine, budget: budgetEngine,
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
