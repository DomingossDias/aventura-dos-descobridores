import { AGE_LABEL } from '../core/adaptive';
import { ITEM_ICONS } from '../art/icons';
import { avatarSVG } from '../art/avatar';
import { REGIONS } from '../missions/regions';
import { store } from '../core/store';
import { button, fromHTML, h, modal } from './dom';
import { applySettings } from './settings';

export function openInventory() {
  const inv = store.data.inventory;
  const grid = h('div', { class: 'inv-grid' });
  for (const reg of REGIONS) {
    for (const m of reg.missions) {
      const have = inv.includes(m.reward.item);
      grid.append(
        h('div', { class: `inv-item ${have ? '' : 'locked'}`, 'aria-label': have ? m.reward.name : 'Objeto por descobrir' },
          fromHTML(have ? ITEM_ICONS[m.reward.item] : ITEM_ICONS.cadeado, 'inv-ico'),
          h('span', {}, have ? m.reward.name : 'Por descobrir'),
          have ? null : h('small', {}, `Missão: ${m.title}`)),
      );
    }
    const hasMedal = store.data.medals.includes(reg.medal.id);
    grid.append(
      h('div', { class: `inv-item ${hasMedal ? '' : 'locked'}` },
        fromHTML(hasMedal ? ITEM_ICONS.medalha : ITEM_ICONS.cadeado, 'inv-ico'),
        h('span', {}, hasMedal ? reg.medal.name : 'Medalha por ganhar'),
        hasMedal ? null : h('small', {}, `Conclui as ${reg.missions.length} missões: ${reg.name}`)),
    );
  }
  const p = store.data.profile;
  modal('O teu saco de aventura', h('div', {}, p ? h('div', { class: 'inv-profile' }, fromHTML(avatarSVG(p.avatar), 'inv-avatar'), h('strong', {}, p.name)) : null, grid));
}

const SKILL_NAMES: Record<string, string> = Object.assign({}, ...REGIONS.map((r) => r.skills));

