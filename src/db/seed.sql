-- ZVPRODUCTS starter catalogue + jewellery knowledge base.
-- These product records are SAMPLE records so the platform is functional out of the box.
-- Replace them with the business's actual photographs, prices and verified specifications
-- from the admin dashboard (Products -> Add product / Edit).

INSERT INTO categories (slug, name, description, sort_order) VALUES
  ('necklaces', 'Necklaces & Chains', 'Chain necklaces, layered chains and statement neck pieces.', 1),
  ('earrings', 'Earrings', 'Studs, drops, hoops and jhumka style earrings.', 2),
  ('rings', 'Rings', 'Stone-set and plain rings in fashion jewellery finishes.', 3),
  ('bangles', 'Bangles & Bracelets', 'Bangles, kadas, link bracelets and cuff styles.', 4),
  ('pendants', 'Pendants & Sets', 'Pendants, lockets and coordinated jewellery sets.', 5)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (slug, name, category_id, price, material, colors, sizes, description, image, stock, low_stock_threshold, active, featured)
SELECT v.slug, v.name, c.id, v.price, v.material, v.colors::text[], v.sizes::text[], v.description, v.image, v.stock, v.threshold, true, v.featured
FROM (VALUES
  ('zv-aurora-chain-necklace', 'Aurora Chain Necklace', 'necklaces', 2499,
   'Brass base with 18K gold-tone plating, polished finish',
   ARRAY['Gold tone', 'Antique gold'], ARRAY['16 in', '18 in'],
   'A fine layered chain necklace with a stone-set drop, photographed as listed. Gold-tone plating over a brass base with a high polish finish; the chain sits close to the collarbone at 16 inches and falls just below at 18 inches.',
   '/images/p-necklace.jpg', 14, 3, true),

  ('zv-mehr-pearl-drop-earrings', 'Mehr Pearl Drop Earrings', 'earrings', 1299,
   'Alloy base with gold-tone plating and glass pearl beads',
   ARRAY['Gold tone', 'Pearl white'], ARRAY['Free size'],
   'Drop earrings with a small creamy glass pearl hanging from a gold-tone stud. Light enough for all-day wear, with a secure push-back closure.',
   '/images/p-earrings.jpg', 22, 3, true),

  ('zv-sitara-cz-ring', 'Sitara CZ Cocktail Ring', 'rings', 999,
   'Brass base with gold-tone plating and cubic zirconia stone',
   ARRAY['Gold tone', 'Clear stone'], ARRAY['6', '7', '8'],
   'A single faceted cubic zirconia set in a gold-tone brass mount. The stone is prong-set for maximum light return. Please mention your ring size when you enquire.',
   '/images/p-ring.jpg', 2, 3, true),

  ('zv-noor-bangle-set', 'Noor Bangle Set of Four', 'bangles', 1899,
   'Brass base with 18K gold-tone plating and engraved texture',
   ARRAY['Gold tone'], ARRAY['2.4', '2.6', '2.8'],
   'Four slim bangles with a fine engraved surface, designed to be stacked or worn individually. Sold as a set of four.',
   '/images/p-bangles.jpg', 0, 2, true),

  ('zv-reva-pendant-chain', 'Reva Pendant Chain', 'pendants', 1599,
   'Alloy base with gold-tone plating and faceted crystal stone',
   ARRAY['Gold tone', 'Clear stone'], ARRAY['18 in'],
   'A delicate chain carrying a small faceted crystal pendant. A quiet everyday piece that layers well with longer chains.',
   '/images/p-pendant.jpg', 9, 3, true),

  ('zv-isha-link-bracelet', 'Isha Link Bracelet', 'bangles', 1749,
   'Brass base with gold-tone plating and cubic zirconia clasp plate',
   ARRAY['Gold tone'], ARRAY['Adjustable'],
   'A link bracelet finished with a small stone-set clasp plate. The extension chain adjusts the fit between 6.5 and 7.5 inches.',
   '/images/p-bracelet.jpg', 1, 2, true),

  ('zv-aurora-necklace-set', 'Aurora Necklace & Earring Set', 'pendants', 3299,
   'Brass base with 18K gold-tone plating, matching stone-set drop',
   ARRAY['Gold tone', 'Antique gold'], ARRAY['Free size'],
   'The Aurora chain necklace paired with matching drop earrings, presented together. Coordinated pieces for gifting or for occasions where the jewellery should match exactly.',
   '/images/p-necklace.jpg', 6, 3, false),

  ('zv-mehr-stud-earrings', 'Mehr Pearl Stud Earrings', 'earrings', 899,
   'Alloy base with gold-tone plating and glass pearl bead',
   ARRAY['Gold tone', 'Pearl white'], ARRAY['Free size'],
   'A smaller stud version of the Mehr drop, with a single glass pearl. A simple everyday stud with a push-back closure.',
   '/images/p-earrings.jpg', 18, 3, false)
) AS v(slug, name, category, price, material, colors, sizes, description, image, stock, threshold, featured)
JOIN categories c ON c.slug = v.category
ON CONFLICT (slug) DO NOTHING;

