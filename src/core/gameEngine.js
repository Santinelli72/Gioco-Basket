/**
 * Pure Game Engine & State Machine.
 * Manages levels, filtering, progression, ranks, validation and persistence.
 * Zero DOM dependencies.
 */

import { LEVELS } from './data/levels.js';
import { getRankForScore, getNextRankProgress } from './ranks.js';
import { createBrowserStorage } from './storage.js';

export const PROGRESS_STORAGE_KEY = 'lavagnetta_coach_progress_v1';

const HUMOR_FEEDBACK = {
  atoWin: [
    'Canestro sulla sirena! Phil Jackson sta prendendo appunti.',
    'Schema da manuale! Il tavolo degli ufficiali ti fa la ola.',
    'Esecuzione chirurgica! Stasera pizza offerta dal presidente.',
  ],
  atoLoss: [
    'Palla persa! La difesa ti ha letto come il giornale del mattino.',
    'Disastro tattico! Domani allenamento alle 6 con solo suicidi.',
    'Schema telefonato… con il filo fisso. Riprova!',
  ],
  regWin: [
    'Fischio impeccabile! Il designatore arbitrale ti promuove.',
    'Regolamento studiato! Zero proteste e panchina muta.',
    'Chiamata perfetta! Nemmeno la moviola osa contraddirti.',
  ],
  regLoss: [
    'Fischio rivedibile! Già volano due tecnici dalla panchina.',
    'Errore da tavolo! Il cronometrista ha perso il filo.',
    'Riguarda il regolamento prima che ti tolgano il fischietto!',
  ],
};

function pickFeedback(list, randomFn) {
  const idx = Math.floor(randomFn() * list.length) % list.length;
  return list[Math.max(0, idx)];
}

export class GameEngine {
  constructor({ levels = LEVELS, storage = createBrowserStorage(), randomFn = Math.random } = {}) {
    this.levels = levels;
    this.storage = storage;
    this.randomFn = randomFn;

    const saved = this._loadProgress();
    this.state = {
      modeFilter: 'ALL',
      currentLevelId: saved?.currentLevelId || levels[0].id,
      score: typeof saved?.score === 'number' ? saved.score : 0,
      streak: typeof saved?.streak === 'number' ? saved.streak : 0,
      bestStreak: typeof saved?.bestStreak === 'number' ? saved.bestStreak : 0,
      completedIds: Array.isArray(saved?.completedIds) ? saved.completedIds : [],
      selectedSequence: [],
      selectedCombination: {},
      lastResult: null,
    };
  }

