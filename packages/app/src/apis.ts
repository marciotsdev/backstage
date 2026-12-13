import { OAuth2 } from '@backstage/core-app-api';
import {
  ApiBlueprint,
  createApiFactory,
  createApiRef,
  discoveryApiRef,
  oauthRequestApiRef,
  configApiRef,
} from '@backstage/frontend-plugin-api';
import type {
  OAuthApi,
  OpenIdConnectApi,
  ProfileInfoApi,
  BackstageIdentityApi,
  SessionApi,
} from '@backstage/core-plugin-api';

// ApiRef generico pro provider "oidc" (Keycloak) -- nao existe um
// <alguma coisa>AuthApiRef pronto pra OIDC generico no
// @backstage/core-plugin-api (so tem um por provider conhecido: github,
// google, okta, etc.), entao precisa ser criado na mao, igual a doc oficial
// de "Adding a Custom Sign-In Provider" descreve. Achado em 2026-12-13: sem
// isso, a tela de login quebrava com "Cannot read properties of undefined
// (reading 'id')" -- o componente SignInPage tenta resolver o `apiRef` do
// provider customizado, que nunca existia.
export const oidcAuthApiRef = createApiRef<
  OAuthApi & OpenIdConnectApi & ProfileInfoApi & BackstageIdentityApi & SessionApi
>({
  id: 'auth.oidc',
});

const oidcAuthApi = ApiBlueprint.make({
  params: createApiFactory({
    api: oidcAuthApiRef,
    deps: { discoveryApi: discoveryApiRef, oauthRequestApi: oauthRequestApiRef, configApi: configApiRef },
    factory: ({ discoveryApi, oauthRequestApi, configApi }) =>
      OAuth2.create({
        discoveryApi,
        oauthRequestApi,
        configApi,
        // "oidc" tem que bater com o nome do provider registrado no backend
        // (auth.providers.oidc no app-config.production.yaml).
        provider: { id: 'oidc', title: 'Keycloak', icon: () => null },
        environment: 'production',
      }),
  }),
});

export default oidcAuthApi;
