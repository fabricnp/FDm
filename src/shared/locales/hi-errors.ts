/** Hindi translations for the FDm desktop interface. */
export const hindiErrors: Record<string, string> = {
  'Connection stalled: no response from server': 'कनेक्शन ठप: सर्वर से कोई प्रतिक्रिया नहीं',
  'Too many redirects for range request': 'श्रेणी अनुरोध के लिए बहुत अधिक रीडायरेक्ट',
  'Server sent a 206 without a usable Content-Range header':
    'सर्वर ने प्रयोग योग्य कंटेंट-रेंज हेडर के बिना 206 भेजा',
  'Server returned the wrong range: asked for byte {0}, got {1}':
    'सर्वर ने गलत रेंज लौटाई: बाइट {0} मांगी, {1} मिला',
  'Server returned more than the requested range: through byte {0}, asked through {1}':
    'सर्वर ने अनुरोधित सीमा से अधिक लौटाया: बाइट {0} के माध्यम से, {1} के माध्यम से पूछा गया',
  'Server sent more data than the requested range': 'सर्वर ने अनुरोधित सीमा से अधिक डेटा भेजा',
  'Server returned {0} bytes for a {1}-byte range':
    'सर्वर ने {1}-बाइट श्रेणी के लिए {0} बाइट्स लौटाए',
  'Unexpected response to a sample request (status {0})':
    'नमूना अनुरोध पर अप्रत्याशित प्रतिक्रिया (स्थिति {0})',
  'Sample request stalled': 'नमूना अनुरोध रुका हुआ है',
  'Download file size does not match the expected size':
    'डाउनलोड फ़ाइल का आकार अपेक्षित आकार से मेल नहीं खाता',
  'The file extension is too long': 'फ़ाइल एक्सटेंशन बहुत लंबा है',
  'Could not find an unused file name for this download':
    'इस डाउनलोड के लिए अप्रयुक्त फ़ाइल नाम नहीं मिल सका',
  'Not enough disk space: this download needs {0} but only {1} is free':
    'पर्याप्त डिस्क स्थान नहीं: इस डाउनलोड के लिए {0} की आवश्यकता है लेकिन केवल {1} मुफ़्त है',
  'Invalid player link.': 'अमान्य प्लेयर लिंक.',
  'Choose an available YouTube format before starting.':
    'प्रारंभ करने से पहले उपलब्ध YouTube प्रारूप चुनें।',
  'The browser’s details for this download couldn’t be read.':
    'इस डाउनलोड के लिए ब्राउज़र का विवरण पढ़ा नहीं जा सका.',
  'Select at least one network': 'कम से कम एक नेटवर्क चुनें',
  'Add the torrent again to start downloading.':
    'डाउनलोडिंग शुरू करने के लिए टोरेंट को फिर से जोड़ें।',
  'Invalid torrent metadata': 'अमान्य टोरेंट मेटाडेटा',
  'Add the NZB again to start downloading.': 'डाउनलोडिंग शुरू करने के लिए NZB को फिर से जोड़ें।',
  'Set up a news server to download from Usenet.':
    'Usenet से डाउनलोड करने के लिए एक समाचार सर्वर सेट करें।',
  'Only web downloads support replacing a link.':
    'केवल वेब डाउनलोड ही किसी लिंक को बदलने का समर्थन करते हैं।',
  'Add the YouTube video again to change its source.':
    'इसका स्रोत बदलने के लिए YouTube वीडियो को फिर से जोड़ें।',
  'Open the media player again to change its source.':
    'इसका स्रोत बदलने के लिए मीडिया प्लेयर को फिर से खोलें।',
  'This download can’t resume. Start it again.':
    'यह डाउनलोड फिर से शुरू नहीं हो सकता. इसे फिर से शुरू करें.',
  'Pause the download before replacing its link.': 'इसके लिंक को बदलने से पहले डाउनलोड को रोकें।',
  'A new link for this download is being checked.':
    'इस डाउनलोड के लिए एक नए लिंक की जाँच की जा रही है।',
  'That isn’t a link to a file': 'वह किसी फ़ाइल का लिंक नहीं है',
  'That link is to a different file: {0}, not {1}': 'वह लिंक एक अलग फ़ाइल का है: {0}, {1} नहीं',
  'This server doesn’t support resuming downloads. Try another link to the same file.':
    'यह सर्वर डाउनलोड फिर से शुरू करने का समर्थन नहीं करता है. उसी फ़ाइल का दूसरा लिंक आज़माएँ.',
  'That link is to a different file: its bytes don’t match what’s downloaded.':
    'वह लिंक एक अलग फ़ाइल का है: इसके बाइट्स डाउनलोड की गई फ़ाइल से मेल नहीं खाते हैं।',
  'FDm couldn’t check that link against what’s downloaded. Try again.':
    'FDm डाउनलोड किए गए लिंक के विरुद्ध उस लिंक की जाँच नहीं कर सका। पुनः प्रयास करें।',
  'The download changed while its new link was checked.':
    'इसके नए लिंक की जाँच के दौरान डाउनलोड बदल गया।',
  'This download has no files to choose': 'इस डाउनलोड में चुनने के लिए कोई फ़ाइल नहीं है',
  'This download’s files can’t change now': 'इस डाउनलोड की फ़ाइलें अब नहीं बदल सकतीं',
  'A file that’s already downloaded stays': 'एक फ़ाइल जो पहले ही डाउनलोड हो चुकी है वह रहती है',
  'Not a torrent download': 'टोरेंट डाउनलोड नहीं',
  "That doesn't look like a tracker link": 'वह ट्रैकर लिंक जैसा नहीं दिखता',
  'Too many trackers (maximum 100)': 'बहुत सारे ट्रैकर (अधिकतम 100)',
  'Cannot add trackers to a private torrent': 'ट्रैकर्स को निजी टोरेंट में नहीं जोड़ा जा सकता',
  'This download’s trackers can’t change now': 'इस डाउनलोड के ट्रैकर अब नहीं बदल सकते',
  'Download is incomplete — refusing to publish the file':
    'डाउनलोड अधूरा है - फ़ाइल प्रकाशित करने से इनकार कर रहा है',
  'Unknown network {0}': 'अज्ञात नेटवर्क {0}',
  'The news server closed the connection': 'समाचार सर्वर ने कनेक्शन बंद कर दिया',
  'The connection was closed': 'कनेक्शन बंद था',
  'The server isn’t a news server': 'सर्वर एक समाचार सर्वर नहीं है',
  'Connection stalled: the news server stopped answering':
    'कनेक्शन ठप: समाचार सर्वर ने जवाब देना बंद कर दिया',
  'No network is connected.': 'कोई नेटवर्क कनेक्ट नहीं है.',
  'Couldn’t find {0}. Check the address.': '{0} नहीं मिल सका। पता जांचें.',
  'Couldn’t reach {0} through the proxy set on {1}. ({2})':
    '{1} पर प्रॉक्सी सेट के माध्यम से {0} तक नहीं पहुंच सका। ({2})',
  '{0} isn’t accepting connections on port {1}.':
    '{0} पोर्ट {1} पर कनेक्शन स्वीकार नहीं कर रहा है।',
  '{0} didn’t answer on port {1}.': '{0} ने पोर्ट {1} पर उत्तर नहीं दिया।',
  'The server didn’t accept the username or password.':
    'सर्वर ने उपयोगकर्ता नाम या पासवर्ड स्वीकार नहीं किया.',
  'The server turned the connection away, often because every connection the account allows is in use. ({0})':
    'सर्वर ने कनेक्शन को अक्सर बंद कर दिया, क्योंकि खाता जिस भी कनेक्शन की अनुमति देता है वह उपयोग में है। ({0})',
  'This NZB lists no files to download':
    'यह NZB डाउनलोड करने के लिए कोई फ़ाइल सूचीबद्ध नहीं करता है',
  'Server responded with status {0}': 'सर्वर ने स्थिति {0} के साथ प्रतिक्रिया दी',
  'The network is not connected': 'नेटवर्क कनेक्ट नहीं है',
  '{0} on the news server, more than the download’s .par2 files can repair.':
    'समाचार सर्वर पर {0}, डाउनलोड से अधिक .par2 फ़ाइलों की मरम्मत की जा सकती है।',
  'par2 couldn’t repair the download: {0}': 'Par2 डाउनलोड को सुधार नहीं सका: {0}',
  'Enter the news server’s address': 'समाचार सर्वर का पता दर्ज करें',
  'A password can’t span lines': 'एक पासवर्ड लाइनों का विस्तार नहीं कर सकता',
  'Set up the news server first': 'सबसे पहले समाचार सर्वर सेट करें',
  'Could not find an unused file name for "{0}" in {1}':
    '{1} में "{0}" के लिए अप्रयुक्त फ़ाइल नाम नहीं मिल सका',
  'Too many redirects while checking the link': 'लिंक की जाँच करते समय बहुत अधिक रीडायरेक्ट',
  'Telegram closed this file early — resume to try again.':
    'Telegram ने इस फ़ाइल को जल्दी बंद कर दिया - पुनः प्रयास करने के लिए फिर से शुरू करें।',
  'This torrent’s files don’t match the ones checked':
    'इस टोरेंट की फ़ाइलें जाँची गई फ़ाइलों से मेल नहीं खातीं',
  'A file chosen for this torrent isn’t in it': 'इस टोरेंट के लिए चुनी गई फ़ाइल इसमें नहीं है',
  'Choose at least one file to download': 'डाउनलोड करने के लिए कम से कम एक फ़ाइल चुनें',
  'This isn’t a torrent FDm can read': 'यह कोई टोरेंट नहीं है जिसे FDm पढ़ सकता है',
  'This magnet link isn’t valid': 'यह चुंबक लिंक मान्य नहीं है',
  'Replaced by a newer link': 'एक नये लिंक द्वारा प्रतिस्थापित',
  'FDm can’t safely remove this torrent’s files.':
    'FDm इस टोरेंट की फ़ाइलों को सुरक्षित रूप से नहीं हटा सकता।',
  'A torrent folder is now a link. Manage its files in your file browser.':
    'एक टोरेंट फ़ोल्डर अब एक लिंक है। अपने फ़ाइल ब्राउज़र में इसकी फ़ाइलें प्रबंधित करें।',
  'A torrent file is now a folder. Manage it in your file browser.':
    'टोरेंट फ़ाइल अब एक फ़ोल्डर है. इसे अपने फ़ाइल ब्राउज़र में प्रबंधित करें.',
  'FDm can’t identify this torrent’s files for removal.':
    'FDm हटाने के लिए इस टोरेंट की फ़ाइलों की पहचान नहीं कर सकता।',
  'No network in use can reach this peer':
    'उपयोग में आने वाला कोई भी नेटवर्क इस सहकर्मी तक नहीं पहुंच सकता',
  'Twin network cannot reach this peer': 'ट्विन नेटवर्क इस सहकर्मी तक नहीं पहुंच सकता',
  'FDm can’t identify this download’s files. Remove it from the list or manage its files in your file browser.':
    'FDm इस डाउनलोड की फ़ाइलों की पहचान नहीं कर सकता। इसे सूची से हटाएं या अपने फ़ाइल ब्राउज़र में इसकी फ़ाइलें प्रबंधित करें।',
  'This player did not provide a downloadable recording.':
    'इस प्लेयर ने डाउनलोड करने योग्य रिकॉर्डिंग प्रदान नहीं की.',
  'This player requires a finished, unprotected recording.':
    'इस प्लेयर को एक पूर्ण, असुरक्षित रिकॉर्डिंग की आवश्यकता है।',
  'This player did not offer a supported downloadable stream.':
    'यह प्लेयर समर्थित डाउनलोड करने योग्य स्ट्रीम की पेशकश नहीं करता है।',
  'The site interrupted the media download.': 'साइट ने मीडिया डाउनलोड को बाधित कर दिया।',
  'Enter a YouTube video URL.': 'एक YouTube वीडियो URL दर्ज करें.',
  'Live broadcasts can be downloaded after they end.':
    'लाइव प्रसारण समाप्त होने के बाद डाउनलोड किया जा सकता है।',
  'The YouTube helper is missing. Run npm run prepare:integration or reinstall FDm.':
    'YouTube सहायक गायब है। एनपीएम रन प्रिपेयर: इंटीग्रेशन चलाएँ या FDm पुनः इंस्टॉल करें।',
  'YouTube took too long to respond. Try again.':
    'YouTube ने प्रतिक्रिया देने में बहुत लंबा समय लिया। पुनः प्रयास करें।',
  'FDm could not create the {0} file.': 'FDm, {0} फ़ाइल नहीं बना सका।',
  'YouTube did not offer downloadable audio for this recording.':
    'YouTube ने इस रिकॉर्डिंग के लिए डाउनलोड करने योग्य ऑडियो की पेशकश नहीं की।',
  'This video quality is no longer available. Add the video again to choose another quality.':
    'यह वीडियो गुणवत्ता अब उपलब्ध नहीं है. अन्य गुणवत्ता चुनने के लिए वीडियो को दोबारा जोड़ें।',
  'That download is no longer waiting.': 'वह डाउनलोड अब प्रतीक्षा नहीं कर रहा है.',
  'socket() failed (errno {0})': 'सॉकेट() विफल (त्रुटि {0})',
  "Couldn't bind a socket to {0} (errno {1})": 'सॉकेट को {0} से नहीं जोड़ा जा सका (त्रुटि {1})',
  "Couldn't resolve adapter {0} (Windows {1})":
    'एडाप्टर {0} (Windows {1}) का समाधान नहीं किया जा सका',
  'WSASocketW failed (WSA {0})': 'WSASocketW विफल (WSA {0})',
  'SOCKET exceeds the signed int range of TCP.open':
    'SOCKET TCP.open की हस्ताक्षरित int सीमा से अधिक है',
  "Couldn't bind a socket to {0} (WSA {1})": 'सॉकेट को {0} (WSA {1}) से नहीं जोड़ा जा सका',
  'TCP.open failed ({0})': 'TCP.ओपन विफल ({0})',
  'No IPv4 loopback adapter': 'कोई IPv4 लूपबैक एडाप्टर नहीं',
  'No adapter owns {0}': 'कोई एडाप्टर {0} का स्वामी नहीं है',
  'Proxy connection closed unexpectedly': 'प्रॉक्सी कनेक्शन अप्रत्याशित रूप से बंद हो गया',
  'Proxy connection timed out while reading response':
    'प्रतिक्रिया पढ़ते समय प्रॉक्सी कनेक्शन का समय समाप्त हो गया',
  'Proxy connection closed while reading response headers':
    'प्रतिक्रिया शीर्षलेख पढ़ते समय प्रॉक्सी कनेक्शन बंद हो गया',
  'Proxy connection timed out while waiting for HTTP response':
    'HTTP प्रतिक्रिया की प्रतीक्षा करते समय प्रॉक्सी कनेक्शन का समय समाप्त हो गया',
  'Connecting to proxy {0}:{1} timed out': 'प्रॉक्सी {0}:{1} से कनेक्ट करने का समय समाप्त हो गया',
  'TLS handshake to proxy {0}:{1} timed out':
    'TLS प्रॉक्सी से हैंडशेक {0}:{1} का समय समाप्त हो गया',
  'Proxy authentication required (HTTP 407) on {0}:{1}':
    '{0}:{1} पर प्रॉक्सी प्रमाणीकरण आवश्यक है (HTTP 407)',
  'Proxy CONNECT failed: {0}': 'प्रॉक्सी कनेक्ट विफल: {0}',
  'Connecting to SOCKS5 proxy {0}:{1} timed out':
    'SOCKS5 प्रॉक्सी {0}:{1} से कनेक्ट करने का समय समाप्त हो गया',
  'Invalid SOCKS5 version response ({0})': 'अमान्य SOCKS5 संस्करण प्रतिक्रिया ({0})',
  'SOCKS5 proxy rejected authentication methods':
    'SOCKS5 प्रॉक्सी ने प्रमाणीकरण विधियों को अस्वीकार कर दिया',
  'SOCKS5 authentication failed on {0}:{1}': '{0} पर SOCKS5 प्रमाणीकरण विफल:{1}',
  'IPv6 addresses are not supported through SOCKS5 in this version':
    'इस संस्करण में IPv6 पते SOCKS5 के माध्यम से समर्थित नहीं हैं',
  'SOCKS5 connection to {0}:{1} failed: {2}': 'SOCKS5 से {0}:{1} कनेक्शन विफल: {2}',
  'Connecting to SOCKS4 proxy {0}:{1} timed out':
    'SOCKS4 प्रॉक्सी {0}:{1} से कनेक्ट करने का समय समाप्त हो गया',
  'SOCKS4 connection to {0}:{1} failed: {2}': 'SOCKS4 से {0}:{1} कनेक्शन विफल: {2}',
  'Unsupported proxy type: {0}': 'असमर्थित प्रॉक्सी प्रकार: {0}',
  'Could not resolve the download host in time': 'डाउनलोड होस्ट का समय पर समाधान नहीं किया जा सका',
  'Connection stalled: TLS handshake timed out': 'कनेक्शन ठप: TLS हैंडशेक का समय समाप्त',
  'Connection stalled: proxy connection timed out':
    'कनेक्शन रुका हुआ: प्रॉक्सी कनेक्शन का समय समाप्त हो गया',
  'Proxy is enabled but no proxy host is configured':
    'प्रॉक्सी सक्षम है लेकिन कोई प्रॉक्सी होस्ट कॉन्फ़िगर नहीं किया गया है',
  'Invalid proxy port: {0}': 'अमान्य प्रॉक्सी पोर्ट: {0}',
  'Connection failed': 'कनेक्शन विफल',
  'Connection stalled: could not connect': 'कनेक्शन ठप: कनेक्ट नहीं हो सका',
  'Main process ended unexpectedly': 'मुख्य प्रक्रिया अप्रत्याशित रूप से समाप्त हो गई',
  'Choose different start and stop times and at least one day.':
    'प्रारंभ और समाप्ति का अलग-अलग समय और कम से कम एक दिन चुनें।',
  "That message's media is gone from Saved Messages.":
    'उस संदेश का मीडिया सहेजे गए संदेशों से चला गया है।',
  'Telegram credentials are missing.': 'Telegram क्रेडेंशियल गायब हैं।',
  'Enter the api_id from my.telegram.org.': 'My.telegram.org से api_id दर्ज करें।',
  'Enter the api_hash from my.telegram.org.': 'My.telegram.org से api_hash दर्ज करें।',
  'Enter your phone number.': 'अपना फ़ोन नंबर दर्ज करें.',
  'This build has no Telegram credentials — enter your own api_id/api_hash once and the QR works from the next launch.':
    'इस बिल्ड में कोई Telegram क्रेडेंशियल नहीं है - एक बार अपना स्वयं का api_id/api_hash दर्ज करें और QR अगले लॉन्च से काम करता है।',
  'QR sign-in cancelled': 'QR साइन-इन रद्द कर दिया गया',
  'Start the sign-in again: the code was sent too long ago.':
    'साइन-इन फिर से प्रारंभ करें: कोड बहुत पहले भेजा गया था।',
  'Start the sign-in again.': 'साइन-इन फिर से प्रारंभ करें.',
  'Sign in to Telegram first.': 'सबसे पहले Telegram में साइन इन करें।',
  "That message's media isn't downloadable.": 'उस संदेश का मीडिया डाउनलोड करने योग्य नहीं है.',
  'Timed out connecting to Telegram': 'Telegram से कनेक्ट करने का समय समाप्त हो गया'
}
