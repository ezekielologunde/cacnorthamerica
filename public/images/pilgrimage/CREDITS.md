# Pilgrimage 2027 flyer: photo credits

Used in `public/images/pilgrimage-2027-flyer-*`. Two kinds of photo: the ministers (main faces) and four supporting crowd photos of pilgrims at Holy Land sites.

## Crowd photos (free-licensed, Wikimedia Commons)

Licences were checked on each Commons file page. They are cropped square, lightly colour-matched and JPEG-compressed. No AI images; no NC or ND licences; no CC BY-SA.

| File here | Scene | Author | Licence | Source |
| --- | --- | --- | --- | --- |
| `yardenit.jpg` | Pilgrims in white robes at the Yardenit baptism site, Jordan River | Berthold Werner | Public domain (author's release) | https://commons.wikimedia.org/wiki/File:Yardenit_BW_1.JPG |
| `jordan.jpg` | Epiphany crowd at Qasr el Yahud, Jordan River | Ratoncito Perez | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | https://commons.wikimedia.org/wiki/File:Epiphany_Qasr_el_Yahud.jpg |
| `via-dolorosa.jpg` | Franciscan procession on the Via Dolorosa, Jerusalem (2022) | Middle East Minorities | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | https://commons.wikimedia.org/wiki/File:Franciscan_procession_Via_Dolorosa_2022.jpg |
| `western-wall.jpg` | Worshippers at the Western Wall at night (2022) | Middle East Minorities | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | https://commons.wikimedia.org/wiki/File:Prayer_at_the_Western_Wall_at_night_2022.jpg |

People-in-photos safeguards: every crop is a wide or medium shot of a crowd, people seen from behind or in profile, or small in frame. No close-up of an identifiable face, no children as the focus. Where a face is faintly visible it is a public-event scene (a baptism site, an Epiphany pilgrimage, a street procession, a public place of prayer), not a posed portrait.

CC BY requires credit: the pilgrimage page shows a credit line under the flyer. Changes made: cropped, resized, colour graded, JPEG-compressed.

## Swapping in the church's own pilgrim photos

Replace a file here with the same name (square works best; the flyer crops with `object-fit: cover`) and re-render with `scripts/flyer/render.ps1`. Then update this table and the credit line in `app/(site)/[locale]/events/pilgrimage-2026/page.tsx`.

## Minister portraits (ministers/)

Cropped to a square, same warm grade:

| File here | Minister | Source |
| --- | --- | --- |
| `ministers/ilufoye.jpg` | Pastor Dr. H.O. Ilufoye | `public/images/leaders/hezekiah-ilufoye-2026.jpg` (the man on the old 2026 flyer; the other two "Ilufoye" photos in the repo show a different man) |
| `ministers/oladele.jpg` | Pastor S.O. Oladele | `public/images/leaders/samuel-oladele.jpg` |
| `ministers/agbeja.jpg` | Pastor Dr. T.A.O. Agbeja | `public/images/pastor-agbeja-portrait.jpg` (240x300, the lowest resolution of the four; `leaders/timothy-agbeja-2026.jpg` is a corrupted image) |
| `ministers/mustapha.jpg` | L/Evang. Bola Mustapha | **A crop from the old 2026 flyer** (`git show 56a5826~1:public/images/pilgrimage-2026-flyer.jpg`), about 168 px square, lightly sharpened, shown at 1x. No church-published photo of her was found (cacna.org, the repo and its history, Latunde Region pages). **Replace it with a higher-quality photo when the owner has one:** save a square head-and-shoulders photo over this file and re-render. |
