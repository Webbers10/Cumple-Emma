# Traspaso a una sesión en el ordenador

Copia el texto del recuadro y pégalo como primer mensaje en una sesión de Claude Code que funcione **en tu ordenador**, no en la nube. En la aplicación de escritorio de Claude, abre una sesión de Claude Code en tu ordenador y elige la carpeta donde guardas los vídeos de bodas, o la carpeta de tu usuario si no sabes dónde están.

```text
Hola. Vengo de otra sesión de Claude que trabajaba en la nube y no podía ver este ordenador. Te paso el contexto.

QUIÉN SOY
Soy profesora en Son Salseros, una academia de salsa, bachata y kizomba de Sevilla Este. Hacemos coreografías para el primer baile de los novios. Instagram de bodas: @sonsalserosbodas. WhatsApp: 636 131 784. Háblame en español.

QUÉ ESTAMOS HACIENDO
Reels de Instagram de Navidad, «Regala baile», para vender un bono regalo. El bono incluye la coreografía a medida para la canción de los novios, la edición de la música y las clases para aprenderla. Ya hay 4 reels hechos (dos de 30 s y dos de 15 s), pero solo tienen vídeos de una promo antigua de 2023. Ahora necesito más vídeos de coreos nupciales.
Todo lo hecho hasta ahora está en GitHub (repositorio público): https://github.com/webbers10/cumple-emma/tree/claude/busy-archimedes-bg62as/regala-baile
Si te hace falta más contexto, lee texto-reel.md e investigacion-reels.md de esa carpeta.

LO QUE TE PIDO
1. Busca en este ordenador vídeos de bodas y de coreografías nupciales: primeros bailes, promos de bodas, ensayos de novios.
   - Dónde buscar: Vídeos, Escritorio, Descargas, Documentos, las carpetas de Google Drive y OneDrive del ordenador y los discos externos que estén conectados.
   - Archivos: .mp4, .mov, .m4v, .avi y .mkv. Fíjate sobre todo en los nombres con boda, nupcial, novios, wedding, primer baile, promo o el nombre de una pareja.
   - Hazme una lista con la ruta, la fecha, la duración y el tamaño de cada vídeo. NO borres, muevas ni cambies ningún archivo original.
2. Antes de usar ninguno, pregúntame qué parejas han dado permiso para salir en publicidad. Usa solo esas.
3. De los vídeos que yo elija, escoge los 8–12 mejores momentos, de 3 a 6 segundos cada uno:
   - Vueltas, cargadas o portés, la pose final y caras de emoción. Que se vea bien a los novios y la cámara no se mueva mucho.
   - Lo mejor es que tengan movimiento desde el primer segundo, porque son para el arranque de los reels.
4. Corta cada momento con ffmpeg. Si no está instalado, instálalo, por ejemplo con: winget install Gyan.FFmpeg
   - Sin sonido, como máximo 1080 px de ancho o de alto, H.264, calidad CRF 20 y menos de 10 MB cada trozo.
   - Guárdalos copiados en una carpeta nueva del Escritorio llamada «Clips Regala Baile», con nombres como boda-<pareja>-01.mp4.
5. Hazme una hoja de contacto (una imagen con un fotograma de cada trozo) para que vea de un vistazo qué hay.
6. Dime cuándo esté lista la carpeta. Yo la subiré a Google Drive para que la otra sesión los meta en los reels. Si tienes acceso a Google Drive desde aquí, súbela tú a una carpeta llamada «Clips Regala Baile».

Si no encuentras vídeos de bodas, enséñame lo que haya parecido (por ejemplo, carpetas de clases o de eventos) y lo vemos juntos.
```

Cuando los trozos estén en Drive, vuelve a la sesión de la nube y dile: **«Ya están los clips en la carpeta Clips Regala Baile de Drive»**. Allí se buscan, se descargan y se montan en los cuatro reels.
