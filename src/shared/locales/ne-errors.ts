/** Nepali translations for the FDm desktop interface. */
export const nepaliErrors: Record<string, string> = {
  'Connection stalled: no response from server': 'जडान रोकियो: सर्भरबाट कुनै प्रतिक्रिया छैन',
  'Too many redirects for range request': 'दायरा अनुरोधको लागि धेरै रिडिरेक्टहरू',
  'Server sent a 206 without a usable Content-Range header':
    'सर्भरले प्रयोगयोग्य सामग्री-दायरा हेडर बिना 206 पठायो',
  'Server returned the wrong range: asked for byte {0}, got {1}':
    'सर्भरले गलत दायरा फिर्ता गर्यो: बाइट {0} माग्न, {1} पायो',
  'Server returned more than the requested range: through byte {0}, asked through {1}':
    'सर्भरले अनुरोध गरिएको दायरा भन्दा बढि फिर्ता गर्यो: बाइट {0} मार्फत, {1} मार्फत सोधियो',
  'Server sent more data than the requested range':
    'सर्भरले अनुरोध गरिएको दायरा भन्दा बढी डाटा पठायो',
  'Server returned {0} bytes for a {1}-byte range':
    'सर्भरले {1}-बाइट दायराको लागि {0} बाइटहरू फर्काइयो',
  'Unexpected response to a sample request (status {0})':
    'नमूना अनुरोधमा अप्रत्याशित प्रतिक्रिया (स्थिति {0})',
  'Sample request stalled': 'नमूना अनुरोध रोकियो',
  'Download file size does not match the expected size':
    'डाउनलोड फाइल आकार अपेक्षित आकारसँग मेल खाँदैन',
  'The file extension is too long': 'फाइल विस्तार धेरै लामो छ',
  'Could not find an unused file name for this download':
    'यो डाउनलोडको लागि प्रयोग नगरिएको फाइल नाम फेला पार्न सकिएन',
  'Not enough disk space: this download needs {0} but only {1} is free':
    'पर्याप्त डिस्क स्पेस छैन: यो डाउनलोडलाई {0} चाहिन्छ तर {1} मात्र निःशुल्क छ',
  'Invalid player link.': 'अमान्य खेलाडी लिङ्क।',
  'Choose an available YouTube format before starting.':
    'सुरु गर्नु अघि उपलब्ध YouTube ढाँचा छान्नुहोस्।',
  'The browser’s details for this download couldn’t be read.':
    'यस डाउनलोडको लागि ब्राउजरको विवरणहरू पढ्न सकिएन।',
  'Select at least one network': 'कम्तिमा एउटा नेटवर्क चयन गर्नुहोस्',
  'Add the torrent again to start downloading.': 'डाउनलोड सुरु गर्न फेरि टोरेन्ट थप्नुहोस्।',
  'Invalid torrent metadata': 'अवैध टोरेन्ट मेटाडेटा',
  'Add the NZB again to start downloading.': 'डाउनलोड सुरु गर्न फेरि NZB थप्नुहोस्।',
  'Set up a news server to download from Usenet.':
    'Usenet बाट डाउनलोड गर्न समाचार सर्भर सेटअप गर्नुहोस्।',
  'Only web downloads support replacing a link.':
    'केवल वेब डाउनलोडहरूले लिङ्क प्रतिस्थापन गर्न समर्थन गर्दछ।',
  'Add the YouTube video again to change its source.':
    'यसको स्रोत परिवर्तन गर्न YouTube भिडियो फेरि थप्नुहोस्।',
  'Open the media player again to change its source.':
    'यसको स्रोत परिवर्तन गर्न मिडिया प्लेयर फेरि खोल्नुहोस्।',
  'This download can’t resume. Start it again.':
    'यो डाउनलोड सुचारु हुन सक्दैन। फेरि सुरु गर्नुहोस्।',
  'Pause the download before replacing its link.':
    'यसको लिङ्क प्रतिस्थापन गर्नु अघि डाउनलोड रोक्नुहोस्।',
  'A new link for this download is being checked.': 'यो डाउनलोडको लागि नयाँ लिङ्क जाँच गरिँदै छ।',
  'That isn’t a link to a file': 'त्यो फाइलको लिङ्क होइन',
  'That link is to a different file: {0}, not {1}': 'त्यो लिङ्क फरक फाइलको हो: {0}, {1} होइन',
  'This server doesn’t support resuming downloads. Try another link to the same file.':
    'यो सर्भरले डाउनलोडहरू पुन: सुरु गर्न समर्थन गर्दैन। उही फाइलमा अर्को लिङ्क प्रयास गर्नुहोस्।',
  'That link is to a different file: its bytes don’t match what’s downloaded.':
    'त्यो लिङ्क फरक फाइलको हो: यसको बाइटहरू डाउनलोड गरिएका कुराहरूसँग मेल खाँदैन।',
  'FDm couldn’t check that link against what’s downloaded. Try again.':
    'FDm ले डाउनलोड गरिएका कुराहरू विरुद्ध त्यो लिङ्क जाँच गर्न सकेन। पुन: प्रयास गर्नुहोस्।',
  'The download changed while its new link was checked.':
    'यसको नयाँ लिङ्क जाँच गर्दा डाउनलोड परिवर्तन भयो।',
  'This download has no files to choose': 'यो डाउनलोडमा छनौट गर्न कुनै फाइलहरू छैनन्',
  'This download’s files can’t change now': 'यो डाउनलोडका फाइलहरू अहिले परिवर्तन गर्न सकिँदैन',
  'A file that’s already downloaded stays': 'पहिले नै डाउनलोड गरिएको फाइल रहन्छ',
  'Not a torrent download': 'टोरेन्ट डाउनलोड होइन',
  "That doesn't look like a tracker link": 'त्यो ट्र्याकर लिङ्क जस्तो देखिदैन',
  'Too many trackers (maximum 100)': 'धेरै ट्र्याकरहरू (अधिकतम 100)',
  'Cannot add trackers to a private torrent': 'निजी टोरेन्टमा ट्र्याकरहरू थप्न सकिँदैन',
  'This download’s trackers can’t change now':
    'यो डाउनलोडको ट्र्याकरहरू अहिले परिवर्तन गर्न सकिँदैन',
  'Download is incomplete — refusing to publish the file':
    'डाउनलोड अपूर्ण छ — फाइल प्रकाशित गर्न अस्वीकार गर्दै',
  'Unknown network {0}': 'अज्ञात नेटवर्क {0}',
  'The news server closed the connection': 'समाचार सर्भरले जडान बन्द गर्यो',
  'The connection was closed': 'जडान बन्द थियो',
  'The server isn’t a news server': 'सर्भर समाचार सर्भर होइन',
  'Connection stalled: the news server stopped answering':
    'जडान रोकियो: समाचार सर्भरले जवाफ दिन बन्द गर्यो',
  'No network is connected.': 'कुनै नेटवर्क जडान गरिएको छैन।',
  'Couldn’t find {0}. Check the address.': '{0} फेला पार्न सकिएन। ठेगाना जाँच गर्नुहोस्।',
  'Couldn’t reach {0} through the proxy set on {1}. ({2})':
    '{1} मा प्रोक्सी सेट मार्फत {0} पुग्न सकेन। ({2})',
  '{0} isn’t accepting connections on port {1}.': '{0} पोर्ट {1} मा जडानहरू स्वीकार गर्दैन।',
  '{0} didn’t answer on port {1}.': '{0} ले पोर्ट {1} मा जवाफ दिएन।',
  'The server didn’t accept the username or password.':
    'सर्भरले प्रयोगकर्ता नाम वा पासवर्ड स्वीकार गरेन।',
  'The server turned the connection away, often because every connection the account allows is in use. ({0})':
    'सर्भरले जडानलाई हटायो, प्रायः किनभने खाताले अनुमति दिने प्रत्येक जडान प्रयोगमा छ। ({0})',
  'This NZB lists no files to download': 'यो NZB डाउनलोड गर्नका लागि कुनै फाइलहरू सूचीबद्ध गर्दैन',
  'Server responded with status {0}': 'सर्भरले स्थिति {0} संग प्रतिक्रिया दियो',
  'The network is not connected': 'नेटवर्क जडान गरिएको छैन',
  '{0} on the news server, more than the download’s .par2 files can repair.':
    '{0} समाचार सर्भरमा, डाउनलोडको .par2 फाइलहरू भन्दा बढी मर्मत गर्न सकिन्छ।',
  'par2 couldn’t repair the download: {0}': 'par2 ले डाउनलोड मर्मत गर्न सकेन: {0}',
  'Enter the news server’s address': 'समाचार सर्भरको ठेगाना प्रविष्ट गर्नुहोस्',
  'A password can’t span lines': 'पासवर्डले रेखाहरू फैलाउन सक्दैन',
  'Set up the news server first': 'पहिले समाचार सर्भर सेट अप गर्नुहोस्',
  'Could not find an unused file name for "{0}" in {1}':
    '{1} मा "{0}" को लागि प्रयोग नगरिएको फाइल नाम फेला पार्न सकेन',
  'Too many redirects while checking the link': 'लिङ्क जाँच गर्दा धेरै रिडिरेक्टहरू',
  'Telegram closed this file early — resume to try again.':
    'Telegram यो फाइल चाँडै बन्द भयो — फेरि प्रयास गर्न पुनः सुरु गर्नुहोस्।',
  'This torrent’s files don’t match the ones checked':
    'यो टोरेन्टका फाइलहरू जाँच गरिएका फाइलहरूसँग मेल खाँदैनन्',
  'A file chosen for this torrent isn’t in it': 'यो टोरेन्टको लागि छानिएको फाइल यसमा छैन',
  'Choose at least one file to download': 'डाउनलोड गर्न कम्तिमा एउटा फाइल छान्नुहोस्',
  'This isn’t a torrent FDm can read': 'यो टोरेन्ट FDm पढ्न सक्ने होइन',
  'This magnet link isn’t valid': 'यो चुम्बक लिङ्क मान्य छैन',
  'Replaced by a newer link': 'नयाँ लिङ्क द्वारा प्रतिस्थापित',
  'FDm can’t safely remove this torrent’s files.':
    'FDm सुरक्षित रूपमा यो टोरेन्टका फाइलहरू हटाउन सक्दैन।',
  'A torrent folder is now a link. Manage its files in your file browser.':
    'टोरेन्ट फोल्डर अब एउटा लिङ्क हो। आफ्नो फाइल ब्राउजरमा यसको फाइलहरू प्रबन्ध गर्नुहोस्।',
  'A torrent file is now a folder. Manage it in your file browser.':
    'टोरेन्ट फाइल अब फोल्डर हो। यसलाई आफ्नो फाइल ब्राउजरमा व्यवस्थापन गर्नुहोस्।',
  'FDm can’t identify this torrent’s files for removal.':
    'FDm ले हटाउनका लागि यो टोरेन्टका फाइलहरू पहिचान गर्न सक्दैन।',
  'No network in use can reach this peer': 'प्रयोगमा रहेको कुनै पनि नेटवर्क यस साथीमा पुग्न सक्दैन',
  'Twin network cannot reach this peer': 'जुम्ल्याहा सञ्जाल यस साथीमा पुग्न सक्दैन',
  'FDm can’t identify this download’s files. Remove it from the list or manage its files in your file browser.':
    'FDm ले यो डाउनलोडका फाइलहरू पहिचान गर्न सक्दैन। यसलाई सूचीबाट हटाउनुहोस् वा तपाईंको फाइल ब्राउजरमा यसको फाइलहरू व्यवस्थापन गर्नुहोस्।',
  'This player did not provide a downloadable recording.':
    'यो प्लेयरले डाउनलोड गर्न मिल्ने रेकर्डिङ प्रदान गरेन।',
  'This player requires a finished, unprotected recording.':
    'यो प्लेयरलाई समाप्त, असुरक्षित रेकर्डिङ चाहिन्छ।',
  'This player did not offer a supported downloadable stream.':
    'यस प्लेयरले समर्थित डाउनलोड गर्न सकिने स्ट्रिम प्रस्ताव गरेन।',
  'The site interrupted the media download.': 'साइटले मिडिया डाउनलोडमा बाधा पुर्यायो।',
  'Enter a YouTube video URL.': 'एउटा YouTube भिडियो URL प्रविष्ट गर्नुहोस्।',
  'Live broadcasts can be downloaded after they end.':
    'प्रत्यक्ष प्रसारण समाप्त भएपछि डाउनलोड गर्न सकिन्छ।',
  'The YouTube helper is missing. Run npm run prepare:integration or reinstall FDm.':
    'YouTube सहायक हराइरहेको छ। एनपीएम रन तयार गर्नुहोस्: एकीकरण वा FDm पुन: स्थापना गर्नुहोस्।',
  'YouTube took too long to respond. Try again.':
    'YouTube प्रतिक्रिया दिन धेरै समय लाग्यो। पुन: प्रयास गर्नुहोस्।',
  'FDm could not create the {0} file.': 'FDm ले {0} फाइल सिर्जना गर्न सकेन।',
  'YouTube did not offer downloadable audio for this recording.':
    'YouTube ले यो रेकर्डिङको लागि डाउनलोड गर्न मिल्ने अडियो प्रस्ताव गर्दैन।',
  'This video quality is no longer available. Add the video again to choose another quality.':
    'यो भिडियो गुणस्तर अब उपलब्ध छैन। अर्को गुणस्तर छनौट गर्न भिडियो फेरि थप्नुहोस्।',
  'That download is no longer waiting.': 'त्यो डाउनलोड अब पर्खिरहेको छैन।',
  'socket() failed (errno {0})': 'सकेट() असफल (त्रुटि {0})',
  "Couldn't bind a socket to {0} (errno {1})": 'सकेटलाई {0} मा बाँध्न सकेन (त्रुटि {1})',
  "Couldn't resolve adapter {0} (Windows {1})": 'एडाप्टर समाधान गर्न सकिएन {0} (Windows {1})',
  'WSASocketW failed (WSA {0})': 'WSASocketW असफल भयो (WSA {0})',
  'SOCKET exceeds the signed int range of TCP.open':
    'SOCKET ले TCP.open को हस्ताक्षरित int दायरा नाघ्यो',
  "Couldn't bind a socket to {0} (WSA {1})": 'सकेटलाई {0} (WSA {1}) मा बाँध्न सकेन',
  'TCP.open failed ({0})': 'TCP.खोल्न असफल भयो ({0})',
  'No IPv4 loopback adapter': 'IPv4 लुपब्याक एडाप्टर छैन',
  'No adapter owns {0}': 'कुनै एडाप्टरको स्वामित्व छैन {0}',
  'Proxy connection closed unexpectedly': 'प्रोक्सी जडान अप्रत्याशित रूपमा बन्द भयो',
  'Proxy connection timed out while reading response':
    'प्रतिक्रिया पढ्दा प्रोक्सी जडानको समय सकियो',
  'Proxy connection closed while reading response headers':
    'प्रतिक्रिया हेडरहरू पढ्दा प्रोक्सी जडान बन्द भयो',
  'Proxy connection timed out while waiting for HTTP response':
    'HTTP प्रतिक्रियाको प्रतीक्षा गर्दा प्रोक्सी जडानको समय सकियो',
  'Connecting to proxy {0}:{1} timed out': 'प्रोक्सीमा जडान {0}:{1} समय सकियो',
  'TLS handshake to proxy {0}:{1} timed out': 'TLS प्रोक्सीमा ह्यान्डशेक {0}:{1} समय सकियो',
  'Proxy authentication required (HTTP 407) on {0}:{1}':
    '{0}:{1} मा प्रोक्सी प्रमाणीकरण आवश्यक छ (HTTP 407)',
  'Proxy CONNECT failed: {0}': 'Proxy CONNECT असफल भयो: {0}',
  'Connecting to SOCKS5 proxy {0}:{1} timed out': 'SOCKS5 प्रोक्सी {0}:{1} मा जडान गर्ने समय सकियो',
  'Invalid SOCKS5 version response ({0})': 'अमान्य SOCKS5 संस्करण प्रतिक्रिया ({0})',
  'SOCKS5 proxy rejected authentication methods': 'SOCKS5 प्रोक्सी अस्वीकृत प्रमाणीकरण विधिहरू',
  'SOCKS5 authentication failed on {0}:{1}': 'SOCKS5 प्रमाणीकरण {0}:{1} मा असफल भयो',
  'IPv6 addresses are not supported through SOCKS5 in this version':
    'IPv6 ठेगानाहरू यस संस्करणमा SOCKS5 मार्फत समर्थित छैनन्',
  'SOCKS5 connection to {0}:{1} failed: {2}': 'SOCKS5 जडान {0}:{1} असफल भयो: {2}',
  'Connecting to SOCKS4 proxy {0}:{1} timed out': 'SOCKS4 प्रोक्सी {0}:{1} मा जडान गर्ने समय सकियो',
  'SOCKS4 connection to {0}:{1} failed: {2}': 'SOCKS4 जडान {0}:{1} असफल भयो: {2}',
  'Unsupported proxy type: {0}': 'असमर्थित प्रोक्सी प्रकार: {0}',
  'Could not resolve the download host in time': 'डाउनलोड होस्टलाई समयमा समाधान गर्न सकिएन',
  'Connection stalled: TLS handshake timed out': 'जडान रोकियो: TLS ह्यान्डशेकको समय सकियो',
  'Connection stalled: proxy connection timed out': 'जडान रोकियो: प्रोक्सी जडानको समय सकियो',
  'Proxy is enabled but no proxy host is configured':
    'प्रोक्सी सक्षम गरिएको छ तर कुनै प्रोक्सी होस्ट कन्फिगर गरिएको छैन',
  'Invalid proxy port: {0}': 'अवैध प्रोक्सी पोर्ट: {0}',
  'Connection failed': 'जडान असफल भयो',
  'Connection stalled: could not connect': 'जडान रोकियो: जडान हुन सकेन',
  'Main process ended unexpectedly': 'मुख्य प्रक्रिया अप्रत्याशित रूपमा समाप्त भयो',
  'Choose different start and stop times and at least one day.':
    'फरक सुरु र बन्द समय र कम्तिमा एक दिन छनौट गर्नुहोस्।',
  "That message's media is gone from Saved Messages.":
    'त्यो सन्देशको मिडिया सुरक्षित सन्देशहरूबाट हटेको छ।',
  'Telegram credentials are missing.': 'Telegram प्रमाणहरू हराइरहेका छन्।',
  'Enter the api_id from my.telegram.org.': 'my.telegram.org बाट api_id प्रविष्ट गर्नुहोस्।',
  'Enter the api_hash from my.telegram.org.': 'my.telegram.org बाट api_hash प्रविष्ट गर्नुहोस्।',
  'Enter your phone number.': 'आफ्नो फोन नम्बर प्रविष्ट गर्नुहोस्।',
  'This build has no Telegram credentials — enter your own api_id/api_hash once and the QR works from the next launch.':
    'यो निर्माणमा कुनै Telegram प्रमाणहरू छैनन् — एक पटक आफ्नो api_id/api_hash प्रविष्ट गर्नुहोस् र QR ले अर्को सुरुवातबाट काम गर्दछ।',
  'QR sign-in cancelled': 'QR साइन-इन रद्द गरियो',
  'Start the sign-in again: the code was sent too long ago.':
    'फेरि साइन-इन सुरु गर्नुहोस्: कोड धेरै पहिले पठाइएको थियो।',
  'Start the sign-in again.': 'फेरि साइन-इन सुरु गर्नुहोस्।',
  'Sign in to Telegram first.': 'पहिले Telegram मा साइन इन गर्नुहोस्।',
  "That message's media isn't downloadable.": 'त्यो सन्देशको मिडिया डाउनलोड गर्न सकिँदैन।',
  'Timed out connecting to Telegram': 'Telegram मा जडान गर्ने समय सकियो'
}
