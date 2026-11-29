# Pilgrimage 2027 flyer: photo credits

Used in `public/images/pilgrimage-2027-flyer-*` and the gallery strip on the pilgrimage page. Two kinds of photo: the ministers (main faces) and real photos of CACNA pilgrims.

## Pilgrim photos: the church's own

These are CACNA's own photos from past pilgrimages, taken from the backup of the old pilgrimage website (supplied by the owner, who said they may be used). They come from more than one trip and are deliberately not labelled with a trip or year. Page credit line: "Photos from past CACNA pilgrimages". No stock or third-party photos remain, so no licence credit is required.

Cropped, lightly colour-matched, resized and JPEG-compressed. The originals and the backup archive are not in the repo.

| File here | Original (old-site backup) | Where used |
| --- | --- | --- |
| `pilgrims-dead-sea.jpg` | `IMG_1277.jpeg` (pilgrims in orange shirts, Dead Sea) | Flyer tile 1 |
| `pilgrims-jordan.jpg` | `IMG_3159.jpeg` (white robes, Jordan River) | Flyer tile 2 |
| `pilgrims-bus.jpg` | `IMG_1172.jpeg` (maroon shirts, tour bus) | Flyer tile 3 |
| `pilgrims-baptism.jpg` | `IMG_3146.jpeg` (white robes, evening light) | Flyer tile 4 |
| `gallery-dead-sea.jpg` | `IMG_1277.jpeg` (wider crop) | Page gallery strip |
| `gallery-jordan.jpg` | `IMG_3159.jpeg` (wider crop) | Page gallery strip |
| `gallery-jerusalem.jpg` | `IMG_3183.jpeg` (yellow shirts, bench in Jerusalem) | Page gallery strip |

Not used: `IMG_3087` (not our group), `IMG_3189` (close faces), `Israel.jpg` (stock image, unknown licence), `IMG_1184-copy-1.jpg` (masks, dated).

**Consent:** the church should confirm it has consent from the members shown to display their faces publicly (flyer, website and social posts).

To swap a photo: replace the file here with the same name (square for `pilgrims-*`, 3:2 for `gallery-*`) and re-render with `scripts/flyer/render.ps1`.

## Minister portraits (ministers/)

Cropped to a square, same warm grade:

| File here | Minister | Source |
| --- | --- | --- |
| `ministers/ilufoye.jpg` | Pastor Dr. H.O. Ilufoye | `public/images/leaders/hezekiah-ilufoye-2026.jpg` (the man on the old 2026 flyer; the other two "Ilufoye" photos in the repo show a different man) |
| `ministers/oladele.jpg` | Pastor S.O. Oladele | `public/images/leaders/samuel-oladele.jpg` |
| `ministers/agbeja.jpg` | Pastor Dr. T.A.O. Agbeja | `public/images/pastor-agbeja-portrait.jpg` (240x300, the lowest resolution of the four; `leaders/timothy-agbeja-2026.jpg` is a corrupted image) |
| `ministers/mustapha.jpg` | L/Evang. Bola Mustapha | **A crop from the old 2026 flyer** (`git show 56a5826~1:public/images/pilgrimage-2026-flyer.jpg`), about 168 px square, lightly sharpened. No church-published photo of her was found. Replace with a better square head-and-shoulders photo when available and re-render. |
| `past/pilgrims-walking-to-church-of-all-nations.jpg` | Photo sent by the owner on 2026-11-29 (pilgrims in yellow shirts walking to the Church of All Nations) | Gallery (Jerusalem group), hub mosaic |
| `past/group-on-the-galilee-boat-with-flag.jpg` | Photo sent by the owner on 2026-11-29 (group on a boat on the Sea of Galilee) | Gallery (Galilee group), 2027 page mosaic |
