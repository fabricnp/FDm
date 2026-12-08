/** German translations for the FDm desktop interface. */
export const germanErrors: Record<string, string> = {
  'Connection stalled: no response from server': 'Verbindung blockiert: Keine Antwort vom Server',
  'Too many redirects for range request': 'Zu viele Weiterleitungen für Bereichsanforderung',
  'Server sent a 206 without a usable Content-Range header':
    'Der Server hat eine 206 ohne verwendbaren Content-Range-Header gesendet',
  'Server returned the wrong range: asked for byte {0}, got {1}':
    'Der Server hat den falschen Bereich zurückgegeben: nach Byte {0} gefragt, {1} erhalten',
  'Server returned more than the requested range: through byte {0}, asked through {1}':
    'Der Server hat mehr als den angeforderten Bereich zurückgegeben: bis Byte {0}, abgefragt bis {1}',
  'Server sent more data than the requested range':
    'Der Server hat mehr Daten als den angeforderten Bereich gesendet',
  'Server returned {0} bytes for a {1}-byte range':
    'Der Server hat {0} Bytes für einen {1}-Byte-Bereich zurückgegeben',
  'Unexpected response to a sample request (status {0})':
    'Unerwartete Antwort auf eine Probenanfrage (Status {0})',
  'Sample request stalled': 'Die Probenanforderung ist ins Stocken geraten',
  'Download file size does not match the expected size':
    'Die Größe der heruntergeladenen Datei entspricht nicht der erwarteten Größe',
  'The file extension is too long': 'Die Dateierweiterung ist zu lang',
  'Could not find an unused file name for this download':
    'Für diesen Download konnte kein unbenutzter Dateiname gefunden werden',
  'Not enough disk space: this download needs {0} but only {1} is free':
    'Nicht genügend Speicherplatz: Für diesen Download ist {0} erforderlich, aber nur {1} ist kostenlos',
  'Invalid player link.': 'Ungültiger Spielerlink.',
  'Choose an available YouTube format before starting.':
    'Wählen Sie vor dem Start ein verfügbares YouTube-Format.',
  'The browser’s details for this download couldn’t be read.':
    'Die Browserdetails für diesen Download konnten nicht gelesen werden.',
  'Select at least one network': 'Wählen Sie mindestens ein Netzwerk aus',
  'Add the torrent again to start downloading.':
    'Fügen Sie den Torrent erneut hinzu, um den Download zu starten.',
  'Invalid torrent metadata': 'Ungültige Torrent-Metadaten',
  'Add the NZB again to start downloading.':
    'Fügen Sie NZB erneut hinzu, um den Download zu starten.',
  'Set up a news server to download from Usenet.':
    'Richten Sie einen Newsserver zum Herunterladen von Usenet ein.',
  'Only web downloads support replacing a link.':
    'Nur Web-Downloads unterstützen das Ersetzen eines Links.',
  'Add the YouTube video again to change its source.':
    'Fügen Sie das YouTube-Video erneut hinzu, um seine Quelle zu ändern.',
  'Open the media player again to change its source.':
    'Öffnen Sie den Media Player erneut, um seine Quelle zu ändern.',
  'This download can’t resume. Start it again.':
    'Dieser Download kann nicht fortgesetzt werden. Starten Sie es erneut.',
  'Pause the download before replacing its link.':
    'Halten Sie den Download an, bevor Sie den Link ersetzen.',
  'A new link for this download is being checked.':
    'Ein neuer Link für diesen Download wird geprüft.',
  'That isn’t a link to a file': 'Das ist kein Link zu einer Datei',
  'That link is to a different file: {0}, not {1}':
    'Dieser Link führt zu einer anderen Datei: {0}, nicht {1}',
  'This server doesn’t support resuming downloads. Try another link to the same file.':
    'Dieser Server unterstützt das Fortsetzen von Downloads nicht. Versuchen Sie es mit einem anderen Link zur gleichen Datei.',
  'That link is to a different file: its bytes don’t match what’s downloaded.':
    'Dieser Link führt zu einer anderen Datei: Ihre Bytes stimmen nicht mit denen der heruntergeladenen Datei überein.',
  'FDm couldn’t check that link against what’s downloaded. Try again.':
    'FDm konnte diesen Link nicht mit dem, was heruntergeladen wurde, vergleichen. Versuchen Sie es erneut.',
  'The download changed while its new link was checked.':
    'Der Download wurde geändert, während der neue Link überprüft wurde.',
  'This download has no files to choose': 'Für diesen Download stehen keine Dateien zur Auswahl',
  'This download’s files can’t change now':
    'Die Dateien dieses Downloads können derzeit nicht geändert werden',
  'A file that’s already downloaded stays': 'Eine bereits heruntergeladene Datei bleibt erhalten',
  'Not a torrent download': 'Kein Torrent-Download',
  "That doesn't look like a tracker link": 'Das sieht nicht nach einem Tracker-Link aus',
  'Too many trackers (maximum 100)': 'Zu viele Tracker (maximal 100)',
  'Cannot add trackers to a private torrent':
    'Es können keine Tracker zu einem privaten Torrent hinzugefügt werden',
  'This download’s trackers can’t change now':
    'Die Tracker dieses Downloads können derzeit nicht geändert werden',
  'Download is incomplete — refusing to publish the file':
    'Der Download ist unvollständig – die Veröffentlichung der Datei wird abgelehnt',
  'Unknown network {0}': 'Unbekanntes Netzwerk {0}',
  'The news server closed the connection': 'Der Newsserver hat die Verbindung geschlossen',
  'The connection was closed': 'Die Verbindung wurde geschlossen',
  'The server isn’t a news server': 'Der Server ist kein Newsserver',
  'Connection stalled: the news server stopped answering':
    'Verbindung ist ins Stocken geraten: Der Newsserver antwortet nicht mehr',
  'No network is connected.': 'Es ist kein Netzwerk verbunden.',
  'Couldn’t find {0}. Check the address.':
    '{0} konnte nicht gefunden werden. Überprüfen Sie die Adresse.',
  'Couldn’t reach {0} through the proxy set on {1}. ({2})':
    'Konnte {0} nicht über den auf {1} eingestellten Proxy erreichen. ({2})',
  '{0} isn’t accepting connections on port {1}.': '{0} akzeptiert keine Verbindungen auf Port {1}.',
  '{0} didn’t answer on port {1}.': '{0} hat auf Port {1} nicht geantwortet.',
  'The server didn’t accept the username or password.':
    'Der Server hat den Benutzernamen oder das Passwort nicht akzeptiert.',
  'The server turned the connection away, often because every connection the account allows is in use. ({0})':
    'Der Server hat die Verbindung abgewiesen, oft weil jede Verbindung, die das Konto zulässt, verwendet wird. ({0})',
  'This NZB lists no files to download':
    'In diesem NZB sind keine Dateien zum Herunterladen aufgeführt',
  'Server responded with status {0}': 'Der Server hat mit Status {0} geantwortet',
  'The network is not connected': 'Das Netzwerk ist nicht verbunden',
  '{0} on the news server, more than the download’s .par2 files can repair.':
    '{0} auf dem Newsserver, mehr als die .par2-Dateien des Downloads reparieren können.',
  'par2 couldn’t repair the download: {0}': 'par2 konnte den Download nicht reparieren: {0}',
  'Enter the news server’s address': 'Geben Sie die Adresse des Newsservers ein',
  'A password can’t span lines': 'Ein Passwort kann sich nicht über mehrere Zeilen erstrecken',
  'Set up the news server first': 'Richten Sie zunächst den Newsserver ein',
  'Could not find an unused file name for "{0}" in {1}':
    'Es konnte kein unbenutzter Dateiname für „{0}“ in {1} gefunden werden.',
  'Too many redirects while checking the link':
    'Zu viele Weiterleitungen beim Überprüfen des Links',
  'Telegram closed this file early — resume to try again.':
    'Telegram Diese Datei wurde vorzeitig geschlossen – fahren Sie fort, um es erneut zu versuchen.',
  'This torrent’s files don’t match the ones checked':
    'Die Dateien dieses Torrents stimmen nicht mit den überprüften überein',
  'A file chosen for this torrent isn’t in it':
    'Eine für diesen Torrent ausgewählte Datei ist nicht darin enthalten',
  'Choose at least one file to download': 'Wählen Sie mindestens eine Datei zum Herunterladen aus',
  'This isn’t a torrent FDm can read': 'Dies ist kein Torrent, den FDm lesen kann',
  'This magnet link isn’t valid': 'Dieser Magnetlink ist ungültig',
  'Replaced by a newer link': 'Durch einen neueren Link ersetzt',
  'FDm can’t safely remove this torrent’s files.':
    'FDm kann die Dateien dieses Torrents nicht sicher entfernen.',
  'A torrent folder is now a link. Manage its files in your file browser.':
    'Ein Torrent-Ordner ist jetzt ein Link. Verwalten Sie die Dateien in Ihrem Dateibrowser.',
  'A torrent file is now a folder. Manage it in your file browser.':
    'Eine Torrent-Datei ist jetzt ein Ordner. Verwalten Sie es in Ihrem Dateibrowser.',
  'FDm can’t identify this torrent’s files for removal.':
    'FDm kann die zu entfernenden Dateien dieses Torrents nicht identifizieren.',
  'No network in use can reach this peer': 'Kein verwendetes Netzwerk kann diesen Peer erreichen',
  'Twin network cannot reach this peer': 'Das Zwillingsnetzwerk kann diesen Peer nicht erreichen',
  'FDm can’t identify this download’s files. Remove it from the list or manage its files in your file browser.':
    'FDm kann die Dateien dieses Downloads nicht identifizieren. Entfernen Sie es aus der Liste oder verwalten Sie seine Dateien in Ihrem Dateibrowser.',
  'This player did not provide a downloadable recording.':
    'Dieser Player bietet keine herunterladbare Aufnahme.',
  'This player requires a finished, unprotected recording.':
    'Für diesen Player ist eine fertige, ungeschützte Aufnahme erforderlich.',
  'This player did not offer a supported downloadable stream.':
    'Dieser Player bietet keinen unterstützten herunterladbaren Stream an.',
  'The site interrupted the media download.': 'Die Website hat den Mediendownload unterbrochen.',
  'Enter a YouTube video URL.': 'Geben Sie eine YouTube Video-URL ein.',
  'Live broadcasts can be downloaded after they end.':
    'Live-Übertragungen können nach Ende heruntergeladen werden.',
  'The YouTube helper is missing. Run npm run prepare:integration or reinstall FDm.':
    'Der YouTube-Helfer fehlt. Führen Sie npm run Prepare:integration aus oder installieren Sie FDm neu.',
  'YouTube took too long to respond. Try again.':
    'YouTube Die Antwort hat zu lange gedauert. Versuchen Sie es erneut.',
  'FDm could not create the {0} file.': 'FDm konnte die {0}-Datei nicht erstellen.',
  'YouTube did not offer downloadable audio for this recording.':
    'YouTube bot für diese Aufnahme kein herunterladbares Audio an.',
  'This video quality is no longer available. Add the video again to choose another quality.':
    'Diese Videoqualität ist nicht mehr verfügbar. Fügen Sie das Video erneut hinzu, um eine andere Qualität auszuwählen.',
  'That download is no longer waiting.': 'Dieser Download wartet nicht länger.',
  'socket() failed (errno {0})': 'socket() ist fehlgeschlagen (Fehler Nr. {0})',
  "Couldn't bind a socket to {0} (errno {1})":
    'Ein Socket konnte nicht an {0} gebunden werden (Fehler Nr. {1})',
  "Couldn't resolve adapter {0} (Windows {1})": 'Konnte Adapter {0} (Windows {1}) nicht auflösen',
  'WSASocketW failed (WSA {0})': 'WSASocketW fehlgeschlagen (WSA {0})',
  'SOCKET exceeds the signed int range of TCP.open':
    'SOCKET überschreitet den signierten int-Bereich von TCP.open',
  "Couldn't bind a socket to {0} (WSA {1})":
    'Ein Socket konnte nicht an {0} (WSA {1}) gebunden werden.',
  'TCP.open failed ({0})': 'TCP.Öffnen fehlgeschlagen ({0})',
  'No IPv4 loopback adapter': 'Kein IPv4 Loopback-Adapter',
  'No adapter owns {0}': 'Kein Adapter besitzt {0}',
  'Proxy connection closed unexpectedly': 'Die Proxy-Verbindung wurde unerwartet geschlossen',
  'Proxy connection timed out while reading response':
    'Beim Lesen der Antwort ist bei der Proxy-Verbindung eine Zeitüberschreitung aufgetreten',
  'Proxy connection closed while reading response headers':
    'Die Proxy-Verbindung wurde beim Lesen der Antwortheader geschlossen',
  'Proxy connection timed out while waiting for HTTP response':
    'Zeitüberschreitung bei der Proxy-Verbindung beim Warten auf HTTP Antwort',
  'Connecting to proxy {0}:{1} timed out':
    'Zeitüberschreitung beim Herstellen einer Verbindung zum Proxy {0}:{1}',
  'TLS handshake to proxy {0}:{1} timed out': 'TLS Handshake zum Proxy {0}:{1} Zeitüberschreitung',
  'Proxy authentication required (HTTP 407) on {0}:{1}':
    'Proxy-Authentifizierung erforderlich (HTTP 407) am {0}:{1}',
  'Proxy CONNECT failed: {0}': 'Proxy CONNECT fehlgeschlagen: {0}',
  'Connecting to SOCKS5 proxy {0}:{1} timed out':
    'Zeitüberschreitung beim Herstellen der Verbindung zum SOCKS5-Proxy {0}:{1}',
  'Invalid SOCKS5 version response ({0})': 'Ungültige Versionsantwort SOCKS5 ({0})',
  'SOCKS5 proxy rejected authentication methods':
    'SOCKS5 Vom Proxy abgelehnte Authentifizierungsmethoden',
  'SOCKS5 authentication failed on {0}:{1}': 'SOCKS5 Authentifizierung fehlgeschlagen am {0}:{1}',
  'IPv6 addresses are not supported through SOCKS5 in this version':
    'IPv6-Adressen werden in dieser Version bis SOCKS5 nicht unterstützt',
  'SOCKS5 connection to {0}:{1} failed: {2}': 'SOCKS5 Verbindung zu {0}:{1} fehlgeschlagen: {2}',
  'Connecting to SOCKS4 proxy {0}:{1} timed out':
    'Zeitüberschreitung beim Herstellen der Verbindung zum SOCKS4-Proxy {0}:{1}',
  'SOCKS4 connection to {0}:{1} failed: {2}': 'SOCKS4 Verbindung zu {0}:{1} fehlgeschlagen: {2}',
  'Unsupported proxy type: {0}': 'Nicht unterstützter Proxy-Typ: {0}',
  'Could not resolve the download host in time':
    'Der Download-Host konnte nicht rechtzeitig aufgelöst werden',
  'Connection stalled: TLS handshake timed out':
    'Verbindung ist ins Stocken geraten: TLS Handshake-Zeitüberschreitung',
  'Connection stalled: proxy connection timed out':
    'Verbindung blockiert: Zeitüberschreitung bei der Proxy-Verbindung',
  'Proxy is enabled but no proxy host is configured':
    'Proxy ist aktiviert, aber kein Proxy-Host konfiguriert',
  'Invalid proxy port: {0}': 'Ungültiger Proxy-Port: {0}',
  'Connection failed': 'Verbindung fehlgeschlagen',
  'Connection stalled: could not connect':
    'Verbindung blockiert: Verbindung konnte nicht hergestellt werden',
  'Main process ended unexpectedly': 'Der Hauptprozess wurde unerwartet beendet',
  'Choose different start and stop times and at least one day.':
    'Wählen Sie unterschiedliche Start- und Stoppzeiten und mindestens einen Tag.',
  "That message's media is gone from Saved Messages.":
    'Die Medien dieser Nachricht sind aus den gespeicherten Nachrichten verschwunden.',
  'Telegram credentials are missing.': 'Telegram Anmeldeinformationen fehlen.',
  'Enter the api_id from my.telegram.org.': 'Geben Sie api_id von my.telegram.org ein.',
  'Enter the api_hash from my.telegram.org.': 'Geben Sie die api_hash von my.telegram.org ein.',
  'Enter your phone number.': 'Geben Sie Ihre Telefonnummer ein.',
  'This build has no Telegram credentials — enter your own api_id/api_hash once and the QR works from the next launch.':
    'Dieser Build hat keine Telegram-Anmeldeinformationen – geben Sie einmal Ihre eigenen api_id/api_hash ein und der QR funktioniert ab dem nächsten Start.',
  'QR sign-in cancelled': 'QR-Anmeldung abgebrochen',
  'Start the sign-in again: the code was sent too long ago.':
    'Starten Sie die Anmeldung erneut: Der Code wurde vor zu langer Zeit gesendet.',
  'Start the sign-in again.': 'Starten Sie die Anmeldung erneut.',
  'Sign in to Telegram first.': 'Melden Sie sich zuerst bei Telegram an.',
  "That message's media isn't downloadable.":
    'Die Medien dieser Nachricht können nicht heruntergeladen werden.',
  'Timed out connecting to Telegram':
    'Zeitüberschreitung beim Herstellen der Verbindung mit Telegram'
}
