/**
 * Phase 19B LIVE test catalogue (test infrastructure only; never part of a build).
 *
 * Explicitly synthetic records written into the harness's own disposable MongoDB through the
 * backend's real models (imported read-only). Every name says "Synthetic"; prices are valid
 * integer paise chosen for testing, not real prices; images point at a reserved `.invalid`
 * media origin that the Playwright tests answer locally. The illustrative 24-piece mock
 * catalogue is not imported, and nothing here can reach a shared or production database.
 *
 * Shape (26 public products): 14 rings (two subcategories, finish × size variants, one fully
 * out of stock, one missing combination, one sold-out variant), 8 earrings (one whose only image
 * is on a non-allowlisted origin), 4 necklaces (length + clasp options, one with verified
 * specifications). Plus one draft and one demonstration product that must never be public.
 */
export const MEDIA_ORIGIN = 'https://media.ayra-test.invalid';
export const FOREIGN_MEDIA_ORIGIN = 'https://unapproved-media.ayra-test.invalid';

const pad = (n) => String(n).padStart(2, '0');
const image = (name, alt, role = 'primary', origin = MEDIA_ORIGIN) => ({
  url: `${origin}/${name}.webp`,
  alt,
  role,
});

export async function seedCatalogue({ Category, Collection, Product, ProductVariant, Inventory }) {
  const rings = await Category.create({
    slug: 'rings',
    name: 'Rings',
    status: 'active',
    sortOrder: 1,
  });
  const earrings = await Category.create({
    slug: 'earrings',
    name: 'Earrings',
    status: 'active',
    sortOrder: 2,
  });
  const necklaces = await Category.create({
    slug: 'necklaces',
    name: 'Necklaces',
    status: 'active',
    sortOrder: 3,
  });
  const bands = await Category.create({
    slug: 'bands',
    name: 'Bands',
    parentId: rings._id,
    status: 'active',
    sortOrder: 1,
  });
  const solitaire = await Category.create({
    slug: 'solitaire',
    name: 'Solitaire',
    parentId: rings._id,
    status: 'active',
    sortOrder: 2,
  });
  const edit = await Collection.create({
    slug: 'synthetic-edit',
    name: 'Synthetic Edit',
    status: 'active',
  });

  async function product(input, variants) {
    const created = await Product.create({ status: 'active', featured: false, ...input });
    for (const { stock = 5, ...settings } of variants) {
      const variant = await ProductVariant.create({
        status: 'active',
        saleEnabled: true,
        currency: 'INR',
        ...settings,
        productId: created._id,
      });
      await Inventory.create({ variantId: variant._id, availableStock: stock });
    }
    return created;
  }

  for (let i = 1; i <= 14; i += 1) {
    const id = `synthetic-ring-${pad(i)}`;
    const base = 150000 + i * 10000;
    const combos = [
      ['gold', '6', base],
      ['gold', '7', base],
      ['silver', '6', base + 20000],
      ['silver', '7', base + 20000],
    ].filter(([finish, size]) => !(i === 3 && finish === 'silver' && size === '7'));
    await product(
      {
        publicId: id,
        slug: id,
        name: `Synthetic Ring ${pad(i)}`,
        description: `Synthetic test ring ${pad(i)} for storefront integration tests.`,
        images: [
          image(`ring-${pad(i)}`, `Synthetic ring ${pad(i)} studio view`),
          image(`ring-${pad(i)}-worn`, `Synthetic ring ${pad(i)} worn`, 'alternate'),
        ],
        categoryId: rings._id,
        subcategoryId: i % 2 ? bands._id : solitaire._id,
        collectionIds: i <= 4 ? [edit._id] : [],
        featured: i <= 2,
        newArrival: i <= 5,
        bestsellerRank: i === 2 ? 1 : undefined,
        tags: ['synthetic', 'band'],
        occasions: i % 3 === 0 ? ['everyday'] : [],
        gifting: i % 4 === 0 ? ['for-her'] : [],
      },
      combos.map(([finish, size, pricePaise]) => ({
        publicId: `${id}-${finish}-${size}`,
        sku: `SYN-R${pad(i)}-${finish === 'gold' ? 'G' : 'S'}${size}`,
        options: { finish, size },
        pricePaise,
        stock: i === 5 || (i === 7 && finish === 'gold' && size === '7') ? 0 : 5,
      })),
    );
  }

  for (let i = 1; i <= 8; i += 1) {
    const id = `synthetic-earrings-${pad(i)}`;
    await product(
      {
        publicId: id,
        slug: id,
        name: `Synthetic Earrings ${pad(i)}`,
        description: `Synthetic test earrings ${pad(i)}.`,
        images:
          i === 4
            ? [
                image(
                  `earrings-${pad(i)}`,
                  'Unapproved origin image',
                  'primary',
                  FOREIGN_MEDIA_ORIGIN,
                ),
              ]
            : [image(`earrings-${pad(i)}`, `Synthetic earrings ${pad(i)} studio view`)],
        categoryId: earrings._id,
        collectionIds: i <= 2 ? [edit._id] : [],
        newArrival: i === 1,
        bestsellerRank: i === 1 ? 2 : undefined,
        tags: ['synthetic', 'drop'],
        occasions: i % 2 ? ['everyday'] : ['celebrations'],
      },
      [
        {
          publicId: `${id}-standard`,
          sku: `SYN-E${pad(i)}`,
          options: { finish: i % 2 ? 'gold' : 'silver' },
          pricePaise: 90000 + i * 5000,
        },
      ],
    );
  }

  for (let i = 1; i <= 4; i += 1) {
    const id = `synthetic-necklace-${pad(i)}`;
    const verified = i === 1;
    await product(
      {
        publicId: id,
        slug: id,
        name: `Synthetic Necklace ${pad(i)}`,
        description: `Synthetic test necklace ${pad(i)}.`,
        images: [image(`necklace-${pad(i)}`, `Synthetic necklace ${pad(i)} studio view`)],
        categoryId: necklaces._id,
        tags: ['synthetic', 'chain'],
        ...(verified
          ? {
              baseMaterial: 'brass',
              plating: 'gold tone',
              decorativeStones: [{ label: 'glass' }],
              specificationsVerified: true,
            }
          : {}),
      },
      [400, 450].map((lengthMm) => ({
        publicId: `${id}-${lengthMm}`,
        sku: `SYN-N${pad(i)}-${lengthMm}`,
        options: { finish: 'gold', lengthMm, other: [{ name: 'clasp', value: 'Lobster' }] },
        pricePaise: 120000 + i * 10000 + (lengthMm - 400) * 100,
      })),
    );
  }

  // Never public: a draft and a demonstration record.
  await product(
    {
      publicId: 'synthetic-draft-ring',
      slug: 'synthetic-draft-ring',
      name: 'Synthetic Draft Ring',
      description: 'Draft record.',
      images: [image('draft', 'Draft')],
      categoryId: rings._id,
      status: 'draft',
    },
    [{ publicId: 'synthetic-draft-ring-v', options: { finish: 'gold' }, pricePaise: 1000 }],
  );
  await product(
    {
      publicId: 'synthetic-demo-ring',
      slug: 'synthetic-demo-ring',
      name: 'Synthetic Demonstration Ring',
      description: 'Demonstration record.',
      images: [image('demo', 'Demo')],
      categoryId: rings._id,
      demonstration: true,
    },
    [{ publicId: 'synthetic-demo-ring-v', options: { finish: 'gold' }, pricePaise: 1000 }],
  );

  return { publicProducts: 26 };
}
