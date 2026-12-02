import { CheckIcon, ExitIcon, LockClosedIcon, PersonIcon } from '@radix-ui/react-icons';
import { Avatar, Button, Callout, Card, Flex, Heading, Link, SegmentedControl, Spinner, Text, TextField } from '@radix-ui/themes';
import { useState } from 'react';
import {
  AccountError,
  dismissImport,
  importDeviceProgress,
  rename,
  signIn,
  signOut,
  signUp,
  useAccount,
  type AccountState,
} from '../account/account';
import { useAppData } from '../store/store';
import { useTraining } from '../training/db';

const errorText = (e: unknown) => (e instanceof AccountError ? e.message : 'L’opération a échoué. Réessayez dans un instant.');

/** Compte : connexion, inscription, pseudo et reprise de la progression de l'appareil. */
export function AccountPage() {
  const acc = useAccount();
  if (acc.status === 'indisponible') {
    return (
      <div className="page">
        <header className="page-head">
          <Heading size="8">Compte</Heading>
        </header>
        <Callout.Root color="amber">
          <Callout.Text>
            Les comptes ne sont pas disponibles dans cette version autonome : ouvrez le site de Coach Hold’em pour vous connecter.
            Ici, votre progression est enregistrée sur cet appareil.
          </Callout.Text>
        </Callout.Root>
      </div>
    );
  }
  if (acc.status === 'chargement') {
    return (
      <div className="page">
        <Flex align="center" justify="center" gap="3" py="9">
          <Spinner size="3" /> <Text color="gray">Vérification de votre session…</Text>
        </Flex>
      </div>
    );
  }
  return acc.status === 'connecte' && acc.account ? <Profile acc={acc} /> : <AuthForms />;
}

function AuthForms() {
  const [mode, setMode] = useState<'connexion' | 'inscription'>('connexion');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmSent, setConfirmSent] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      if (mode === 'inscription') {
        const r = await signUp(email, password, name);
        if (r === 'confirmer') setConfirmSent(email.trim());
      } else {
        await signIn(email, password);
      }
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <header className="page-head">
        <Text size="2" color="gray">
          Compte Coach Hold’em
        </Text>
        <Heading size="8">{mode === 'connexion' ? 'Se connecter' : 'Créer un compte'}</Heading>
        <Text as="p" size="3" color="gray" className="lede">
          Avec un compte, vos exercices, statistiques, points faibles et réglages vous suivent sur tous vos appareils, séparés de
          ceux des autres joueurs.
        </Text>
      </header>

      <div className="account-grid">
        <Card size="4">
          {confirmSent ? (
            <Flex direction="column" gap="3">
              <Heading size="4" as="h2">
                Vérifiez vos e-mails
              </Heading>
              <Text size="2">
                Un lien de confirmation a été envoyé à <strong>{confirmSent}</strong>. Ouvrez-le, puis revenez vous connecter.
              </Text>
              <div>
                <Button
                  variant="soft"
                  onClick={() => {
                    setConfirmSent(null);
                    setMode('connexion');
                  }}
                >
                  J’ai confirmé, me connecter
                </Button>
              </div>
            </Flex>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submit();
              }}
            >
              <Flex direction="column" gap="4">
                <SegmentedControl.Root
                  value={mode}
                  onValueChange={(v) => {
                    setMode(v as typeof mode);
                    setError(null);
                  }}
                  aria-label="Connexion ou inscription"
                >
                  <SegmentedControl.Item value="connexion">Se connecter</SegmentedControl.Item>
                  <SegmentedControl.Item value="inscription">Créer un compte</SegmentedControl.Item>
                </SegmentedControl.Root>

                {mode === 'inscription' && (
                  <Flex direction="column" gap="2">
                    <Text as="label" size="2" weight="medium" htmlFor="account-name">
                      Pseudo
                    </Text>
                    <TextField.Root
                      id="account-name"
                      size="3"
                      value={name}
                      maxLength={20}
                      required
                      autoComplete="nickname"
                      placeholder="Ex. : Alex"
                      onChange={(e) => setName(e.target.value)}
                    >
                      <TextField.Slot>
                        <PersonIcon />
                      </TextField.Slot>
                    </TextField.Root>
                  </Flex>
                )}

                <Flex direction="column" gap="2">
                  <Text as="label" size="2" weight="medium" htmlFor="account-email">
                    E-mail
                  </Text>
                  <TextField.Root
                    id="account-email"
                    size="3"
                    type="email"
                    value={email}
                    required
                    autoComplete="email"
                    placeholder="vous@exemple.fr"
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </Flex>

                <Flex direction="column" gap="2">
                  <Text as="label" size="2" weight="medium" htmlFor="account-password">
                    Mot de passe
                  </Text>
                  <TextField.Root
                    id="account-password"
                    size="3"
                    type="password"
                    value={password}
                    required
                    minLength={6}
                    autoComplete={mode === 'inscription' ? 'new-password' : 'current-password'}
                    onChange={(e) => setPassword(e.target.value)}
                  >
                    <TextField.Slot>
                      <LockClosedIcon />
                    </TextField.Slot>
                  </TextField.Root>
                  {mode === 'inscription' && (
                    <Text size="1" color="gray">
                      Au moins 6 caractères ; 8 ou plus conseillés.
                    </Text>
                  )}
                </Flex>

                {error && (
                  <Callout.Root color="tomato" size="1">
                    <Callout.Text>{error}</Callout.Text>
                  </Callout.Root>
                )}

                <Button size="3" type="submit" disabled={busy}>
                  {busy ? <Spinner /> : null} {mode === 'connexion' ? 'Se connecter' : 'Créer mon compte'}
                </Button>
              </Flex>
            </form>
          )}
        </Card>

        <Card size="3" className="account-why">
          <Flex direction="column" gap="3">
            <Heading size="4" as="h2">
              Ce que garde votre compte
            </Heading>
            <ul className="account-list">
              <li>Vos réponses aux exercices, séries et taux de réussite.</li>
              <li>Vos points faibles et les exercices recommandés.</li>
              <li>Vos statistiques de jeu contre les bots et les décisions jugées par le coach.</li>
              <li>Vos réglages (thème, cartes, coach…).</li>
              <li>Votre pseudo, repris automatiquement pour jouer en ligne.</li>
            </ul>
            <Text size="2" color="gray">
              Sans compte, tout reste enregistré sur cet appareil. À votre première connexion, vous pourrez reprendre cette
              progression dans votre compte.
            </Text>
          </Flex>
        </Card>
      </div>
    </div>
  );
}

