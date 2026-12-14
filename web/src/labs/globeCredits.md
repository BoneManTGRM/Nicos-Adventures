# World Explorer atlas

The offline globe uses [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) public-domain geographic data. The classroom map is generalized and does not determine legal boundaries or political status. The atlas presents countries and territories together. Pins locate a capital, a government seat or a regional label point. Great-circle measurements on a 6,371 km sphere are approximate.

* [Natural Earth II, shaded relief and water](https://naturalearth.s3.amazonaws.com/50m_raster/NE2_50M_SR_W.zip), 1:50m, downsampled to a 2,560 × 1,280 equirectangular WebP texture.
* [Countries](https://naturalearth.s3.amazonaws.com/50m_cultural/ne_50m_admin_0_countries.zip) and [populated places](https://naturalearth.s3.amazonaws.com/50m_cultural/ne_50m_populated_places.zip) from Natural Earth, 1:50m. English and Spanish place labels and coordinates are adapted and updated. The lossless 3,072 × 1,536 region texture uses one-based IDs in globePlaces.json order. Zero represents water. Very small islands and microstates are easier to select using the list. This atlas is a selection and omits some territories.
* Selected capital updates and cross-checks include [Equatorial Guinea's 2026 decree](https://www.guineaecuatorialpress.com/noticias/decreto_ley_por_el_que_se_declara_la_ciudad_de_la_paz_djibloho_capital_de_la_republica_de_guinea_ecuatorial), the [Constitutional Court of Indonesia](https://en.mkri.id/news/details/2026-05-12/Capital_Relocation_Depends_on_Issuance_of_Presidential_Decree) and [Nations Online](https://www.nationsonline.org/oneworld/states.htm).
* [flag-icons 7.8.0](https://github.com/lipis/flag-icons) 4:3 classroom illustrations, rasterized and packed into a 16-column sprite. Credit and license follow.

The MIT License (MIT)

Copyright (c) 2013 Panayiotis Lipiridis

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
