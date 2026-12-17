import { AgeGroup, newSkill, recordAnswer, SkillState, starsFor } from './adaptive';
import { AvatarConfig, loadSave, SaveData, writeSave, emptySave, SAVE_KEY } from './save';

type Listener = () => void;

class Store {
  data: SaveData = loadSave();
  private listeners = new Set<Listener>();

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  commit() {
    writeSave(this.data);
    this.listeners.forEach((l) => l());
  }

  hasProfile() {
    return !!this.data.profile;
  }

  createProfile(name: string, age: AgeGroup, avatar: AvatarConfig) {
    this.data.profile = { name, age, avatar };
    this.commit();
  }

  updateAvatar(avatar: AvatarConfig) {
    if (this.data.profile) this.data.profile.avatar = avatar;
    this.commit();
  }

  setAge(age: AgeGroup) {
    if (this.data.profile) this.data.profile.age = age;
    this.commit();
  }

  skill(id: string): SkillState {
    const age = this.data.profile?.age ?? 'B';
    return this.data.skills[id] ?? newSkill(age);
  }

  /** Regista uma resposta (certa à primeira ou não) e ajusta a dificuldade. */
  answer(skillId: string, firstTry: boolean) {
    this.data.skills[skillId] = recordAnswer(this.skill(skillId), firstTry);
    const st = (this.data.stats[skillId] ??= { correct: 0, wrong: 0 });
    if (firstTry) st.correct++;
    else st.wrong++;
    this.commit();
  }

  /** Conclui missão. Devolve estrelas ganhas e se foi a primeira conclusão. */
  completeMission(id: string, mistakes: number) {
    const stars = starsFor(mistakes);
    const prev = this.data.missions[id];
    const first = !prev?.done;
    this.data.missions[id] = {
      done: true,
      stars: Math.max(prev?.stars ?? 0, stars),
      attempts: (prev?.attempts ?? 0) + 1,
    };
    this.commit();
    return { stars, first };
  }

  addItem(id: string) {
    if (!this.data.inventory.includes(id)) this.data.inventory.push(id);
    this.commit();
  }

  addMedal(id: string) {
    if (!this.data.medals.includes(id)) this.data.medals.push(id);
    this.commit();
  }

  /** Marca uma região/ecrã como visitado; visitar de novo passa-o para o fim (= o mais recente). */
  visit(id: string) {
    const v = this.data.visited;
    if (v[v.length - 1] === id) return;
    this.data.visited = [...v.filter((x) => x !== id), id];
    this.commit();
  }

  totalStars() {
    const arena = Object.values(this.data.arcade).reduce((n, a) => n + Object.values(a.stars).reduce((x, y) => x + y, 0), 0);
    return Object.values(this.data.missions).reduce((n, m) => n + m.stars, 0) + arena;
  }

  arcade(mode: string) {
    return this.data.arcade[mode] ?? { best: 0, stars: {} };
  }

  /** Regista um nível da Arena vencido (guarda o melhor resultado). */
  arcadeWin(mode: string, level: number, stars: number, xpFor: (newStars: number, first: boolean) => number) {
    const a = (this.data.arcade[mode] ??= { best: 0, stars: {} });
    const prev = a.stars[level] ?? 0;
    const gained = xpFor(Math.max(0, stars - prev), prev === 0);
    a.best = Math.max(a.best, level);
    a.stars[level] = Math.max(prev, stars);
    this.data.heroXp += gained;
    this.commit();
    return gained;
  }

  isDone(id: string) {
    return !!this.data.missions[id]?.done;
  }

  reset() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      /* ignore */
    }
    this.data = emptySave();
    this.commit();
  }
}

export const store = new Store();
