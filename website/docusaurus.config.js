// Site de documentation de Coach Hold'em. Il publie directement le dossier docs/ du dépôt (ADR 0009) :
// on écrit la doc dans docs/, jamais dans website/.
import { themes as prismThemes } from 'prism-react-renderer';

const REPO = 'https://github.com/alexis-da/Poker';
const BRANCH = 'ccr-e5da661a-8gv11q';

/** @type {import('@docusaurus/types').Config} */
export default {
  title: "Coach Hold'em",
  tagline: "Documentation : spécification métier, décisions techniques et mode d'emploi",
  url: 'https://alexis-da.github.io',
  baseUrl: '/Poker/',
  trailingSlash: true,
  onBrokenLinks: 'throw',
  markdown: { format: 'detect', hooks: { onBrokenMarkdownLinks: 'throw' } },
  i18n: { defaultLocale: 'fr', locales: ['fr'] },
  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          path: '../docs',
          routeBasePath: '/',
          numberPrefixParser: false,
          sidebarPath: './sidebars.js',
          editUrl: ({ docPath }) => `${REPO}/edit/${BRANCH}/docs/${docPath}`,
          showLastUpdateTime: true,
        },
        blog: false,
        pages: false,
        theme: { customCss: './src/css/custom.css' },
      }),
    ],
  ],
  themeConfig: {
    navbar: {
      title: "Coach Hold'em",
      items: [
        { to: '/metier/', label: 'Métier', position: 'left' },
        { to: '/technique/architecture/', label: 'Technique', position: 'left' },
        { to: '/technique/adr/', label: 'Décisions (ADR)', position: 'left' },
        { to: '/utilisateur/demarrer/', label: "Mode d'emploi", position: 'left' },
        { href: REPO, label: 'GitHub', position: 'right' },
      ],
    },
    footer: {
      style: 'dark',
      copyright: 'Source : dossier docs/ du dépôt Poker. Une modification du code met à jour cette doc dans la même pull request.',
    },
    prism: { theme: prismThemes.github, darkTheme: prismThemes.dracula },
  },
};
