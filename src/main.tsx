import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Theme } from '@radix-ui/themes';
import '@radix-ui/themes/tokens/base.css';
import '@radix-ui/themes/tokens/colors/gray.css';
import '@radix-ui/themes/tokens/colors/sand.css';
import '@radix-ui/themes/tokens/colors/grass.css';
import '@radix-ui/themes/tokens/colors/tomato.css';
import '@radix-ui/themes/tokens/colors/amber.css';
import '@radix-ui/themes/tokens/colors/blue.css';
import '@radix-ui/themes/components.css';
import '@radix-ui/themes/utilities.css';
import { App } from './App';
import { useAppearance, useAppearanceEffects } from './appearance';
import { initAccount } from './account/account';
import { initTraining } from './training/db';
import './styles.css';

function Root() {
  const appearance = useAppearance();
  useAppearanceEffects(appearance);
  return (
    <Theme accentColor="grass" grayColor="sand" radius="large" appearance={appearance} panelBackground="solid" scaling="100%">
      <App />
    </Theme>
  );
}

void initTraining();
void initAccount();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