  _loadProgress() {
    try {
      const raw = this.storage.getItem(PROGRESS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  persist() {
    const payload = {
      currentLevelId: this.state.currentLevelId,
      score: this.state.score,
      streak: this.state.streak,
      bestStreak: this.state.bestStreak,
      completedIds: this.state.completedIds,
    };
    this.storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(payload));
  }

  getFilteredLevels() {
    if (this.state.modeFilter === 'ALL') return this.levels;
    return this.levels.filter((lvl) => lvl.tipo === this.state.modeFilter);
  }

  getCurrentLevel() {
    const list = this.getFilteredLevels();
    return list.find((lvl) => lvl.id === this.state.currentLevelId) || list[0] || this.levels[0];
  }

  setModeFilter(mode) {
    this.state.modeFilter = mode;
    const list = this.getFilteredLevels();
    if (list.length > 0 && !list.some((lvl) => lvl.id === this.state.currentLevelId)) {
      this.state.currentLevelId = list[0].id;
    }
    this.resetSelection();
    this.persist();
  }

  selectLevel(levelId) {
    const exists = this.levels.some((lvl) => lvl.id === levelId);
    if (!exists) return false;
    this.state.currentLevelId = levelId;
    this.resetSelection();
    this.persist();
    return true;
  }

  nextLevel() {
    const list = this.getFilteredLevels();
    if (list.length === 0) return;
    const currentIdx = list.findIndex((lvl) => lvl.id === this.state.currentLevelId);
    const nextIdx = (currentIdx + 1) % list.length;
    this.state.currentLevelId = list[nextIdx].id;
    this.resetSelection();
    this.persist();
  }

  resetSelection() {
    this.state.selectedSequence = [];
    this.state.selectedCombination = {};
    this.state.lastResult = null;
  }

  resetProgress() {
    this.state = {
      modeFilter: 'ALL',
      currentLevelId: this.levels[0].id,
      score: 0,
      streak: 0,
      bestStreak: 0,
      completedIds: [],
      selectedSequence: [],
      selectedCombination: {},
      lastResult: null,
    };
    this.storage.removeItem(PROGRESS_STORAGE_KEY);
  }

  toggleSequenceStep(choiceId) {
    const level = this.getCurrentLevel();
    const required = level.opzioniOAzioni.passiRichiesti || 2;
    const existingIdx = this.state.selectedSequence.indexOf(choiceId);

    if (existingIdx !== -1) {
      this.state.selectedSequence.splice(existingIdx, 1);
    } else if (this.state.selectedSequence.length < required) {
      this.state.selectedSequence.push(choiceId);
    } else {
      this.state.selectedSequence.shift();
      this.state.selectedSequence.push(choiceId);
    }
    return [...this.state.selectedSequence];
  }

  setCombinationChoice(groupId, optionValue) {
    this.state.selectedCombination[groupId] = optionValue;
    return { ...this.state.selectedCombination };
  }

  isReadyToSubmit() {
    const level = this.getCurrentLevel();
    if (level.opzioniOAzioni.modalita === 'sequenza') {
      const required = level.opzioniOAzioni.passiRichiesti || 2;
      return this.state.selectedSequence.length === required;
    }
    if (level.opzioniOAzioni.modalita === 'combinazione') {
      return level.opzioniOAzioni.gruppi.every(
        (group) => Boolean(this.state.selectedCombination[group.id])
      );
    }
    return false;
  }

  submitAnswer() {
    const level = this.getCurrentLevel();
    const previousRank = getRankForScore(this.state.score);
    let corretto = false;

    if (level.opzioniOAzioni.modalita === 'sequenza') {
      const expected = level.soluzioneCorretta;
      corretto =
        this.state.selectedSequence.length === expected.length &&
        expected.every((step, idx) => this.state.selectedSequence[idx] === step);
    } else if (level.opzioniOAzioni.modalita === 'combinazione') {
      const expected = level.soluzioneCorretta;
      corretto = Object.keys(expected).every(
        (key) => this.state.selectedCombination[key] === expected[key]
      );
    }

    let puntiGuadagnati = 0;
    if (corretto) {
      this.state.streak += 1;
      if (this.state.streak > this.state.bestStreak) {
        this.state.bestStreak = this.state.streak;
      }
      const basePoints =
        level.difficolta === 'Eurolega' ? 200 : level.difficolta === 'Pro' ? 150 : 100;
      const streakBonus = (this.state.streak - 1) * 25;
      puntiGuadagnati = basePoints + streakBonus;
      this.state.score += puntiGuadagnati;
      if (!this.state.completedIds.includes(level.id)) {
        this.state.completedIds.push(level.id);
      }
    } else {
      this.state.streak = 0;
    }

    const newRank = getRankForScore(this.state.score);
    const levelUp = newRank.id !== previousRank.id;

    const feedbackPool = corretto
      ? level.tipo === 'ATO'
        ? HUMOR_FEEDBACK.atoWin
        : HUMOR_FEEDBACK.regWin
      : level.tipo === 'ATO'
        ? HUMOR_FEEDBACK.atoLoss
        : HUMOR_FEEDBACK.regLoss;

    const result = {
      corretto,
      feedback: pickFeedback(feedbackPool, this.randomFn),
      puntiGuadagnati,
      animazioneDaEseguire: corretto
        ? level.sequenzaAnimazione.positiva
        : level.sequenzaAnimazione.negativa,
      spiegazioneTecnica: level.spiegazioneTecnica,
      gradoAttuale: newRank,
      levelUp,
      soluzioneCorretta: level.soluzioneCorretta,
    };

    this.state.lastResult = result;
    this.persist();
    return result;
  }

  getSnapshot() {
    return {
      ...this.state,
      selectedSequence: [...this.state.selectedSequence],
      selectedCombination: { ...this.state.selectedCombination },
      completedIds: [...this.state.completedIds],
      currentLevel: this.getCurrentLevel(),
      filteredLevels: this.getFilteredLevels(),
      rank: getRankForScore(this.state.score),
      rankProgress: getNextRankProgress(this.state.score),
      totalLevels: this.levels.length,
    };
  }
}
