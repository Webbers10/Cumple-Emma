# Reel «Regala baile» · Navidad

## Texto para publicar (copiar y pegar)

> ¿Se casa alguien a quien quieres? 💍 Esta Navidad, regálale su primer baile 🎁
>
> Con nuestro bono regalo:
> ✔️ Preparamos una coreografía a medida para su canción
> ✔️ Editamos su música
> ✔️ Les damos las clases para aprenderla, paso a paso
> ✔️ Aunque no hayan bailado nunca
>
> Tú solo tienes que darles el vale. Te lo damos listo para regalar 🎀
>
> 📲 Escríbenos por WhatsApp al 636 131 784 y te contamos todas las opciones.
>
> #regalabaile #regalodenavidad #coreografiadeboda #primerbaile #bailenupcial #bodasevilla #novios2027 #ideasderegalo #sonsalseros

**Cuándo publicarlo:** cuanto antes. Lo que más se mueve son las compras de última hora para Nochebuena y para Reyes. Compártelo también en historias con un enlace a vuestro WhatsApp:
`https://wa.me/34636131784?text=Hola%2C%20quiero%20regalar%20un%20baile%20de%20boda`

## Dos versiones del reel

Hay además dos reels de 15 s pensados para vender (A y B). Están explicados, con sus textos y el plan de publicación, en `investigacion-reels.md`.

- **Versión profesional** (`reel-regala-baile-pro.mp4`): los vídeos reales a pantalla completa sobre un fondo desenfocado, letras elegantes, detalles dorados como los del logo de Bodas y un cierre en marfil con el botón de WhatsApp.
- **Versión a lápiz** (`reel-regala-baile.mp4`): polaroids y novios dibujados a lápiz.

Las dos duran 30 s, tienen los mismos textos y los mismos tiempos. Por eso la misma música vale para cualquiera de las dos.

### Versión profesional, segundo a segundo

| Tiempo | Imagen | Texto |
|---|---|---|
| 0–3,6 s | Primer baile de unos novios, con marco dorado | ¿Se casa tu hermana? · ¿Tu mejor amigo? · ¿Tu prima? |
| 3,6–20,4 s | Vídeos de bodas reales que van entrando | ESTA NAVIDAD · Regala baile |
| 4–19,6 s | Carteles numerados que entran por la derecha y salen por la izquierda | 01 Coreografía a medida · 02 Edición de su música · 03 Clases para aprenderla · 04 Aunque no hayan bailado nunca · 05 Todo en un bono regalo |
| 20,4–30 s | Cierre en marfil con el logo de Son Salseros Bodas | Regala baile esta Navidad · Coreografía · Música · Clases · Escríbenos por WhatsApp · 636 131 784 · y te contamos todas las opciones · @sonsalserosbodas |

## Qué pasa en el reel a lápiz (30 s)

| Tiempo | Imagen | Texto |
|---|---|---|
| 0–3,6 s | Polaroid con el primer baile de unos novios (vuelta) | ¿Se casa tu hermana? · ¿Tu mejor amigo? · ¿Tu prima? |
| 3,6–20 s | Polaroids de bodas reales que van cayendo | Esta Navidad, ¡regala baile! + carteles que entran y salen |
| 4–19,6 s | Carteles | Coreografía a medida · Editamos su música · Clases para aprenderla · Aunque no hayan bailado nunca · Todo en un bono regalo |
| 20,4–30 s | Los novios a lápiz bailando, un regalo que se abre y el logo de Son Salseros Bodas | ¡Regala baile esta Navidad! · Escríbenos por WhatsApp 636 131 784 · y te contamos todas las opciones |

Los vídeos de las polaroids salen de la promo «BAILE NUPCIAL CON SON SALSEROS» (2023), que es la única promo de bodas del Drive que pesa menos de 10 MB. Las demás no se pueden descargar desde el conector de Drive.

## Tarjeta regalo

- `tarjeta-regalo-whatsapp.jpg`: para mandar por WhatsApp. Tiene las líneas de «Para» y «De parte de» en blanco. Si me dices los nombres, te la preparo rellena.
- `tarjeta-regalo-imprimir-A4.pdf`: dos tarjetas por folio A4. Se corta por la línea discontinua y quedan dos tarjetas A5. Queda mejor en cartulina de 250–300 g. Al imprimir, elige «tamaño real» o «100 %».
- Apuntad el **nº de bono** en cada tarjeta que vendáis, para saber luego quién lo ha canjeado.

## Para volver a generarlo (técnico)

La tarjeta y el reel a lápiz usan el motor de `boda.html`. La versión profesional es `pro_template.html`. Los vídeos de las bodas no se guardan en este repositorio porque es público. Hay que sacarlos de la promo del Drive, ponerlos en `clips/shotN/` y después:

```
python3 build.py ../boda.html reel_code.js regala.html
node render.js video reel-regala-baile.mp4 [cancion.mp3] [segundo_de_inicio]
# versión profesional (necesita las letras Cormorant Garamond y Montserrat, de npm):
mkdir -p fonts_pkg && (cd fonts_pkg && npm pack @fontsource/cormorant-garamond @fontsource/montserrat && for f in *.tgz; do mkdir -p "${f%.tgz}" && tar -xzf "$f" -C "${f%.tgz}"; done)
python3 build_pro.py pro_template.html fonts_pkg pro.html
PAGE=pro.html node render.js video reel-regala-baile-pro.mp4 [cancion.mp3] [segundo_de_inicio]
# reels de 15 s (A = «¿No sabes qué regalar?», B = «POV: el regalo»):
python3 build_pro.py formatos_template.html fonts_pkg formatos.html
PAGE='formatos.html?v=A' node render.js video reel-15s-A-no-sabes-que-regalar.mp4 [cancion.mp3] [segundo_de_inicio]
PAGE='formatos.html?v=B' node render.js video reel-15s-B-pov-regalo.mp4 [cancion.mp3] [segundo_de_inicio]
# música y efectos de sonido en los de 15 s (la canción NO se guarda en el repositorio):
#   beats_reel.json = pulsos de la canción desde el segundo 11,2 (los carteles y cortes caen en el pulso)
SFX_OUT=sfx_A.json PAGE='formatos.html?v=A' node render.js video video_A.mp4
python mix_audio.py cancion.mp3 11.2 15 sfx_A.json mezcla_A.wav efectos_A.wav   # necesita numpy, librosa y soundfile
ffmpeg -i video_A.mp4 -i mezcla_A.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5 -c:a aac -shortest reel_A.mp4
python3 build_card.py ../boda.html card_code.js card.html
node render_card.js tarjeta.png tarjeta-A4.pdf "para=...&de=...&n=..."
```
