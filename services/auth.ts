// Serviço de autenticação da Agência Impulsiona.
//
// Suporta dois modos, escolhidos automaticamente conforme a configuração:
//
//  1. Senha única da agência (padrão) — toda a equipe entra com a mesma
//     senha, definida em `VITE_AGENCY_PASSWORD` (ou o valor padrão abaixo).
//  2. Firebase Authentication (opcional) — se as variáveis
//     `VITE_FIREBASE_*` estiverem preenchidas, o login passa a validar
//     e-mail + senha contra o Firebase Auth do projeto.
//
// O modo 2 é carregado sob demanda (dynamic import) direto do CDN, então o
// app continua funcionando normalmente mesmo sem o Firebase configurado.

export interface UserProfile {
  name: string;
  isFemale: boolean;
  email?: string;
}

export interface SignInResult {
  ok: boolean;
  profile?: UserProfile;
  error?: string;
}

// Leitura tolerante das variáveis de ambiente do Vite.
const env: Record<string, string | undefined> =
  (typeof import.meta !== 'undefined' && (import.meta as any).env) || {};

// Senha única compartilhada pela agência (fallback quando não há Firebase).
export const AGENCY_PASSWORD: string = env.VITE_AGENCY_PASSWORD || 'impulsiona2024';

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
};

// Só consideramos o Firebase ativo se houver, no mínimo, apiKey e projectId.
export const isFirebaseConfigured: boolean = !!(firebaseConfig.apiKey && firebaseConfig.projectId);

// Deriva um perfil amigável (nome + saudação) a partir do e-mail informado.
export function profileFromEmail(email: string): UserProfile {
  const localPart = (email.split('@')[0] || '').trim();
  const firstName = localPart.split(/[._\-\s]/)[0] || 'Social';
  const formattedName = firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase();
  const lower = firstName.toLowerCase();
  const isFemale = ['a', 'ia', 'essa', 'ana', 'ele'].some(ending => lower.endsWith(ending));
  return { name: formattedName, isFemale, email };
}

// Carrega o Firebase Auth do CDN apenas quando necessário. O especificador
// fica em variável de propósito para o bundler/TS não tentarem resolver a URL.
let firebaseAuthPromise: Promise<any> | null = null;
async function getFirebaseAuth(): Promise<any> {
  if (!firebaseAuthPromise) {
    firebaseAuthPromise = (async () => {
      const appUrl = 'https://esm.sh/firebase@10.12.2/app';
      const authUrl = 'https://esm.sh/firebase@10.12.2/auth';
      const appMod: any = await import(/* @vite-ignore */ appUrl);
      const authMod: any = await import(/* @vite-ignore */ authUrl);
      const app = appMod.getApps?.().length
        ? appMod.getApp()
        : appMod.initializeApp(firebaseConfig);
      return { auth: authMod.getAuth(app), authMod };
    })();
  }
  return firebaseAuthPromise;
}

function friendlyFirebaseError(code: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'E-mail inválido.';
    case 'auth/user-disabled':
      return 'Este acesso foi desativado.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-mail ou senha incorretos.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas. Tente novamente em instantes.';
    default:
      return 'Não foi possível entrar. Verifique os dados e tente novamente.';
  }
}

// Ponto único de login usado pela tela de acesso.
export async function signIn(email: string, password: string): Promise<SignInResult> {
  if (!password) {
    return { ok: false, error: 'Informe a senha de acesso.' };
  }

  if (isFirebaseConfigured) {
    if (!email) return { ok: false, error: 'Informe o e-mail cadastrado.' };
    try {
      const { auth, authMod } = await getFirebaseAuth();
      const cred = await authMod.signInWithEmailAndPassword(auth, email.trim(), password);
      const displayName: string | undefined = cred?.user?.displayName || undefined;
      const profile = displayName
        ? { ...profileFromEmail(email), name: displayName.split(' ')[0] }
        : profileFromEmail(email);
      return { ok: true, profile };
    } catch (err: any) {
      return { ok: false, error: friendlyFirebaseError(err?.code || '') };
    }
  }

  // Modo senha única da agência.
  if (password === AGENCY_PASSWORD) {
    return { ok: true, profile: profileFromEmail(email || 'Social Media') };
  }
  return { ok: false, error: 'Senha incorreta. Confira e tente novamente.' };
}

// Encerra a sessão do Firebase quando aplicável (no-op no modo senha única).
export async function signOutUser(): Promise<void> {
  if (!isFirebaseConfigured) return;
  try {
    const { auth, authMod } = await getFirebaseAuth();
    await authMod.signOut(auth);
  } catch {
    /* silencioso — o logout local já foi aplicado */
  }
}
