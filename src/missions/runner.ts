import { audio, stopSpeaking } from '../audio/audio';
import { GIVERS, portraitOf } from '../art/npcs';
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

const ENGINES: Record<Exclude<EngineId, 'world'>, Engine> = {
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
  await dialogue({ name: def.giver, portrait: portraitOf(def.giver, giver) }, def.intro);
  if (shell.exited) return;

  if (def.engine === 'world') return; // as missões no mundo correm dentro da cena 3D (ver world3d/quests.ts)
  const mistakes = await ENGINES[def.engine]({
    def,
    shell,
    level: () => store.skill(def.skill).level,
    record: (firstTry) => store.answer(def.skill, firstTry),
  });
  if (shell.exited) return;
  await concludeMission(def, mistakes, onFinish);
}

/** Estrelas, objeto, medalha, fala final e ecrã de resultado (partilhado por todas as missões). */
export async function concludeMission(def: MissionDef, mistakes: number, onFinish: (completed: boolean) => void): Promise<void> {
  const giver = GIVERS[def.giver] ?? GIVERS['Tio Kito'];
  const { stars, first } = store.completeMission(def.id, mistakes);
  store.addItem(def.reward.item);
  let medal: { id: string; name: string } | null = null;
  const region = regionOfMission(def);
  if (regionDone(region) && !store.data.medals.includes(region.medal.id)) {
    store.addMedal(region.medal.id);
    medal = region.medal;
  }
  await dialogue({ name: def.giver, portrait: portraitOf(def.giver, giver) }, [def.outro]);
  audio.play('star');
  setScreen(await resultScreen(def, stars, first, medal, () => onFinish(true)));
}
