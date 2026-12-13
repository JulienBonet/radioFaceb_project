// server/src/controller/mixtapeController.js
import db from '../../db/db.js';
import * as model from '../model/mixtapeModel.js';
import { slugify } from '../utils/slugify.js';
import { DEFAULT_MIXTAPE_COVER } from '../constants/mixtape.js';
import { sanitizeMixtapeHtml } from '../utils/sanitizeHtml.js';
import { deleteFromCloudinary } from '../utils/cloudinary.js';
import {
  createMixtapeSchema,
  updateMixtapeSchema,
  validateEmbedRef,
} from '../validation/mixtape.schema.js';

export const getAll = async (req, res) => {
  try {
    const data = await model.getAllMixtapes();
    res.json(data);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: 'Erreur récupération mixtapes',
    });
  }
};

export const getAllPublished = async (req, res) => {
  try {
    const data = await model.getAllPublishedMixtapes();
    res.json(data);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: 'Erreur récupération mixtapes publiées',
    });
  }
};

export const getById = async (req, res) => {
  try {
    const data = await model.getMixtapeById(req.params.id);

    if (!data) {
      return res.status(404).json({
        message: 'Mixtape not found',
      });
    }

    if (!data.is_published && !req.user?.is_admin) {
      return res.status(403).json({
        message: 'Forbidden',
      });
    }

    res.json(data);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: 'Erreur récupération mixtape',
    });
  }
};

export const create = async (req, res) => {
  try {
    const parsed = createMixtapeSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation error',
        details: parsed.error.flatten(),
      });
    }

    const { title } = parsed.data;

    // 🔵 TITLE UNIQUE CHECK
    const existing = await db.query('SELECT id FROM mixtape WHERE title = ?', [
      title,
    ]);

    if (existing[0].length > 0) {
      return res.status(400).json({
        error: 'Title already exists',
      });
    }

    // 🔵 SLUG
    const slug = slugify(title);

    // 🔵 OPTIONAL SLUG UNIQUENESS CHECK (RECOMMENDED)
    const existingSlug = await db.query(
      'SELECT id FROM mixtape WHERE slug = ?',
      [slug]
    );

    if (existingSlug[0].length > 0) {
      return res.status(400).json({
        error: 'Slug already exists',
      });
    }

    const data = {
      ...parsed.data,
      presentation: sanitizeMixtapeHtml(parsed.data.presentation),
      tracklist: sanitizeMixtapeHtml(parsed.data.tracklist),
      slug,
      cover: parsed.data.cover || DEFAULT_MIXTAPE_COVER,
    };

    const id = await model.createMixtape(data);

    res.json({ id });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        error: 'Title or slug already exists',
      });
    }

    console.error(err);

    res.status(500).json({
      error: 'Erreur création mixtape',
    });
  }
};

export const update = async (req, res) => {
  try {
    const parsed = updateMixtapeSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation error',
        details: parsed.error.flatten(),
      });
    }

    const data = {
      ...parsed.data,
      ...(Object.hasOwn(parsed.data, 'presentation') && {
        presentation: sanitizeMixtapeHtml(parsed.data.presentation),
      }),
      ...(Object.hasOwn(parsed.data, 'tracklist') && {
        tracklist: sanitizeMixtapeHtml(parsed.data.tracklist),
      }),
    };

    const id = req.params.id;

    // Vérifier l'existence de la mixtape
    const current = await model.getMixtapeCoverById(id);

    if (!current) {
      return res.status(404).json({
        error: 'Mixtape not found',
      });
    }

    // Vérifier la cohérence du lecteur
    if (data.platform || data.embed_ref) {
      const currentPlayer = await model.getMixtapePlayerById(id);

      if (!currentPlayer) {
        return res.status(404).json({
          error: 'Mixtape not found',
        });
      }

      const playerData = {
        platform: data.platform ?? currentPlayer.platform,
        embed_ref: data.embed_ref ?? currentPlayer.embed_ref,
      };

      const issues = [];

      validateEmbedRef(playerData, {
        addIssue: (issue) => issues.push(issue),
      });

      if (issues.length > 0) {
        return res.status(400).json({
          error: 'Invalid player configuration',
          details: issues,
        });
      }
    }

    // Vérifier l'unicité du titre et du slug
    if (data.title) {
      const slug = slugify(data.title);

      const [existingTitle] = await db.query(
        'SELECT id FROM mixtape WHERE title = ? AND id != ?',
        [data.title, id]
      );

      if (existingTitle.length > 0) {
        return res.status(409).json({
          error: 'Title already exists',
        });
      }

      const [existingSlug] = await db.query(
        'SELECT id FROM mixtape WHERE slug = ? AND id != ?',
        [slug, id]
      );

      if (existingSlug.length > 0) {
        return res.status(409).json({
          error: 'Slug already exists',
        });
      }

      data.slug = slug;
    }

    // Mettre à jour la base de données
    await model.updateMixtape(id, data);

    // Supprimer l'ancienne couverture après la mise à jour SQL
    const oldCover = current.cover;
    const newCover = data.cover;

    if (newCover && oldCover && newCover !== oldCover) {
      try {
        await deleteFromCloudinary({
          filename: oldCover,
        });
      } catch (cloudinaryError) {
        console.error(
          'Erreur suppression ancienne couverture Cloudinary :',
          cloudinaryError
        );
      }
    }

    return res.json({ success: true });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        error: 'Title or slug already exists',
      });
    }

    console.error(err);

    return res.status(500).json({
      error: 'Erreur update mixtape',
    });
  }
};

export const remove = async (req, res) => {
  try {
    const mixtape = await model.getMixtapeCoverById(req.params.id);

    if (!mixtape) {
      return res.status(404).json({
        error: 'Mixtape not found',
      });
    }

    const affectedRows = await model.deleteMixtape(req.params.id);

    if (affectedRows === 0) {
      return res.status(404).json({
        error: 'Mixtape not found',
      });
    }

    // Suppression de la couverture après la suppression SQL
    if (mixtape.cover) {
      try {
        await deleteFromCloudinary({
          filename: mixtape.cover,
        });
      } catch (cloudinaryError) {
        console.error(
          'Erreur suppression couverture Cloudinary :',
          cloudinaryError
        );
      }
    }

    return res.json({
      success: true,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: 'Erreur suppression mixtape',
    });
  }
};
