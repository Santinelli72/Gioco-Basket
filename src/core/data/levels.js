/**
 * Pure Data-Driven Levels catalog.
 * Coordinates are normalized (0-100) relative to half-court width (x) and depth (y).
 * - y = 0 is the baseline (fondo campo under the hoop)
 * - y = 100 is the mid-court line (metà campo)
 * - hoop sits around (50, 11.2) for FIBA and (50, 11.4) for NBA
 *
 * Player placeholder photos:
 * Set `avatarUrl: '/avatars/pg.png'` (or any image URL) on any player object
 * to replace the jersey placeholder circle automatically in the SVG court.
 */

export const LEVELS = [
  {
    id: 'ato-01',
    tipo: 'ATO',
    regolamento: 'FIBA',
    titolo: 'Ultimo tiro contro Switch',
    difficolta: 'Pro',
    difesa: 'Switch sistematico',
    sottoTitolo:
      'Sotto di 2 a 4.2" dalla fine. Il presidente è già rosso in viso e la difesa cambia su ogni blocco.',
    contestoGara: {
      punteggioCasa: 78,
      punteggioOspiti: 80,
      cronometroGara: '0:04.2',
      cronometro24s: '4.2',
      falliCasa: 3,
      falliOspiti: 4,
      periodo: 'Q4',
      possesso: 'CASA',
    },
    posizioniIniziali: {
      palla: { x: 50, y: 66, portatoreId: 'A1' },
      attaccanti: [
        { id: 'A1', ruolo: 'PG', numero: 4, x: 50, y: 66, avatarUrl: null },
        { id: 'A2', ruolo: 'SG', numero: 11, x: 84, y: 22, avatarUrl: null },
        { id: 'A3', ruolo: 'SF', numero: 7, x: 16, y: 28, avatarUrl: null },
        { id: 'A4', ruolo: 'PF', numero: 15, x: 34, y: 42, avatarUrl: null },
        { id: 'A5', ruolo: 'C', numero: 21, x: 64, y: 38, avatarUrl: null },
      ],
      difensori: [
        { id: 'D1', numero: 4, x: 50, y: 58 },
        { id: 'D2', numero: 11, x: 78, y: 24 },
        { id: 'D3', numero: 7, x: 22, y: 30 },
        { id: 'D4', numero: 15, x: 38, y: 36 },
        { id: 'D5', numero: 21, x: 60, y: 32 },
      ],
    },
    tracciatiTattici: [
      { id: 't1', tipo: 'blocco', da: { x: 34, y: 42 }, a: { x: 22, y: 32 }, label: 'Blocco cieco' },
      { id: 't2', tipo: 'taglio', da: { x: 16, y: 28 }, a: { x: 46, y: 16 }, label: 'Backdoor' },
      { id: 't3', tipo: 'palleggio', da: { x: 50, y: 66 }, a: { x: 36, y: 54 }, label: 'Palleggio' },
      { id: 't4', tipo: 'passaggio', da: { x: 36, y: 54 }, a: { x: 46, y: 16 }, label: 'Scarico' },
    ],
    opzioniOAzioni: {
      modalita: 'sequenza',
      passiRichiesti: 2,
      scelte: [
        {
          id: 'blocco-cieco',
          titolo: 'Blocco cieco lato debole',
          descrizione: 'Il 4 blocca alle spalle del difensore di A3.',
        },
        {
          id: 'taglio-backdoor',
          titolo: 'Taglio backdoor al ferro',
          descrizione: 'A3 attacca il fondo sfruttando il cambio ritardato.',
        },
        {
          id: 'isolamento-punta',
          titolo: 'Isolamento statico in punta',
          descrizione: 'Tutti fermi agli angoli per 1vs1 frontale (scuola anni ’90).',
        },
        {
          id: 'pick-roll-centrale',
          titolo: 'Pick & Roll centrale lento',
          descrizione: 'Blocco alto frontale sperando che il cronometro si commuova.',
        },
      ],
    },
    soluzioneCorretta: ['blocco-cieco', 'taglio-backdoor'],
    sequenzaAnimazione: {
      positiva: [
        {
          durationMs: 700,
          descrizione: 'A4 porta il blocco cieco su D3 mentre A1 palleggia verso il gomito sinistro.',
          giocatori: {
            A1: { x: 36, y: 54 },
            A4: { x: 24, y: 33 },
            D1: { x: 40, y: 49 },
            D4: { x: 30, y: 35 },
          },
          palla: { x: 36, y: 54 },
        },
        {
          durationMs: 750,
          descrizione: 'A3 brucia lo switch con un taglio backdoor fulmineo verso il ferro!',
          giocatori: {
            A3: { x: 46, y: 16 },
            D3: { x: 26, y: 30 },
            D5: { x: 56, y: 24 },
          },
          palla: { x: 36, y: 54 },
        },
        {
          durationMs: 650,
          descrizione: 'Passaggio teso di A1 e appoggio al tabellone sulla sirena! Canestro valido!',
          giocatori: { A3: { x: 49, y: 14 } },
          palla: { x: 50, y: 11.2 },
          tiroFinale: true,
        },
      ],
      negativa: [
        {
          durationMs: 700,
          descrizione: 'La difesa cambia comodamente e chiude l’area: A1 resta intrappolato.',
          giocatori: {
            A1: { x: 46, y: 58 },
            D1: { x: 48, y: 52 },
            D4: { x: 42, y: 53 },
          },
          palla: { x: 46, y: 58 },
        },
        {
          durationMs: 700,
          descrizione: 'Raddoppio immediato e preghiera da metà campo allo scadere: palla persa!',
          giocatori: { D5: { x: 54, y: 44 } },
          palla: { x: 58, y: 35 },
          tiroFinale: false,
        },
      ],
    },
    spiegazioneTecnica:
      'Contro una difesa che cambia sistematicamente (Switch), l’isolamento frontale regala il tempo al difensore. Il blocco cieco sul lato debole seguito dal taglio backdoor punisce l’anticipo e crea un appoggio ad alta percentuale.',
  },
  {
    id: 'ato-02',
    tipo: 'ATO',
    regolamento: 'FIBA',
    titolo: 'Sovraccarico contro Zona 2-3',
    difficolta: 'Base',
    difesa: 'Zona 2-3',
    sottoTitolo:
      'Rimessa dal fondo sotto di 1. Servono punti puliti prima che qualcuno chiami un altro timeout inutile.',
    contestoGara: {
      punteggioCasa: 84,
      punteggioOspiti: 85,
      cronometroGara: '0:06.5',
      cronometro24s: '6.5',
      falliCasa: 2,
      falliOspiti: 3,
      periodo: 'Q4',
      possesso: 'CASA',
    },
    posizioniIniziali: {
      palla: { x: 32, y: 6, portatoreId: 'A1' },
      attaccanti: [
        { id: 'A1', ruolo: 'PG', numero: 4, x: 32, y: 6, avatarUrl: null },
        { id: 'A2', ruolo: 'SG', numero: 11, x: 86, y: 18, avatarUrl: null },
        { id: 'A3', ruolo: 'SF', numero: 7, x: 58, y: 44, avatarUrl: null },
        { id: 'A4', ruolo: 'PF', numero: 15, x: 18, y: 44, avatarUrl: null },
        { id: 'A5', ruolo: 'C', numero: 21, x: 64, y: 20, avatarUrl: null },
      ],
      difensori: [
        { id: 'D1', numero: 4, x: 38, y: 42 },
        { id: 'D2', numero: 11, x: 62, y: 42 },
        { id: 'D3', numero: 7, x: 26, y: 20 },
        { id: 'D4', numero: 15, x: 50, y: 18 },
        { id: 'D5', numero: 21, x: 74, y: 20 },
      ],
    },
    tracciatiTattici: [
      { id: 't1', tipo: 'blocco', da: { x: 64, y: 20 }, a: { x: 74, y: 20 }, label: 'Pin-in' },
      { id: 't2', tipo: 'passaggio', da: { x: 32, y: 6 }, a: { x: 90, y: 16 }, label: 'Skip corner' },
    ],
    opzioniOAzioni: {
      modalita: 'sequenza',
      passiRichiesti: 2,
      scelte: [
        {
          id: 'blocco-basso-zona',
          titolo: 'Blocco sul difensore basso (D5)',
          descrizione: 'A5 fissa il lungo laterale della 2-3 impedendo l’uscita.',
        },
        {
          id: 'scarico-angolo',
          titolo: 'Scarico rapido in angolo',
          descrizione: 'A2 riceve completamente libero da 3 punti.',
        },
        {
          id: 'entrata-centrale',
          titolo: 'Penetrazione nel cuore della zona',
          descrizione: 'Attacco frontale contro tre giganti in area.',
        },
        {
          id: 'tiro-punta',
          titolo: 'Tiro contestato dalla punta',
          descrizione: 'Ricezione alta con due mani in faccia.',
        },
      ],
    },
    soluzioneCorretta: ['blocco-basso-zona', 'scarico-angolo'],
    sequenzaAnimazione: {
      positiva: [
        {
          durationMs: 700,
          descrizione: 'A5 sigilla D5 (ala bassa della 2-3) impedendogli di uscire verso l’angolo.',
          giocatori: { A5: { x: 70, y: 20 }, D5: { x: 68, y: 22 }, A3: { x: 50, y: 34 } },
          palla: { x: 32, y: 6 },
        },
        {
          durationMs: 750,
          descrizione: 'A1 serve il passaggio skip teso verso A2 in angolo destro!',
          giocatori: { A2: { x: 90, y: 16 } },
          palla: { x: 90, y: 16 },
        },
        {
          durationMs: 650,
          descrizione: 'Tripla piedi per terra di A2 senza contestazione: solo rete!',
          giocatori: {},
          palla: { x: 50, y: 11.2 },
          tiroFinale: true,
        },
      ],
      negativa: [
        {
          durationMs: 700,
          descrizione: 'La zona 2-3 collassa sul centro chiudendo ogni linea di passaggio.',
          giocatori: { D1: { x: 44, y: 36 }, D2: { x: 56, y: 36 }, D4: { x: 50, y: 24 } },
          palla: { x: 48, y: 38 },
        },
        {
          durationMs: 650,
          descrizione: 'Palla recuperata dalla difesa nel traffico. Timeout sprecato (e ripetute domani).',
          giocatori: {},
          palla: { x: 50, y: 24 },
          tiroFinale: false,
        },
      ],
    },
    spiegazioneTecnica:
      'La zona 2-3 soffre i blocchi sui propri giocatori di riferimento: fissare il difensore basso (pin-in) impedisce il close-out verso l’angolo, regalando una tripla ad altissima percentuale.',
  },
  {
    id: 'ato-03',
    tipo: 'ATO',
    regolamento: 'FIBA',
    titolo: 'Battere la Box-and-One',
    difficolta: 'Eurolega',
    difesa: 'Box-and-One',
    sottoTitolo:
      'Parità all’overtime. Il tuo miglior tiratore (A2) è marcato a uomo pure mentre beve acqua in panchina.',
    contestoGara: {
      punteggioCasa: 91,
      punteggioOspiti: 91,
      cronometroGara: '0:08.0',
      cronometro24s: '8.0',
      falliCasa: 4,
      falliOspiti: 4,
      periodo: 'OT',
      possesso: 'CASA',
    },
    posizioniIniziali: {
      palla: { x: 50, y: 68, portatoreId: 'A1' },
      attaccanti: [
        { id: 'A1', ruolo: 'PG', numero: 4, x: 50, y: 68, avatarUrl: null },
        { id: 'A2', ruolo: 'SG', numero: 11, x: 20, y: 20, avatarUrl: null },
        { id: 'A3', ruolo: 'SF', numero: 7, x: 80, y: 38, avatarUrl: null },
        { id: 'A4', ruolo: 'PF', numero: 15, x: 38, y: 40, avatarUrl: null },
        { id: 'A5', ruolo: 'C', numero: 21, x: 62, y: 24, avatarUrl: null },
      ],
      difensori: [
        { id: 'D1', numero: 4, x: 40, y: 50 },
        { id: 'D2', numero: 11, x: 24, y: 22 },
        { id: 'D3', numero: 7, x: 62, y: 48 },
        { id: 'D4', numero: 15, x: 38, y: 24 },
        { id: 'D5', numero: 21, x: 62, y: 20 },
      ],
    },
    tracciatiTattici: [
      { id: 't1', tipo: 'blocco', da: { x: 38, y: 40 }, a: { x: 34, y: 28 }, label: 'Stagger' },
      { id: 't2', tipo: 'taglio', da: { x: 20, y: 20 }, a: { x: 54, y: 50 }, label: 'Ricciolo' },
      { id: 't3', tipo: 'palleggio', da: { x: 50, y: 68 }, a: { x: 64, y: 56 }, label: 'Hand-off' },
    ],
    opzioniOAzioni: {
      modalita: 'sequenza',
      passiRichiesti: 2,
      scelte: [
        {
          id: 'doppio-blocco-stagger',
          titolo: 'Doppio blocco (Stagger) per A2',
          descrizione: 'A4 e A5 creano un corridoio per liberare il tiratore.',
        },
        {
          id: 'taglio-ricciolo',
          titolo: 'Taglio a ricciolo + Hand-off',
          descrizione: 'A2 sfrutta i blocchi e riceve in corsa da A1.',
        },
        {
          id: 'tiro-forzato-a2',
          titolo: 'Ricezione statica di A2 in angolo',
          descrizione: 'A2 chiede palla fermo con D2 incollato.',
        },
        {
          id: 'post-basso-a5',
          titolo: 'Palla dentro ad A5 contro 3 lunghi',
          descrizione: 'Forza il gioco interno nel cuore del box.',
        },
      ],
    },
    soluzioneCorretta: ['doppio-blocco-stagger', 'taglio-ricciolo'],
    sequenzaAnimazione: {
      positiva: [
        {
          durationMs: 700,
          descrizione: 'A4 scende al gomito e A5 sale: muro doppio per staccare D2!',
          giocatori: { A4: { x: 34, y: 36 }, A5: { x: 44, y: 44 }, A1: { x: 64, y: 56 } },
          palla: { x: 64, y: 56 },
        },
        {
          durationMs: 750,
          descrizione: 'A2 taglia a ricciolo tra i due blocchi e riceve il consegnato da A1!',
          giocatori: { A2: { x: 54, y: 50 }, D2: { x: 36, y: 30 } },
          palla: { x: 54, y: 50 },
        },
        {
          durationMs: 650,
          descrizione: 'Arresto e tiro pulito dalla media/arco di A2: canestro della vittoria!',
          giocatori: {},
          palla: { x: 50, y: 11.2 },
          tiroFinale: true,
        },
      ],
      negativa: [
        {
          durationMs: 700,
          descrizione: 'Il box difensivo chiude il centro mentre D2 resta incollato ad A2.',
          giocatori: { D2: { x: 22, y: 20 }, D4: { x: 46, y: 26 } },
          palla: { x: 50, y: 68 },
        },
        {
          durationMs: 650,
          descrizione: 'Infrazione di 5 secondi o mattone della disperazione sul ferro!',
          giocatori: {},
          palla: { x: 42, y: 20 },
          tiroFinale: false,
        },
      ],
    },
    spiegazioneTecnica:
      'Contro una Box-and-One i compagni non marcati a uomo devono diventare blocchi mobili. Uno stagger continuo seguito dal taglio a ricciolo costringe l’unico marcatore a inseguire su due schermi consecutivi.',
  },
  {
    id: 'ato-04',
    tipo: 'ATO',
    regolamento: 'NBA',
    titolo: 'Horns Flare a 3 movimenti',
    difficolta: 'Eurolega',
    difesa: 'Uomo con aiuto forte',
    sottoTitolo:
      'Finale da cinema su campo NBA. Tre mosse precise per punire l’aiuto dal lato debole.',
    contestoGara: {
      punteggioCasa: 109,
      punteggioOspiti: 111,
      cronometroGara: '0:05.8',
      cronometro24s: '5.8',
      falliCasa: 4,
      falliOspiti: 3,
      periodo: 'Q4',
      possesso: 'CASA',
    },
    posizioniIniziali: {
      palla: { x: 50, y: 70, portatoreId: 'A1' },
      attaccanti: [
        { id: 'A1', ruolo: 'PG', numero: 4, x: 50, y: 70, avatarUrl: null },
        { id: 'A2', ruolo: 'SG', numero: 11, x: 88, y: 18, avatarUrl: null },
        { id: 'A3', ruolo: 'SF', numero: 7, x: 12, y: 18, avatarUrl: null },
        { id: 'A4', ruolo: 'PF', numero: 15, x: 34, y: 44, avatarUrl: null },
        { id: 'A5', ruolo: 'C', numero: 21, x: 66, y: 44, avatarUrl: null },
      ],
      difensori: [
        { id: 'D1', numero: 4, x: 50, y: 60 },
        { id: 'D2', numero: 11, x: 80, y: 20 },
        { id: 'D3', numero: 7, x: 20, y: 20 },
        { id: 'D4', numero: 15, x: 38, y: 38 },
        { id: 'D5', numero: 21, x: 62, y: 38 },
      ],
    },
    tracciatiTattici: [
      { id: 't1', tipo: 'palleggio', da: { x: 50, y: 70 }, a: { x: 36, y: 54 }, label: 'Usa A4' },
      { id: 't2', tipo: 'blocco', da: { x: 66, y: 44 }, a: { x: 54, y: 52 }, label: 'Flare A5' },
      { id: 't3', tipo: 'passaggio', da: { x: 36, y: 54 }, a: { x: 84, y: 36 }, label: 'Kick-out' },
    ],
    opzioniOAzioni: {
      modalita: 'sequenza',
      passiRichiesti: 3,
      scelte: [
        {
          id: 'uscita-palleggio-a4',
          titolo: 'A1 usa il blocco alto di A4',
          descrizione: 'Attacca il gomito sinistro attirando l’aiuto.',
        },
        {
          id: 'flare-a5',
          titolo: 'Blocco flare di A5 per A2',
          descrizione: 'A5 si apre sul lato forte creando linea pulita per il tiratore.',
        },
        {
          id: 'scarico-tripla-a2',
          titolo: 'Scarico skip verso A2 sull’arco',
          descrizione: 'Rilascio immediato da 3 punti contro il close-out.',
        },
        {
          id: 'post-lungo-a3',
          titolo: 'Post-up di A3 in angolo',
          descrizione: 'Congela la palla in angolo con 5 secondi scarsi.',
        },
      ],
    },
    soluzioneCorretta: ['uscita-palleggio-a4', 'flare-a5', 'scarico-tripla-a2'],
    sequenzaAnimazione: {
      positiva: [
        {
          durationMs: 700,
          descrizione: 'A1 esce in palleggio sul blocco di A4 attaccando la linea di penetrazione.',
          giocatori: { A1: { x: 36, y: 54 }, D1: { x: 42, y: 50 }, D4: { x: 36, y: 42 } },
          palla: { x: 36, y: 54 },
        },
        {
          durationMs: 700,
          descrizione: 'A5 ruota per il blocco flare mentre A2 si alza verso la guardia destra!',
          giocatori: { A5: { x: 56, y: 48 }, A2: { x: 84, y: 36 }, D2: { x: 64, y: 30 } },
          palla: { x: 36, y: 54 },
        },
        {
          durationMs: 650,
          descrizione: 'Passaggio frustato di A1 verso A2: tripla della vittoria NBA allo scadere!',
          giocatori: {},
          palla: { x: 84, y: 36 },
        },
        {
          durationMs: 600,
          descrizione: 'Parabola perfetta di A2... dentro!!',
          giocatori: {},
          palla: { x: 50, y: 11.4 },
          tiroFinale: true,
        },
      ],
      negativa: [
        {
          durationMs: 700,
          descrizione: 'Sequenza fuori tempo: D4 e D5 restano comodi sulle linee di passaggio.',
          giocatori: { D4: { x: 40, y: 46 }, D5: { x: 60, y: 44 } },
          palla: { x: 48, y: 66 },
        },
        {
          durationMs: 650,
          descrizione: 'La sirena suona prima del rilascio: doccia fredda!',
          giocatori: {},
          palla: { x: 50, y: 58 },
          tiroFinale: false,
        },
      ],
    },
    spiegazioneTecnica:
      'Il set Horns costringe la difesa a coprire entrambi i gomiti. Usare il primo blocco per attirare aiuto, combinato con un blocco flare sul lato opposto e uno skip immediato, punisce sistematicamente la rotazione difensiva.',
  },
  {
    id: 'reg-01',
    tipo: 'REGOLAMENTO',
    regolamento: 'FIBA',
    titolo: 'Antisportivo su tripla realizzata',
    difficolta: 'Pro',
    difesa: 'FIBA — Regola 37',
    sottoTitolo:
      'A2 segna da 3 punti mentre subisce un fallo antisportivo sul rilascio. Tiri, possesso e 24s?',
    contestoGara: {
      punteggioCasa: 74,
      punteggioOspiti: 76,
      cronometroGara: '0:12.4',
      cronometro24s: '05',
      falliCasa: 3,
      falliOspiti: 4,
      periodo: 'Q4',
      possesso: 'CASA',
    },
    posizioniIniziali: {
      palla: { x: 84, y: 22, portatoreId: 'A2' },
      attaccanti: [
        { id: 'A1', ruolo: 'PG', numero: 4, x: 45, y: 64, avatarUrl: null },
        { id: 'A2', ruolo: 'SG', numero: 11, x: 84, y: 22, avatarUrl: null },
        { id: 'A3', ruolo: 'SF', numero: 7, x: 16, y: 26, avatarUrl: null },
        { id: 'A4', ruolo: 'PF', numero: 15, x: 35, y: 40, avatarUrl: null },
        { id: 'A5', ruolo: 'C', numero: 21, x: 60, y: 26, avatarUrl: null },
      ],
      difensori: [
        { id: 'D1', numero: 4, x: 45, y: 54 },
        { id: 'D2', numero: 11, x: 80, y: 22 },
        { id: 'D3', numero: 7, x: 22, y: 28 },
        { id: 'D4', numero: 15, x: 40, y: 36 },
        { id: 'D5', numero: 21, x: 56, y: 24 },
      ],
    },
    tracciatiTattici: [
      { id: 't1', tipo: 'passaggio', da: { x: 84, y: 22 }, a: { x: 50, y: 11.2 }, label: 'Canestro valido' },
    ],
    opzioniOAzioni: {
      modalita: 'combinazione',
      gruppi: [
        {
          id: 'tiriLiberi',
          etichetta: 'Tiri Liberi',
          opzioni: ['Nessun tiro libero', '1 tiro libero', '2 tiri liberi', '3 tiri liberi'],
        },
        {
          id: 'possesso',
          etichetta: 'Possesso successivo',
          opzioni: [
            'Rimessa difesa da fondo',
            'Rimessa attacco zona d’attacco',
            'Palla a due',
          ],
        },
        {
          id: 'cronometro24s',
          etichetta: 'Cronometro 24s',
          opzioni: ['Reset a 24 secondi', 'Reset a 14 secondi', 'Rimane a 05 secondi'],
        },
      ],
    },
    soluzioneCorretta: {
      tiriLiberi: '1 tiro libero',
      possesso: 'Rimessa attacco zona d’attacco',
      cronometro24s: 'Reset a 14 secondi',
    },
    sequenzaAnimazione: {
      positiva: [
        {
          durationMs: 650,
          descrizione: 'Tripla valida (+3), 1 tiro libero aggiuntivo e rimessa in attacco con 14"!',
          giocatori: { A2: { x: 50, y: 40 } },
          palla: { x: 50, y: 11.2 },
          tiroFinale: true,
        },
      ],
      negativa: [
        {
          durationMs: 650,
          descrizione: 'Protesta della panchina avversaria e occhiataccia dal tavolo degli ufficiali!',
          giocatori: { D2: { x: 64, y: 30 } },
          palla: { x: 50, y: 40 },
          tiroFinale: false,
        },
      ],
    },
    spiegazioneTecnica:
      'Regola FIBA 37.2: se il tiro su azione viene realizzato durante un fallo antisportivo, il canestro è valido e si concede sempre 1 tiro libero aggiuntivo, seguito da una rimessa per l’attacco nella zona d’attacco con 14 secondi sul cronometro.',
  },
  {
    id: 'reg-02',
    tipo: 'REGOLAMENTO',
    regolamento: 'FIBA',
    titolo: 'Palla incastrata tra ferro e tabellone',
    difficolta: 'Base',
    difesa: 'FIBA — Regola 12',
    sottoTitolo:
      'Dopo un tiro da 3 (con 4" sul cronometro dei 24"), la palla si incastra sul ferro. La freccia favorisce l’attacco.',
    contestoGara: {
      punteggioCasa: 66,
      punteggioOspiti: 68,
      cronometroGara: '1:15',
      cronometro24s: '04',
      falliCasa: 2,
      falliOspiti: 2,
      periodo: 'Q3',
      possesso: 'CASA',
    },
    posizioniIniziali: {
      palla: { x: 50, y: 13, portatoreId: null },
      attaccanti: [
        { id: 'A1', ruolo: 'PG', numero: 4, x: 40, y: 58, avatarUrl: null },
        { id: 'A2', ruolo: 'SG', numero: 11, x: 76, y: 34, avatarUrl: null },
        { id: 'A3', ruolo: 'SF', numero: 7, x: 20, y: 32, avatarUrl: null },
        { id: 'A4', ruolo: 'PF', numero: 15, x: 42, y: 20, avatarUrl: null },
        { id: 'A5', ruolo: 'C', numero: 21, x: 58, y: 20, avatarUrl: null },
      ],
      difensori: [
        { id: 'D1', numero: 4, x: 42, y: 46 },
        { id: 'D2', numero: 11, x: 70, y: 30 },
        { id: 'D3', numero: 7, x: 26, y: 28 },
        { id: 'D4', numero: 15, x: 46, y: 17 },
        { id: 'D5', numero: 21, x: 54, y: 17 },
      ],
    },
    tracciatiTattici: [],
    opzioniOAzioni: {
      modalita: 'combinazione',
      gruppi: [
        {
          id: 'tiriLiberi',
          etichetta: 'Tiri Liberi',
          opzioni: ['Nessun tiro libero', '1 tiro libero', '2 tiri liberi'],
        },
        {
          id: 'possesso',
          etichetta: 'Possesso successivo',
          opzioni: [
            'Rimessa attacco (freccia)',
            'Rimessa difesa automatica',
            'Palla a due a metà campo',
          ],
        },
        {
          id: 'cronometro24s',
          etichetta: 'Cronometro 24s',
          opzioni: ['Reset a 24 secondi', 'Reset a 14 secondi', 'Rimane a 04 secondi'],
        },
      ],
    },
    soluzioneCorretta: {
      tiriLiberi: 'Nessun tiro libero',
      possesso: 'Rimessa attacco (freccia)',
      cronometro24s: 'Reset a 14 secondi',
    },
    sequenzaAnimazione: {
      positiva: [
        {
          durationMs: 650,
          descrizione: 'Possesso alternato all’attacco e reset pulito a 14 secondi dopo tocco del ferro!',
          giocatori: { A1: { x: 32, y: 6 } },
          palla: { x: 32, y: 6 },
          tiroFinale: false,
        },
      ],
      negativa: [
        {
          durationMs: 650,
          descrizione: 'Errore al tavolo degli ufficiali: qualcuno ha dimenticato come funziona il 14"!',
          giocatori: {},
          palla: { x: 50, y: 13 },
          tiroFinale: false,
        },
      ],
    },
    spiegazioneTecnica:
      'La palla incastrata tra ferro e tabellone genera una situazione di palla a due (possesso alternato). Poiché la palla ha toccato l’anello e la freccia premia l’attacco, l’attacco mantiene il possesso con un nuovo periodo di 14 secondi.',
  },
  {
    id: 'reg-03',
    tipo: 'REGOLAMENTO',
    regolamento: 'FIBA',
    titolo: 'Fallo Tecnico alla panchina',
    difficolta: 'Eurolega',
    difesa: 'FIBA — Regola 36',
    sottoTitolo:
      'Dopo un canestro subito dalla tua squadra, il coach avversario protesta platealmente e prende Tecnico.',
    contestoGara: {
      punteggioCasa: 80,
      punteggioOspiti: 82,
      cronometroGara: '0:28.0',
      cronometro24s: '24',
      falliCasa: 4,
      falliOspiti: 3,
      periodo: 'Q4',
      possesso: 'CASA',
    },
    posizioniIniziali: {
      palla: { x: 50, y: 6, portatoreId: 'A1' },
      attaccanti: [
        { id: 'A1', ruolo: 'PG', numero: 4, x: 50, y: 6, avatarUrl: null },
        { id: 'A2', ruolo: 'SG', numero: 11, x: 76, y: 46, avatarUrl: null },
        { id: 'A3', ruolo: 'SF', numero: 7, x: 24, y: 46, avatarUrl: null },
        { id: 'A4', ruolo: 'PF', numero: 15, x: 38, y: 64, avatarUrl: null },
        { id: 'A5', ruolo: 'C', numero: 21, x: 62, y: 64, avatarUrl: null },
      ],
      difensori: [
        { id: 'D1', numero: 4, x: 50, y: 34 },
        { id: 'D2', numero: 11, x: 70, y: 48 },
        { id: 'D3', numero: 7, x: 30, y: 48 },
        { id: 'D4', numero: 15, x: 40, y: 58 },
        { id: 'D5', numero: 21, x: 60, y: 58 },
      ],
    },
    tracciatiTattici: [],
    opzioniOAzioni: {
      modalita: 'combinazione',
      gruppi: [
        {
          id: 'tiriLiberi',
          etichetta: 'Tiri Liberi',
          opzioni: ['1 tiro libero (chiunque)', '2 tiri liberi (capitano)', 'Nessun tiro libero'],
        },
        {
          id: 'possesso',
          etichetta: 'Ripresa del gioco',
          opzioni: ['Rimessa da fondo campo', 'Rimessa a metà campo', 'Palla agli avversari'],
        },
        {
          id: 'cronometro24s',
          etichetta: 'Cronometro 24s',
          opzioni: ['24 secondi pieni', '14 secondi', 'Rimane invariato'],
        },
      ],
    },
    soluzioneCorretta: {
      tiriLiberi: '1 tiro libero (chiunque)',
      possesso: 'Rimessa da fondo campo',
      cronometro24s: '24 secondi pieni',
    },
    sequenzaAnimazione: {
      positiva: [
        {
          durationMs: 650,
          descrizione: '1 tiro libero segnato e poi regolare rimessa da fondo campo con 24"!',
          giocatori: { A2: { x: 50, y: 40 } },
          palla: { x: 50, y: 11.2 },
          tiroFinale: true,
        },
      ],
      negativa: [
        {
          durationMs: 650,
          descrizione: 'L’arbitro corregge la posizione della rimessa: il tecnico non regala possesso extra!',
          giocatori: {},
          palla: { x: 50, y: 40 },
          tiroFinale: false,
        },
      ],
    },
    spiegazioneTecnica:
      'Nel regolamento FIBA il Fallo Tecnico assegna 1 solo tiro libero (tirato da qualsiasi giocatore in campo) e il gioco riprende dal punto in cui era stato interrotto: dopo un canestro subito, quindi, con la normale rimessa da fondo campo e 24 secondi.',
  },
  {
    id: 'reg-04',
    tipo: 'REGOLAMENTO',
    regolamento: 'FIBA',
    titolo: 'Interferenza a canestro sul tiro da 3',
    difficolta: 'Pro',
    difesa: 'FIBA — Regola 31',
    sottoTitolo:
      'A2 lancia da 3 punti sulla parabola discendente sopra l’anello. D5 tocca il ferro facendo vibrare il canestro mentre la palla cade fuori.',
    contestoGara: {
      punteggioCasa: 70,
      punteggioOspiti: 72,
      cronometroGara: '0:09.1',
      cronometro24s: '03',
      falliCasa: 4,
      falliOspiti: 4,
      periodo: 'Q4',
      possesso: 'CASA',
    },
    posizioniIniziali: {
      palla: { x: 50, y: 15, portatoreId: null },
      attaccanti: [
        { id: 'A1', ruolo: 'PG', numero: 4, x: 46, y: 62, avatarUrl: null },
        { id: 'A2', ruolo: 'SG', numero: 11, x: 22, y: 42, avatarUrl: null },
        { id: 'A3', ruolo: 'SF', numero: 7, x: 82, y: 24, avatarUrl: null },
        { id: 'A4', ruolo: 'PF', numero: 15, x: 38, y: 24, avatarUrl: null },
        { id: 'A5', ruolo: 'C', numero: 21, x: 56, y: 18, avatarUrl: null },
      ],
      difensori: [
        { id: 'D1', numero: 4, x: 48, y: 52 },
        { id: 'D2', numero: 11, x: 28, y: 38 },
        { id: 'D3', numero: 7, x: 76, y: 24 },
        { id: 'D4', numero: 15, x: 42, y: 22 },
        { id: 'D5', numero: 21, x: 52, y: 14 },
      ],
    },
    tracciatiTattici: [],
    opzioniOAzioni: {
      modalita: 'combinazione',
      gruppi: [
        {
          id: 'tiriLiberi',
          etichetta: 'Valutazione punteggio',
          opzioni: ['Canestro valido (+3)', 'Canestro valido (+2)', 'Nessun punto'],
        },
        {
          id: 'possesso',
          etichetta: 'Ripresa del gioco',
          opzioni: [
            'Rimessa difesa da fondo campo',
            'Rimessa attacco laterale',
            'Palla a due',
          ],
        },
        {
          id: 'cronometro24s',
          etichetta: 'Cronometro 24s',
          opzioni: ['24 secondi pieni alla difesa', '14 secondi attacco', 'Rimane a 03 secondi'],
        },
      ],
    },
    soluzioneCorretta: {
      tiriLiberi: 'Canestro valido (+3)',
      possesso: 'Rimessa difesa da fondo campo',
      cronometro24s: '24 secondi pieni alla difesa',
    },
    sequenzaAnimazione: {
      positiva: [
        {
          durationMs: 650,
          descrizione: 'Interferenza difensiva! Convalidata la tripla (+3) e palla alla difesa da fondo!',
          giocatori: { D5: { x: 54, y: 18 } },
          palla: { x: 50, y: 11.2 },
          tiroFinale: true,
        },
      ],
      negativa: [
        {
          durationMs: 650,
          descrizione: 'La panchina di casa invade il campo: non puoi ignorare una interferenza sul ferro!',
          giocatori: { A5: { x: 54, y: 22 } },
          palla: { x: 50, y: 15 },
          tiroFinale: false,
        },
      ],
    },
    spiegazioneTecnica:
      'Regola FIBA 31.2: un difensore non può toccare il canestro o il tabellone facendo vibrare l’anello in modo da impedire che la palla entri. È interferenza difensiva: si assegnano 3 punti (valore del tiro) e il gioco riprende con rimessa della difesa da fondo campo.',
  },
];
