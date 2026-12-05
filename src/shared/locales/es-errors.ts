/** Application errors. Placeholders retain file names, addresses and diagnostic codes. */
export const spanishErrors: Record<string, string> = {
  'Connection stalled: no response from server': 'Conexión bloqueada: el servidor no responde',
  'Too many redirects for range request': 'Demasiadas redirecciones para la solicitud de un rango',
  'Server sent a 206 without a usable Content-Range header':
    'El servidor envió una respuesta 206 sin una cabecera Content-Range válida',
  'Server returned the wrong range: asked for byte {0}, got {1}':
    'El servidor devolvió un rango incorrecto: se solicitó el byte {0} y se recibió {1}',
  'Server returned more than the requested range: through byte {0}, asked through {1}':
    'El servidor devolvió un rango mayor al solicitado: hasta el byte {0}, en lugar de {1}',
  'Server sent more data than the requested range':
    'El servidor envió más datos que el rango solicitado',
  'Server returned {0} bytes for a {1}-byte range':
    'El servidor devolvió {0} bytes para un rango de {1} bytes',
  'Unexpected response to a sample request (status {0})':
    'Respuesta inesperada a una solicitud de muestra (estado {0})',
  'Sample request stalled': 'La solicitud de muestra dejó de responder',
  'Download file size does not match the expected size':
    'El tamaño del archivo descargado no coincide con el esperado',
  'The file extension is too long': 'La extensión del archivo es demasiado larga',
  'Could not find an unused file name for this download':
    'No se encontró un nombre de archivo disponible para esta descarga',
  'Not enough disk space: this download needs {0} but only {1} is free':
    'No hay suficiente espacio en disco: esta descarga necesita {0}, pero solo quedan {1}',
  'Invalid player link.': 'Enlace del reproductor no válido.',
  'Choose an available YouTube format before starting.':
    'Selecciona un formato de YouTube disponible antes de empezar.',
  'The browser’s details for this download couldn’t be read.':
    'No se pudieron leer los datos del navegador para esta descarga.',
  'Select at least one network': 'Selecciona al menos una red',
  'Add the torrent again to start downloading.':
    'Añade el torrent de nuevo para iniciar la descarga.',
  'Invalid torrent metadata': 'Metadatos del torrent no válidos',
  'Add the NZB again to start downloading.': 'Añade el NZB de nuevo para iniciar la descarga.',
  'Set up a news server to download from Usenet.':
    'Configura un servidor de noticias para descargar desde Usenet.',
  'Only web downloads support replacing a link.':
    'Solo las descargas web permiten sustituir un enlace.',
  'Add the YouTube video again to change its source.':
    'Añade el vídeo de YouTube de nuevo para cambiar su origen.',
  'Open the media player again to change its source.':
    'Abre el reproductor de nuevo para cambiar su origen.',
  'This download can’t resume. Start it again.':
    'Esta descarga no se puede reanudar. Iníciala de nuevo.',
  'Pause the download before replacing its link.':
    'Pausa la descarga antes de sustituir su enlace.',
  'A new link for this download is being checked.':
    'Se está comprobando un nuevo enlace para esta descarga.',
  'That isn’t a link to a file': 'Ese enlace no apunta a un archivo',
  'That link is to a different file: {0}, not {1}':
    'Ese enlace apunta a un archivo diferente: {0}, en lugar de {1}',
  'This server doesn’t support resuming downloads. Try another link to the same file.':
    'Este servidor no permite reanudar descargas. Prueba otro enlace al mismo archivo.',
  'That link is to a different file: its bytes don’t match what’s downloaded.':
    'Ese enlace apunta a un archivo diferente: sus bytes no coinciden con lo descargado.',
  'FDm couldn’t check that link against what’s downloaded. Try again.':
    'FDm no pudo comparar ese enlace con lo descargado. Inténtalo de nuevo.',
  'The download changed while its new link was checked.':
    'La descarga cambió mientras se comprobaba su nuevo enlace.',
  'This download has no files to choose': 'Esta descarga no tiene archivos para elegir',
  'This download’s files can’t change now':
    'Los archivos de esta descarga no se pueden cambiar ahora',
  'A file that’s already downloaded stays': 'Los archivos ya descargados se conservan',
  'Not a torrent download': 'No es una descarga de torrent',
  "That doesn't look like a tracker link": 'Ese enlace no parece ser de un rastreador',
  'Too many trackers (maximum 100)': 'Demasiados rastreadores (máximo 100)',
  'Cannot add trackers to a private torrent':
    'No se pueden añadir rastreadores a un torrent privado',
  'This download’s trackers can’t change now':
    'Los rastreadores de esta descarga no se pueden cambiar ahora',
  'Download is incomplete — refusing to publish the file':
    'La descarga está incompleta; el archivo no se publicará',
  'Unknown network {0}': 'Red desconocida: {0}',
  'The news server closed the connection': 'El servidor de noticias cerró la conexión',
  'The connection was closed': 'Se cerró la conexión',
  'The server isn’t a news server': 'El servidor no es un servidor de noticias',
  'Connection stalled: the news server stopped answering':
    'Conexión bloqueada: el servidor de noticias dejó de responder',
  'No network is connected.': 'No hay ninguna red conectada.',
  'Couldn’t find {0}. Check the address.': 'No se encontró {0}. Comprueba la dirección.',
  'Couldn’t reach {0} through the proxy set on {1}. ({2})':
    'No se pudo acceder a {0} mediante el proxy configurado en {1}. ({2})',
  '{0} isn’t accepting connections on port {1}.': '{0} no acepta conexiones en el puerto {1}.',
  '{0} didn’t answer on port {1}.': '{0} no respondió en el puerto {1}.',
  'The server didn’t accept the username or password.':
    'El servidor no aceptó el nombre de usuario o la contraseña.',
  'The server turned the connection away, often because every connection the account allows is in use. ({0})':
    'El servidor rechazó la conexión; es posible que se estén usando todas las conexiones permitidas por la cuenta. ({0})',
  'This NZB lists no files to download': 'Este NZB no contiene archivos para descargar',
  'Server responded with status {0}': 'El servidor respondió con el estado {0}',
  'The network is not connected': 'La red no está conectada',
  '{0} on the news server, more than the download’s .par2 files can repair.':
    '{0} en el servidor de noticias; los archivos .par2 de la descarga no pueden reparar tantos datos.',
  'par2 couldn’t repair the download: {0}': 'par2 no pudo reparar la descarga: {0}',
  'Enter the news server’s address': 'Introduce la dirección del servidor de noticias',
  'A password can’t span lines': 'Una contraseña no puede ocupar varias líneas',
  'Set up the news server first': 'Configura primero el servidor de noticias',
  'Could not find an unused file name for "{0}" in {1}':
    'No se encontró un nombre disponible para «{0}» en {1}',
  'Too many redirects while checking the link': 'Demasiadas redirecciones al comprobar el enlace',
  'Telegram closed this file early — resume to try again.':
    'Telegram cerró este archivo antes de tiempo; reanuda para intentarlo de nuevo.',
  'This torrent’s files don’t match the ones checked':
    'Los archivos de este torrent no coinciden con los comprobados',
  'A file chosen for this torrent isn’t in it':
    'Un archivo seleccionado no pertenece a este torrent',
  'Choose at least one file to download': 'Selecciona al menos un archivo para descargar',
  'This isn’t a torrent FDm can read': 'FDm no puede leer este torrent',
  'This magnet link isn’t valid': 'Este enlace magnet no es válido',
  'Replaced by a newer link': 'Sustituido por un enlace más reciente',
  'FDm can’t safely remove this torrent’s files.':
    'FDm no puede eliminar los archivos de este torrent de forma segura.',
  'A torrent folder is now a link. Manage its files in your file browser.':
    'Una carpeta del torrent ahora es un enlace. Gestiona sus archivos en el explorador de archivos.',
  'A torrent file is now a folder. Manage it in your file browser.':
    'Un archivo del torrent ahora es una carpeta. Gestiónalo en el explorador de archivos.',
  'FDm can’t identify this torrent’s files for removal.':
    'FDm no puede identificar los archivos de este torrent para eliminarlos.',
  'No network in use can reach this peer': 'Ninguna red en uso puede acceder a este par',
  'Twin network cannot reach this peer': 'La red secundaria no puede acceder a este par',
  'FDm can’t identify this download’s files. Remove it from the list or manage its files in your file browser.':
    'FDm no puede identificar los archivos de esta descarga. Elimínala de la lista o gestiona sus archivos en el explorador de archivos.',
  'This player did not provide a downloadable recording.':
    'Este reproductor no proporcionó una grabación descargable.',
  'This player requires a finished, unprotected recording.':
    'Este reproductor requiere una grabación finalizada y sin protección.',
  'This player did not offer a supported downloadable stream.':
    'Este reproductor no ofreció un flujo descargable compatible.',
  'The site interrupted the media download.': 'El sitio interrumpió la descarga multimedia.',
  'Enter a YouTube video URL.': 'Introduce la URL de un vídeo de YouTube.',
  'Live broadcasts can be downloaded after they end.':
    'Las emisiones en directo se pueden descargar cuando finalizan.',
  'The YouTube helper is missing. Run npm run prepare:integration or reinstall FDm.':
    'Falta el asistente de YouTube. Ejecuta npm run prepare:integration o reinstala FDm.',
  'YouTube took too long to respond. Try again.':
    'YouTube tardó demasiado en responder. Inténtalo de nuevo.',
  'FDm could not create the {0} file.': 'FDm no pudo crear el archivo {0}.',
  'YouTube did not offer downloadable audio for this recording.':
    'YouTube no ofreció audio descargable para esta grabación.',
  'This video quality is no longer available. Add the video again to choose another quality.':
    'Esta calidad de vídeo ya no está disponible. Añade el vídeo de nuevo para elegir otra calidad.',
  'That download is no longer waiting.': 'Esa descarga ya no está en espera.',
  'socket() failed (errno {0})': 'Falló socket() (errno {0})',
  "Couldn't bind a socket to {0} (errno {1})": 'No se pudo asociar un socket a {0} (errno {1})',
  "Couldn't resolve adapter {0} (Windows {1})":
    'No se pudo resolver el adaptador {0} (Windows {1})',
  'WSASocketW failed (WSA {0})': 'Falló WSASocketW (WSA {0})',
  'SOCKET exceeds the signed int range of TCP.open':
    'SOCKET supera el intervalo de enteros con signo de TCP.open',
  "Couldn't bind a socket to {0} (WSA {1})": 'No se pudo asociar un socket a {0} (WSA {1})',
  'TCP.open failed ({0})': 'Falló TCP.open ({0})',
  'No IPv4 loopback adapter': 'No hay adaptador de bucle local IPv4',
  'No adapter owns {0}': 'Ningún adaptador tiene la dirección {0}',
  'Proxy connection closed unexpectedly': 'La conexión del proxy se cerró inesperadamente',
  'Proxy connection timed out while reading response':
    'Se agotó el tiempo al leer la respuesta del proxy',
  'Proxy connection closed while reading response headers':
    'La conexión del proxy se cerró al leer las cabeceras de respuesta',
  'Proxy connection timed out while waiting for HTTP response':
    'Se agotó el tiempo de espera de la respuesta HTTP del proxy',
  'Connecting to proxy {0}:{1} timed out': 'Se agotó el tiempo de conexión al proxy {0}:{1}',
  'TLS handshake to proxy {0}:{1} timed out':
    'Se agotó el tiempo de negociación TLS con el proxy {0}:{1}',
  'Proxy authentication required (HTTP 407) on {0}:{1}':
    'El proxy {0}:{1} requiere autenticación (HTTP 407)',
  'Proxy CONNECT failed: {0}': 'Falló la solicitud CONNECT del proxy: {0}',
  'Connecting to SOCKS5 proxy {0}:{1} timed out':
    'Se agotó el tiempo de conexión al proxy SOCKS5 {0}:{1}',
  'Invalid SOCKS5 version response ({0})': 'Respuesta de versión SOCKS5 no válida ({0})',
  'SOCKS5 proxy rejected authentication methods':
    'El proxy SOCKS5 rechazó los métodos de autenticación',
  'SOCKS5 authentication failed on {0}:{1}': 'Falló la autenticación SOCKS5 en {0}:{1}',
  'IPv6 addresses are not supported through SOCKS5 in this version':
    'Esta versión no admite direcciones IPv6 mediante SOCKS5',
  'SOCKS5 connection to {0}:{1} failed: {2}': 'Falló la conexión SOCKS5 a {0}:{1}: {2}',
  'Connecting to SOCKS4 proxy {0}:{1} timed out':
    'Se agotó el tiempo de conexión al proxy SOCKS4 {0}:{1}',
  'SOCKS4 connection to {0}:{1} failed: {2}': 'Falló la conexión SOCKS4 a {0}:{1}: {2}',
  'Unsupported proxy type: {0}': 'Tipo de proxy no compatible: {0}',
  'Could not resolve the download host in time':
    'No se pudo resolver el servidor de descarga a tiempo',
  'Connection stalled: TLS handshake timed out':
    'Conexión bloqueada: se agotó el tiempo de negociación TLS',
  'Connection stalled: proxy connection timed out':
    'Conexión bloqueada: se agotó el tiempo de conexión al proxy',
  'Proxy is enabled but no proxy host is configured':
    'El proxy está activado, pero no tiene un servidor configurado',
  'Invalid proxy port: {0}': 'Puerto del proxy no válido: {0}',
  'Connection failed': 'Falló la conexión',
  'Connection stalled: could not connect': 'Conexión bloqueada: no se pudo conectar',
  'Main process ended unexpectedly': 'El proceso principal terminó inesperadamente',
  'Choose different start and stop times and at least one day.':
    'Elige horas de inicio y fin diferentes y al menos un día.',
  "That message's media is gone from Saved Messages.":
    'El contenido multimedia de ese mensaje ya no está en Mensajes guardados.',
  'Telegram credentials are missing.': 'Faltan las credenciales de Telegram.',
  'Enter the api_id from my.telegram.org.': 'Introduce el api_id de my.telegram.org.',
  'Enter the api_hash from my.telegram.org.': 'Introduce el api_hash de my.telegram.org.',
  'Enter your phone number.': 'Introduce tu número de teléfono.',
  'This build has no Telegram credentials — enter your own api_id/api_hash once and the QR works from the next launch.':
    'Esta compilación no incluye credenciales de Telegram. Introduce tu api_id/api_hash una vez; el QR funcionará a partir del próximo inicio.',
  'QR sign-in cancelled': 'Inicio de sesión con QR cancelado',
  'Start the sign-in again: the code was sent too long ago.':
    'Inicia sesión de nuevo: el código se envió hace demasiado tiempo.',
  'Start the sign-in again.': 'Inicia sesión de nuevo.',
  'Sign in to Telegram first.': 'Inicia sesión en Telegram primero.',
  "That message's media isn't downloadable.":
    'El contenido multimedia de ese mensaje no se puede descargar.',
  'Timed out connecting to Telegram': 'Se agotó el tiempo de conexión a Telegram'
}
