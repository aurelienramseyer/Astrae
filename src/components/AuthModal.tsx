import React, { useState } from 'react';
import { LogIn, UserPlus, X } from 'lucide-react';
import { Language } from '../game/types';
import {
  loginWithUsername,
  mapAuthError,
  registerWithUsername,
  UserProfile,
  validateCredentials,
} from '../services/authScores';

interface AuthModalProps {
  language: Language;
  closable?: boolean;
  onSuccess: (profile: UserProfile) => void;
  onClose?: () => void;
}

const COPY = {
  fr: {
    titleLogin: 'Connexion',
    titleRegister: 'Inscription',
    subtitle: 'Connectez-vous pour jouer et enregistrer vos highscores.',
    tabLogin: 'Se connecter',
    tabRegister: "S'inscrire",
    usernameLabel: "Nom d'utilisateur",
    usernamePlaceholder: 'ex: NovaCommander',
    passwordLabel: 'Mot de passe',
    passwordPlaceholder: '6 caractères minimum',
    confirmLabel: 'Confirmer le mot de passe',
    mismatch: 'Les mots de passe ne correspondent pas.',
    submitLogin: 'Connexion',
    submitRegister: 'Créer mon compte',
    loading: 'Veuillez patienter...',
    close: 'Fermer',
  },
  en: {
    titleLogin: 'Sign in',
    titleRegister: 'Sign up',
    subtitle: 'Sign in to play and record your highscores.',
    tabLogin: 'Sign in',
    tabRegister: 'Create account',
    usernameLabel: 'Username',
    usernamePlaceholder: 'e.g. NovaCommander',
    passwordLabel: 'Password',
    passwordPlaceholder: 'At least 6 characters',
    confirmLabel: 'Confirm password',
    mismatch: 'Passwords do not match.',
    submitLogin: 'Sign in',
    submitRegister: 'Create account',
    loading: 'Please wait...',
    close: 'Close',
  },
  de: {
    titleLogin: 'Anmelden',
    titleRegister: 'Registrieren',
    subtitle: 'Melde dich an, um zu spielen und Highscores zu speichern.',
    tabLogin: 'Anmelden',
    tabRegister: 'Konto erstellen',
    usernameLabel: 'Benutzername',
    usernamePlaceholder: 'z.B. NovaCommander',
    passwordLabel: 'Passwort',
    passwordPlaceholder: 'Mindestens 6 Zeichen',
    confirmLabel: 'Passwort bestätigen',
    mismatch: 'Die Passwörter stimmen nicht überein.',
    submitLogin: 'Anmelden',
    submitRegister: 'Konto erstellen',
    loading: 'Bitte warten...',
    close: 'Schließen',
  },
};

export const AuthModal: React.FC<AuthModalProps> = ({
  language,
  closable = false,
  onSuccess,
  onClose,
}) => {
  const t = COPY[language] ?? COPY.fr;
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationError = validateCredentials(username, password, language);
    if (validationError) {
      setError(validationError);
      return;
    }
    if (mode === 'register' && password !== confirmPassword) {
      setError(t.mismatch);
      return;
    }

    setSubmitting(true);
    try {
      const profile =
        mode === 'register'
          ? await registerWithUsername(username, password)
          : await loginWithUsername(username, password);
      onSuccess(profile);
    } catch (err) {
      setError(mapAuthError(err, language));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050814]/82 backdrop-blur-sm p-4"
      onKeyDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-sm rounded-xl bg-[#0F172A] border border-slate-700/70 p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              {mode === 'login' ? t.titleLogin : t.titleRegister}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">{t.subtitle}</p>
          </div>
          {closable && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-md text-slate-400 hover:text-white cursor-pointer"
              aria-label={t.close}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Mode switch */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#0B1120] border border-slate-700/60">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>{t.tabLogin}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>{t.tabRegister}</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="sw-auth-username"
              className="block text-[11px] font-medium text-slate-300 mb-1"
            >
              {t.usernameLabel}
            </label>
            <input
              id="sw-auth-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t.usernamePlaceholder}
              maxLength={20}
              required
              className="w-full px-3 py-2 rounded-lg bg-[#0B1120] border border-slate-700/80 focus:border-sky-400 focus:outline-none text-sm text-white placeholder:text-slate-500"
            />
          </div>

          <div>
            <label
              htmlFor="sw-auth-password"
              className="block text-[11px] font-medium text-slate-300 mb-1"
            >
              {t.passwordLabel}
            </label>
            <input
              id="sw-auth-password"
              type="password"
              autoComplete={
                mode === 'register' ? 'new-password' : 'current-password'
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.passwordPlaceholder}
              minLength={6}
              required
              className="w-full px-3 py-2 rounded-lg bg-[#0B1120] border border-slate-700/80 focus:border-sky-400 focus:outline-none text-sm text-white placeholder:text-slate-500"
            />
          </div>

          {mode === 'register' && (
            <div>
              <label
                htmlFor="sw-auth-confirm"
                className="block text-[11px] font-medium text-slate-300 mb-1"
              >
                {t.confirmLabel}
              </label>
              <input
                id="sw-auth-confirm"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={6}
                required
                className="w-full px-3 py-2 rounded-lg bg-[#0B1120] border border-slate-700/80 focus:border-sky-400 focus:outline-none text-sm text-white"
              />
            </div>
          )}

          {error && (
            <div className="rounded-lg bg-rose-950/70 border border-rose-500/50 px-3 py-2 text-[11px] text-rose-200 leading-snug">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
          >
            {submitting
              ? t.loading
              : mode === 'login'
              ? t.submitLogin
              : t.submitRegister}
          </button>
        </form>
      </div>
    </div>
  );
};
