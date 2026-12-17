// Vérifie la documentation de docs/ :
// - chaque ADR a un statut valide, et « Remplacé par NNNN » pointe vers un ADR existant ;
// - chaque ADR est dans le tableau de docs/technique/adr/index.md, avec le même statut ;
// - avec `--base <ref>` : une modification du code métier s'accompagne d'une modification de docs/.
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';

const ADR_DIR = 'docs/technique/adr';
const STATUTS = /^(Proposé|Accepté|Abandonné|Remplacé par (\d{4}))$/;
const errors = [];

const files = readdirSync(ADR_DIR).filter((f) => /^\d{4}-.+\.md$/.test(f));
const numbers = new Set(files.map((f) => f.slice(0, 4)));
const index = readFileSync(`${ADR_DIR}/index.md`, 'utf8');

for (const file of files) {
  const text = readFileSync(`${ADR_DIR}/${file}`, 'utf8');
  const statut = text.match(/^\*\*Statut\*\* : (.+)$/m)?.[1].trim();
  if (!statut) {
    errors.push(`${file} : ligne « **Statut** : … » absente.`);
    continue;
  }
  const valid = statut.match(STATUTS);
  if (!valid) errors.push(`${file} : statut inconnu « ${statut} ».`);
  else if (valid[2] && !numbers.has(valid[2])) errors.push(`${file} : remplacé par l'ADR ${valid[2]}, qui n'existe pas.`);
  if (!/^\*\*Date\*\* : \d{4}-\d{2}-\d{2}$/m.test(text)) errors.push(`${file} : ligne « **Date** : AAAA-MM-JJ » absente.`);

  const row = index.split('\n').find((line) => line.includes(`(${file})`));
  if (!row) errors.push(`${file} : absent du tableau de ${ADR_DIR}/index.md.`);
  else if (!row.includes(`| ${statut} |`)) errors.push(`${file} : le tableau de l'index n'indique pas le statut « ${statut} ».`);
}

const baseIndex = process.argv.indexOf('--base');
if (baseIndex !== -1) {
  const base = process.argv[baseIndex + 1];
  const changed = execSync(`git diff --name-only ${base}...HEAD`, { encoding: 'utf8' }).split('\n').filter(Boolean);
  const code = changed.filter((f) => /^(src|supabase)\//.test(f) && !f.endsWith('service.js') && !f.startsWith('supabase/dashboard/'));
  const docs = changed.filter((f) => f.startsWith('docs/'));
  if (code.length > 0 && docs.length === 0) {
    errors.push(
      `Le code a changé (${code.length} fichiers, dont ${code[0]}) sans modification de docs/. ` +
        'Mettez à jour la doc, ou ajoutez le label « sans-doc » si le comportement ne change pas.',
    );
  }
}

if (errors.length > 0) {
  console.error(`Documentation : ${errors.length} problème(s)\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`Documentation : ${files.length} ADR vérifiés, tout est en ordre.`);
