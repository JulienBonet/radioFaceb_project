import * as mixtapeModel from '../model/mixtapeModel.js';

const SITE_URL = 'https://radiofaceb.org';

const STATIC_PAGES = [
  '/',
  '/grille',
  '/comment_ecouter',
  '/newsletter',
  '/contact',
  '/historique',
  '/presentation',
  '/mixtapes',
];

const escapeXml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

export const getSitemap = async (req, res) => {
  try {
    const mixtapes = await mixtapeModel.getAllPublishedMixtapes();

    const urls = [
      ...STATIC_PAGES,
      ...mixtapes.map(
        ({ id, slug }) => `/mixtapes/${id}/${encodeURIComponent(slug)}`
      ),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) => `  <url>
    <loc>${escapeXml(`${SITE_URL}${url}`)}</loc>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.type('application/xml').send(xml);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: 'Erreur génération sitemap',
    });
  }
};
