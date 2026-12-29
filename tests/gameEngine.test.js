import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/core/data/levels.js';
import { GameEngine } from '../src/core/gameEngine.js';
import { getRankForScore, getNextRankProgress } from '../src/core/ranks.js';
import { loadGiftConfig, saveGiftConfig, buildGiftShareUrl } from '../src/core/giftConfig.js';
import { createMemoryStorage } from '../src/core/storage.js';

test('tutti i livelli hanno struttura e coordinate valide (0-100)', () => {
  assert.ok(LEVELS.length >= 6, 'Dovrebbero esserci almeno 6 livelli');
  const ids = new Set();

  for (const level of LEVELS) {
    assert.ok(!ids.has(level.id), `ID duplicato: ${level.id}`);
    ids.add(level.id);
    assert.ok(['ATO', 'REGOLAMENTO'].includes(level.tipo));
    assert.equal(level.posizioniIniziali.attaccanti.length, 5);
    assert.equal(level.posizioniIniziali.difensori.length, 5);

    const allPlayers = [
      ...level.posizioniIniziali.attaccanti,
      ...level.posizioniIniziali.difensori,
    ];
    for (const p of allPlayers) {
      assert.ok(p.x >= 0 && p.x <= 100, `x fuori range in ${level.id}:${p.id}`);
      assert.ok(p.y >= 0 && p.y <= 100, `y fuori range in ${level.id}:${p.id}`);
    }

    if (level.opzioniOAzioni.modalita === 'sequenza') {
      const validIds = new Set(level.opzioniOAzioni.scelte.map((s) => s.id));
      for (const sol of level.soluzioneCorretta) {
        assert.ok(validIds.has(sol), `Soluzione non trovata tra le scelte in ${level.id}: ${sol}`);
      }
      assert.equal(level.soluzioneCorretta.length, level.opzioniOAzioni.passiRichiesti);
    } else if (level.opzioniOAzioni.modalita === 'combinazione') {
      for (const group of level.opzioniOAzioni.gruppi) {
        assert.ok(
          group.opzioni.includes(level.soluzioneCorretta[group.id]),
          `Soluzione non valida per gruppo ${group.id} in ${level.id}`
        );
      }
    }
  }
});

test('modalità ATO: valida sequenza corretta, ordine errato e punteggio/serie', () => {
  const storage = createMemoryStorage();
  const engine = new GameEngine({ storage, randomFn: () => 0 });

  engine.selectLevel('ato-01');
  assert.equal(engine.isReadyToSubmit(), false);

  // Ordine invertito -> errore
  engine.toggleSequenceStep('taglio-backdoor');
  engine.toggleSequenceStep('blocco-cieco');
  assert.equal(engine.isReadyToSubmit(), true);
  const wrongRes = engine.submitAnswer();
  assert.equal(wrongRes.corretto, false);
  assert.equal(wrongRes.puntiGuadagnati, 0);
  assert.ok(Array.isArray(wrongRes.animazioneDaEseguire));

  // Riprova con ordine corretto -> successo
  engine.resetSelection();
  engine.toggleSequenceStep('blocco-cieco');
  engine.toggleSequenceStep('taglio-backdoor');
  const rightRes = engine.submitAnswer();
  assert.equal(rightRes.corretto, true);
  assert.equal(rightRes.puntiGuadagnati, 150);
  assert.equal(engine.getSnapshot().streak, 1);
  assert.ok(engine.getSnapshot().completedIds.includes('ato-01'));
});

test('modalità ATO a 3 movimenti (ato-04)', () => {
  const engine = new GameEngine({ storage: createMemoryStorage(), randomFn: () => 0 });
  engine.selectLevel('ato-04');

  engine.toggleSequenceStep('uscita-palleggio-a4');
  engine.toggleSequenceStep('flare-a5');
  assert.equal(engine.isReadyToSubmit(), false);

  engine.toggleSequenceStep('scarico-tripla-a2');
  assert.equal(engine.isReadyToSubmit(), true);

  const res = engine.submitAnswer();
  assert.equal(res.corretto, true);
  assert.equal(res.puntiGuadagnati, 200);
});

test('modalità REGOLAMENTO: valida combinazione e persistenza storage', () => {
  const storage = createMemoryStorage();
  const engine = new GameEngine({ storage, randomFn: () => 0 });

  engine.selectLevel('reg-02');
  engine.setCombinationChoice('tiriLiberi', 'Nessun tiro libero');
  engine.setCombinationChoice('possesso', 'Rimessa attacco (freccia)');
  assert.equal(engine.isReadyToSubmit(), false);

  engine.setCombinationChoice('cronometro24s', 'Reset a 14 secondi');
  assert.equal(engine.isReadyToSubmit(), true);

  const res = engine.submitAnswer();
  assert.equal(res.corretto, true);
  assert.equal(res.puntiGuadagnati, 100);
  // Nessun tiro finale per palla incastrata
  const lastStep = res.animazioneDaEseguire.at(-1);
  assert.equal(lastStep.tiroFinale, false);

  // Ricarica da storage simulata
  const reloaded = new GameEngine({ storage });
  assert.equal(reloaded.getSnapshot().score, 100);
  assert.ok(reloaded.getSnapshot().completedIds.includes('reg-02'));
});

test('gradi coach e calcolo progresso verso grado successivo', () => {
  assert.equal(getRankForScore(0).id, 'rookie');
  assert.equal(getRankForScore(300).id, 'assistant');
  assert.equal(getRankForScore(1600).id, 'hof');

  const progress = getNextRankProgress(150);
  assert.equal(progress.current.id, 'rookie');
  assert.equal(progress.next.id, 'assistant');
  assert.equal(progress.percent, 50);
  assert.equal(progress.pointsToNext, 150);
});

test('giftConfig legge parametri URL, salva in storage e genera share URL', () => {
  const storage = createMemoryStorage();
  const loaded = loadGiftConfig('?coach=Anna&team=Lupi&primary=%2310B981', storage);
  assert.equal(loaded.coachName, 'Anna');
  assert.equal(loaded.teamName, 'Lupi');
  assert.equal(loaded.primaryColor, '#10B981');

  saveGiftConfig(loaded, storage);
  const reloaded = loadGiftConfig('', storage);
  assert.equal(reloaded.coachName, 'Anna');

  const url = buildGiftShareUrl('https://example.com/gioco.html', reloaded);
  assert.ok(url.includes('coach=Anna'));
  assert.ok(url.includes('team=Lupi'));
});
