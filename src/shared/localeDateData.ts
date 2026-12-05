/** Calendar names and duration units for runtimes without the selected Intl locale. */
export const localeDateData: Record<
  string,
  {
    months: string[]
    weekdays: string[]
    next: string
    previous: string
    units: Record<string, string>
  }
> = {
  sq: {
    months: [
      'janar',
      'shkurt',
      'mars',
      'prill',
      'maj',
      'qershor',
      'korrik',
      'gusht',
      'shtator',
      'tetor',
      'Nëntor',
      'dhjetor'
    ],
    weekdays: ['të dielën', 'e hënë', 'e martë', 'e mërkurë', 'e enjte', 'e premte', 'e shtunë'],
    next: 'Shkoni në muajin tjetër',
    previous: 'Shkoni në muajin e kaluar',
    units: {
      second: 'e dyta',
      minute: 'minutë',
      hour: 'orë'
    }
  },
  hy: {
    months: [
      'հունվար',
      'փետրվար',
      'մարտ',
      'ապրիլ',
      'մայիս',
      'հունիս',
      'հուլիս',
      'օգոստոս',
      'սեպտեմբեր',
      'հոկտեմբեր',
      'նոյեմբեր',
      'դեկտեմբեր'
    ],
    weekdays: [
      'Կիրակի',
      'Երկուշաբթի',
      'Երեքշաբթի',
      'չորեքշաբթի',
      'հինգշաբթի',
      'Ուրբաթ',
      'շաբաթ օրը'
    ],
    next: 'Գնացեք հաջորդ ամիս',
    previous: 'Գնացեք նախորդ ամիս',
    units: {
      second: 'երկրորդ',
      minute: 'րոպե',
      hour: 'ժամ'
    }
  },
  ms: {
    months: [
      'Januari',
      'Februari',
      'Mac',
      'April',
      'Mei',
      'Jun',
      'Julai',
      'Ogos',
      'September',
      'Oktober',
      'November',
      'Disember'
    ],
    weekdays: ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'],
    next: 'Pergi ke bulan seterusnya',
    previous: 'Pergi ke bulan sebelumnya',
    units: {
      second: 'kedua',
      minute: 'minit',
      hour: 'jam'
    }
  },
  bs: {
    months: [
      'januara',
      'februar',
      'mart',
      'april',
      'maja',
      'juna',
      'jula',
      'avgust',
      'septembra',
      'oktobar',
      'novembar',
      'decembar'
    ],
    weekdays: ['Nedjelja', 'ponedjeljak', 'utorak', 'srijeda', 'četvrtak', 'petak', 'Subota'],
    next: 'Idi na sljedeći mjesec',
    previous: 'Idi na prethodni mjesec',
    units: {
      second: 'drugo',
      minute: 'minuta',
      hour: 'sat'
    }
  },
  my: {
    months: [
      'ဇန်နဝါရီလ',
      'ဖေဖော်ဝါရီလ',
      'မတ်လ',
      'ဧပြီလ',
      'မေ',
      'ဇွန်လ',
      'ဇူလိုင်လ',
      'သြဂုတ်လ',
      'စက်တင်ဘာလ',
      'အောက်တိုဘာလ',
      'နိုဝင်ဘာလ',
      'ဒီဇင်ဘာ'
    ],
    weekdays: [
      'တနင်္ဂနွေ',
      'တနင်္လာနေ့',
      'အင်္ဂါ',
      'ဗုဒ္ဓဟူးနေ့',
      'ကြာသပတေးနေ့',
      'သောကြာ',
      'စနေနေ့'
    ],
    next: 'နောက်လကို သွားပါ။',
    previous: 'အရင်လကို သွားပါ။',
    units: {
      second: 'စက္ကန့်',
      minute: 'မိနစ်',
      hour: 'နာရီ'
    }
  },
  ca: {
    months: [
      'gener',
      'febrer',
      'març',
      'Abril',
      'maig',
      'juny',
      'juliol',
      'Agost',
      'setembre',
      'Octubre',
      'novembre',
      'desembre'
    ],
    weekdays: ['diumenge', 'dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte'],
    next: 'Anar al mes següent',
    previous: 'Anar al mes anterior',
    units: {
      second: 'segon',
      minute: 'minut',
      hour: 'hora'
    }
  },
  cs: {
    months: [
      'ledna',
      'února',
      'března',
      'dubna',
      'května',
      'června',
      'července',
      'srpna',
      'září',
      'října',
      'listopadu',
      'prosince'
    ],
    weekdays: ['neděle', 'pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota'],
    next: 'Přejít na další měsíc',
    previous: 'Přejít na předchozí měsíc',
    units: {
      second: 'za druhé',
      minute: 'minuta',
      hour: 'hodina'
    }
  },
  et: {
    months: [
      'jaanuaril',
      'veebruar',
      'märtsil',
      'aprill',
      'mai',
      'juunini',
      'juulil',
      'augustil',
      'septembril',
      'oktoober',
      'novembril',
      'detsembril'
    ],
    weekdays: [
      'pühapäev',
      'esmaspäev',
      'teisipäeval',
      'kolmapäeval',
      'neljapäeval',
      'reedel',
      'laupäeval'
    ],
    next: 'Mine järgmise kuu juurde',
    previous: 'Mine eelmisele kuule',
    units: {
      second: 'teiseks',
      minute: 'minut',
      hour: 'tund'
    }
  },
  da: {
    months: [
      'januar',
      'februar',
      'marts',
      'april',
      'maj',
      'juni',
      'juli',
      'august',
      'september',
      'oktober',
      'november',
      'december'
    ],
    weekdays: ['søndag', 'mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag'],
    next: 'Gå til næste måned',
    previous: 'Gå til den foregående måned',
    units: {
      second: 'sekund',
      minute: 'minut',
      hour: 'time'
    }
  },
  fr: {
    months: [
      'janvier',
      'Février',
      'Mars',
      'avril',
      'mai',
      'juin',
      'juillet',
      'août',
      'septembre',
      'octobre',
      'novembre',
      'décembre'
    ],
    weekdays: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
    next: 'Aller au mois prochain',
    previous: 'Aller au mois précédent',
    units: {
      second: 'deuxième',
      minute: 'minute',
      hour: 'heure'
    }
  },
  it: {
    months: [
      'Gennaio',
      'Febbraio',
      'Marzo',
      'aprile',
      'Maggio',
      'Giugno',
      'Luglio',
      'Agosto',
      'Settembre',
      'Ottobre',
      'Novembre',
      'Dicembre'
    ],
    weekdays: ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'],
    next: 'Vai al mese successivo',
    previous: 'Vai al mese precedente',
    units: {
      second: 'secondo',
      minute: 'minuto',
      hour: 'ora'
    }
  },
  ru: {
    months: [
      'январь',
      'февраль',
      'март',
      'апрель',
      'май',
      'июнь',
      'июль',
      'август',
      'сентябрь',
      'Октябрь',
      'ноябрь',
      'декабрь'
    ],
    weekdays: ['воскресенье', 'понедельник', 'вторник', 'среда', 'Четверг', 'пятница', 'Суббота'],
    next: 'Перейти к следующему месяцу',
    previous: 'Перейти к предыдущему месяцу',
    units: {
      second: 'второй',
      minute: 'минута',
      hour: 'час'
    }
  },
  uk: {
    months: [
      'січня',
      'Лютий',
      'березень',
      'квітень',
      'травня',
      'червень',
      'липень',
      'Серпень',
      'вересень',
      'жовтень',
      'Листопад',
      'грудень'
    ],
    weekdays: ['неділя', 'понеділок', 'вівторок', 'Середа', 'четвер', "П'ятниця", 'Субота'],
    next: 'Перейти до наступного місяця',
    previous: 'Перейти до попереднього місяця',
    units: {
      second: 'другий',
      minute: 'хвилина',
      hour: 'година'
    }
  },
  'pt-BR': {
    months: [
      'Janeiro',
      'Fevereiro',
      'Março',
      'abril',
      'Maio',
      'Junho',
      'Julho',
      'Agosto',
      'Setembro',
      'Outubro',
      'Novembro',
      'Dezembro'
    ],
    weekdays: [
      'Domingo',
      'Segunda-feira',
      'Terça-feira',
      'Quarta-feira',
      'Quinta-feira',
      'Sexta-feira',
      'Sábado'
    ],
    next: 'Ir para o próximo mês',
    previous: 'Ir para o mês anterior',
    units: {
      second: 'segundo',
      minute: 'minuto',
      hour: 'hora'
    }
  },
  pt: {
    months: [
      'Janeiro',
      'Fevereiro',
      'Março',
      'abril',
      'Maio',
      'Junho',
      'Julho',
      'Agosto',
      'Setembro',
      'Outubro',
      'Novembro',
      'Dezembro'
    ],
    weekdays: [
      'Domingo',
      'Segunda-feira',
      'Terça-feira',
      'Quarta-feira',
      'Quinta-feira',
      'Sexta-feira',
      'Sábado'
    ],
    next: 'Ir para o próximo mês',
    previous: 'Ir para o mês anterior',
    units: {
      second: 'segundo',
      minute: 'minuto',
      hour: 'hora'
    }
  },
  sv: {
    months: [
      'januari',
      'februari',
      'mars',
      'april',
      'maj',
      'juni',
      'juli',
      'augusti',
      'september',
      'oktober',
      'november',
      'december'
    ],
    weekdays: ['söndag', 'måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag'],
    next: 'Gå till nästa månad',
    previous: 'Gå till föregående månad',
    units: {
      second: 'andra',
      minute: 'minut',
      hour: 'timme'
    }
  },
  nl: {
    months: [
      'Januari',
      'Februari',
      'Maart',
      'april',
      'Mei',
      'Juni',
      'Juli',
      'Augustus',
      'September',
      'Oktober',
      'November',
      'December'
    ],
    weekdays: ['Zondag', 'Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag'],
    next: 'Ga naar de volgende maand',
    previous: 'Ga naar de vorige maand',
    units: {
      second: 'tweede',
      minute: 'minuut',
      hour: 'uur'
    }
  },
  nb: {
    months: [
      'januar',
      'februar',
      'mars',
      'april',
      'mai',
      'juni',
      'juli',
      'august',
      'september',
      'oktober',
      'november',
      'desember'
    ],
    weekdays: ['søndag', 'mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag'],
    next: 'Gå til neste måned',
    previous: 'Gå til forrige måned',
    units: {
      second: 'sekund',
      minute: 'minutt',
      hour: 'time'
    }
  },
  fi: {
    months: [
      'tammikuuta',
      'helmikuuta',
      'maaliskuuta',
      'huhtikuuta',
      'toukokuuta',
      'kesäkuuta',
      'heinäkuuta',
      'elokuuta',
      'syyskuuta',
      'lokakuuta',
      'marraskuuta',
      'joulukuuta'
    ],
    weekdays: [
      'sunnuntai',
      'maanantai',
      'Tiistai',
      'keskiviikkona',
      'Torstai',
      'Perjantai',
      'lauantai'
    ],
    next: 'Siirry seuraavaan kuukauteen',
    previous: 'Siirry edelliseen kuukauteen',
    units: {
      second: 'toinen',
      minute: 'minuutti',
      hour: 'tunti'
    }
  },
  el: {
    months: [
      'Ιανουάριος',
      'Φεβρουάριος',
      'Μάρτιος',
      'Απρίλιος',
      'Μάιος',
      'Ιούνιος',
      'Ιούλιος',
      'Αύγουστος',
      'Σεπτέμβριος',
      'Οκτώβριος',
      'Νοέμβριος',
      'Δεκέμβριος'
    ],
    weekdays: ['Κυριακή', 'Δευτέρα', 'Τρίτη', 'Τετάρτη', 'Πέμπτη', 'Παρασκευή', 'Σάββατο'],
    next: 'Πήγαινε στον επόμενο μήνα',
    previous: 'Μετάβαση στον προηγούμενο μήνα',
    units: {
      second: 'δεύτερο',
      minute: 'λεπτό',
      hour: 'ώρα'
    }
  },
  id: {
    months: [
      'Januari',
      'Februari',
      'bulan Maret',
      'April',
      'Mei',
      'Juni',
      'Juli',
      'Agustus',
      'September',
      'Oktober',
      'November',
      'Desember'
    ],
    weekdays: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
    next: 'Pergi ke bulan depan',
    previous: 'Pergi ke bulan sebelumnya',
    units: {
      second: 'kedua',
      minute: 'menit',
      hour: 'jam'
    }
  },
  tr: {
    months: [
      'Ocak',
      'Şubat',
      'Mart',
      'Nisan',
      'Mayıs',
      'Haziran',
      'Temmuz',
      'Ağustos',
      'Eylül',
      'Ekim',
      'Kasım',
      'Aralık'
    ],
    weekdays: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'perşembe', 'Cuma', 'Cumartesi'],
    next: 'Sonraki aya git',
    previous: 'Önceki aya git',
    units: {
      second: 'ikinci',
      minute: 'dakika',
      hour: 'saat'
    }
  },
  ko: {
    months: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
    weekdays: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'],
    next: '다음 달로 이동',
    previous: '이전 달로 이동',
    units: {
      second: '둘째',
      minute: '분',
      hour: '시간'
    }
  },
  vi: {
    months: [
      'tháng Giêng',
      'tháng hai',
      'tháng ba',
      'tháng tư',
      'tháng 5',
      'tháng sáu',
      'tháng bảy',
      'tháng Tám',
      'tháng chín',
      'tháng mười',
      'tháng mười một',
      'tháng mười hai'
    ],
    weekdays: ['chủ nhật', 'thứ hai', 'thứ ba', 'thứ tư', 'thứ năm', 'thứ sáu', 'thứ bảy'],
    next: 'Chuyển sang tháng tiếp theo',
    previous: 'Chuyển về tháng trước',
    units: {
      second: 'thứ hai',
      minute: 'phút',
      hour: 'giờ'
    }
  },
  bn: {
    months: [
      'জানুয়ারি',
      'ফেব্রুয়ারি',
      'মার্চ',
      'এপ্রিল',
      'মে',
      'জুন',
      'জুলাই',
      'আগস্ট',
      'সেপ্টেম্বর',
      'অক্টোবর',
      'নভেম্বর',
      'ডিসেম্বর'
    ],
    weekdays: ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'],
    next: 'পরের মাসে যান',
    previous: 'আগের মাসে যান',
    units: {
      second: 'দ্বিতীয়',
      minute: 'মিনিট',
      hour: 'ঘন্টা'
    }
  },
  ta: {
    months: [
      'ஜனவரி',
      'பிப்ரவரி',
      'மார்ச்',
      'ஏப்ரல்',
      'மே',
      'ஜூன்',
      'ஜூலை',
      'ஆகஸ்ட்',
      'செப்டம்பர்',
      'அக்டோபர்',
      'நவம்பர்',
      'டிசம்பர்'
    ],
    weekdays: [
      'ஞாயிறு',
      'திங்கட்கிழமை',
      'செவ்வாய்',
      'புதன்',
      'வியாழன்',
      'வெள்ளிக்கிழமை',
      'சனிக்கிழமை'
    ],
    next: 'அடுத்த மாதம் செல்லுங்கள்',
    previous: 'முந்தைய மாதத்திற்குச் செல்லவும்',
    units: {
      second: 'இரண்டாவது',
      minute: 'நிமிடம்',
      hour: 'மணி'
    }
  },
  th: {
    months: [
      'มกราคม',
      'กุมภาพันธ์',
      'มีนาคม',
      'เมษายน',
      'พฤษภาคม',
      'มิถุนายน',
      'กรกฎาคม',
      'สิงหาคม',
      'กันยายน',
      'ตุลาคม',
      'พฤศจิกายน',
      'ธันวาคม'
    ],
    weekdays: [
      'วันอาทิตย์',
      'วันจันทร์',
      'วันอังคาร',
      'วันพุธ',
      'วันพฤหัสบดี',
      'วันศุกร์',
      'วันเสาร์'
    ],
    next: 'ไปเดือนหน้าครับ',
    previous: 'ไปที่เดือนก่อนหน้า',
    units: {
      second: 'ประการที่สอง',
      minute: 'นาที',
      hour: 'ชั่วโมง'
    }
  },
  te: {
    months: [
      'జనవరి',
      'ఫిబ్రవరి',
      'మార్చి',
      'ఏప్రిల్',
      'మే',
      'జూన్',
      'జూలై',
      'ఆగస్టు',
      'సెప్టెంబర్',
      'అక్టోబర్',
      'నవంబర్',
      'డిసెంబర్'
    ],
    weekdays: ['ఆదివారం', 'సోమవారం', 'మంగళవారం', 'బుధవారం', 'గురువారం', 'శుక్రవారం', 'శనివారం'],
    next: 'వచ్చే నెలకు వెళ్లండి',
    previous: 'మునుపటి నెలకు వెళ్లండి',
    units: {
      second: 'రెండవది',
      minute: 'నిమిషం',
      hour: 'గంట'
    }
  },
  ur: {
    months: [
      'جنوری',
      'فروری',
      'مارچ',
      'اپریل',
      'مئی',
      'جون',
      'جولائی',
      'اگست',
      'ستمبر',
      'اکتوبر',
      'نومبر',
      'دسمبر'
    ],
    weekdays: ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'],
    next: 'اگلے مہینے پر جائیں۔',
    previous: 'پچھلے مہینے پر جائیں۔',
    units: {
      second: 'دوسرا',
      minute: 'منٹ',
      hour: 'گھنٹہ'
    }
  },
  fa: {
    months: [
      'ژانویه',
      'فوریه',
      'مارس',
      'آوریل',
      'می',
      'ژوئن',
      'جولای',
      'اوت',
      'سپتامبر',
      'اکتبر',
      'نوامبر',
      'دسامبر'
    ],
    weekdays: ['یکشنبه', 'دوشنبه', 'سه شنبه', 'چهارشنبه', 'پنج شنبه', 'جمعه', 'شنبه'],
    next: 'برو به ماه بعد',
    previous: 'برو به ماه قبل',
    units: {
      second: 'دوم',
      minute: 'دقیقه',
      hour: 'ساعت'
    }
  },
  he: {
    months: [
      'ינואר',
      'פברואר',
      'מרץ',
      'אפריל',
      'מאי',
      'יוני',
      'יולי',
      'אוגוסט',
      'ספטמבר',
      'אוקטובר',
      'נובמבר',
      'דצמבר'
    ],
    weekdays: ['יום ראשון', 'יום שני', 'יום שלישי', 'יום רביעי', 'יום חמישי', 'יום שישי', 'שבת'],
    next: 'לך לחודש הבא',
    previous: 'עבור לחודש הקודם',
    units: {
      second: 'השני',
      minute: 'דקה',
      hour: 'שעה'
    }
  },
  ro: {
    months: [
      'ianuarie',
      'februarie',
      'martie',
      'aprilie',
      'mai',
      'iunie',
      'iulie',
      'august',
      'septembrie',
      'octombrie',
      'noiembrie',
      'decembrie'
    ],
    weekdays: ['duminica', 'luni', 'marți', 'miercuri', 'joi', 'vineri', 'Sambata'],
    next: 'Treci la luna următoare',
    previous: 'Treci la luna precedentă',
    units: {
      second: 'al doilea',
      minute: 'minut',
      hour: 'oră'
    }
  },
  bg: {
    months: [
      'януари',
      'февруари',
      'март',
      'април',
      'май',
      'юни',
      'юли',
      'август',
      'септември',
      'октомври',
      'ноември',
      'декември'
    ],
    weekdays: ['неделя', 'понеделник', 'вторник', 'сряда', 'четвъртък', 'петък', 'Събота'],
    next: 'Преминете към следващия месец',
    previous: 'Отидете на предишния месец',
    units: {
      second: 'второ',
      minute: 'минута',
      hour: 'час'
    }
  },
  hu: {
    months: [
      'január',
      'február',
      'március',
      'április',
      'május',
      'június',
      'július',
      'augusztus',
      'szeptember',
      'október',
      'november',
      'december'
    ],
    weekdays: ['vasárnap', 'hétfő', 'kedd', 'szerda', 'csütörtök', 'péntek', 'szombat'],
    next: 'Ugrás a következő hónapra',
    previous: 'Ugrás az előző hónapra',
    units: {
      second: 'második',
      minute: 'perc',
      hour: 'óra'
    }
  },
  hr: {
    months: [
      'siječnja',
      'veljače',
      'ožujka',
      'travnja',
      'svibnja',
      'lipnja',
      'srpnja',
      'kolovoza',
      'rujna',
      'listopada',
      'studenog',
      'prosinca'
    ],
    weekdays: ['nedjelja', 'ponedjeljak', 'utorak', 'srijeda', 'četvrtak', 'petak', 'subota'],
    next: 'Idi na sljedeći mjesec',
    previous: 'Idi na prethodni mjesec',
    units: {
      second: 'drugo',
      minute: 'minuta',
      hour: 'sat'
    }
  },
  sk: {
    months: [
      'januára',
      'februára',
      'marca',
      'apríla',
      'mája',
      'júna',
      'júla',
      'augusta',
      'septembra',
      'októbra',
      'novembra',
      'decembra'
    ],
    weekdays: ['nedeľu', 'pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota'],
    next: 'Prejdite na ďalší mesiac',
    previous: 'Prejsť na predchádzajúci mesiac',
    units: {
      second: 'druhý',
      minute: 'minútu',
      hour: 'hodina'
    }
  },
  sl: {
    months: [
      'januar',
      'februar',
      'marec',
      'aprila',
      'maja',
      'junija',
      'julija',
      'avgusta',
      'septembra',
      'oktobra',
      'novembra',
      'decembra'
    ],
    weekdays: ['nedelja', 'ponedeljek', 'torek', 'sreda', 'četrtek', 'Petek', 'sobota'],
    next: 'Pojdite na naslednji mesec',
    previous: 'Pojdite na prejšnji mesec',
    units: {
      second: 'drugo',
      minute: 'minuta',
      hour: 'uro'
    }
  },
  lt: {
    months: [
      'sausio mėn',
      'vasario mėn',
      'kovo mėn',
      'balandžio mėn',
      'gegužės mėn',
      'birželis',
      'liepos mėn',
      'rugpjūčio mėn',
      'rugsėjis',
      'spalis',
      'lapkritis',
      'gruodį'
    ],
    weekdays: [
      'sekmadienis',
      'pirmadienis',
      'antradienis',
      'trečiadienį',
      'ketvirtadienis',
      'penktadienis',
      'šeštadienis'
    ],
    next: 'Eikite į kitą mėnesį',
    previous: 'Eikite į ankstesnį mėnesį',
    units: {
      second: 'antra',
      minute: 'minutę',
      hour: 'valandą'
    }
  },
  lv: {
    months: [
      'janvārī',
      'februāris',
      'marts',
      'aprīlis',
      'maijā',
      'jūnijā',
      'jūlijā',
      'augusts',
      'septembris',
      'oktobris',
      'novembris',
      'decembris'
    ],
    weekdays: [
      'svētdiena',
      'pirmdiena',
      'otrdiena',
      'trešdiena',
      'ceturtdiena',
      'piektdiena',
      'sestdiena'
    ],
    next: 'Pāriet uz nākamo mēnesi',
    previous: 'Pāriet uz iepriekšējo mēnesi',
    units: {
      second: 'otrais',
      minute: 'minūte',
      hour: 'stundu'
    }
  },
  sw: {
    months: [
      'Januari',
      'Februari',
      'Machi',
      'Aprili',
      'Mei',
      'Juni',
      'Julai',
      'Agosti',
      'Septemba',
      'Oktoba',
      'Novemba',
      'Desemba'
    ],
    weekdays: ['Jumapili', 'Jumatatu', 'Jumanne', 'Jumatano', 'Alhamisi', 'Ijumaa', 'Jumamosi'],
    next: 'Nenda kwa mwezi ujao',
    previous: 'Nenda kwa mwezi uliopita',
    units: {
      second: 'pili',
      minute: 'dakika',
      hour: 'saa'
    }
  },
  gu: {
    months: [
      'જાન્યુઆરી',
      'ફેબ્રુઆરી',
      'માર્ચ',
      'એપ્રિલ',
      'મે',
      'જૂન',
      'જુલાઈ',
      'ઓગસ્ટ',
      'સપ્ટેમ્બર',
      'ઓક્ટોબર',
      'નવેમ્બર',
      'ડિસેમ્બર'
    ],
    weekdays: ['રવિવાર', 'સોમવાર', 'મંગળવાર', 'બુધવાર', 'ગુરુવાર', 'શુક્રવાર', 'શનિવાર'],
    next: 'આવતા મહિને જાઓ',
    previous: 'પાછલા મહિના પર જાઓ',
    units: {
      second: 'બીજું',
      minute: 'મિનિટ',
      hour: 'કલાક'
    }
  },
  fil: {
    months: [
      'Enero',
      'Pebrero',
      'Marso',
      'Abril',
      'May',
      'Hunyo',
      'Hulyo',
      'Agosto',
      'Setyembre',
      'Oktubre',
      'Nobyembre',
      'Disyembre'
    ],
    weekdays: ['Linggo', 'Lunes', 'Martes', 'Miyerkules', 'Huwebes', 'Biyernes', 'Sabado'],
    next: 'Pumunta sa susunod na buwan',
    previous: 'Pumunta sa nakaraang buwan',
    units: {
      second: 'pangalawa',
      minute: 'minuto',
      hour: 'oras'
    }
  },
  mr: {
    months: [
      'जानेवारी',
      'फेब्रुवारी',
      'मार्च',
      'एप्रिल',
      'मे',
      'जून',
      'जुलै',
      'ऑगस्ट',
      'सप्टेंबर',
      'ऑक्टोबर',
      'नोव्हेंबर',
      'डिसेंबर'
    ],
    weekdays: ['रविवार', 'सोमवार', 'मंगळवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
    next: 'पुढच्या महिन्यात जा',
    previous: 'मागील महिन्यात जा',
    units: {
      second: 'दुसरा',
      minute: 'मिनिट',
      hour: 'तास'
    }
  },
  pa: {
    months: [
      'ਜਨਵਰੀ',
      'ਫਰਵਰੀ',
      'ਮਾਰਚ',
      'ਅਪ੍ਰੈਲ',
      'ਮਈ',
      'ਜੂਨ',
      'ਜੁਲਾਈ',
      'ਅਗਸਤ',
      'ਸਤੰਬਰ',
      'ਅਕਤੂਬਰ',
      'ਨਵੰਬਰ',
      'ਦਸੰਬਰ'
    ],
    weekdays: ['ਐਤਵਾਰ', 'ਸੋਮਵਾਰ', 'ਮੰਗਲਵਾਰ', 'ਬੁੱਧਵਾਰ', 'ਵੀਰਵਾਰ', 'ਸ਼ੁੱਕਰਵਾਰ', 'ਸ਼ਨੀਵਾਰ'],
    next: "ਅਗਲੇ ਮਹੀਨੇ 'ਤੇ ਜਾਓ",
    previous: "ਪਿਛਲੇ ਮਹੀਨੇ 'ਤੇ ਜਾਓ",
    units: {
      second: 'ਦੂਜਾ',
      minute: 'ਮਿੰਟ',
      hour: 'ਘੰਟਾ'
    }
  },
  kn: {
    months: [
      'ಜನವರಿ',
      'ಫೆಬ್ರವರಿ',
      'ಮಾರ್ಚ್',
      'ಏಪ್ರಿಲ್',
      'ಮೇ',
      'ಜೂನ್',
      'ಜುಲೈ',
      'ಆಗಸ್ಟ್',
      'ಸೆಪ್ಟೆಂಬರ್',
      'ಅಕ್ಟೋಬರ್',
      'ನವೆಂಬರ್',
      'ಡಿಸೆಂಬರ್'
    ],
    weekdays: ['ಭಾನುವಾರ', 'ಸೋಮವಾರ', 'ಮಂಗಳವಾರ', 'ಬುಧವಾರ', 'ಗುರುವಾರ', 'ಶುಕ್ರವಾರ', 'ಶನಿವಾರ'],
    next: 'ಮುಂದಿನ ತಿಂಗಳಿಗೆ ಹೋಗಿ',
    previous: 'ಹಿಂದಿನ ತಿಂಗಳಿಗೆ ಹೋಗಿ',
    units: {
      second: 'ಎರಡನೆಯದು',
      minute: 'ನಿಮಿಷ',
      hour: 'ಗಂಟೆ'
    }
  },
  ml: {
    months: [
      'ജനുവരി',
      'ഫെബ്രുവരി',
      'മാർച്ച്',
      'ഏപ്രിൽ',
      'മെയ്',
      'ജൂൺ',
      'ജൂലൈ',
      'ഓഗസ്റ്റ്',
      'സെപ്റ്റംബർ',
      'ഒക്ടോബർ',
      'നവംബർ',
      'ഡിസംബർ'
    ],
    weekdays: [
      'ഞായറാഴ്ച',
      'തിങ്കളാഴ്ച',
      'ചൊവ്വാഴ്ച',
      'ബുധനാഴ്ച',
      'വ്യാഴാഴ്ച',
      'വെള്ളിയാഴ്ച',
      'ശനിയാഴ്ച'
    ],
    next: 'അടുത്ത മാസത്തേക്ക് പോകുക',
    previous: 'മുമ്പത്തെ മാസത്തിലേക്ക് പോകുക',
    units: {
      second: 'രണ്ടാമത്തേത്',
      minute: 'മിനിറ്റ്',
      hour: 'മണിക്കൂർ'
    }
  },
  si: {
    months: [
      'ජනවාරි',
      'පෙබරවාරි',
      'මාර්තු',
      'අප්රේල්',
      'මැයි',
      'ජූනි',
      'ජූලි',
      'අගෝස්තු',
      'සැප්තැම්බර්',
      'ඔක්තෝබර්',
      'නොවැම්බර්',
      'දෙසැම්බර්'
    ],
    weekdays: ['ඉරිදා', 'සඳුදා', 'අඟහරුවාදා', 'බදාදා', 'බ්රහස්පතින්දා', 'සිකුරාදා', 'සෙනසුරාදා'],
    next: 'ඊළඟ මාසයට යන්න',
    previous: 'පෙර මාසයට යන්න',
    units: {
      second: 'දෙවන',
      minute: 'මිනිත්තුව',
      hour: 'පැය'
    }
  },
  km: {
    months: [
      'មករា',
      'ខែកុម្ភៈ',
      'ខែមីនា',
      'មេសា',
      'ឧសភា',
      'ខែមិថុនា',
      'ខែកក្កដា',
      'សីហា',
      'ខែកញ្ញា',
      'តុលា',
      'ខែវិច្ឆិកា',
      'ខែធ្នូ'
    ],
    weekdays: [
      'ថ្ងៃអាទិត្យ',
      'ថ្ងៃច័ន្ទ',
      'ថ្ងៃអង្គារ',
      'ថ្ងៃពុធ',
      'ថ្ងៃព្រហស្បតិ៍',
      'ថ្ងៃសុក្រ',
      'ថ្ងៃសៅរ៍'
    ],
    next: 'ទៅខែក្រោយ',
    previous: 'ទៅខែមុន។',
    units: {
      second: 'ទីពីរ',
      minute: 'នាទី',
      hour: 'ម៉ោង'
    }
  },
  'zh-TW': {
    months: [
      '一月',
      '二月',
      '三月',
      '四月',
      '五月',
      '六月',
      '七月',
      '八月',
      '九月',
      '十月',
      '十一月',
      '十二月'
    ],
    weekdays: ['週日', '星期一', '星期二', '星期三', '星期四', '週五', '星期六'],
    next: '轉到下個月',
    previous: '轉到上個月',
    units: {
      second: '第二',
      minute: '分分鐘',
      hour: '小時'
    }
  },
  pl: {
    months: [
      'Styczeń',
      'luty',
      'Marzec',
      'kwiecień',
      'Maj',
      'Czerwiec',
      'Lipiec',
      'sierpień',
      'Wrzesień',
      'Październik',
      'Listopad',
      'Grudzień'
    ],
    weekdays: ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'],
    next: 'Przejdź do następnego miesiąca',
    previous: 'Przejdź do poprzedniego miesiąca',
    units: {
      second: 'drugi',
      minute: 'minuta',
      hour: 'godzina'
    }
  },
  sr: {
    months: [
      'јануара',
      'фебруара',
      'марта',
      'априла',
      'маја',
      'јуна',
      'јула',
      'августа',
      'септембра',
      'октобар',
      'новембра',
      'децембар'
    ],
    weekdays: ['недеља', 'понедељак', 'уторак', 'среда', 'четвртак', 'петак', 'Субота'],
    next: 'Иди на следећи месец',
    previous: 'Иди на претходни месец',
    units: {
      second: 'друго',
      minute: 'минут',
      hour: 'сат'
    }
  }
}
