/**
 * Presentation Layer Controller.
 * Reads state from GameEngine and renders UI without duplicating validation rules.
 */

import { CourtRenderer } from './courtSvg.js';
import { playPovShotOverlay } from './povShot.js';
import { SoundEffects } from './sound.js';

export class AppView {
  constructor({ rootEl, engine, giftConfig }) {
    this.rootEl = rootEl;
    this.engine = engine;
    this.giftConfig = giftConfig;
    this.courtCtrl = null;
    this.sfx = new SoundEffects();
    this.isAnimating = false;
  }

  mount() {
    this.applyTeamColors();
    this.renderShell();
    this.bindEvents();
    this.updateView();
  }

  applyTeamColors() {
    const root = document.documentElement;
    root.style.setProperty('--team-primary', this.giftConfig.primaryColor);
    root.style.setProperty('--team-secondary', this.giftConfig.secondaryColor);
  }

  renderShell() {
    this.rootEl.innerHTML = `
      <div class="app-shell">
        <header class="arena-header">
          <div class="header-inner">
            <div class="scoreboard" aria-label="Tabellone gara">
              <div class="sb-cell">
                <span class="sb-label">
                  <span id="sb-poss-home" class="possession-arrow hidden" aria-hidden="true"></span>
                  <span id="sb-home-label">CASA</span>
                </span>
                <span id="sb-home" class="sb-value">78</span>
              </div>
              <div class="sb-cell">
                <span class="sb-label">
                  OSP
                  <span id="sb-poss-away" class="possession-arrow possession-arrow--left hidden" aria-hidden="true"></span>
                </span>
                <span id="sb-away" class="sb-value">80</span>
              </div>
              <div class="sb-cell sb-cell--clock">
                <span id="sb-period" class="sb-label sb-label--accent">Q4</span>
                <span id="sb-clock" class="sb-value">0:04.2</span>
              </div>
              <div class="sb-cell">
                <span class="sb-label">24s</span>
                <span id="sb-24s" class="sb-value sb-value--danger">4.2</span>
              </div>
              <div class="sb-cell">
                <span class="sb-label">FALLI</span>
                <span id="sb-fouls" class="sb-value sb-value--sm">3-4</span>
              </div>
            </div>
          </div>
        </header>

        <main class="arena-main">
          <section class="controls-bar">
            <div role="tablist" aria-label="Modalità di gioco" class="mode-tabs">
              <button data-mode="ALL" role="tab" type="button" class="mode-tab">Tutti</button>
              <button data-mode="ATO" role="tab" type="button" class="mode-tab">Lavagnetta ATO</button>
              <button data-mode="REGOLAMENTO" role="tab" type="button" class="mode-tab">Regolamento</button>
            </div>

            <div class="stats-row">
              <div class="rank-widget">
                <div class="rank-line">
                  <span>PT: <strong id="stat-score">0</strong></span>
                  <span>•</span>
                  <span>SERIE: <strong id="stat-streak">0</strong></span>
                  <span>•</span>
                  <span id="stat-rank-title" class="rank-title"></span>
                </div>
                <div class="rank-bar-track" aria-label="Avanzamento grado coach">
                  <div id="rank-bar-fill" class="rank-bar-fill" style="width: 0%"></div>
                </div>
              </div>
              <div id="level-dots" class="level-dots" aria-label="Selettore livelli"></div>
            </div>
          </section>

          <div class="workspace-grid">
            <section class="panel" aria-label="Campo tattico">
              <div class="court-meta">
                <span id="lvl-badge" class="badge-pill"></span>
                <span id="lvl-defense" class="defense-tag"></span>
              </div>

              <div class="court-wrapper">
                <div id="court-container"></div>
                <div id="pov-overlay" class="pov-overlay hidden"></div>
              </div>

              <div class="court-footer">
                <div class="chalk-legend">
                  <span class="legend-item"><span class="legend-line legend-line--cut"></span>Taglio</span>
                  <span class="legend-item"><span class="legend-line legend-line--pass"></span>Passaggio</span>
                  <span class="legend-item"><span class="legend-line legend-line--screen"></span>Blocco T</span>
                  <span class="legend-item"><span class="legend-line legend-line--dribble"></span>Palleggio</span>
                </div>
                <div id="anim-caption" class="anim-caption" aria-live="polite"></div>
              </div>
            </section>

            <section class="decision-stack">
              <div class="panel">
                <h2 id="lvl-title" class="level-title"></h2>
                <p id="lvl-subtitle" class="level-subtitle"></p>

                <div id="options-container" class="options-container"></div>

                <div class="actions-row">
                  <button id="btn-submit" type="button" class="btn btn-primary" disabled>
                    Conferma Scelta
                  </button>
                  <button id="btn-replay" type="button" class="btn btn-ghost hidden">
                    Rivedi
                  </button>
                </div>
              </div>

              <article id="result-box" class="panel result-box hidden" aria-live="polite">
                <div class="result-header">
                  <h3 id="res-title" class="result-title"></h3>
                  <span id="res-points" class="result-points"></span>
                </div>
                <div id="res-rank-up" class="rank-up-banner hidden"></div>
                <p id="res-explanation" class="result-explanation"></p>
                <div class="result-actions">
                  <button id="btn-retry" type="button" class="btn btn-ghost hidden">Riprova</button>
                  <button id="btn-next" type="button" class="btn btn-secondary">
                    Prossimo Scenario →
                  </button>
                </div>
              </article>
            </section>
          </div>
        </main>
      </div>
    `;

    this.courtCtrl = new CourtRenderer(this.rootEl.querySelector('#court-container'));
  }

