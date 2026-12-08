/** Japanese translations for the FDm desktop interface. */
export const japaneseErrors: Record<string, string> = {
  'Connection stalled: no response from server':
    '接続が停止しました: サーバーからの応答がありません',
  'Too many redirects for range request': '範囲リクエストのリダイレクトが多すぎます',
  'Server sent a 206 without a usable Content-Range header':
    'サーバーは使用可能な Content-Range ヘッダーなしで 206 を送信しました',
  'Server returned the wrong range: asked for byte {0}, got {1}':
    'サーバーが間違った範囲を返しました: バイト {0} を要求しましたが、{1} を取得しました',
  'Server returned more than the requested range: through byte {0}, asked through {1}':
    'サーバーは要求された範囲を超える値を返しました: バイト {0} を通じて、{1} を通じて要求されました',
  'Server sent more data than the requested range':
    'サーバーは要求された範囲を超えるデータを送信しました',
  'Server returned {0} bytes for a {1}-byte range':
    'サーバーが {1} バイト範囲の {0} バイトを返しました',
  'Unexpected response to a sample request (status {0})':
    'サンプル要求に対する予期しない応答 (ステータス {0})',
  'Sample request stalled': 'サンプルリクエストが停止しました',
  'Download file size does not match the expected size':
    'ダウンロードファイルのサイズが予想されるサイズと一致しません',
  'The file extension is too long': 'ファイル拡張子が長すぎます',
  'Could not find an unused file name for this download':
    'このダウンロードに使用されていないファイル名が見つかりませんでした',
  'Not enough disk space: this download needs {0} but only {1} is free':
    'ディスク容量が不足しています: このダウンロードには {0} が必要ですが、無料なのは {1} のみです',
  'Invalid player link.': 'プレーヤーのリンクが無効です。',
  'Choose an available YouTube format before starting.':
    '開始する前に、利用可能な YouTube 形式を選択してください。',
  'The browser’s details for this download couldn’t be read.':
    'このダウンロードに関するブラウザの詳細を読み取ることができませんでした。',
  'Select at least one network': '少なくとも 1 つのネットワークを選択してください',
  'Add the torrent again to start downloading.': 'トレントを再度追加してダウンロードを開始します。',
  'Invalid torrent metadata': '無効な torrent メタデータ',
  'Add the NZB again to start downloading.': 'NZB を再度追加してダウンロードを開始します。',
  'Set up a news server to download from Usenet.':
    'Usenet からダウンロードするようにニュース サーバーを設定します。',
  'Only web downloads support replacing a link.':
    'Web ダウンロードのみがリンクの置換をサポートしています。',
  'Add the YouTube video again to change its source.':
    'YouTube ビデオを再度追加して、ソースを変更します。',
  'Open the media player again to change its source.':
    'メディア プレーヤーをもう一度開いて、ソースを変更します。',
  'This download can’t resume. Start it again.':
    'このダウンロードは再開できません。もう一度始めてください。',
  'Pause the download before replacing its link.':
    'リンクを置き換える前に、ダウンロードを一時停止してください。',
  'A new link for this download is being checked.':
    'このダウンロードの新しいリンクがチェックされています。',
  'That isn’t a link to a file': 'それはファイルへのリンクではありません',
  'That link is to a different file: {0}, not {1}':
    'そのリンクは別のファイルへのリンクです: {1} ではなく、{0}',
  'This server doesn’t support resuming downloads. Try another link to the same file.':
    'このサーバーはダウンロードの再開をサポートしていません。同じファイルへの別のリンクを試してください。',
  'That link is to a different file: its bytes don’t match what’s downloaded.':
    'そのリンクは別のファイルへのリンクです。そのバイト数がダウンロードされたものと一致しません。',
  'FDm couldn’t check that link against what’s downloaded. Try again.':
    'FDm は、そのリンクをダウンロードされたものと照合できませんでした。もう一度やり直してください。',
  'The download changed while its new link was checked.':
    '新しいリンクがチェックされている間にダウンロードが変更されました。',
  'This download has no files to choose': 'このダウンロードには選択できるファイルがありません',
  'This download’s files can’t change now': 'このダウンロードのファイルは現在変更できません',
  'A file that’s already downloaded stays': 'すでにダウンロードされたファイルはそのまま残ります',
  'Not a torrent download': 'トレントダウンロードではありません',
  "That doesn't look like a tracker link": 'トラッカーリンクではないようです',
  'Too many trackers (maximum 100)': 'トラッカーが多すぎます (最大 100)',
  'Cannot add trackers to a private torrent': 'プライベート トレントにトラッカーを追加できません',
  'This download’s trackers can’t change now': 'このダウンロードのトラッカーは現在変更できません',
  'Download is incomplete — refusing to publish the file':
    'ダウンロードは不完全です — ファイルの公開を拒否しています',
  'Unknown network {0}': '不明なネットワーク {0}',
  'The news server closed the connection': 'ニュースサーバーが接続を閉じました',
  'The connection was closed': '接続が閉じられました',
  'The server isn’t a news server': 'サーバーはニュースサーバーではありません',
  'Connection stalled: the news server stopped answering':
    '接続が停止しました: ニュース サーバーが応答を停止しました',
  'No network is connected.': 'ネットワークが接続されていません。',
  'Couldn’t find {0}. Check the address.': '{0} が見つかりませんでした。住所を確認してください。',
  'Couldn’t reach {0} through the proxy set on {1}. ({2})':
    '{1} に設定されたプロキシ経由で {0} に到達できませんでした。 ({2})',
  '{0} isn’t accepting connections on port {1}.': '{0} はポート {1} での接続を受け入れません。',
  '{0} didn’t answer on port {1}.': '{0} はポート {1} で応答しませんでした。',
  'The server didn’t accept the username or password.':
    'サーバーはユーザー名またはパスワードを受け入れませんでした。',
  'The server turned the connection away, often because every connection the account allows is in use. ({0})':
    '多くの場合、アカウントで許可されているすべての接続が使用中であることが原因で、サーバーが接続を拒否しました。 ({0})',
  'This NZB lists no files to download':
    'この NZB にはダウンロードするファイルがリストされていません',
  'Server responded with status {0}': 'サーバーがステータス {0} で応答しました',
  'The network is not connected': 'ネットワークが接続されていません',
  '{0} on the news server, more than the download’s .par2 files can repair.':
    'ニュース サーバー上の {0}、ダウンロードの .par2 ファイルでは修復できないものがあります。',
  'par2 couldn’t repair the download: {0}': 'par2 はダウンロードを修復できませんでした: {0}',
  'Enter the news server’s address': 'ニュースサーバーのアドレスを入力してください',
  'A password can’t span lines': 'パスワードは複数行にまたがることはできません',
  'Set up the news server first': '最初にニュースサーバーをセットアップします',
  'Could not find an unused file name for "{0}" in {1}':
    '{1} で「{0}」の未使用のファイル名が見つかりませんでした',
  'Too many redirects while checking the link': 'リンクチェック中のリダイレクトが多すぎる',
  'Telegram closed this file early — resume to try again.':
    'Telegram はこのファイルを早期に閉じました。再開して再試行してください。',
  'This torrent’s files don’t match the ones checked':
    'この torrent のファイルはチェックしたファイルと一致しません',
  'A file chosen for this torrent isn’t in it':
    'この torrent 用に選択されたファイルは含まれていません',
  'Choose at least one file to download':
    'ダウンロードするファイルを少なくとも 1 つ選択してください',
  'This isn’t a torrent FDm can read': 'これは FDm が読める torrent ではありません',
  'This magnet link isn’t valid': 'このマグネット リンクは無効です',
  'Replaced by a newer link': '新しいリンクに置き換えられました',
  'FDm can’t safely remove this torrent’s files.':
    'FDm はこの torrent のファイルを安全に削除できません。',
  'A torrent folder is now a link. Manage its files in your file browser.':
    'torrent フォルダーがリンクになりました。ファイル ブラウザでファイルを管理します。',
  'A torrent file is now a folder. Manage it in your file browser.':
    'torrent ファイルがフォルダーになりました。ファイルブラウザで管理してください。',
  'FDm can’t identify this torrent’s files for removal.':
    'FDm は、削除するこの torrent のファイルを特定できません。',
  'No network in use can reach this peer': '使用中のネットワークはこのピアに到達できません',
  'Twin network cannot reach this peer': 'ツイン ネットワークはこのピアに到達できません',
  'FDm can’t identify this download’s files. Remove it from the list or manage its files in your file browser.':
    'FDm はこのダウンロードのファイルを識別できません。リストから削除するか、ファイル ブラウザでファイルを管理します。',
  'This player did not provide a downloadable recording.':
    'このプレーヤーはダウンロード可能な録音を提供していませんでした。',
  'This player requires a finished, unprotected recording.':
    'このプレーヤーには、保護されていない完成した録音が必要です。',
  'This player did not offer a supported downloadable stream.':
    'このプレーヤーは、サポートされているダウンロード可能なストリームを提供していませんでした。',
  'The site interrupted the media download.': 'サイトがメディアのダウンロードを中断しました。',
  'Enter a YouTube video URL.': 'YouTube ビデオ URL を入力します。',
  'Live broadcasts can be downloaded after they end.': 'ライブ配信は終了後にダウンロードできます。',
  'The YouTube helper is missing. Run npm run prepare:integration or reinstall FDm.':
    'YouTube ヘルパーがありません。 npm run prepare:integration を実行するか、FDm を再インストールします。',
  'YouTube took too long to respond. Try again.':
    'YouTube の応答に時間がかかりすぎました。もう一度やり直してください。',
  'FDm could not create the {0} file.': 'FDm は {0} ファイルを作成できませんでした。',
  'YouTube did not offer downloadable audio for this recording.':
    'YouTube は、この録音のダウンロード可能なオーディオを提供していませんでした。',
  'This video quality is no longer available. Add the video again to choose another quality.':
    'このビデオ品質はもう利用できません。ビデオを再度追加して、別の品質を選択します。',
  'That download is no longer waiting.': 'ダウンロードはもう待つ必要はありません。',
  'socket() failed (errno {0})': 'socket() が失敗しました (エラー番号 {0})',
  "Couldn't bind a socket to {0} (errno {1})":
    'ソケットを {0} にバインドできませんでした (エラー番号 {1})',
  "Couldn't resolve adapter {0} (Windows {1})":
    'アダプター {0} (Windows {1}) を解決できませんでした',
  'WSASocketW failed (WSA {0})': 'WSASocketW が失敗しました (WSA {0})',
  'SOCKET exceeds the signed int range of TCP.open':
    'SOCKET が TCP.open の signed int 範囲を超えています',
  "Couldn't bind a socket to {0} (WSA {1})": 'ソケットを {0} (WSA {1}) にバインドできませんでした',
  'TCP.open failed ({0})': 'TCP.open に失敗しました ({0})',
  'No IPv4 loopback adapter': 'IPv4 ループバック アダプターはありません',
  'No adapter owns {0}': '{0} を所有するアダプターはありません',
  'Proxy connection closed unexpectedly': 'プロキシ接続が予期せず終了しました',
  'Proxy connection timed out while reading response':
    '応答の読み取り中にプロキシ接続がタイムアウトしました',
  'Proxy connection closed while reading response headers':
    '応答ヘッダーの読み取り中にプロキシ接続が閉じられました',
  'Proxy connection timed out while waiting for HTTP response':
    'HTTP 応答の待機中にプロキシ接続がタイムアウトしました',
  'Connecting to proxy {0}:{1} timed out': 'プロキシ {0}:{1} への接続がタイムアウトしました',
  'TLS handshake to proxy {0}:{1} timed out':
    'プロキシ TLS へのハンドシェイク {0}:{1} がタイムアウトしました',
  'Proxy authentication required (HTTP 407) on {0}:{1}':
    '{0}:{1} ではプロキシ認証が必要です (HTTP 407)',
  'Proxy CONNECT failed: {0}': 'プロキシ接続に失敗しました: {0}',
  'Connecting to SOCKS5 proxy {0}:{1} timed out':
    'SOCKS5 プロキシへの接続 {0}:{1} がタイムアウトしました',
  'Invalid SOCKS5 version response ({0})': '無効な SOCKS5 バージョン応答 ({0})',
  'SOCKS5 proxy rejected authentication methods': 'SOCKS5 プロキシが認証方法を拒否しました',
  'SOCKS5 authentication failed on {0}:{1}': '{0}:{1} で SOCKS5 認証が失敗しました',
  'IPv6 addresses are not supported through SOCKS5 in this version':
    'このバージョンでは、IPv6 アドレスは SOCKS5 ではサポートされていません',
  'SOCKS5 connection to {0}:{1} failed: {2}': 'SOCKS5 から {0}:{1} への接続に失敗しました: {2}',
  'Connecting to SOCKS4 proxy {0}:{1} timed out':
    'SOCKS4 プロキシへの接続 {0}:{1} がタイムアウトしました',
  'SOCKS4 connection to {0}:{1} failed: {2}': 'SOCKS4 から {0}:{1} への接続に失敗しました: {2}',
  'Unsupported proxy type: {0}': 'サポートされていないプロキシ タイプ: {0}',
  'Could not resolve the download host in time':
    'ダウンロード ホストを時間内に解決できませんでした',
  'Connection stalled: TLS handshake timed out':
    '接続が停止しました: TLS ハンドシェイクがタイムアウトしました',
  'Connection stalled: proxy connection timed out':
    '接続が停止しました: プロキシ接続がタイムアウトしました',
  'Proxy is enabled but no proxy host is configured':
    'プロキシは有効ですが、プロキシ ホストが構成されていません',
  'Invalid proxy port: {0}': '無効なプロキシ ポート: {0}',
  'Connection failed': '接続に失敗しました',
  'Connection stalled: could not connect': '接続が停止しました: 接続できませんでした',
  'Main process ended unexpectedly': 'メインプロセスが予期せず終了しました',
  'Choose different start and stop times and at least one day.':
    '異なる開始時刻と終了時刻を選択し、少なくとも 1 日を選択します。',
  "That message's media is gone from Saved Messages.":
    'そのメッセージのメディアが保存されたメッセージから消えています。',
  'Telegram credentials are missing.': 'Telegram 認証情報がありません。',
  'Enter the api_id from my.telegram.org.': 'my.telegram.org から api_id を入力します。',
  'Enter the api_hash from my.telegram.org.': 'my.telegram.org から api_hash を入力します。',
  'Enter your phone number.': '電話番号を入力してください。',
  'This build has no Telegram credentials — enter your own api_id/api_hash once and the QR works from the next launch.':
    'このビルドには Telegram 認証情報がありません。独自の api_id/api_hash を一度入力すると、次回の起動から QR が機能します。',
  'QR sign-in cancelled': 'QRサインインがキャンセルされました',
  'Start the sign-in again: the code was sent too long ago.':
    'サインインをもう一度開始してください。コードが送信された時間が長すぎます。',
  'Start the sign-in again.': '再度サインインを開始してください。',
  'Sign in to Telegram first.': 'まず、Telegram にサインインしてください。',
  "That message's media isn't downloadable.": 'そのメッセージのメディアはダウンロードできません。',
  'Timed out connecting to Telegram': 'Telegram への接続がタイムアウトしました'
}
