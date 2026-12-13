import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { SignInPageBlueprint } from '@backstage/plugin-app-react';
import oidcAuthApi, { oidcAuthApiRef } from '../apis';

// Sobrescreve a tela de login padrao (so "guest") pra incluir o Keycloak.
// Mesmo kind ("sign-in-page") + mesmo namespace ("app", o plugin dono do
// app/root) + mesmo nome (nenhum, default) = mesmo ID de extensao = override
// (mecanismo documentado em "extension-overrides" do New Frontend System).
// 2026-12-11.
const keycloakSignInPage = SignInPageBlueprint.make({
  params: {
    loader: async () => {
      const { SignInPage } = await import('@backstage/core-components');
      return (props: any) => (
        <SignInPage
          {...props}
          providers={[
            'guest',
            {
              id: 'oidc',
              title: 'Keycloak',
              message: 'Sign in using Keycloak',
              apiRef: oidcAuthApiRef,
            },
          ]}
        />
      );
    },
  },
});

export default createFrontendModule({
  pluginId: 'app',
  extensions: [keycloakSignInPage, oidcAuthApi],
});