  bindEvents() {
    this.rootEl.querySelectorAll('.mode-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        if (this.isAnimating) return;
        this.sfx.playTap();
        this.engine.setModeFilter(tab.dataset.mode);
        this.updateView();
      });
    });

    this.rootEl.querySelector('#btn-submit').addEventListener('click', () => this.handleSubmit());

    this.rootEl.querySelector('#btn-next').addEventListener('click', () => {
      if (this.isAnimating) return;
      this.sfx.playTap();
      this.engine.nextLevel();
      this.updateView();
    });

    this.rootEl.querySelector('#btn-retry').addEventListener('click', () => {
      if (this.isAnimating) return;
      this.sfx.playTap();
      this.engine.resetSelection();
      this.updateView();
    });

    this.rootEl.querySelector('#btn-replay').addEventListener('click', () => {
      const snap = this.engine.getSnapshot();
      if (!snap.lastResult || this.isAnimating) return;
      this.runPlayAnimation(snap.currentLevel, snap.lastResult);
    });
  }

  updateView() {
    const snap = this.engine.getSnapshot();
    const level = snap.currentLevel;
    const ctx = level.contestoGara;

    // Scoreboard
    this.rootEl.querySelector('#sb-home-label').textContent = 'CASA';
    this.rootEl.querySelector('#sb-home').textContent = ctx.punteggioCasa;
    this.rootEl.querySelector('#sb-away').textContent = ctx.punteggioOspiti;
    this.rootEl.querySelector('#sb-period').textContent = ctx.periodo;
    this.rootEl.querySelector('#sb-clock').textContent = ctx.cronometroGara;
    this.rootEl.querySelector('#sb-24s').textContent = ctx.cronometro24s;
    this.rootEl.querySelector('#sb-fouls').textContent = `${ctx.falliCasa}-${ctx.falliOspiti}`;
    this.rootEl.querySelector('#sb-poss-home').classList.toggle('hidden', ctx.possesso !== 'CASA');
    this.rootEl.querySelector('#sb-poss-away').classList.toggle('hidden', ctx.possesso === 'CASA');

    // Stats & Rank
    this.rootEl.querySelector('#stat-score').textContent = snap.score;
    this.rootEl.querySelector('#stat-streak').textContent = snap.streak;
    this.rootEl.querySelector('#stat-rank-title').textContent = snap.rank.titolo;
    this.rootEl.querySelector('#rank-bar-fill').style.width = `${snap.rankProgress.percent}%`;

    // Mode tabs
    this.rootEl.querySelectorAll('.mode-tab').forEach((tab) => {
      const active = tab.dataset.mode === snap.modeFilter;
      tab.setAttribute('aria-selected', String(active));
      tab.classList.toggle('is-active', active);
    });

    // Level dots
    const dotsEl = this.rootEl.querySelector('#level-dots');
    dotsEl.innerHTML = '';
    snap.filteredLevels.forEach((lvl, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.title = lvl.titolo;
      dot.textContent = String(idx + 1);
      dot.className = 'level-dot';
      if (lvl.id === level.id) dot.classList.add('is-current');
      else if (snap.completedIds.includes(lvl.id)) dot.classList.add('is-completed');
      dot.addEventListener('click', () => {
        if (this.isAnimating) return;
        this.sfx.playTap();
        this.engine.selectLevel(lvl.id);
        this.updateView();
      });
      dotsEl.appendChild(dot);
    });

    // Court & Level Meta
    this.rootEl.querySelector('#lvl-badge').textContent = `${level.tipo} • ${level.difficolta} • ${level.regolamento || 'FIBA'}`;
    this.rootEl.querySelector('#lvl-defense').textContent = level.difesa;
    this.rootEl.querySelector('#lvl-title').textContent = level.titolo;
    this.rootEl.querySelector('#lvl-subtitle').textContent = level.sottoTitolo;
    this.rootEl.querySelector('#anim-caption').textContent = '';

    // Hide tactical arrows before submission in ATO levels so the answer isn't spoiled!
    const showTactics = Boolean(snap.lastResult) || level.tipo === 'REGOLAMENTO';
    this.courtCtrl.render(level, this.giftConfig.primaryColor, this.giftConfig.secondaryColor, {
      showTactics,
    });

    this.renderOptions(snap);
    this.renderResultBox(snap.lastResult);
  }

  renderOptions(snap) {
    const level = snap.currentLevel;
    const container = this.rootEl.querySelector('#options-container');
    container.innerHTML = '';

    if (level.opzioniOAzioni.modalita === 'sequenza') {
      const required = level.opzioniOAzioni.passiRichiesti || 2;
      const hint = document.createElement('div');
      hint.className = 'options-hint';
      hint.textContent = `Componi la sequenza esatta (${snap.selectedSequence.length}/${required} movimenti):`;
      container.appendChild(hint);

      level.opzioniOAzioni.scelte.forEach((choice) => {
        const orderIdx = snap.selectedSequence.indexOf(choice.id);
        const selected = orderIdx !== -1;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `choice-card${selected ? ' is-selected' : ''}`;
        btn.disabled = Boolean(snap.lastResult) || this.isAnimating;
        btn.innerHTML = `
          <div>
            <div class="choice-title">${choice.titolo}</div>
            <div class="choice-desc">${choice.descrizione}</div>
          </div>
          <span class="choice-badge">${selected ? orderIdx + 1 : '+'}</span>
        `;
        btn.addEventListener('click', () => {
          if (this.isAnimating || snap.lastResult) return;
          this.sfx.playTap();
          this.engine.toggleSequenceStep(choice.id);
          this.renderOptions(this.engine.getSnapshot());
        });
        container.appendChild(btn);
      });
    } else if (level.opzioniOAzioni.modalita === 'combinazione') {
      level.opzioniOAzioni.gruppi.forEach((group) => {
        const groupEl = document.createElement('div');
        groupEl.className = 'combo-group';

        const label = document.createElement('div');
        label.className = 'combo-label';
        label.textContent = group.etichetta;
        groupEl.appendChild(label);

        const row = document.createElement('div');
        row.className = 'combo-options';

        group.opzioni.forEach((opt) => {
          const selected = snap.selectedCombination[group.id] === opt;
          const pill = document.createElement('button');
          pill.type = 'button';
          pill.className = `combo-pill${selected ? ' is-selected' : ''}`;
          pill.textContent = opt;
          pill.disabled = Boolean(snap.lastResult) || this.isAnimating;
          pill.addEventListener('click', () => {
            if (this.isAnimating || snap.lastResult) return;
            this.sfx.playTap();
            this.engine.setCombinationChoice(group.id, opt);
            this.renderOptions(this.engine.getSnapshot());
          });
          row.appendChild(pill);
        });

        groupEl.appendChild(row);
        container.appendChild(groupEl);
      });
    }

    const submitBtn = this.rootEl.querySelector('#btn-submit');
    submitBtn.disabled = !this.engine.isReadyToSubmit() || Boolean(snap.lastResult) || this.isAnimating;
    submitBtn.textContent = level.tipo === 'ATO' ? 'Esegui Schema' : 'Fischia Decisione';
  }

  renderResultBox(result) {
    const box = this.rootEl.querySelector('#result-box');
    const replayBtn = this.rootEl.querySelector('#btn-replay');
    const retryBtn = this.rootEl.querySelector('#btn-retry');
    const rankUpBanner = this.rootEl.querySelector('#res-rank-up');

    if (!result) {
      box.classList.add('hidden');
      replayBtn.classList.add('hidden');
      retryBtn.classList.add('hidden');
      rankUpBanner.classList.add('hidden');
      return;
    }

    box.classList.remove('hidden', 'is-win', 'is-loss');
    box.classList.add(result.corretto ? 'is-win' : 'is-loss');
    replayBtn.classList.remove('hidden');
    retryBtn.classList.toggle('hidden', result.corretto);

    const title = this.rootEl.querySelector('#res-title');
    title.textContent = result.feedback;
    title.className = `result-title ${result.corretto ? 'is-win' : 'is-loss'}`;

    this.rootEl.querySelector('#res-points').textContent = result.corretto
      ? `+${result.puntiGuadagnati} PT`
      : '0 PT';
    this.rootEl.querySelector('#res-explanation').textContent = result.spiegazioneTecnica;

    if (result.levelUp) {
      rankUpBanner.classList.remove('hidden');
      rankUpBanner.textContent = `🎉 Promozione! Ora sei: ${result.gradoAttuale.titolo} — ${result.gradoAttuale.motto}`;
    } else {
      rankUpBanner.classList.add('hidden');
    }
  }

  async handleSubmit() {
    if (this.isAnimating || !this.engine.isReadyToSubmit()) return;

    const currentLevel = this.engine.getCurrentLevel();
    if (currentLevel.tipo === 'REGOLAMENTO') {
      this.sfx.playWhistle();
    }

    const result = this.engine.submitAnswer();
    const snap = this.engine.getSnapshot();
    this.renderOptions(snap);

    await this.runPlayAnimation(snap.currentLevel, result);

    this.renderResultBox(result);
    this.rootEl.querySelector('#stat-score').textContent = snap.score;
    this.rootEl.querySelector('#stat-streak').textContent = snap.streak;
    this.rootEl.querySelector('#stat-rank-title').textContent = snap.rank.titolo;
    this.rootEl.querySelector('#rank-bar-fill').style.width = `${snap.rankProgress.percent}%`;

    // Refresh completion dot styles
    this.rootEl.querySelectorAll('.level-dot').forEach((dot, idx) => {
      const lvl = snap.filteredLevels[idx];
      if (!lvl) return;
      dot.classList.toggle('is-completed', snap.completedIds.includes(lvl.id) && lvl.id !== snap.currentLevel.id);
    });
  }

  async runPlayAnimation(level, result) {
    this.isAnimating = true;
    const submitBtn = this.rootEl.querySelector('#btn-submit');
    const replayBtn = this.rootEl.querySelector('#btn-replay');
    submitBtn.disabled = true;
    replayBtn.disabled = true;

    this.courtCtrl.render(level, this.giftConfig.primaryColor, this.giftConfig.secondaryColor, {
      showTactics: result.corretto || level.tipo === 'REGOLAMENTO',
    });

    const captionEl = this.rootEl.querySelector('#anim-caption');
    await this.courtCtrl.playSequence(result.animazioneDaEseguire, (step) => {
      captionEl.textContent = step.descrizione || '';
    });

    const lastStep = result.animazioneDaEseguire[result.animazioneDaEseguire.length - 1];
    if (result.corretto && lastStep?.tiroFinale) {
      const overlay = this.rootEl.querySelector('#pov-overlay');
      await playPovShotOverlay(overlay, this.giftConfig.primaryColor, () => this.sfx.playSwish());
    } else if (!result.corretto) {
      this.sfx.playBuzzer();
    }

    replayBtn.disabled = false;
    this.isAnimating = false;
  }
}
