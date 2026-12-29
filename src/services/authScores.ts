import {
  createUserWithEmailAndPassword,
  deleteUser,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { DifficultyLevel, Language } from '../game/types';

export const USERNAME_REGEX = /^[a-zA-Z0-9_-]{3,20}$/;
export const MIN_PASSWORD_LENGTH = 6;
const SYNTHETIC_DOMAIN = 'spacewar.local';

export interface UserProfile {
  uid: string;
  username: string;
  usernameLower: string;
}

export interface HighscoreEntry {
  id: string;
  uid: string;
  username: string;
  durationSeconds: number;
  difficulty: DifficultyLevel;
  startingPlanet: string;
  planetCount: 4 | 5 | 6;
  asteroidCount: number;
  planetsCaptured: number;
  shipsDestroyed: number;
  createdAtMs: number;
}

export interface SubmitHighscoreInput {
  username: string;
  durationSeconds: number;
  difficulty: DifficultyLevel;
  startingPlanet: string;
  planetCount: 4 | 5 | 6;
  asteroidCount: number;
  planetsCaptured: number;
  shipsDestroyed: number;
}

export function normalizeUsername(raw: string): string {
  return raw.trim();
}

export function usernameToSyntheticEmail(username: string): string {
  return `${username.trim().toLowerCase()}@${SYNTHETIC_DOMAIN}`;
}

export function validateCredentials(
  username: string,
  password: string,
  lang: Language
): string | null {
  const clean = normalizeUsername(username);
  if (!USERNAME_REGEX.test(clean)) {
    if (lang === 'en') {
      return 'Username must be 3–20 characters (letters, digits, _ or -).';
    }
    if (lang === 'de') {
      return 'Benutzername: 3–20 Zeichen (Buchstaben, Ziffern, _ oder -).';
    }
    return "Le nom d'utilisateur doit contenir 3 à 20 caractères (lettres, chiffres, _ ou -).";
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    if (lang === 'en') {
      return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    if (lang === 'de') {
      return `Passwort muss mindestens ${MIN_PASSWORD_LENGTH} Zeichen lang sein.`;
    }
    return `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`;
  }
  return null;
}

export function mapAuthError(err: unknown, lang: Language): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';

  if (code === 'auth/email-already-in-use') {
    if (lang === 'en') return 'This username is already taken.';
    if (lang === 'de') return 'Dieser Benutzername ist bereits vergeben.';
    return "Ce nom d'utilisateur est déjà pris.";
  }
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found'
  ) {
    if (lang === 'en') return 'Invalid username or password.';
    if (lang === 'de') return 'Ungültiger Benutzername oder falsches Passwort.';
    return "Nom d'utilisateur ou mot de passe incorrect.";
  }
  if (code === 'auth/weak-password') {
    if (lang === 'en') return 'Password is too weak (min. 6 characters).';
    if (lang === 'de') return 'Passwort zu schwach (mind. 6 Zeichen).';
    return 'Mot de passe trop faible (6 caractères minimum).';
  }
  if (code === 'auth/operation-not-allowed') {
    if (lang === 'en') {
      return 'Email/Password sign-in must be enabled in Firebase Console (Authentication → Sign-in method).';
    }
    if (lang === 'de') {
      return 'E-Mail/Passwort-Anmeldung muss in der Firebase Console aktiviert werden (Authentication → Sign-in method).';
    }
    return "La connexion E-mail/Mot de passe doit être activée dans la console Firebase (Authentication → Mode de connexion).";
  }
  if (code === 'auth/too-many-requests') {
    if (lang === 'en') return 'Too many attempts. Please try again later.';
    if (lang === 'de') return 'Zu viele Versuche. Bitte später erneut versuchen.';
    return 'Trop de tentatives. Réessayez dans un instant.';
  }

  if (err instanceof Error && err.message) {
    return err.message;
  }
  if (lang === 'en') return 'Authentication failed.';
  if (lang === 'de') return 'Anmeldung fehlgeschlagen.';
  return 'Échec de la connexion.';
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: String(data.uid),
      username: String(data.username),
      usernameLower: String(data.usernameLower),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

async function createProfileAtomically(
  uid: string,
  cleanUsername: string
): Promise<UserProfile> {
  const usernameLower = cleanUsername.toLowerCase();
  const batch = writeBatch(db);
  batch.set(doc(db, 'users', uid), {
    uid,
    username: cleanUsername,
    usernameLower,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'usernames', usernameLower), {
    uid,
    username: cleanUsername,
    createdAt: serverTimestamp(),
  });
  try {
    await batch.commit();
    return { uid, username: cleanUsername, usernameLower };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

export async function registerWithUsername(
  rawUsername: string,
  password: string
): Promise<UserProfile> {
  const cleanUsername = normalizeUsername(rawUsername);
  const email = usernameToSyntheticEmail(cleanUsername);
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  try {
    return await createProfileAtomically(cred.user.uid, cleanUsername);
  } catch (err) {
    // Roll back orphan auth account if profile/username reservation failed
    try {
      await deleteUser(cred.user);
    } catch {
      // Best-effort cleanup
    }
    throw err;
  }
}

export async function loginWithUsername(
  rawUsername: string,
  password: string
): Promise<UserProfile> {
  const cleanUsername = normalizeUsername(rawUsername);
  const email = usernameToSyntheticEmail(cleanUsername);
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const existing = await fetchUserProfile(cred.user.uid);
  if (existing) return existing;
  return createProfileAtomically(cred.user.uid, cleanUsername);
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

export async function submitHighscore(
  input: SubmitHighscoreInput
): Promise<string | null> {
  const uid = auth.currentUser?.uid;
  if (!uid) return null;

  const cleanUsername = normalizeUsername(input.username);
  if (!USERNAME_REGEX.test(cleanUsername)) return null;

  const durationSeconds = Math.max(
    1,
    Math.min(864000, Math.round(input.durationSeconds))
  );
  const startingPlanet =
    input.startingPlanet.trim().slice(0, 40) || 'Astraea';
  const planetCount: 4 | 5 | 6 =
    input.planetCount === 4 || input.planetCount === 6 ? input.planetCount : 5;
  const asteroidCount = Math.max(
    0,
    Math.min(100, Math.round(input.asteroidCount))
  );
  const planetsCaptured = Math.max(
    0,
    Math.min(500, Math.round(input.planetsCaptured))
  );
  const shipsDestroyed = Math.max(
    0,
    Math.min(100000, Math.round(input.shipsDestroyed))
  );

  const path = 'highscores';
  try {
    const ref = await addDoc(collection(db, path), {
      uid,
      username: cleanUsername,
      durationSeconds,
      difficulty: input.difficulty,
      startingPlanet,
      planetCount,
      asteroidCount,
      planetsCaptured,
      shipsDestroyed,
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchHighscores(
  maxResults = 100
): Promise<HighscoreEntry[]> {
  if (!auth.currentUser?.uid) return [];
  const path = 'highscores';
  try {
    const q = query(
      collection(db, path),
      where('durationSeconds', '>', 0),
      orderBy('durationSeconds', 'asc'),
      limit(Math.max(1, Math.min(200, maxResults)))
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const createdAtRaw = data.createdAt;
      const createdAtMs =
        createdAtRaw && typeof createdAtRaw.toMillis === 'function'
          ? createdAtRaw.toMillis()
          : 0;
      const pc = data.planetCount;
      const planetCount: 4 | 5 | 6 = pc === 4 || pc === 6 ? pc : 5;
      const diff = data.difficulty;
      const difficulty: DifficultyLevel =
        diff === 'normale' || diff === 'acharnee' ? diff : 'tactique';
      return {
        id: d.id,
        uid: String(data.uid ?? ''),
        username: String(data.username ?? ''),
        durationSeconds: Number(data.durationSeconds ?? 0),
        difficulty,
        startingPlanet: String(data.startingPlanet ?? ''),
        planetCount,
        asteroidCount: Number(data.asteroidCount ?? 0),
        planetsCaptured: Number(data.planetsCaptured ?? 0),
        shipsDestroyed: Number(data.shipsDestroyed ?? 0),
        createdAtMs,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