INSERT INTO inventory_movements (product_id, delta, quantity_after, reason, note)
SELECT p.id, p.stock, p.stock, 'initial-stock', 'Opening stock entered when the starter catalogue was created'
FROM products p
WHERE NOT EXISTS (SELECT 1 FROM inventory_movements m WHERE m.product_id = p.id)
  AND p.stock > 0;

INSERT INTO knowledge_articles (slug, section, title, summary, body, sort_order, published) VALUES
('gold-purity-and-karats', 'gold', 'Gold purity and the karat system',
 'Karat measures how much of an alloy is pure gold.',
 E'Pure gold is 24 karat and too soft for most jewellery, so it is mixed with other metals to create an alloy.\nA karat is one twenty-fourth of the whole: 24K is 99.9% gold, 22K is about 91.6% gold, 18K is 75% gold and 14K is about 58.3% gold.\nHigher karat gold is richer in colour, heavier and softer. Lower karat gold is harder, holds stones more securely and is more resistant to scratching.\nThe karat mark is usually stamped on the piece, most often on a clasp, tag or inner ring surface.', 1, true),

('gold-colour-alloys', 'gold', 'Why gold jewellery comes in different colours',
 'The metals mixed with gold decide the colour.',
 E'Yellow gold keeps a controlled amount of silver and copper in the alloy.\nWhite gold contains more white metals such as palladium or nickel and is usually finished with rhodium plating for brightness.\nRose gold contains a larger share of copper, which gives the warm pink tone.\nThe colour of a plated fashion piece comes from the plating metal, not from the alloy beneath it.', 2, true),

('gold-plating', 'gold', 'Gold plating and gold-tone finishes',
 'Plating is a thin surface layer, not the whole piece.',
 E'Gold plating deposits a thin layer of gold over a base metal such as brass, copper or alloy, usually with an electric current.\nVermeil is a specific standard: a thick gold layer over sterling silver.\nPlating thickness is measured in microns. A thicker layer lasts longer before the base metal shows through.\nPlating wears with friction, sweat, perfume and chemicals, so it should be put on last and taken off first.', 3, true),

('gold-finishing', 'gold', 'Finishing techniques on gold jewellery',
 'The finish decides how the surface catches light.',
 E'High polish is a mirror finish that reflects the most light and shows scratches most easily.\nMatte or satin finishing diffuses light for a soft, understated surface.\nTextured, hammered and engraved finishes hide small marks and add depth.\nRhodium plating is applied over white gold and many silver-tone pieces for brightness and tarnish resistance.', 4, true),

('gold-manufacturing', 'gold', 'How gold jewellery is made',
 'Most gold jewellery is cast, formed and then hand finished.',
 E'A concept is drawn and refined, then turned into a model.\nThe model is moulded and the piece is cast, commonly by lost-wax casting, or formed from sheet and wire.\nComponents are assembled, stones are set, and the piece is filed, pre-polished and polished.\nPlating is applied where required, then the finished piece is inspected before it is listed.', 5, true),

('sterling-silver', 'silver', 'Sterling silver and the 925 mark',
 '925 means 92.5% pure silver.',
 E'Sterling silver is an alloy of 92.5% silver and 7.5% other metals, usually copper, which adds strength.\nThe 925 stamp identifies that composition. Fine silver at 99.9% is too soft for everyday jewellery.\nSterling silver can tarnish when it reacts with sulphur in the air, which is a surface reaction and not damage.\nAnti-tarnish coatings and correct storage slow the process considerably.', 1, true),

('silver-purity', 'silver', 'Understanding silver purity',
 'Purity is measured in parts per thousand.',
 E'Fine silver is 999 parts per thousand, sterling is 925, and coin silver is 900.\nLower purity alloys are harder and hold shape better.\nSilver is denser and cooler to the touch than most base metals, which is one practical way to judge a piece.\nAlways look for a purity mark, and ask the seller to confirm it in writing.', 2, true),

('silver-polishing-care', 'silver', 'Polishing, finishing and caring for silver',
 'Silver is easily restored with the right cloth.',
 E'Use a soft silver polishing cloth for routine cleaning and avoid abrasive pastes on plated surfaces.\nStore silver in an airtight pouch with anti-tarnish strips, away from humidity.\nRemove silver before swimming, bathing, exercising and using household chemicals.\nOxidised silver finishes are deliberate and should not be polished bright.', 3, true),

('diamond-cut', 'diamond', 'Diamond cut',
 'Cut decides how much light a stone returns.',
 E'Cut describes the proportions, symmetry and polish of a finished stone, not its shape.\nA well cut stone reflects light back through the table and appears lively; a poorly cut stone leaks light and looks dull.\nCut grades typically run from Excellent to Poor.\nCut is widely considered the most important of the four Cs for how a diamond actually looks.', 1, true),

