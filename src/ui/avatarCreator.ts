import { AgeGroup } from '../core/adaptive';
import { AvatarConfig } from '../core/save';
import { ACCESSORIES, DEFAULT_AVATAR, HAIR_COLORS, HAIR_STYLES, OUTFITS, SKINS, avatarSVG } from '../art/avatar';
import { coverSVG, fromHTML, h, button, setScreen } from './dom';
import { titleSceneSVG } from '../art/scenes';
import { store } from '../core/store';
import { audio } from '../audio/audio';

export function showAvatarCreator(onDone: () => void, editing = false) {
  const cur = store.data.profile;
  const cfg: AvatarConfig = { ...(cur?.avatar ?? DEFAULT_AVATAR) };
  let age: AgeGroup = cur?.age ?? 'B';
  const preview = h('div', { class: 'avatar-preview' });
  const refresh = () => (preview.innerHTML = avatarSVG(cfg));
  refresh();

  const group = (title: string, key: keyof AvatarConfig, opts: { label: string; color?: string }[]) => {
    const row = h('div', { class: 'opt-row', role: 'radiogroup', 'aria-label': title });
    const btns: HTMLButtonElement[] = [];
    opts.forEach((o, i) => {
      const b = h('button', {
        type: 'button', role: 'radio', class: o.color ? 'swatch' : 'chip', 'aria-label': o.label, title: o.label,
        style: o.color ? `--c:${o.color}` : undefined, 'aria-checked': String(cfg[key] === i),
      }, o.color ? null : o.label);
      b.addEventListener('click', () => {
        audio.unlock();
        audio.play('pop');
        cfg[key] = i;
        btns.forEach((x, j) => x.setAttribute('aria-checked', String(j === i)));
        refresh();
      });
      btns.push(b);
      row.append(b);
    });
    return h('div', { class: 'opt-group' }, h('h3', {}, title), row);
  };

  const nameInput = h('input', {
    class: 'name-input', type: 'text', maxlength: '14', placeholder: 'Ex.: Exploradora Sol', autocomplete: 'off',
    'aria-label': 'Nome do descobridor', value: cur?.name ?? '',
  }) as HTMLInputElement;

  const ageCards = h('div', { class: 'age-row', role: 'radiogroup', 'aria-label': 'Idade' });
  const ageBtns: HTMLButtonElement[] = [];
  ([['A', '4 a 5 anos', 'Sem ler: voz, imagens e jogos no jardim 🌼'], ['B', '6 a 8 anos', 'Instruções curtas e desafios mais simples'], ['C', '9 a 12 anos', 'Enigmas com mais etapas e mais estratégia'], ['D', '13 a 17 anos', 'Desafios de ação com álgebra, ciência e estratégia']] as const).forEach(([v, t, d]) => {
    const b = h('button', { type: 'button', role: 'radio', class: 'age-card', 'aria-checked': String(age === v) }, h('strong', {}, t), h('span', {}, d));
    b.addEventListener('click', () => {
      audio.unlock();
      audio.play('tap');
      age = v;
      ageBtns.forEach((x, i) => x.setAttribute('aria-checked', String(['A', 'B', 'C', 'D'][i] === v)));
    });
    ageBtns.push(b);
    ageCards.append(b);
  });

  const panel = h(
    'div',
    { class: 'creator-panel' },
    h('h2', {}, editing ? 'O teu descobridor' : 'Quem vai explorar o mundo?'),
    h('label', { class: 'name-label' }, h('span', {}, 'Nome (inventa um! Não uses o teu nome verdadeiro)'), nameInput),
    group('Pele', 'skin', SKINS.map((c, i) => ({ label: `Tom de pele ${i + 1}`, color: c }))),
    group('Cabelo', 'hairStyle', HAIR_STYLES.map((l) => ({ label: l }))),
    group('Cor do cabelo', 'hairColor', HAIR_COLORS.map((c, i) => ({ label: `Cor de cabelo ${i + 1}`, color: c }))),
    group('Roupa', 'outfit', OUTFITS.map((c, i) => ({ label: `Cor da roupa ${i + 1}`, color: c }))),
    group('Acessório', 'accessory', ACCESSORIES.map((l) => ({ label: l }))),
    h('div', { class: 'opt-group' }, h('h3', {}, 'Qual é a idade do descobridor? (um adulto pode escolher)'), ageCards),
    button(editing ? 'Guardar' : 'Começar a aventura!', () => {
      const name = nameInput.value.trim().slice(0, 14) || 'Descobridor';
      if (editing && cur) {
        store.updateAvatar({ ...cfg });
        store.data.profile!.name = name;
        store.setAge(age);
      } else {
        store.createProfile(name, age, { ...cfg });
        // os mais pequenos não leem: a voz fica ligada desde o início (os pais podem desligar)
        if (age === 'A') store.data.settings.narration = true;
        store.commit();
      }
      audio.play('ok');
      onDone();
    }, 'btn btn-primary btn-big', 'check'),
  );
  setScreen(
    h(
      'div',
      { class: 'screen creator-screen' },
      coverSVG(titleSceneSVG(), 'title-bg blur'),
      h('div', { class: 'creator' }, h('div', { class: 'preview-wrap' }, preview, fromHTML('', 'preview-shadow')), panel),
    ),
  );
}
