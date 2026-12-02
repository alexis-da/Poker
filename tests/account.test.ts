import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { AppData } from '../src/store/store';

/** localStorage en mémoire (les tests tournent hors navigateur). */
class MemoryStorage {
  m = new Map<string, string>();
  getItem(k: string) {
    return this.m.has(k) ? this.m.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, String(v));
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
}

let S: typeof import('../src/store/store');
const storage = new MemoryStorage();

beforeAll(async () => {
  (globalThis as unknown as { localStorage: MemoryStorage }).localStorage = storage;
  vi.resetModules();
  S = await import('../src/store/store');
});

describe('progression personnelle (comptes)', () => {
  it('sépare la progression de l’appareil et celle de chaque compte', () => {
    // Invité : deux réponses et un réglage.
    S.recordQuiz('preflop', true);
    S.recordQuiz('preflop', false);
    S.update((d) => ({ ...d, settings: { ...d.settings, fourColor: false } }));
    expect(S.getData().quizzes.preflop.attempts).toBe(2);

    // Nouveau compte : progression vierge, réglages de l'appareil conservés.
    const sent: AppData[] = [];
    S.switchProfile('alice', null, (d) => sent.push(d));
    expect(S.currentProfile()).toBe('alice');
    expect(S.getData().quizzes.preflop.attempts).toBe(0);
    expect(S.getData().settings.fourColor).toBe(false);
    expect(sent).toHaveLength(0);

    // Chaque modification part vers le compte.
    S.recordQuiz('outs', false);
    expect(sent.at(-1)!.quizzes.outs.attempts).toBe(1);
    expect(storage.getItem('poker-coach:v1:dernier-compte')).toBe('alice');

    // Retour à l'invité : sa progression est intacte, rien du compte.
    S.switchProfile(null, null, null);
    expect(S.currentProfile()).toBeNull();
    expect(S.getData().quizzes.preflop.attempts).toBe(2);
    expect(S.getData().quizzes.outs.attempts).toBe(0);
    expect(storage.getItem('poker-coach:v1:dernier-compte')).toBeNull();
  });

  it('charge la progression enregistrée dans un compte existant', () => {
    const remote = { quizzes: { winner: { attempts: 9, correct: 7, streak: 2, bestStreak: 5, recent: [true] } } } as unknown as Partial<AppData>;
    S.switchProfile('bruno', remote, () => {});
    expect(S.getData().quizzes.winner.attempts).toBe(9);
    // Les champs absents prennent leurs valeurs par défaut.
    expect(S.getData().play.hands).toBe(0);
    expect(S.hasProgress(S.normalize(remote))).toBe(true);
    expect(S.hasProgress(S.normalize({}))).toBe(false);
  });

  it('reprend dans un compte la progression de l’appareil, et ne laisse rien en partant', () => {
    S.switchProfile('chloe', null, () => {});
    expect(S.getData().quizzes.preflop.attempts).toBe(0);
    S.importGuestStats();
    expect(S.getData().quizzes.preflop.attempts).toBe(2);
    expect(storage.getItem('poker-coach:v1:compte:chloe')).not.toBeNull();
    S.forgetAccountCache('chloe');
    expect(storage.getItem('poker-coach:v1:compte:chloe')).toBeNull();
  });
});