function Profile({ acc }: { acc: AccountState }) {
  const account = acc.account!;
  const { play, quizzes } = useAppData();
  const training = useTraining();
  const [pseudo, setPseudo] = useState(account.name);
  const [busy, setBusy] = useState<'nom' | 'import' | 'sortie' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const answers = Object.values(quizzes).reduce((a, q) => a + q.attempts, 0);

  const run = async (what: typeof busy, fn: () => Promise<void>) => {
    setBusy(what);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(null);
    }
  };

  const plural = (n: number, w: string) => `${n.toLocaleString('fr-FR')} ${w}${n > 1 ? 's' : ''}`;

  return (
    <div className="page">
      <header className="page-head account-head">
        <Avatar size="5" radius="full" color="grass" variant="solid" fallback={account.name.slice(0, 1).toUpperCase()} />
        <div>
          <Text size="2" color="gray">
            Votre compte · {account.email}
          </Text>
          <Heading size="8">{account.name}</Heading>
        </div>
      </header>

      {error && (
        <Callout.Root color="tomato" mb="4">
          <Callout.Text>{error}</Callout.Text>
        </Callout.Root>
      )}

      {acc.importable && (
        <Card size="3" className="account-import">
          <Flex direction="column" gap="3">
            <Heading size="4" as="h2">
              Reprendre la progression de cet appareil ?
            </Heading>
            <Text size="2">
              Cet appareil garde une progression enregistrée sans compte :{' '}
              {[
                acc.importable.answers && plural(acc.importable.answers, 'réponse') + ' aux exercices',
                acc.importable.hands && plural(acc.importable.hands, 'main') + ' jouée' + (acc.importable.hands > 1 ? 's' : ''),
                acc.importable.events && plural(acc.importable.events, 'décision') + ' et réponse' + (acc.importable.events > 1 ? 's' : '') + ' dans l’historique',
              ]
                .filter(Boolean)
                .join(', ')}
              . Ne la reprenez que si c’est la vôtre.
            </Text>
            <Flex gap="3" wrap="wrap">
              <Button onClick={() => run('import', importDeviceProgress)} disabled={busy !== null}>
                {busy === 'import' ? <Spinner /> : null} La reprendre dans mon compte
              </Button>
              <Button variant="soft" color="gray" onClick={dismissImport} disabled={busy !== null}>
                Non, partir de zéro
              </Button>
            </Flex>
          </Flex>
        </Card>
      )}

      {acc.syncError && (
        <Callout.Root color="amber" mb="4">
          <Callout.Text>
            Vos dernières modifications ne sont pas encore enregistrées dans le compte (connexion ?). Nouvel essai automatique.
          </Callout.Text>
        </Callout.Root>
      )}

      <div className="account-grid">
        <Card size="3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void run('nom', async () => {
                await rename(pseudo);
                setSaved(true);
                window.setTimeout(() => setSaved(false), 2000);
              });
            }}
          >
            <Flex direction="column" gap="3">
              <Text as="label" size="2" weight="medium" htmlFor="profile-name">
                Pseudo
              </Text>
              <TextField.Root id="profile-name" size="3" value={pseudo} maxLength={20} onChange={(e) => setPseudo(e.target.value)} />
              <Text size="1" color="gray">
                Affiché à la table quand vous jouez en ligne.
              </Text>
              <div>
                <Button type="submit" variant="soft" disabled={busy !== null || !pseudo.trim() || pseudo.trim() === account.name}>
                  {busy === 'nom' ? <Spinner /> : saved ? <CheckIcon /> : null} {saved ? 'Enregistré' : 'Enregistrer'}
                </Button>
              </div>
            </Flex>
          </form>
        </Card>

        <Card size="3">
          <Flex direction="column" gap="3">
            <Text size="2" weight="medium">
              Votre progression
            </Text>
            <ul className="account-list">
              <li>{plural(answers, 'réponse')} aux exercices</li>
              <li>{plural(play.hands, 'main')} contre les bots</li>
              <li>
                {plural(training.events.length, 'décision')} et réponse{training.events.length > 1 ? 's' : ''} dans l’historique (120 jours)
              </li>
            </ul>
            <Link href="#stats" size="2">
              Voir mes statistiques et points faibles
            </Link>
          </Flex>
        </Card>
      </div>

      <Flex direction="column" gap="2" mt="6" align="start">
        <Button variant="soft" color="gray" onClick={() => run('sortie', signOut)} disabled={busy !== null}>
          {busy === 'sortie' ? <Spinner /> : <ExitIcon />} Se déconnecter
        </Button>
        <Text size="1" color="gray">
          Sur un appareil partagé, déconnectez-vous en partant : votre progression ne reste pas sur l’appareil.
        </Text>
      </Flex>
    </div>
  );
}
