/** Arabic translations for the FDm desktop interface. */
export const arabicErrors: Record<string, string> = {
  'Connection stalled: no response from server': 'توقف الاتصال: لا توجد استجابة من الخادم',
  'Too many redirects for range request': 'عدد كبير جدًا من عمليات إعادة التوجيه لطلب النطاق',
  'Server sent a 206 without a usable Content-Range header':
    'أرسل الخادم 206 بدون رأس نطاق محتوى قابل للاستخدام',
  'Server returned the wrong range: asked for byte {0}, got {1}':
    'أرجع الخادم نطاقًا خاطئًا: طلب البايت {0}، وحصل على {1}',
  'Server returned more than the requested range: through byte {0}, asked through {1}':
    'أرجع الخادم أكثر من النطاق المطلوب: من خلال بايت {0}، تم طلبه من خلال {1}',
  'Server sent more data than the requested range': 'أرسل الخادم بيانات أكثر من النطاق المطلوب',
  'Server returned {0} bytes for a {1}-byte range': 'قام الخادم بإرجاع بايتات {0} لنطاق بايت {1}',
  'Unexpected response to a sample request (status {0})':
    'استجابة غير متوقعة لطلب عينة (الحالة {0})',
  'Sample request stalled': 'توقف طلب العينة',
  'Download file size does not match the expected size':
    'حجم الملف الذي تم تنزيله لا يتطابق مع الحجم المتوقع',
  'The file extension is too long': 'امتداد الملف طويل جدًا',
  'Could not find an unused file name for this download':
    'تعذر العثور على اسم ملف غير مستخدم لهذا التنزيل',
  'Not enough disk space: this download needs {0} but only {1} is free':
    'لا توجد مساحة كافية على القرص: يحتاج هذا التنزيل إلى {0} ولكن {1} فقط هو المجاني',
  'Invalid player link.': 'رابط المشغل غير صالح.',
  'Choose an available YouTube format before starting.': 'اختر تنسيق YouTube المتوفر قبل البدء.',
  'The browser’s details for this download couldn’t be read.':
    'لا يمكن قراءة تفاصيل المتصفح لهذا التنزيل.',
  'Select at least one network': 'حدد شبكة واحدة على الأقل',
  'Add the torrent again to start downloading.': 'أضف التورنت مرة أخرى لبدء التنزيل.',
  'Invalid torrent metadata': 'بيانات تعريف التورنت غير صالحة',
  'Add the NZB again to start downloading.': 'أضف NZB مرة أخرى لبدء التنزيل.',
  'Set up a news server to download from Usenet.': 'قم بإعداد خادم الأخبار للتنزيل من Usenet.',
  'Only web downloads support replacing a link.': 'تدعم تنزيلات الويب فقط استبدال الرابط.',
  'Add the YouTube video again to change its source.':
    'قم بإضافة فيديو YouTube مرة أخرى لتغيير مصدره.',
  'Open the media player again to change its source.': 'افتح مشغل الوسائط مرة أخرى لتغيير مصدره.',
  'This download can’t resume. Start it again.':
    'لا يمكن استئناف هذا التنزيل. ابدأ تشغيله مرة أخرى.',
  'Pause the download before replacing its link.':
    'قم بإيقاف التنزيل مؤقتًا قبل استبدال الرابط الخاص به.',
  'A new link for this download is being checked.': 'يتم الآن فحص الرابط الجديد لهذا التنزيل.',
  'That isn’t a link to a file': 'هذا ليس رابطًا لملف',
  'That link is to a different file: {0}, not {1}': 'هذا الرابط مخصص لملف مختلف: {0}، وليس {1}',
  'This server doesn’t support resuming downloads. Try another link to the same file.':
    'لا يدعم هذا الخادم استئناف التنزيلات. جرب رابط آخر لنفس الملف.',
  'That link is to a different file: its bytes don’t match what’s downloaded.':
    'هذا الارتباط خاص بملف مختلف: لا تتطابق وحدات البايت الخاصة به مع ما تم تنزيله.',
  'FDm couldn’t check that link against what’s downloaded. Try again.':
    'لم يتمكن FDm من التحقق من هذا الرابط مقابل ما تم تنزيله. حاول ثانية.',
  'The download changed while its new link was checked.':
    'تم تغيير التنزيل أثناء فحص رابطه الجديد.',
  'This download has no files to choose': 'لا يحتوي هذا التنزيل على ملفات للاختيار',
  'This download’s files can’t change now': 'لا يمكن تغيير ملفات هذا التنزيل الآن',
  'A file that’s already downloaded stays': 'يبقى الملف الذي تم تنزيله بالفعل',
  'Not a torrent download': 'ليس تحميل تورنت',
  "That doesn't look like a tracker link": 'هذا لا يبدو وكأنه رابط تعقب',
  'Too many trackers (maximum 100)': 'عدد كبير جدًا من المتتبعين (الحد الأقصى 100)',
  'Cannot add trackers to a private torrent': 'لا يمكن إضافة أدوات التتبع إلى سيل خاص',
  'This download’s trackers can’t change now': 'لا يمكن تغيير أدوات تتبع هذا التنزيل الآن',
  'Download is incomplete — refusing to publish the file': 'التنزيل غير مكتمل — رفض نشر الملف',
  'Unknown network {0}': 'شبكة غير معروفة {0}',
  'The news server closed the connection': 'قام خادم الأخبار بإغلاق الاتصال',
  'The connection was closed': 'تم إغلاق الاتصال',
  'The server isn’t a news server': 'الخادم ليس خادم أخبار',
  'Connection stalled: the news server stopped answering':
    'توقف الاتصال: توقف خادم الأخبار عن الرد',
  'No network is connected.': 'لا توجد شبكة متصلة.',
  'Couldn’t find {0}. Check the address.': 'تعذر العثور على {0}. تحقق من العنوان.',
  'Couldn’t reach {0} through the proxy set on {1}. ({2})':
    'تعذر الوصول إلى {0} من خلال الوكيل المعين على {1}. ({2})',
  '{0} isn’t accepting connections on port {1}.': '{0} لا يقبل الاتصالات على المنفذ {1}.',
  '{0} didn’t answer on port {1}.': 'لم يرد {0} على المنفذ {1}.',
  'The server didn’t accept the username or password.':
    'لم يقبل الخادم اسم المستخدم أو كلمة المرور.',
  'The server turned the connection away, often because every connection the account allows is in use. ({0})':
    'قام الخادم بإيقاف الاتصال، غالبًا لأن كل اتصال يسمح به الحساب قيد الاستخدام. ({0})',
  'This NZB lists no files to download': 'لا يسرد NZB أي ملفات لتنزيلها',
  'Server responded with status {0}': 'استجاب الخادم بالحالة {0}',
  'The network is not connected': 'الشبكة غير متصلة',
  '{0} on the news server, more than the download’s .par2 files can repair.':
    '{0} على خادم الأخبار، يمكن إصلاح أكثر من ملفات .par2 الخاصة بالتنزيل.',
  'par2 couldn’t repair the download: {0}': 'تعذر على par2 إصلاح التنزيل: {0}',
  'Enter the news server’s address': 'أدخل عنوان خادم الأخبار',
  'A password can’t span lines': 'لا يمكن أن تمتد كلمة المرور إلى أسطر',
  'Set up the news server first': 'قم بإعداد خادم الأخبار أولاً',
  'Could not find an unused file name for "{0}" in {1}':
    'تعذر العثور على اسم ملف غير مستخدم لـ "{0}" في {1}',
  'Too many redirects while checking the link':
    'هناك عدد كبير جدًا من عمليات إعادة التوجيه أثناء التحقق من الرابط',
  'Telegram closed this file early — resume to try again.':
    'أغلق Telegram هذا الملف مبكرًا - استأنف للمحاولة مرة أخرى.',
  'This torrent’s files don’t match the ones checked':
    'لا تتطابق ملفات هذا التورنت مع الملفات المحددة',
  'A file chosen for this torrent isn’t in it': 'الملف المختار لهذا التورنت غير موجود فيه',
  'Choose at least one file to download': 'اختر ملفًا واحدًا على الأقل لتنزيله',
  'This isn’t a torrent FDm can read': 'هذا ليس سيلًا يمكن لـ FDm قراءته',
  'This magnet link isn’t valid': 'رابط المغناطيس هذا غير صالح',
  'Replaced by a newer link': 'تم استبداله برابط أحدث',
  'FDm can’t safely remove this torrent’s files.': 'لا يستطيع FDm إزالة ملفات هذا التورنت بأمان.',
  'A torrent folder is now a link. Manage its files in your file browser.':
    'أصبح مجلد التورنت الآن رابطًا. إدارة ملفاته في متصفح الملفات الخاص بك.',
  'A torrent file is now a folder. Manage it in your file browser.':
    'أصبح ملف التورنت الآن مجلدًا. إدارتها في متصفح الملفات الخاص بك.',
  'FDm can’t identify this torrent’s files for removal.':
    'لا يستطيع FDm التعرف على ملفات هذا التورنت لإزالتها.',
  'No network in use can reach this peer': 'لا يمكن لأي شبكة مستخدمة الوصول إلى هذا النظير',
  'Twin network cannot reach this peer': 'لا يمكن للشبكة المزدوجة الوصول إلى هذا النظير',
  'FDm can’t identify this download’s files. Remove it from the list or manage its files in your file browser.':
    'لا يستطيع FDm التعرف على ملفات هذا التنزيل. قم بإزالته من القائمة أو إدارة ملفاته في متصفح الملفات الخاص بك.',
  'This player did not provide a downloadable recording.':
    'لم يقدم هذا المشغل تسجيلاً قابلاً للتنزيل.',
  'This player requires a finished, unprotected recording.':
    'يتطلب هذا المشغل تسجيلاً نهائيًا وغير محمي.',
  'This player did not offer a supported downloadable stream.':
    'لم يقدم هذا المشغل دفقًا مدعومًا قابلاً للتنزيل.',
  'The site interrupted the media download.': 'قام الموقع بمقاطعة تنزيل الوسائط.',
  'Enter a YouTube video URL.': 'أدخل عنوان URL للفيديو YouTube.',
  'Live broadcasts can be downloaded after they end.': 'يمكن تنزيل البث المباشر بعد انتهائه.',
  'The YouTube helper is missing. Run npm run prepare:integration or reinstall FDm.':
    'المساعد YouTube مفقود. قم بتشغيل npm run Preparation:integration أو أعد تثبيت FDm.',
  'YouTube took too long to respond. Try again.': 'استغرق YouTube وقتًا طويلاً للرد. حاول ثانية.',
  'FDm could not create the {0} file.': 'تعذر على FDm إنشاء ملف {0}.',
  'YouTube did not offer downloadable audio for this recording.':
    'لم تقدم YouTube صوتًا قابلاً للتنزيل لهذا التسجيل.',
  'This video quality is no longer available. Add the video again to choose another quality.':
    'جودة الفيديو هذه لم تعد متوفرة. أضف الفيديو مرة أخرى لاختيار جودة أخرى.',
  'That download is no longer waiting.': 'هذا التنزيل لم يعد ينتظر.',
  'socket() failed (errno {0})': 'فشل المقبس () (errno {0})',
  "Couldn't bind a socket to {0} (errno {1})": 'تعذر ربط المقبس بـ {0} (errno {1})',
  "Couldn't resolve adapter {0} (Windows {1})": 'تعذر حل المحول {0} (Windows {1})',
  'WSASocketW failed (WSA {0})': 'فشل WSASocketW (WSA {0})',
  'SOCKET exceeds the signed int range of TCP.open': 'يتجاوز SOCKET نطاق int الموقع TCP.open',
  "Couldn't bind a socket to {0} (WSA {1})": 'تعذر ربط المقبس بـ {0} (WSA {1})',
  'TCP.open failed ({0})': 'فشل TCP.open ({0})',
  'No IPv4 loopback adapter': 'لا يوجد محول الاسترجاع IPv4',
  'No adapter owns {0}': 'لا يوجد محول يمتلك {0}',
  'Proxy connection closed unexpectedly': 'تم إغلاق اتصال الوكيل بشكل غير متوقع',
  'Proxy connection timed out while reading response':
    'انتهت مهلة اتصال الوكيل أثناء قراءة الاستجابة',
  'Proxy connection closed while reading response headers':
    'تم إغلاق اتصال الوكيل أثناء قراءة رؤوس الاستجابة',
  'Proxy connection timed out while waiting for HTTP response':
    'انتهت مهلة اتصال الوكيل أثناء انتظار استجابة HTTP',
  'Connecting to proxy {0}:{1} timed out': 'انتهت مهلة الاتصال بالوكيل {0}:{1}',
  'TLS handshake to proxy {0}:{1} timed out': 'مصافحة TLS للوكيل {0}: انتهت مهلة {1}',
  'Proxy authentication required (HTTP 407) on {0}:{1}':
    'مطلوب مصادقة الوكيل (HTTP 407) على {0}:{1}',
  'Proxy CONNECT failed: {0}': 'فشل اتصال الوكيل: {0}',
  'Connecting to SOCKS5 proxy {0}:{1} timed out': 'الاتصال بالوكيل SOCKS5 {0}: انتهت المهلة {1}',
  'Invalid SOCKS5 version response ({0})': 'استجابة إصدار SOCKS5 غير صالحة ({0})',
  'SOCKS5 proxy rejected authentication methods': 'رفض الوكيل SOCKS5 طرق المصادقة',
  'SOCKS5 authentication failed on {0}:{1}': 'فشلت مصادقة SOCKS5 على {0}:{1}',
  'IPv6 addresses are not supported through SOCKS5 in this version':
    'عناوين IPv6 غير مدعومة من خلال SOCKS5 في هذا الإصدار',
  'SOCKS5 connection to {0}:{1} failed: {2}': 'اتصال SOCKS5 بـ {0}: فشل {1}: {2}',
  'Connecting to SOCKS4 proxy {0}:{1} timed out': 'الاتصال بالوكيل SOCKS4 {0}: انتهت المهلة {1}',
  'SOCKS4 connection to {0}:{1} failed: {2}': 'اتصال SOCKS4 بـ {0}: فشل {1}: {2}',
  'Unsupported proxy type: {0}': 'نوع الوكيل غير المدعوم: {0}',
  'Could not resolve the download host in time': 'تعذر حل مضيف التنزيل في الوقت المناسب',
  'Connection stalled: TLS handshake timed out': 'توقف الاتصال: انتهت مهلة المصافحة TLS',
  'Connection stalled: proxy connection timed out': 'توقف الاتصال: انتهت مهلة اتصال الوكيل',
  'Proxy is enabled but no proxy host is configured':
    'تم تمكين الوكيل ولكن لم يتم تكوين أي مضيف وكيل',
  'Invalid proxy port: {0}': 'منفذ وكيل غير صالح: {0}',
  'Connection failed': 'فشل الاتصال',
  'Connection stalled: could not connect': 'توقف الاتصال: لا يمكن الاتصال',
  'Main process ended unexpectedly': 'انتهت العملية الرئيسية بشكل غير متوقع',
  'Choose different start and stop times and at least one day.':
    'اختر أوقات بدء وتوقف مختلفة ويومًا واحدًا على الأقل.',
  "That message's media is gone from Saved Messages.":
    'اختفت وسائط تلك الرسالة من الرسائل المحفوظة.',
  'Telegram credentials are missing.': 'بيانات اعتماد Telegram مفقودة.',
  'Enter the api_id from my.telegram.org.': 'أدخل api_id من my.telegram.org.',
  'Enter the api_hash from my.telegram.org.': 'أدخل api_hash من my.telegram.org.',
  'Enter your phone number.': 'أدخل رقم هاتفك.',
  'This build has no Telegram credentials — enter your own api_id/api_hash once and the QR works from the next launch.':
    'لا يحتوي هذا الإصدار على بيانات اعتماد Telegram - أدخل api_id/api_hash الخاص بك مرة واحدة وسيعمل QR من الإطلاق التالي.',
  'QR sign-in cancelled': 'تم إلغاء تسجيل الدخول إلى QR',
  'Start the sign-in again: the code was sent too long ago.':
    'ابدأ تسجيل الدخول مرة أخرى: تم إرسال الرمز منذ فترة طويلة جدًا.',
  'Start the sign-in again.': 'ابدأ تسجيل الدخول مرة أخرى.',
  'Sign in to Telegram first.': 'قم بتسجيل الدخول إلى Telegram أولاً.',
  "That message's media isn't downloadable.": 'وسائط تلك الرسالة غير قابلة للتنزيل.',
  'Timed out connecting to Telegram': 'انتهت مهلة الاتصال بـ Telegram'
}
