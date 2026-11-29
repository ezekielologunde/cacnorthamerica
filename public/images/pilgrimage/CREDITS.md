# Pilgrimage 2027 flyer: photo credits

These are free-licensed photos of Holy Land sites, used in
`public/images/pilgrimage-2027-flyer-*`. They are cropped, colour-matched (slight
warm grade) and resized for the flyer. Licences were checked on each Wikimedia
Commons file page on 2026-11-29. None shows an identifiable person.

| File here | Subject | Author | Licence | Source |
| --- | --- | --- | --- | --- |
| `jerusalem.jpg` | Jerusalem skyline from the Mount of Olives at sunset | Middle East Minorities | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | https://commons.wikimedia.org/wiki/File:Jerusalem_skyline_from_Mount_of_Olives_cemetery_at_sunset_2022.jpg |
| `galilee.jpg` | Sunrise over the Sea of Galilee | Grant Barclay | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | https://commons.wikimedia.org/wiki/File:Israel_Sunrise_over_Sea_of_Galilee_(16037234180).jpg |
| `garden-tomb.jpg` | The Garden Tomb, Jerusalem | Gary Todd | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | https://commons.wikimedia.org/wiki/File:Jerusalem_Garden_Tomb_(43300924231).jpg |
| `dead-sea.jpg` | Shore of the Dead Sea | Mustang Joe | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | https://commons.wikimedia.org/wiki/File:Shore_of_the_Dead_Sea_(53258647442).jpg |

CC BY requires credit: the pilgrimage page shows a credit line under the flyer.
Changes made: cropped, resized, colour graded, JPEG-compressed.

## Swapping in real pilgrim photos

Replace a file here with the same name (any aspect ratio; the flyer crops with
`object-fit: cover`) and re-render with `scripts/flyer/render.ps1`. Then update this
table and the credit line in `app/(site)/[locale]/events/pilgrimage-2026/page.tsx`.

## Minister portraits (ministers/)

The portraits of the ministers on the flyer are CACNA's own photos, already on this site, cropped to a square and given the same warm grade:

| File here | Minister | Original in this repo |
| --- | --- | --- |
| `ministers/ilufoye.jpg` | Pastor Dr. H.O. Ilufoye | `public/images/leaders/hezekiah-ilufoye.jpg` |
| `ministers/oladele.jpg` | Pastor S.O. Oladele | `public/images/leaders/samuel-oladele.jpg` |
| `ministers/agbeja.jpg` | Pastor Dr. T.A.O. Agbeja | `public/images/pastor-agbeja-portrait.jpg` (240x300, the best sharp one in the repo; `leaders/timothy-agbeja-2026.jpg` is a corrupted multi-face image) |
| `ministers/mustapha.jpg` | L/Evang. Bola Mustapha | **missing**: no photo in the repo. The flyer shows a BM monogram until this file exists. |

To add her photo: save a square-ish head-and-shoulders photo as `public/images/pilgrimage/ministers/mustapha.jpg` and re-render (see `scripts/flyer/README.md`). The monogram sits under the photo, so nothing else needs editing.
