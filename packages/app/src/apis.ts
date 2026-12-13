import { OAuth2 } from '@backstage/core-app-api';
import {
  ApiBlueprint,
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

// Achado em 2026-12-13: o "params" do ApiBlueprint.make NAO aceita o objeto
// do createApiFactory() direto -- e um callback (defineParams => defineParams({...})),
// padrao usado por todos os blueprints do New Frontend System. Passar o
// objeto puro nao da erro de build (sem tsc rodando localmente aqui, so no
// pipeline, que nao bloqueia nesse tipo de erro) -- so quebra em runtime com
// "No implementation available for apiRef{...}", porque a extensao nunca
// produz o dado "core.api.factory" de verdade.
const oidcAuthApi = ApiBlueprint.make({
  name: 'oidc',
  params: defineParams =>
    defineParams({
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