('diamond-clarity', 'diamond', 'Diamond clarity',
 'Clarity grades the internal and external characteristics of a stone.',
 E'Inclusions are internal characteristics; blemishes are on the surface.\nThe scale runs from Flawless, with no visible inclusions under 10x magnification, down to Included, where inclusions are visible to the naked eye.\nMany inclusions are invisible without magnification and do not affect durability.\nClarity has a strong effect on price and a smaller effect on how a stone looks in normal wear.', 2, true),

('diamond-colour-carat', 'diamond', 'Diamond colour and carat weight',
 'Colour grades D to Z; carat is a measure of weight.',
 E'Colour grading runs from D, completely colourless, to Z, with noticeable yellow or brown tint.\nColourless grades are rarer and more expensive; near-colourless grades often look identical once set.\nCarat is a unit of weight, not size: one carat equals 0.2 grams.\nTwo stones of the same carat weight can face up very differently depending on how they are cut.', 3, true),

('diamond-settings', 'diamond', 'Diamond settings',
 'The setting protects the stone and controls how much light reaches it.',
 E'Prong settings lift the stone and let in the most light.\nBezel settings surround the stone with metal and protect the girdle, making them practical for daily wear.\nPave and channel settings line smaller stones along the band.\nHalo and cluster settings surround a centre stone with smaller stones to increase the apparent size.', 4, true),

('base-metals-alloys', 'artificial', 'Base metals and jewellery alloys',
 'Fashion jewellery is built on brass, copper or stainless steel.',
 E'Brass, a copper and zinc alloy, is warm in tone, easy to cast and the most common base for plated jewellery.\nCopper is soft, develops a patina and is often used in antique and oxidised finishes.\nStainless steel is hard, resistant to tarnish and usually left unplated.\nZinc alloys are used for intricate cast pieces and are common in mass produced fashion jewellery.', 1, true),

('stones-crystals-beads', 'artificial', 'CZ stones, crystals and beads',
 'Most stones in fashion jewellery are simulants.',
 E'Cubic zirconia, or CZ, is a laboratory made stone that imitates the look of a diamond at a fraction of the cost.\nGlass crystals are cut for sparkle and are widely used in earrings and pendants.\nBeads can be glass, resin, ceramic, semi-precious or synthetic.\nNone of these are diamonds or precious stones, and they should never be described as such.', 2, true),

('plating-and-finishes', 'artificial', 'Plating and finishing on fashion jewellery',
 'Plating gives colour and protects the base metal.',
 E'Gold-tone plating, usually brass or a gold coloured alloy deposited electrochemically, gives the warm metal colour.\nRhodium plating gives a bright silvery finish and resists tarnish.\nRose gold tone plating uses a copper rich alloy for the pink cast.\nOxidised, antique, matte and two-tone finishes are created with controlled surface treatment after plating.', 3, true),

('caring-for-fashion-jewellery', 'artificial', 'How to care for artificial jewellery',
 'Keep it dry, keep it separate, put it on last.',
 E'Put jewellery on after perfume, hairspray, lotion and makeup have dried, and take it off first at the end of the day.\nWipe pieces with a soft dry cloth after wear and store them separately in soft pouches to avoid scratches.\nRemove jewellery before swimming, showering, exercising and cleaning, as moisture and chemicals accelerate wear of plating.\nDo not use silver or gold dips on plated fashion jewellery - they strip the plating.', 4, true),

('manufacturing-process', 'manufacturing', 'The jewellery manufacturing process',
 'From concept to quality inspection, in nine stages.',
 E'1. Concept and design: sketches and specifications are drawn up.\n2. Material selection: the base metal, plating and stones are chosen for the design and price point.\n3. Moulding and casting where applicable: a model is made and cast, commonly by lost-wax casting.\n4. Forming and assembly: sheet, wire and cast components are shaped, joined and soldered.\n5. Stone setting: stones are set by prong, bezel, pave or channel technique.\n6. Polishing: the piece is filed, pre-polished and brought to the required finish.\n7. Plating: gold tone, rhodium or another finish is deposited to the required thickness.\n8. Finishing: textures, two-tone effects and final surface work are applied.\n9. Quality inspection: the piece is checked for finish, stone security, dimensions and accuracy of the recorded specification.', 1, true),

('verified-vs-general', 'manufacturing', 'General education vs. verified product specification',
 'What we teach is not a claim about a specific product.',
 E'The jewellery knowledge on this website is general industry education and applies to jewellery as a category.\nA ZVPRODUCTS product is described as gold, silver or diamond only where that specification has been verified and recorded.\nWhere a specification has not been verified, we state the material as recorded and nothing more.\nAsk us directly if you would like a specification confirmed before you buy.', 2, true)
ON CONFLICT (slug) DO NOTHING;