export function openParents(onChanged?: () => void) {
  const st = store.data.settings;
  const host = h('div', { class: 'parents' });
  const put = (...c: (Node | null)[]) => host.append(...(c.filter(Boolean) as Node[]));
  const close = modal('Área dos pais', host, onChanged);

  const gate = () => {
    host.replaceChildren();
    const input = h('input', { class: 'pin-input', type: 'password', inputmode: 'numeric', maxlength: '4', autocomplete: 'off', 'aria-label': st.pin ? 'PIN de 4 dígitos' : 'Cria um PIN de 4 dígitos' }) as HTMLInputElement;
    const msg = h('p', { class: 'pin-msg', 'aria-live': 'polite' });
    const submit = () => {
      const v = input.value.trim();
      if (!/^\d{4}$/.test(v)) {
        msg.textContent = 'O PIN tem 4 números.';
        return;
      }
      if (!st.pin) {
        st.pin = v;
        store.commit();
        panel();
      } else if (v === st.pin) panel();
      else {
        msg.textContent = 'PIN errado.';
        input.value = '';
      }
    };
    input.addEventListener('keydown', (e) => e.key === 'Enter' && submit());
    put(
      h('p', {}, st.pin ? 'Esta área é para pais e encarregados de educação. Introduz o PIN.' : 'Esta área é para pais e encarregados de educação. Cria um PIN de 4 números para a proteger das crianças. O PIN fica só neste dispositivo.'),
      input, msg, button(st.pin ? 'Entrar' : 'Criar PIN', submit, 'btn btn-primary'),
      st.pin ? button('Esqueci-me do PIN', () => {
        if (window.confirm('Para repor o PIN é preciso apagar todo o progresso deste dispositivo. Continuar?')) {
          store.reset();
          close();
          location.reload();
        }
      }, 'btn btn-ghost small') : null,
    );
    input.focus();
  };

  const panel = () => {
    host.replaceChildren();
    const p = store.data.profile;
    const stars = (ids: string[]) => ids.reduce((n, id) => n + (store.data.missions[id]?.stars ?? 0), 0);
    const regionRows = REGIONS.map((r) => {
      const done = r.missions.filter((m) => store.isDone(m.id)).length;
      const open = r.unlock().open;
      return h('tr', { class: open ? '' : 'muted' }, h('td', {}, r.name), h('td', {}, open ? `${done} de ${r.missions.length}` : 'ainda por abrir'), h('td', {}, open ? String(stars(r.missions.map((m) => m.id))) : '–'));
    });
    const regions = h('table', { class: 'ptable' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Região'), h('th', {}, 'Missões'), h('th', {}, 'Estrelas'))),
      h('tbody', {},
        ...regionRows,
        ...['Vale da Ciência', 'Cidade das Decisões'].map((n) => h('tr', { class: 'muted' }, h('td', {}, n), h('td', {}, 'ainda não disponível'), h('td', {}, '–'))),
      ));
    const skills = h('table', { class: 'ptable' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Competência'), h('th', {}, 'Nível (1–5)'), h('th', {}, 'Certas à 1.ª'))),
      h('tbody', {}, ...Object.entries(SKILL_NAMES).map(([id, name]) => {
        const sk = store.data.skills[id];
        const stt = store.data.stats[id];
        const n = stt ? stt.correct + stt.wrong : 0;
        return h('tr', {}, h('td', {}, name), h('td', {}, sk ? String(sk.level) : '–'), h('td', {}, stt && n ? `${Math.round((stt.correct / (stt.correct + stt.wrong)) * 100)}% (${stt.correct} de ${n})` : 'ainda sem dados'));
      })));
    const weak = Object.entries(SKILL_NAMES).filter(([id]) => {
      const stt = store.data.stats[id];
      return stt && stt.correct + stt.wrong >= 4 && stt.correct / (stt.correct + stt.wrong) < 0.6;
    }).map(([, n]) => n);

    const toggle = (label: string, get: () => boolean, set: (v: boolean) => void) => {
      const b = h('button', { type: 'button', class: 'toggle', role: 'switch', 'aria-checked': String(get()) }, h('span', { class: 'knob' }));
      const lab = h('label', { class: 'toggle-row' }, h('span', {}, label), b);
      b.addEventListener('click', () => {
        set(!get());
        b.setAttribute('aria-checked', String(get()));
        store.commit();
        applySettings();
      });
      return lab;
    };
    put(
      p ? h('p', { class: 'pnote' }, `Descobridor: ${p.name} · Perfil ${AGE_LABEL[p.age]}`) : null,
      h('h3', {}, 'Regiões exploradas'), regions,
      h('h3', {}, 'Competências'), skills,
      h('h3', {}, 'Onde precisa de mais apoio'),
      h('p', { class: 'pnote' }, weak.length ? `Convém reforçar: ${weak.join('; ')}. O jogo já adapta a dificuldade, mas pode ajudar a conversar sobre estes desafios.` : 'Sem dificuldades identificadas por agora. (Só aparece depois de pelo menos 4 respostas numa competência.)'),
      h('p', { class: 'pnote' }, `Objetos no saco: ${store.data.inventory.length} · Medalhas: ${store.data.medals.length}`),
      h('h3', {}, 'Opções'),
      toggle('Música', () => st.music, (v) => (st.music = v)),
      toggle('Efeitos sonoros', () => st.sfx, (v) => (st.sfx = v)),
      toggle('Ler textos em voz alta (voz do dispositivo)', () => st.narration, (v) => (st.narration = v)),
      toggle('Letras maiores', () => st.bigText, (v) => (st.bigText = v)),
      p ? h('div', { class: 'age-switch' }, ...(['A', 'B', 'C', 'D'] as const).map((a) => button(AGE_LABEL[a], () => { store.setAge(a); panel(); }, `btn ${p.age === a ? 'btn-primary' : 'btn-ghost'} small`))) : null,
      button('Apagar todo o progresso', () => {
        if (window.confirm('Isto apaga o descobridor, as missões e as medalhas deste dispositivo. Não dá para desfazer. Continuar?')) {
          store.reset();
          close();
          location.reload();
        }
      }, 'btn btn-danger'),
      h('p', { class: 'pnote small' }, 'Privacidade: nenhum dado sai deste dispositivo. O jogo não tem contas, anúncios, chat nem localização.'),
    );
  };
  gate();
}
