import type { Mixtape } from '../../types/mixtape';
import { adminFetch } from './adminFetch';

type ApiErrorPayload = {
  error?: string;
  details?: unknown;
};

const getValidationMessages = (details: unknown): string[] => {
  if (Array.isArray(details)) {
    return details
      .map((issue) =>
        typeof issue?.message === 'string' ? issue.message : null
      )
      .filter((message): message is string => message !== null);
  }

  if (!details || typeof details !== 'object') {
    return [];
  }

  const data = details as {
    formErrors?: string[];
    fieldErrors?: Record<string, string[]>;
  };

  const messages = [...(data.formErrors ?? [])];

  const labels: Record<string, string> = {
    title: 'Titre',
    cover: 'Couverture',
    platform: 'Plateforme',
    embed_ref: 'Référence du lecteur',
    genre_id: 'Genre',
    presentation: 'Présentation',
    tracklist: 'Tracklist',
  };

  for (const [field, errors] of Object.entries(data.fieldErrors ?? {})) {
    messages.push(
      ...errors.map((message) => `${labels[field] ?? field} : ${message}`)
    );
  }

  return messages;
};

const getApiErrorMessage = (
  payload: ApiErrorPayload,
  fallback: string
): string => {
  switch (payload.error) {
    case 'Title already exists':
      return 'Une mixtape avec ce titre existe déjà.';

    case 'Slug already exists':
      return 'Ce titre génère une URL déjà utilisée.';

    case 'Mixtape not found':
      return "Cette mixtape n'existe plus. Recharge la liste.";

    case 'Validation error': {
      const messages = getValidationMessages(payload.details);

      return messages.length > 0
        ? messages.join(' ')
        : 'Certaines informations sont invalides. Vérifie le formulaire.';
    }

    case 'Invalid player configuration': {
      const messages = getValidationMessages(payload.details);

      return messages.length > 0
        ? `Configuration du lecteur invalide : ${messages.join(' ')}`
        : 'La configuration du lecteur est invalide.';
    }

    default:
      return fallback;
  }
};

const throwApiError = async (
  response: Response,
  fallback: string
): Promise<never> => {
  let payload: ApiErrorPayload = {};

  try {
    payload = await response.json();
  } catch {
    // La réponse ne contient pas de JSON exploitable.
  }

  throw new Error(getApiErrorMessage(payload, fallback));
};

export const createMixtape = async (data: Partial<Mixtape>) => {
  const res = await adminFetch('/mixtapes', {
    method: 'POST',
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    await throwApiError(
      res,
      'Impossible de créer la mixtape. Réessaie ultérieurement.'
    );
  }

  return res.json();
};

export const updateMixtape = async (
  id: number,
  data: Partial<Mixtape>
) => {
  const res = await adminFetch(`/mixtapes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    await throwApiError(
      res,
      'Impossible de modifier la mixtape. Réessaie ultérieurement.'
    );
  }

  return res.json();
};

export const deleteMixtape = async (id: number) => {
  const res = await adminFetch(`/mixtapes/${id}`, {
    method: 'DELETE',
  });

  if (!res.ok) {
    await throwApiError(
      res,
      'Impossible de supprimer la mixtape. Réessaie ultérieurement.'
    );
  }

  return res.json();
};
