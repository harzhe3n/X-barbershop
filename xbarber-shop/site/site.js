'use strict';

/*
 * XOSHAWIS STUDIO booking website.
 * Black and white. A long loading screen (the X is drawn, scissors cut a line, a counter runs to 100),
 * then every barber's photo, all the same size and still; the visitor taps the barber they want.
 * Barber tools (scissors, razor, comb, clipper) move in the background and in a black band.
 * Booking: 1. pick a day and a free time.  2. type name and phone number.  3. done.
 * Free times come from the cashier (GET /api/public/availability); a booking becomes a waiting
 * client in that barber's slot (POST /api/public/book). No sign-in for customers.
 */
(function () {
    const LANGS = [
        { code: 'ckb', label: 'کو', dir: 'rtl' },
        { code: 'ar', label: 'ع', dir: 'rtl' },
        { code: 'en', label: 'EN', dir: 'ltr' }
    ];
    // Kurdish until the visitor picks another language (remembered on their phone).
    const DEFAULT_LANG = 'ckb';
    const STORAGE_KEY = 'xbarber-site-language';
    // The loading screen stays at least this long, so the logo animation can play in full.
    const MIN_LOADER_MS = 4900;
    const REFRESH_MS = 30000;

    const TEXT = {
        en: {
            'nav.book': 'Book now',
            'hero.eyebrow': 'Barber shop',
            'hero.title1': 'Sharp cuts.',
            'hero.title2': 'Booked in seconds.',
            'hours.openNow': 'Open now · until {close}',
            'hours.today': 'Today {open} – {close}',
            'hours.closedToday': 'Closed today',
            'hours.midnight': 'Midnight',
            'barbers.next': 'Next free: {when}',
            'barbers.none': 'No free times soon',
            'barbers.offToday': 'Not working today',
            'barbers.empty': 'Our barbers will be here soon.',
            'steps.title': 'How it works',
            'steps.1': 'Choose your barber',
            'steps.1text': 'See who is working and when they are free.',
            'steps.2': 'Pick a free time',
            'steps.2text': 'Free times come straight from the shop, always up to date.',
            'steps.3': 'Leave your name and number',
            'steps.3text': 'That’s all. No account, no password.',
            'day.today': 'Today',
            'day.tomorrow': 'Tomorrow',
            'sheet.with': 'Book with',
            'sheet.step1': 'Time',
            'sheet.step2': 'Your details',
            'sheet.step3': 'Done',
            'sheet.pickDay': 'Pick a day',
            'sheet.pickTime': 'Pick a time',
            'sheet.free': '{n} free',
            'sheet.full': 'Full',
            'sheet.off': 'Off',
            'sheet.closed': 'Closed',
            'sheet.legendFree': 'Free',
            'sheet.legendTaken': 'Taken',
            'sheet.taken': 'Taken',
            'sheet.afterMidnight': 'After midnight',
            'time.night': '{time} (after midnight)',
            'sheet.noneDay': 'No free times on this day. Try another day.',
            'sheet.offDay': '{name} is not working on this day.',
            'sheet.closedDay': 'The shop is closed on this day.',
            'sheet.noDays': 'There are no free times in the coming days. Please call the shop.',
            'sheet.continue': 'Continue',
            'sheet.pickFirst': 'Pick a time to continue',
            'sheet.chosen': '{day} at {time}',
            'sheet.change': 'Change',
            'sheet.loading': 'Loading free times…',
            'form.name': 'Your name',
            'form.namePh': 'e.g. Ahmed',
            'form.phone': 'Phone number',
            'form.phonePh': '0750 123 4567',
            'form.note': 'We only use your number for this booking.',
            'form.confirm': 'Confirm booking',
            'form.sending': 'Booking…',
            'err.name': 'Please type your name.',
            'err.phone': 'Type an Iraqi mobile number, for example 0750 123 4567.',
            'err.cooldown': 'This phone already booked with {phone}. A different number can be used in {hours} hours.',
            'form.savedPhone': 'Saved from your last booking on this phone.',
            'err.taken': 'Sorry, someone just booked that time. Please pick another one.',
            'err.limit': 'This phone number already has a booking. One booking at a time: cancel it on the phone you booked with, or call the shop.',
            'err.blocked': 'Online booking is not available for this number. Please call the shop.',
            'mine.title': 'Your booking',
            'mine.cancel': 'Cancel booking',
            'mine.confirm': 'Cancel your booking with {barber}, {when}?',
            'mine.cancelled': 'Your booking was cancelled.',
            'mine.cantCancel': 'This booking can no longer be cancelled here. Please call the shop.',
            'err.busy': 'Too many tries. Please wait a little and try again.',
            'err.closed': 'Online booking is closed right now. Please call the shop.',
            'err.network': 'Could not connect. Check your internet and try again.',
            'err.load': 'Could not load the booking page.',
            'err.retry': 'Try again',
            'done.title': 'You’re booked!',
            'done.when': '{day} · {time}',
            'done.note': 'Please come a few minutes early. To cancel, press “Cancel booking” at the top of this page on this phone, or call the shop.',
            'done.call': 'Call the shop',
            'done.close': 'Done',
            'closed.banner': 'Online booking is closed right now. Please call us to book.',
            'footer.hours': 'Opening hours',
            'footer.daily': 'Every day {open} – {close}',
            'footer.closedDays': 'Closed on {days}',
            'footer.contact': 'Contact',
            'footer.staff': 'Staff sign-in',
            'footer.instagram': 'Instagram',
            'footer.whatsapp': 'WhatsApp',
            'footer.follow': 'Follow us',
            'footer.seeWork': 'See our work',
            'barbers.closedNow': 'Closed now · not taking bookings',
            'common.close': 'Close',
            'common.back': 'Back',
            'loading': 'Loading',
            'carousel.label': 'Our barbers',
            'carousel.prev': 'Previous barber',
            'carousel.next': 'Next barber',
            'carousel.slide': '{n} of {total}',
            'barbers.bookWith': 'Book with {name}',
            'cursor.choose': 'Choose',
            'cursor.book': 'Book',
            'barbers.choose': 'Tap a barber to choose them'
        },
        ar: {
            'nav.book': 'احجز الآن',
            'hero.eyebrow': 'صالون حلاقة',
            'hero.title1': 'قصّة أنيقة.',
            'hero.title2': 'حجز في ثوانٍ.',
            'hours.openNow': 'مفتوح الآن · حتى {close}',
            'hours.today': 'اليوم {open} – {close}',
            'hours.closedToday': 'مغلق اليوم',
            'hours.midnight': 'منتصف الليل',
            'barbers.next': 'أقرب وقت فارغ: {when}',
            'barbers.none': 'لا توجد أوقات فارغة قريبًا',
            'barbers.offToday': 'لا يعمل اليوم',
            'barbers.empty': 'سيظهر حلاقونا هنا قريبًا.',
            'steps.title': 'كيف يعمل',
            'steps.1': 'اختر حلاقك',
            'steps.1text': 'شاهد من يعمل ومتى يكون متفرغًا.',
            'steps.2': 'اختر وقتًا فارغًا',
            'steps.2text': 'الأوقات الفارغة تأتي مباشرة من المحل ومحدّثة دائمًا.',
            'steps.3': 'اكتب اسمك ورقمك',
            'steps.3text': 'هذا كل شيء. بدون حساب وبدون كلمة مرور.',
            'day.today': 'اليوم',
            'day.tomorrow': 'غدًا',
            'sheet.with': 'احجز مع',
            'sheet.step1': 'الوقت',
            'sheet.step2': 'معلوماتك',
            'sheet.step3': 'تم',
            'sheet.pickDay': 'اختر اليوم',
            'sheet.pickTime': 'اختر الوقت',
            'sheet.free': '{n} فارغ',
            'sheet.full': 'ممتلئ',
            'sheet.off': 'عطلة',
            'sheet.closed': 'مغلق',
            'sheet.legendFree': 'فارغ',
            'sheet.legendTaken': 'محجوز',
            'sheet.taken': 'محجوز',
            'sheet.afterMidnight': 'بعد منتصف الليل',
            'time.night': '{time} (بعد منتصف الليل)',
            'sheet.noneDay': 'لا توجد أوقات فارغة في هذا اليوم. جرّب يومًا آخر.',
            'sheet.offDay': '{name} لا يعمل في هذا اليوم.',
            'sheet.closedDay': 'المحل مغلق في هذا اليوم.',
            'sheet.noDays': 'لا توجد أوقات فارغة في الأيام القادمة. يرجى الاتصال بالمحل.',
            'sheet.continue': 'متابعة',
            'sheet.pickFirst': 'اختر وقتًا للمتابعة',
            'sheet.chosen': '{day} الساعة {time}',
            'sheet.change': 'تغيير',
            'sheet.loading': 'جارٍ تحميل الأوقات الفارغة…',
            'form.name': 'اسمك',
            'form.namePh': 'مثلًا: أحمد',
            'form.phone': 'رقم الهاتف',
            'form.phonePh': '0750 123 4567',
            'form.note': 'نستخدم رقمك لهذا الحجز فقط.',
            'form.confirm': 'تأكيد الحجز',
            'form.sending': 'جارٍ الحجز…',
            'err.name': 'يرجى كتابة اسمك.',
            'err.phone': 'اكتب رقم موبايل عراقي، مثلاً 0750 123 4567.',
            'err.cooldown': 'هذا الهاتف حجز مسبقًا بالرقم {phone}. يمكن استخدام رقم آخر بعد {hours} ساعة.',
            'form.savedPhone': 'محفوظ من آخر حجز على هذا الهاتف.',
            'err.taken': 'عذرًا، حجز شخص آخر هذا الوقت للتو. يرجى اختيار وقت آخر.',
            'err.limit': 'لهذا الرقم حجز مسبقًا. حجز واحد فقط في كل مرة: ألغِه من الهاتف الذي حجزت منه، أو اتصل بالمحل.',
            'err.blocked': 'الحجز عبر الموقع غير متاح لهذا الرقم. يرجى الاتصال بالمحل.',
            'mine.title': 'حجزك',
            'mine.cancel': 'إلغاء الحجز',
            'mine.confirm': 'إلغاء حجزك مع {barber}، {when}؟',
            'mine.cancelled': 'تم إلغاء حجزك.',
            'mine.cantCancel': 'لم يعد ممكنًا إلغاء هذا الحجز من هنا. يرجى الاتصال بالمحل.',
            'err.busy': 'محاولات كثيرة. يرجى الانتظار قليلًا ثم المحاولة مجددًا.',
            'err.closed': 'الحجز عبر الموقع مغلق الآن. يرجى الاتصال بالمحل.',
            'err.network': 'تعذّر الاتصال. تحقق من الإنترنت وحاول مجددًا.',
            'err.load': 'تعذّر تحميل صفحة الحجز.',
            'err.retry': 'حاول مجددًا',
            'done.title': 'تم حجزك!',
            'done.when': '{day} · {time}',
            'done.note': 'يرجى الحضور قبل الموعد ببضع دقائق. للإلغاء اضغط «إلغاء الحجز» أعلى هذه الصفحة على هذا الهاتف، أو اتصل بالمحل.',
            'done.call': 'اتصل بالمحل',
            'done.close': 'تم',
            'closed.banner': 'الحجز عبر الموقع مغلق الآن. يرجى الاتصال بنا للحجز.',
            'footer.hours': 'أوقات العمل',
            'footer.daily': 'كل يوم {open} – {close}',
            'footer.closedDays': 'مغلق يوم {days}',
            'footer.contact': 'تواصل معنا',
            'footer.staff': 'دخول الموظفين',
            'footer.instagram': 'إنستغرام',
            'footer.whatsapp': 'واتساب',
            'footer.follow': 'تابعنا',
            'footer.seeWork': 'شاهد أعمالنا',
            'barbers.closedNow': 'مغلق الآن · لا يقبل الحجوزات',
            'common.close': 'إغلاق',
            'common.back': 'رجوع',
            'loading': 'جارٍ التحميل',
            'carousel.label': 'حلاقونا',
            'carousel.prev': 'الحلاق السابق',
            'carousel.next': 'الحلاق التالي',
            'carousel.slide': '{n} من {total}',
            'barbers.bookWith': 'احجز مع {name}',
            'cursor.choose': 'اختر',
            'cursor.book': 'احجز',
            'barbers.choose': 'اضغط على حلاق لاختياره'
        },
        ckb: {
            'nav.book': 'ئێستا نۆرە بگرە',
            'hero.eyebrow': 'سەرتاشخانە',
            'hero.title1': 'قژێکی ڕێکوپێک.',
            'hero.title2': 'نۆرە لە چەند چرکەیەکدا.',
            'hours.openNow': 'ئێستا کراوەیە · تا {close}',
            'hours.today': 'ئەمڕۆ {open} – {close}',
            'hours.closedToday': 'ئەمڕۆ داخراوە',
            'hours.midnight': 'نیوەشەو',
            'barbers.next': 'یەکەم کاتی بەتاڵ: {when}',
            'barbers.none': 'بەم زووانە کاتی بەتاڵ نییە',
            'barbers.offToday': 'ئەمڕۆ کار ناکات',
            'barbers.empty': 'بەم زووانە باربەرەکانمان لێرە دەردەکەون.',
            'steps.title': 'چۆن کار دەکات',
            'steps.1': 'باربەرەکەت هەڵبژێرە',
            'steps.1text': 'ببینە کێ کار دەکات و کەی بەتاڵە.',
            'steps.2': 'کاتێکی بەتاڵ هەڵبژێرە',
            'steps.2text': 'کاتە بەتاڵەکان ڕاستەوخۆ لە دوکانەوە دێن و هەمیشە نوێن.',
            'steps.3': 'ناو و ژمارەکەت بنووسە',
            'steps.3text': 'هەر ئەوەندە. بێ ئەکاونت و بێ وشەی نهێنی.',
            'day.today': 'ئەمڕۆ',
            'day.tomorrow': 'سبەینێ',
            'sheet.with': 'نۆرە لای',
            'sheet.step1': 'کات',
            'sheet.step2': 'زانیارییەکانت',
            'sheet.step3': 'تەواو',
            'sheet.pickDay': 'ڕۆژێک هەڵبژێرە',
            'sheet.pickTime': 'کاتێک هەڵبژێرە',
            'sheet.free': '{n} بەتاڵ',
            'sheet.full': 'پڕە',
            'sheet.off': 'پشوو',
            'sheet.closed': 'داخراوە',
            'sheet.legendFree': 'بەتاڵ',
            'sheet.legendTaken': 'گیراوە',
            'sheet.taken': 'گیراوە',
            'sheet.afterMidnight': 'دوای نیوەشەو',
            'time.night': '{time} (دوای نیوەشەو)',
            'sheet.noneDay': 'لەم ڕۆژەدا کاتی بەتاڵ نییە. ڕۆژێکی تر تاقی بکەرەوە.',
            'sheet.offDay': '{name} لەم ڕۆژەدا کار ناکات.',
            'sheet.closedDay': 'دوکان لەم ڕۆژەدا داخراوە.',
            'sheet.noDays': 'لە ڕۆژانی داهاتوودا کاتی بەتاڵ نییە. تکایە پەیوەندی بە دوکانەوە بکە.',
            'sheet.continue': 'بەردەوام بە',
            'sheet.pickFirst': 'کاتێک هەڵبژێرە بۆ بەردەوامبوون',
            'sheet.chosen': '{day} کاتژمێر {time}',
            'sheet.change': 'گۆڕین',
            'sheet.loading': 'کاتە بەتاڵەکان بار دەبن…',
            'form.name': 'ناوت',
            'form.namePh': 'بۆ نموونە: ئەحمەد',
            'form.phone': 'ژمارەی مۆبایل',
            'form.phonePh': '0750 123 4567',
            'form.note': 'ژمارەکەت تەنها بۆ ئەم نۆرەیە بەکاردێت.',
            'form.confirm': 'دڵنیاکردنەوەی نۆرە',
            'form.sending': 'نۆرە دەگیرێت…',
            'err.name': 'تکایە ناوت بنووسە.',
            'err.phone': 'ژمارەی مۆبایلی عێراقی بنووسە، بۆ نموونە 0750 123 4567.',
            'err.cooldown': 'ئەم مۆبایلە پێشتر بە ژمارەی {phone} نۆرەی گرتووە. دوای {hours} کاتژمێر دەتوانرێت ژمارەیەکی تر بەکاربهێنرێت.',
            'form.savedPhone': 'لە دوایین نۆرەی ئەم مۆبایلەوە پاشەکەوت کراوە.',
            'err.taken': 'ببورە، کەسێکی تر ئێستا ئەم کاتەی گرت. تکایە کاتێکی تر هەڵبژێرە.',
            'err.limit': 'ئەم ژمارەیە پێشتر نۆرەی هەیە. هەر جارەی یەک نۆرە: لەو مۆبایلەی نۆرەکەت پێ گرتووە هەڵیبوەشێنەرەوە، یان پەیوەندی بە دوکانەوە بکە.',
            'err.blocked': 'نۆرەگرتنی ئۆنلاین بۆ ئەم ژمارەیە بەردەست نییە. تکایە پەیوەندی بە دوکانەوە بکە.',
            'mine.title': 'نۆرەکەت',
            'mine.cancel': 'هەڵوەشاندنەوەی نۆرە',
            'mine.confirm': 'نۆرەکەت لای {barber}، {when} هەڵبوەشێنرێتەوە؟',
            'mine.cancelled': 'نۆرەکەت هەڵوەشێنرایەوە.',
            'mine.cantCancel': 'ئەم نۆرەیە چیتر لێرەوە هەڵناوەشێنرێتەوە. تکایە پەیوەندی بە دوکانەوە بکە.',
            'err.busy': 'هەوڵی زۆر. تکایە کەمێک چاوەڕێ بکە و دووبارە هەوڵ بدەرەوە.',
            'err.closed': 'نۆرەگرتنی ئۆنلاین ئێستا داخراوە. تکایە پەیوەندی بە دوکانەوە بکە.',
            'err.network': 'پەیوەندی نەکرا. ئینتەرنێتەکەت بپشکنە و دووبارە هەوڵ بدەرەوە.',
            'err.load': 'پەڕەی نۆرەگرتن بار نەبوو.',
            'err.retry': 'دووبارە هەوڵ بدەرەوە',
            'done.title': 'نۆرەکەت گیرا!',
            'done.when': '{day} · {time}',
            'done.note': 'تکایە چەند خولەکێک زووتر وەرە. بۆ هەڵوەشاندنەوە، لە سەرەوەی ئەم پەڕەیە لەسەر ئەم مۆبایلە «هەڵوەشاندنەوەی نۆرە» دابگرە، یان پەیوەندی بە دوکانەوە بکە.',
            'done.call': 'پەیوەندی بە دوکانەوە بکە',
            'done.close': 'تەواو',
            'closed.banner': 'نۆرەگرتنی ئۆنلاین ئێستا داخراوە. تکایە بۆ نۆرەگرتن پەیوەندیمان پێوە بکە.',
            'footer.hours': 'کاتی کارکردن',
            'footer.daily': 'هەموو ڕۆژێک {open} – {close}',
            'footer.closedDays': 'ڕۆژی {days} داخراوە',
            'footer.contact': 'پەیوەندی',
            'footer.staff': 'چوونەژوورەوەی کارمەندان',
            'footer.instagram': 'ئینستاگرام',
            'footer.whatsapp': 'واتساپ',
            'footer.follow': 'فۆڵۆومان بکە',
            'footer.seeWork': 'کارەکانمان ببینە',
            'barbers.closedNow': 'ئێستا داخراوە · نۆرە وەرناگرێت',
            'common.close': 'داخستن',
            'common.back': 'گەڕانەوە',
            'loading': 'بار دەبێت',
            'carousel.label': 'باربەرەکانمان',
            'carousel.prev': 'باربەری پێشوو',
            'carousel.next': 'باربەری دواتر',
            'carousel.slide': '{n} لە {total}',
            'barbers.bookWith': 'نۆرە لای {name} بگرە',
            'cursor.choose': 'هەڵبژێرە',
            'cursor.book': 'نۆرە بگرە',
            'barbers.choose': 'دەست لە باربەرێک بدە بۆ هەڵبژاردنی'
        }
    };

    const MONTHS = {
        en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
        ar: ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'],
        ckb: ['کانوونی دووەم', 'شوبات', 'ئازار', 'نیسان', 'ئایار', 'حوزەیران', 'تەممووز', 'ئاب', 'ئەیلوول', 'تشرینی یەکەم', 'تشرینی دووەم', 'کانوونی یەکەم']
    };
    const WEEKDAYS = {
        en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
        ckb: ['یەکشەممە', 'دووشەممە', 'سێشەممە', 'چوارشەممە', 'پێنجشەممە', 'هەینی', 'شەممە']
    };
    const WEEKDAYS_SHORT = {
        en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        ar: WEEKDAYS.ar,
        ckb: WEEKDAYS.ckb
    };
    const DAY_PERIOD = { en: ['AM', 'PM'], ar: ['ص', 'م'], ckb: ['پ.ن', 'د.ن'] };

    const ICONS = {
        close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
        back: '<path d="m15 18-6-6 6-6"/>',
        prev: '<path d="m15 18-6-6 6-6"/>',
        next: '<path d="m9 18 6-6-6-6"/>',
        clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'
    };
    // Filled brand marks for the footer.
    const BRAND_ICONS = {
        instagram: '<path fill-rule="evenodd" d="M8 2h8a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6Zm.5 2A4.5 4.5 0 0 0 4 8.5v7A4.5 4.5 0 0 0 8.5 20h7a4.5 4.5 0 0 0 4.5-4.5v-7A4.5 4.5 0 0 0 15.5 4h-7ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Zm5.3-3.3a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z"/>',
        whatsapp: '<path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.42.25-.69.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35Zm-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.37l-.36-.22-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88a9.82 9.82 0 0 1 6.99 2.9 9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88Zm8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.17-3.48-8.42Z"/>'
    };
    const MARK = '<svg viewBox="300 270 660 760" aria-hidden="true"><polygon points="325,288 651,593 388,839 388,676 457,608 325,481"/><polygon points="904,385 904,593 797,690 934,822 934,1014 589,683"/></svg>';

    const reducedMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const LOADER_MS = reducedMotion ? 900 : MIN_LOADER_MS;
    const state = {
        lang: pickLanguage(),
        info: null,
        loadError: false,
        ready: false,
        // The barber the visitor tapped (their id), or null before they choose.
        selectedId: null,
        // Booking window
        barber: null,
        days: [],
        dayIndex: 0,
        time: null,
        step: 'time',
        loadingDays: false,
        notice: '',
        sending: false,
        name: '',
        phone: '',
        errors: {},
        booked: null,
        refreshTimer: null,
        lastFocus: null
    };
    const startedAt = Date.now();
    const $ = selector => document.querySelector(selector);
    const sheetRoot = $('#sheet');
    const sheet = sheetRoot.querySelector('.sheet');
    const carousel = $('#carousel');
    const stage = $('#stage');
    const spotlight = $('#spotlight');
    const loader = $('#loader');
    const cursor = $('#cursor');

    /* ---------------- Language and formatting ---------------- */

    function pickLanguage() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (TEXT[saved]) return saved;
        } catch (error) {
            // Private browsing can block storage.
        }
        return DEFAULT_LANG;
    }

    function t(key, vars) {
        let text = TEXT[state.lang][key] ?? TEXT.en[key] ?? key;
        if (vars) text = text.replace(/\{(\w+)\}/g, (match, name) => (vars[name] === undefined ? match : String(vars[name])));
        return text;
    }

    function esc(value) {
        return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
    }

    function icon(name, extra = '') {
        return `<svg class="icon ${extra}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;
    }

    function brandIcon(name) {
        return `<svg class="icon icon-brand" viewBox="0 0 24 24" aria-hidden="true">${BRAND_ICONS[name] || ''}</svg>`;
    }

    function parseDate(value) {
        const [year, month, day] = String(value).split('-').map(Number);
        return { year, month: month - 1, day, weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay() };
    }

    function formatTime(value) {
        const match = /^(\d{1,2}):(\d{2})/.exec(String(value || ''));
        if (!match) return '';
        const hours = Number(match[1]);
        const hour12 = hours % 12 === 0 ? 12 : hours % 12;
        return `${hour12}:${match[2]} ${DAY_PERIOD[state.lang][hours >= 12 ? 1 : 0]}`;
    }

    // A time after midnight on a night the shop stays open: "1:00 AM (after midnight)".
    function slotTime(value, night) {
        return night ? t('time.night', { time: formatTime(value) }) : formatTime(value);
    }

    function closingTime(value) {
        return String(value).slice(0, 5) === '00:00' ? t('hours.midnight') : formatTime(value);
    }

    function formatDateLong(value) {
        const date = parseDate(value);
        const month = MONTHS[state.lang][date.month];
        const weekday = WEEKDAYS[state.lang][date.weekday];
        if (state.lang === 'en') return `${weekday}, ${date.day} ${month}`;
        if (state.lang === 'ckb') return `${weekday}، ${date.day}ی ${month}`;
        return `${weekday}، ${date.day} ${month}`;
    }

    function relativeDay(value) {
        const today = state.info?.today;
        if (!today) return formatDateLong(value);
        if (value === today) return t('day.today');
        if (value === addDays(today, 1)) return t('day.tomorrow');
        return formatDateLong(value);
    }

    function addDays(value, amount) {
        const date = parseDate(value);
        const next = new Date(Date.UTC(date.year, date.month, date.day + amount));
        return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, '0')}-${String(next.getUTCDate()).padStart(2, '0')}`;
    }

    function initial(name) {
        const text = String(name || '').trim();
        return text ? Array.from(text)[0].toUpperCase() : 'X';
    }

    function isRtl() {
        return document.documentElement.dir === 'rtl';
    }

    /* ---------------- Server ---------------- */

    async function request(path, options = {}) {
        let response;
        try {
            response = await fetch(path, {
                cache: 'no-store',
                credentials: 'same-origin',
                headers: options.body ? { 'Content-Type': 'application/json' } : {},
                ...options
            });
        } catch (error) {
            const failure = new Error('network');
            failure.code = 'network';
            throw failure;
        }
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            const failure = new Error(data.error || 'network');
            failure.code = data.error || 'network';
            failure.status = response.status;
            failure.data = data;
            throw failure;
        }
        return data;
    }

    /* ---------------- Barbers ---------------- */
    /*
     * Every barber's photo, all the same size, side by side. Nothing moves. The visitor taps the
     * barber they want: that photo gets an outline, and the barber's next free time and booking
     * button show under the photos. Tapping the chosen photo again opens the booking too.
     * The barber with the most free times comes first (the server sends them in that order).
     */

    let gridKey = '';

    function barberList() {
        return state.info?.barbers || [];
    }

    // The barber the visitor chose, or null before they choose.
    function activeBarber() {
        return barberList().find(barber => barber.id === state.selectedId) || null;
    }

    // Open unless the barber closed themselves in the cashier.
    function isOpen(barber) {
        return Boolean(barber) && barber.online !== false;
    }

    function pad(value, size) {
        return String(value).padStart(size, '0');
    }

    function photoMarkup(barber) {
        return barber.photo
            ? `<img src="${esc(barber.photo)}" alt="" draggable="false">`
            : `<span class="card-initial" aria-hidden="true">${esc(initial(barber.name))}</span>`;
    }

    function renderStage() {
        const list = barberList();
        let placeholder = '';
        if (state.loadError) placeholder = `<div class="card card-empty">${MARK}<p>${esc(t('err.load'))}</p></div>`;
        else if (!state.info) placeholder = '<div class="card card-loading"></div>';
        else if (!list.length) placeholder = `<div class="card card-empty">${MARK}<p>${esc(t('barbers.empty'))}</p></div>`;
        if (placeholder) {
            const key = state.loadError ? 'error' : state.info ? 'empty' : 'loading';
            if (gridKey !== key) {
                gridKey = key;
                stage.innerHTML = placeholder;
            }
            return;
        }
        // The photos are only rebuilt when the barbers change.
        const key = `${state.lang}|${list.map(barber => `${barber.id}:${barber.name}:${barber.photo || ''}:${isOpen(barber)}`).join('|')}`;
        if (key !== gridKey) {
            gridKey = key;
            stage.innerHTML = list.map((barber, index) => `
                <button type="button" class="card ${isOpen(barber) ? '' : 'is-closed'}" data-barber="${barber.id}" aria-pressed="false" aria-label="${esc(barber.name)}">
                    <span class="card-media">${photoMarkup(barber)}</span>
                    <span class="card-num" dir="ltr">NO ${pad(index + 1, 3)}</span>
                    <span class="card-name">${esc(barber.name)}</span>
                </button>`).join('');
        }
        stage.querySelectorAll('.card[data-barber]').forEach(card => {
            card.setAttribute('aria-pressed', String(Number(card.dataset.barber) === state.selectedId));
        });
    }

    // The visitor tapped a barber: outline their photo and show their booking button.
    function chooseBarber(id) {
        state.selectedId = id;
        renderStage();
        renderSpotlight();
        // On a phone the button can be below the screen.
        const box = spotlight.getBoundingClientRect();
        if (box.bottom > window.innerHeight) spotlight.scrollIntoView({ block: 'nearest' });
    }

    function renderSpotlight() {
        const barber = activeBarber();
        if (state.loadError) {
            spotlight.innerHTML = `<p class="retry-row"><button type="button" class="btn btn-ghost btn-small" data-retry>${esc(t('err.retry'))}</button></p>`;
            return;
        }
        if (!state.info || !barberList().length) {
            spotlight.innerHTML = '';
            return;
        }
        if (!barber) {
            spotlight.innerHTML = `<p class="spot-choose">${esc(t('barbers.choose'))}</p>`;
            return;
        }
        let status;
        if (!isOpen(barber)) {
            status = `<span class="dot"></span><span>${esc(t('barbers.closedNow'))}</span>`;
        } else if (barber.next) {
            status = `<span class="dot dot-on"></span><span>${esc(t('barbers.next', { when: '' }))}<strong>${esc(`${relativeDay(barber.next.date)} · ${slotTime(barber.next.time, barber.next.night)}`)}</strong></span>`;
        } else if (barber.today === 'off') {
            status = `<span class="dot"></span><span>${esc(t('barbers.offToday'))}</span>`;
        } else {
            status = `<span class="dot"></span><span>${esc(t('barbers.none'))}</span>`;
        }
        spotlight.innerHTML = `
            <h2 class="spot-name">${esc(barber.name)}</h2>
            <p class="spot-status">${status}</p>
            <button type="button" class="btn btn-ink" data-book="${barber.id}" ${state.info.open && isOpen(barber) ? '' : 'disabled'}>${esc(t('barbers.bookWith', { name: barber.name }))}</button>`;
    }

    function renderCarousel() {
        // A barber who is gone is no longer chosen.
        if (state.selectedId != null && !activeBarber()) state.selectedId = null;
        carousel.setAttribute('aria-label', t('carousel.label'));
        renderStage();
        renderSpotlight();
    }

    /* ---------------- Barber tools ---------------- */

    // Line drawings of the barber's tools (64 × 64). Their parts move with the CSS in site.css.
    const TOOLS = {
        scissors: `
            <g class="t-blade t-blade-a"><circle cx="13" cy="21" r="7"/><path d="M19 24.5 30 32"/><path d="M30 32 60 39 57 41.5 31 35.5"/></g>
            <g class="t-blade t-blade-b"><circle cx="13" cy="43" r="7"/><path d="M19 39.5 30 32"/><path d="M30 32 60 25 57 22.5 31 28.5"/></g>
            <circle class="t-fill" cx="30" cy="32" r="1.8"/>`,
        razor: `
            <path d="M8 42.5c0-2.6 1.8-4.2 4.2-4.1l27.6 1.4c2.3.1 4.2 1.8 4.2 4.1s-1.9 3.9-4.2 3.9H12.2C9.8 47.8 8 45.6 8 42.5Z"/>
            <path d="M14 43h20"/>
            <g class="t-razor-blade"><path d="M41.5 43.5V36c0-3 2.2-5 5-5h12.3c1.6 0 2.4 1.5 1.6 2.8L54.6 42c-.9 1.1-2 1.6-3.4 1.6Z"/><path d="M46 35.5h10.5"/></g>
            <circle class="t-fill" cx="41.5" cy="43.5" r="1.6"/>`,
        comb: `
            <g class="t-comb"><path d="M8 20h48a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-2.5 2.5H8a2.5 2.5 0 0 1-2.5-2.5v-5A2.5 2.5 0 0 1 8 20Z"/>
            <path d="M10 30v15M14.5 30v15M19 30v15M23.5 30v15M28 30v15M32.5 30v11M37 30v11M41.5 30v11M46 30v11M50.5 30v11M55 30v11"/></g>`,
        clipper: `
            <g class="t-clipper"><rect x="21" y="16" width="22" height="40" rx="8"/><path d="M23 16v-5h18v5"/>
            <path d="M25.5 11V7M29.5 11V7M33.5 11V7M37.5 11V7"/><path d="M27 27h10M27 31.5h10"/><circle cx="32" cy="45" r="3.2"/></g>`
    };

    function toolSvg(name) {
        return `<svg class="tool tool-${name}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${TOOLS[name] || ''}</svg>`;
    }

    // Lines that draw themselves need their own length.
    function measureLines(root) {
        root.querySelectorAll('.tool path, .tool circle, .tool rect').forEach(shape => {
            if (typeof shape.getTotalLength !== 'function') return;
            try {
                shape.style.setProperty('--len', String(Math.ceil(shape.getTotalLength()) + 1));
            } catch (error) {
                // Not drawn on screen yet; it keeps the default length.
            }
        });
    }

    function renderTools() {
        document.querySelectorAll('[data-tool]').forEach(holder => {
            holder.innerHTML = toolSvg(holder.dataset.tool);
        });
        document.querySelectorAll('.step-tool').forEach(holder => {
            holder.classList.add('draw-ready');
            measureLines(holder);
        });
    }

    // The band: the name, in full and in outline, with a small diamond between, twice over so it loops.
    function renderBand() {
        const word = extra => `<span class="band-word ${extra}">XOSHAWIS STUDIO</span>`;
        const dot = '<span class="band-dot"></span>';
        const row = [word(''), dot, word('band-outline'), dot, word('band-italic'), dot, word('band-outline'), dot].join('');
        $('#band-track').innerHTML = row + row;
    }

    /* ---------------- Depth: tools that follow the scroll and the mouse ---------------- */

    function startParallax() {
        if (reducedMotion) return;
        const items = [...document.querySelectorAll('[data-depth]')];
        let scroll = 0;
        let mx = 0;
        let my = 0;
        let queued = false;
        const update = () => {
            queued = false;
            if (scroll > window.innerHeight * 1.6) return;
            items.forEach(item => {
                const depth = Number(item.dataset.depth) || 0.2;
                item.style.translate = `${(mx * depth * 60).toFixed(1)}px ${(-scroll * depth + my * depth * 60).toFixed(1)}px`;
            });
        };
        const queue = () => {
            if (queued) return;
            queued = true;
            requestAnimationFrame(update);
        };
        window.addEventListener('scroll', () => {
            scroll = window.scrollY;
            queue();
        }, { passive: true });
        document.addEventListener('pointermove', event => {
            if (event.pointerType !== 'mouse') return;
            mx = event.clientX / window.innerWidth - 0.5;
            my = event.clientY / window.innerHeight - 0.5;
            queue();
        });
    }

    /* ---------------- Loading screen ---------------- */

    function startLoader() {
        document.body.classList.add('is-loading');
        loader.querySelectorAll('[data-draw]').forEach(shape => {
            try {
                shape.style.setProperty('--len', String(Math.ceil(shape.getTotalLength()) + 2));
            } catch (error) {
                shape.style.setProperty('--len', '3000');
            }
        });
        loader.classList.add('is-drawing');
        const count = $('#loader-count');
        const run = now => {
            if (state.ready) return;
            const progress = Math.min(1, (Date.now() - startedAt) / LOADER_MS);
            // Slow at the end, and it waits at 99 until the barbers have arrived.
            const eased = 1 - Math.pow(1 - progress, 2.2);
            const value = state.info || state.loadError ? Math.floor(eased * 100) : Math.min(99, Math.floor(eased * 100));
            count.textContent = pad(value, 3);
            requestAnimationFrame(run);
        };
        requestAnimationFrame(run);
    }

    function finishLoader() {
        $('#loader-count').textContent = '100';
        document.body.classList.remove('is-loading');
        document.body.classList.add('is-ready');
        state.ready = true;
    }

    /* ---------------- Mouse ring ---------------- */

    function startCursor() {
        const fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        if (!fine || reducedMotion) return;
        document.documentElement.classList.add('has-cursor');
        const label = cursor.firstElementChild;
        let x = -200;
        let y = -200;
        let tx = -200;
        let ty = -200;
        let raf = 0;
        const follow = () => {
            x += (tx - x) * 0.22;
            y += (ty - y) * 0.22;
            cursor.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
            raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(follow) : 0;
        };
        document.addEventListener('pointermove', event => {
            if (event.pointerType !== 'mouse') return;
            tx = event.clientX;
            ty = event.clientY;
            // Over a photo: "Choose", or "Book" over the chosen one.
            const card = sheetRoot.hidden ? event.target.closest?.('.card[data-barber]') : null;
            let text = '';
            if (card) {
                const chosen = Number(card.dataset.barber) === state.selectedId;
                text = chosen && isOpen(activeBarber()) && state.info?.open ? t('cursor.book') : t('cursor.choose');
            }
            if (label.textContent !== text) label.textContent = text;
            cursor.classList.toggle('is-on', Boolean(text));
            if (!raf) raf = requestAnimationFrame(follow);
        });
        document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
        // Scrolling moves the photos away from under the mouse.
        window.addEventListener('scroll', () => cursor.classList.remove('is-on'), { passive: true });
    }

    /* ---------------- Scrolling into view ---------------- */

    function startReveal() {
        const targets = document.querySelectorAll('.reveal-up, .draw-ready, .reveal-letters');
        if (!('IntersectionObserver' in window)) {
            targets.forEach(element => element.classList.add('in'));
            return;
        }
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('in');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.2, rootMargin: '0px 0px -40px 0px' });
        targets.forEach(element => observer.observe(element));
    }

    /* ---------------- Page ---------------- */

    function renderLanguages() {
        $('#langs').innerHTML = LANGS.map(lang => `
            <button type="button" data-lang="${lang.code}" aria-pressed="${lang.code === state.lang}" lang="${lang.code}">${esc(lang.label)}</button>`).join('');
    }

    function applyLanguage() {
        const lang = LANGS.find(item => item.code === state.lang) || LANGS[0];
        document.documentElement.lang = lang.code;
        document.documentElement.dir = lang.dir;
        document.querySelectorAll('[data-t]').forEach(element => {
            element.textContent = t(element.dataset.t);
        });
        $('#loader').setAttribute('aria-label', t('loading'));
        $('#badge').setAttribute('aria-label', t('nav.book'));
        renderLanguages();
        renderPage();
        if (!sheetRoot.hidden) renderSheet();
    }

    // Whether the shop is open now comes from the server, in the shop's time zone (a night that
    // runs past midnight still belongs to the day the shop opened).
    function todayOpenText(info) {
        const today = parseDate(info.today);
        if (info.hours.closed_weekdays.includes(today.weekday)) return { open: false, text: t('hours.closedToday') };
        if (info.open_now) return { open: true, text: t('hours.openNow', { close: closingTime(info.hours.close) }) };
        return { open: false, text: t('hours.today', { open: formatTime(info.hours.open), close: closingTime(info.hours.close) }) };
    }

    // The old default name counts as no name.
    function shopName(shop) {
        const name = String(shop?.name || '').trim();
        return name && !['XBARBER SHOP', 'XOSHAWI BARBER', 'XOSHAWI STUDIO'].includes(name.toUpperCase()) ? name : 'XOSHAWIS STUDIO';
    }

    /* ---------------- The visitor's own booking ---------------- */
    /*
     * One booking at a time per phone number. Each booking made on this phone is kept here (its id
     * and the secret that lets this phone cancel it); only this phone can see and cancel it.
     */
    const MINE_KEY = 'xbarber-my-bookings';

    // The name and number this phone booked with before; they fill the form.
    async function loadMe() {
        try {
            state.me = await request('/api/public/me');
        } catch (error) {
            state.me = null;
        }
    }

    function storedBookings() {
        try {
            const list = JSON.parse(localStorage.getItem(MINE_KEY) || '[]');
            return Array.isArray(list) ? list.filter(item => item && item.id && item.token).slice(-5) : [];
        } catch (error) {
            return [];
        }
    }

    function storeBookings(list) {
        try {
            localStorage.setItem(MINE_KEY, JSON.stringify(list.slice(-5)));
        } catch (error) {
            // Private mode: the booking can still be cancelled by calling the shop.
        }
    }

    async function loadMine() {
        const stored = storedBookings();
        if (!stored.length) {
            state.mine = [];
            renderMine();
            return;
        }
        try {
            const data = await request('/api/public/mine', { method: 'POST', body: JSON.stringify({ items: stored }) });
            state.mine = data.bookings || [];
            // Bookings that are over, finished or cancelled are forgotten.
            storeBookings(stored.filter(item => state.mine.some(booking => booking.id === item.id)));
        } catch (error) {
            // Kept for the next time the page opens.
        }
        renderMine();
    }

    function mineWhen(booking) {
        return `${relativeDay(booking.date)} · ${slotTime(booking.time, booking.night)}`;
    }

    // A short message after cancelling ("Your booking was cancelled."), shown for a few seconds.
    function noteMine(message) {
        state.mineNote = message;
        renderMine();
        clearTimeout(state.mineNoteTimer);
        state.mineNoteTimer = setTimeout(() => {
            state.mineNote = '';
            renderMine();
        }, 8000);
    }

    function renderMine() {
        const box = $('#my-bookings');
        const list = state.mine || [];
        const message = state.mineNote || '';
        box.hidden = !list.length && !message;
        box.innerHTML = `
            ${message ? `<p class="mine mine-note">${esc(message)}</p>` : ''}
            ${list.map(booking => `
                <div class="mine">
                    <div class="mine-text">
                        <small>${esc(t('mine.title'))}</small>
                        <strong>${esc(`${booking.barber} · ${mineWhen(booking)}`)}</strong>
                    </div>
                    <button type="button" class="btn btn-ghost btn-small" data-cancel-booking="${esc(booking.id)}">${esc(t('mine.cancel'))}</button>
                </div>`).join('')}`;
    }

    async function cancelMine(id) {
        const booking = (state.mine || []).find(item => item.id === id);
        const stored = storedBookings().find(item => item.id === id);
        if (!booking || !stored) return;
        if (!window.confirm(t('mine.confirm', { barber: booking.barber, when: mineWhen(booking) }))) return;
        const forget = () => {
            storeBookings(storedBookings().filter(item => item.id !== id));
            state.mine = (state.mine || []).filter(item => item.id !== id);
        };
        try {
            await request('/api/public/cancel', { method: 'POST', body: JSON.stringify({ id, token: stored.token }) });
            forget();
            noteMine(t('mine.cancelled'));
            loadInfo();
        } catch (error) {
            if (error.code === 'gone' || error.code === 'started') {
                forget();
                noteMine(t('mine.cantCancel'));
            } else {
                window.alert(t('err.network'));
            }
        }
    }

    function renderPage() {
        const info = state.info;
        renderCarousel(false);
        if (!info) return;

        const shop = info.shop || {};
        document.title = `${shopName(shop)} · ${t('nav.book')}`;
        $('#hero-eyebrow').textContent = [t('hero.eyebrow'), shop.address].filter(Boolean).join(' · ');
        const status = todayOpenText(info);
        $('#hero-hours').innerHTML = `<span class="dot ${status.open ? 'dot-on' : ''}"></span><span>${esc(status.text)}</span>`;
        $('#closed-banner').hidden = info.open;
        $('#closed-banner').textContent = t('closed.banner');

        $('#footer-name').textContent = shopName(shop).toUpperCase();
        $('#footer-hours').textContent = t('footer.daily', { open: formatTime(info.hours.open), close: closingTime(info.hours.close) });
        const closedDays = info.hours.closed_weekdays.map(day => WEEKDAYS[state.lang][day]).join(state.lang === 'en' ? ', ' : '، ');
        $('#footer-closed').textContent = closedDays ? t('footer.closedDays', { days: closedDays }) : '';
        $('#footer-address').textContent = shop.address || '';
        const footerPhone = $('#footer-phone');
        footerPhone.hidden = !shop.phone;
        if (shop.phone) {
            footerPhone.href = `tel:${String(shop.phone).replace(/[^\d+]/g, '')}`;
            footerPhone.textContent = shop.phone;
        }
        renderSocial(shop);
        renderMine();
    }

    // "See our work" (Instagram) and the WhatsApp button. The links are set in the cashier (Settings, Shop).
    function renderSocial(shop) {
        const links = [
            { name: 'whatsapp', url: shop.whatsapp }
        ].filter(link => /^https:\/\//.test(String(link.url || '')));
        const social = $('#footer-social');
        social.hidden = !links.length;
        social.setAttribute('aria-label', t('footer.follow'));
        social.innerHTML = links.map(link => `
            <a class="social-link" href="${esc(link.url)}" target="_blank" rel="noopener noreferrer"
                aria-label="${esc(t(`footer.${link.name}`))}" title="${esc(t(`footer.${link.name}`))}">${brandIcon(link.name)}</a>`).join('');
        // "See our work" opens the Instagram page.
        const work = $('#footer-work');
        const instagram = /^https:\/\//.test(String(shop.instagram || '')) ? shop.instagram : '';
        work.hidden = !instagram;
        if (instagram) {
            work.href = instagram;
            work.innerHTML = `${brandIcon('instagram')}<span>${esc(t('footer.seeWork'))}</span>${icon('next', 'flip-rtl')}`;
        }
    }

    // Loads (or reloads) the shop and its barbers, keeping the same barber in the middle.
    async function loadInfo() {
        state.loadError = false;
        try {
            state.info = await request('/api/public/info');
        } catch (error) {
            if (!state.info) state.loadError = true;
        }
        renderPage();
        if (!state.ready) {
            // Let the logo finish its animation before the page shows.
            const wait = Math.max(0, LOADER_MS - (Date.now() - startedAt));
            setTimeout(finishLoader, wait);
        }
    }

    /* ---------------- Booking sheet ---------------- */

    function openSheet(barberId) {
        const barber = state.info?.barbers.find(item => item.id === barberId);
        if (!barber) return;
        Object.assign(state, {
            barber, days: [], dayIndex: 0, time: null, step: 'time', notice: '', errors: {}, booked: null, sending: false, loadingDays: true
        });
        if (!state.name && state.me?.name) state.name = state.me.name;
        if (!state.phone && state.me?.phone) state.phone = state.me.phone;
        state.lastFocus = document.activeElement;
        sheetRoot.hidden = false;
        document.body.classList.add('sheet-open');
        requestAnimationFrame(() => sheetRoot.classList.add('show'));
        renderSheet();
        sheet.focus({ preventScroll: true });
        loadDays(true);
        clearInterval(state.refreshTimer);
        state.refreshTimer = setInterval(() => {
            if (state.step === 'time' && !document.hidden) loadDays(false);
        }, REFRESH_MS);
    }

    function closeSheet() {
        clearInterval(state.refreshTimer);
        sheetRoot.classList.remove('show');
        document.body.classList.remove('sheet-open');
        setTimeout(() => {
            sheetRoot.hidden = true;
            sheet.innerHTML = '';
        }, 250);
        if (state.booked) loadInfo();
        if (state.lastFocus && document.contains(state.lastFocus)) state.lastFocus.focus({ preventScroll: true });
    }

    async function loadDays(first) {
        if (!state.barber) return;
        try {
            const data = await request(`/api/public/availability?barber=${state.barber.id}`);
            state.days = data.days || [];
            if (state.info) state.info.open = data.open;
            if (first) {
                const firstFree = state.days.findIndex(day => day.free.length);
                state.dayIndex = firstFree >= 0 ? firstFree : 0;
            }
            // A time someone else just took is no longer selected.
            const day = state.days[state.dayIndex];
            if (state.time && (!day || !day.free.includes(state.time))) {
                state.time = null;
                state.notice = t('err.taken');
            }
        } catch (error) {
            if (first) state.notice = t('err.network');
        }
        state.loadingDays = false;
        if (state.step === 'time') renderSheet();
    }

    function sheetHeader() {
        const barber = state.barber;
        const steps = ['time', 'details', 'done'];
        const current = steps.indexOf(state.step);
        return `
            <div class="sheet-head">
                ${state.step === 'details' ? `<button type="button" class="icon-btn" data-back aria-label="${esc(t('common.back'))}">${icon('back', 'flip-rtl')}</button>` : ''}
                <span class="sheet-avatar">${barber.photo ? `<img src="${esc(barber.photo)}" alt="">` : esc(initial(barber.name))}</span>
                <div class="sheet-who">
                    <small>${esc(t('sheet.with'))}</small>
                    <h2 id="sheet-title">${esc(barber.name)}</h2>
                </div>
                <button type="button" class="icon-btn" data-close aria-label="${esc(t('common.close'))}">${icon('close')}</button>
            </div>
            <div class="progress" aria-hidden="true">
                ${['sheet.step1', 'sheet.step2', 'sheet.step3'].map((key, index) => `
                    <span class="${index < current ? 'is-done' : index === current ? 'is-current' : ''}">${esc(t(key))}</span>`).join('')}
            </div>`;
    }

    function dayChip(day, index) {
        const date = parseDate(day.date);
        const today = state.info.today;
        const name = day.date === today ? t('day.today') : day.date === addDays(today, 1) ? t('day.tomorrow') : WEEKDAYS_SHORT[state.lang][date.weekday];
        let note;
        if (day.status === 'closed') note = t('sheet.closed');
        else if (day.status === 'off') note = t('sheet.off');
        else if (!day.free.length) note = t('sheet.full');
        else note = t('sheet.free', { n: day.free.length });
        const usable = day.status === 'open' && day.free.length > 0;
        return `
            <button type="button" class="day ${usable ? '' : 'is-empty'}" data-day="${index}" aria-pressed="${index === state.dayIndex}" ${usable ? '' : 'disabled'}>
                <small>${esc(name)}</small>
                <strong>${date.day}</strong>
                <em>${esc(note)}</em>
            </button>`;
    }

    function timeStep() {
        if (state.loadingDays) return `<p class="notice notice-soft">${esc(t('sheet.loading'))}</p>`;
        if (!state.info.open) return `<p class="notice">${esc(t('err.closed'))}</p>`;
        const day = state.days[state.dayIndex];
        const anyFree = state.days.some(item => item.free.length);
        let times = '';
        if (!day) {
            times = `<p class="empty-day">${esc(t('err.network'))}</p>`;
        } else if (day.status === 'closed') {
            times = `<p class="empty-day">${esc(t('sheet.closedDay'))}</p>`;
        } else if (day.status === 'off') {
            times = `<p class="empty-day">${esc(t('sheet.offDay', { name: state.barber.name }))}</p>`;
        } else if (!day.free.length && !day.taken.length) {
            times = `<p class="empty-day">${esc(t('sheet.noneDay'))}</p>`;
        } else {
            // The server sends the times in order, after-midnight ones last, taken ones with the name.
            const all = day.slots || [...day.free.map(time => ({ time, free: true })), ...day.taken.map(time => ({ time, free: false }))]
                .sort((a, b) => a.time.localeCompare(b.time));
            let nightShown = false;
            const timeButton = slot => {
                // A line before the first time after midnight.
                const divider = slot.night && !nightShown ? `<p class="times-night">${esc(t('sheet.afterMidnight'))}</p>` : '';
                if (slot.night) nightShown = true;
                if (slot.free) {
                    return `${divider}<button type="button" class="time" data-time="${esc(slot.time)}" aria-pressed="${slot.time === state.time}">${esc(formatTime(slot.time))}</button>`;
                }
                const who = String(slot.name || '').trim();
                return `${divider}<button type="button" class="time is-taken" disabled aria-label="${esc([formatTime(slot.time), t('sheet.taken'), who].filter(Boolean).join(' · '))}">
                        <span class="time-at">${esc(formatTime(slot.time))}</span>
                        ${who ? `<span class="time-who" dir="auto">${esc(who)}</span>` : ''}
                    </button>`;
            };
            times = `
                <div class="times" role="group" aria-label="${esc(t('sheet.pickTime'))}">
                    ${all.map(timeButton).join('')}
                </div>
                <div class="time-legend">
                    <span><i></i>${esc(t('sheet.legendFree'))}</span>
                    <span><i class="legend-taken"></i>${esc(t('sheet.legendTaken'))}</span>
                </div>
                ${day.free.length ? '' : `<p class="empty-day empty-day-spaced">${esc(t('sheet.noneDay'))}</p>`}`;
        }
        return `
            ${state.notice ? `<p class="notice" role="alert">${esc(state.notice)}</p>` : ''}
            ${anyFree ? '' : `<p class="notice notice-soft">${esc(t('sheet.noDays'))}</p>`}
            <span class="label">${esc(t('sheet.pickDay'))}</span>
            <div class="days">${state.days.map(dayChip).join('')}</div>
            <span class="label">${esc(t('sheet.pickTime'))}</span>
            ${times}`;
    }

    function isNight(day, time) {
        return Boolean(day?.slots?.find(slot => slot.time === time)?.night);
    }

    function chosenText() {
        const day = state.days[state.dayIndex];
        return t('sheet.chosen', { day: relativeDay(day.date), time: slotTime(state.time, isNight(day, state.time)) });
    }

    function detailsStep() {
        const error = key => state.errors[key] ? `<span class="field-error" id="err-${key}">${esc(state.errors[key])}</span>` : '';
        return `
            ${state.notice ? `<p class="notice" role="alert">${esc(state.notice)}</p>` : ''}
            <div class="choice-summary">
                ${icon('clock')}
                <div><small>${esc(state.barber.name)}</small><strong>${esc(chosenText())}</strong></div>
                <button type="button" class="link-btn" data-back>${esc(t('sheet.change'))}</button>
            </div>
            <form data-details novalidate>
                <label class="field">
                    <span>${esc(t('form.name'))}</span>
                    <input type="text" name="name" maxlength="60" autocomplete="name" placeholder="${esc(t('form.namePh'))}" value="${esc(state.name)}" ${state.errors.name ? 'aria-invalid="true" aria-describedby="err-name"' : ''}>
                    ${error('name')}
                </label>
                <label class="field">
                    <span>${esc(t('form.phone'))}</span>
                    <input type="tel" name="phone" maxlength="30" autocomplete="tel" inputmode="tel" dir="ltr" placeholder="${esc(t('form.phonePh'))}" value="${esc(state.phone)}" ${state.errors.phone ? 'aria-invalid="true" aria-describedby="err-phone"' : ''}>
                    ${error('phone')}
                </label>
                ${state.me?.phone && state.phone === state.me.phone ? `<p class="privacy">${esc(t('form.savedPhone'))}</p>` : ''}
                <p class="privacy">${esc(t('form.note'))}</p>
                <button type="submit" hidden></button>
            </form>`;
    }

    function doneStep() {
        const booked = state.booked;
        const phone = state.info?.shop?.phone;
        return `
            <div class="done">
                <svg class="done-check" viewBox="0 0 88 88" aria-hidden="true">
                    <circle cx="44" cy="44" r="40"/>
                    <path d="M27 45 39 57 62 32"/>
                </svg>
                <h2 class="display">${esc(t('done.title'))}</h2>
                <p class="done-when">${esc(t('done.when', { day: formatDateLong(booked.date), time: slotTime(booked.time, isNight(state.days.find(day => day.date === booked.date), booked.time)) }))}</p>
                <p>${esc(booked.barber)}</p>
                <p class="done-note">${esc(t('done.note'))}</p>
                ${phone ? `<a class="btn btn-ghost btn-small" href="tel:${esc(String(phone).replace(/[^\d+]/g, ''))}" dir="ltr">${esc(t('done.call'))} · ${esc(phone)}</a>` : ''}
            </div>`;
    }

    function sheetFooter() {
        if (state.step === 'time') {
            const ready = Boolean(state.time);
            return `
                <div class="sheet-foot">
                    <button type="button" class="btn btn-light btn-block" data-continue ${ready ? '' : 'disabled'}>
                        ${esc(ready ? `${t('sheet.continue')} · ${formatTime(state.time)}` : t('sheet.pickFirst'))}
                    </button>
                </div>`;
        }
        if (state.step === 'details') {
            return `
                <div class="sheet-foot">
                    <button type="button" class="btn btn-light btn-block" data-confirm ${state.sending ? 'disabled' : ''}>${esc(t(state.sending ? 'form.sending' : 'form.confirm'))}</button>
                </div>`;
        }
        return `
            <div class="sheet-foot">
                <button type="button" class="btn btn-light btn-block" data-close>${esc(t('done.close'))}</button>
            </div>`;
    }

    function renderSheet() {
        if (!state.barber) return;
        const daysScroll = sheet.querySelector('.days')?.scrollLeft || 0;
        const bodyScroll = sheet.querySelector('.sheet-body')?.scrollTop || 0;
        const body = state.step === 'time' ? timeStep() : state.step === 'details' ? detailsStep() : doneStep();
        sheet.innerHTML = `${sheetHeader()}<div class="sheet-body">${body}</div>${sheetFooter()}`;
        const days = sheet.querySelector('.days');
        if (days) days.scrollLeft = daysScroll;
        const scroller = sheet.querySelector('.sheet-body');
        if (scroller) scroller.scrollTop = bodyScroll;
    }

    function goToDetails() {
        if (!state.time) return;
        state.step = 'details';
        state.notice = '';
        renderSheet();
        sheet.querySelector('.sheet-body').scrollTop = 0;
        const input = sheet.querySelector('[name="name"]');
        if (input) setTimeout(() => input.focus(), 60);
    }

    // An Iraqi mobile number (0750…, 077…, 078…, 079…, or with +964), also typed with Kurdish digits.
    function isIraqiMobile(value) {
        let digits = String(value || '')
            .replace(/[\u0660-\u0669]/g, digit => String(digit.charCodeAt(0) - 0x0660))
            .replace(/[\u06F0-\u06F9]/g, digit => String(digit.charCodeAt(0) - 0x06F0))
            .replace(/\D+/g, '');
        if (digits.startsWith('00964')) digits = digits.slice(5);
        else if (digits.startsWith('964')) digits = digits.slice(3);
        if (digits.startsWith('0')) digits = digits.slice(1);
        return /^7[5789]\d{8}$/.test(digits);
    }

    function validate() {
        const errors = {};
        if (state.name.trim().length < 2) errors.name = t('err.name');
        if (!isIraqiMobile(state.phone)) errors.phone = t('err.phone');
        state.errors = errors;
        return !Object.keys(errors).length;
    }

    async function confirmBooking() {
        if (state.sending) return;
        if (!validate()) {
            state.notice = '';
            renderSheet();
            sheet.querySelector('[aria-invalid="true"]')?.focus();
            return;
        }
        state.sending = true;
        state.notice = '';
        renderSheet();
        const day = state.days[state.dayIndex];
        try {
            const result = await request('/api/public/book', {
                method: 'POST',
                body: JSON.stringify({ barber_id: state.barber.id, date: day.date, time: state.time, name: state.name.trim(), phone: state.phone.trim() })
            });
            state.booked = result.booking;
            state.step = 'done';
            // Kept on this phone, so the booking can be cancelled from the top of the page.
            if (result.booking?.token) storeBookings([...storedBookings(), { id: result.booking.id, token: result.booking.token }]);
            loadMine();
            loadMe();
        } catch (error) {
            const code = error.code;
            if (code === 'taken') {
                // Back to the times, which are loaded again.
                state.step = 'time';
                state.time = null;
                state.notice = t('err.taken');
                state.sending = false;
                await loadDays(false);
                state.notice = t('err.taken');
            } else if (code === 'name' || code === 'phone') {
                state.errors = { [code]: t(`err.${code}`) };
            } else if (code === 'cooldown') {
                state.notice = t('err.cooldown', { phone: error.data?.phone || '', hours: error.data?.hours || 24 });
            } else if (['limit', 'busy', 'closed', 'blocked'].includes(code)) {
                state.notice = t(`err.${code}`);
            } else {
                state.notice = t('err.network');
            }
        }
        state.sending = false;
        renderSheet();
    }

    /* ---------------- Events ---------------- */


    document.addEventListener('click', event => {
        const lang = event.target.closest('[data-lang]');
        if (lang) {
            state.lang = lang.dataset.lang;
            try {
                localStorage.setItem(STORAGE_KEY, state.lang);
            } catch (error) {
                // Ignore: the choice still applies until the page closes.
            }
            applyLanguage();
            return;
        }
        const cancel = event.target.closest('[data-cancel-booking]');
        if (cancel) {
            cancelMine(cancel.dataset.cancelBooking);
            return;
        }
        if (event.target.closest('[data-retry]')) {
            loadInfo();
            return;
        }
        // "Book now" books with the chosen barber; before one is chosen it shows the barbers.
        if (event.target.closest('[data-book-active]')) {
            const barber = activeBarber();
            if (barber && isOpen(barber) && state.info?.open) openSheet(barber.id);
            else carousel.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }
        const book = event.target.closest('[data-book]');
        if (book) {
            openSheet(Number(book.dataset.book));
            return;
        }
        const card = event.target.closest('.card[data-barber]');
        if (card) {
            const id = Number(card.dataset.barber);
            // The chosen barber tapped again opens the booking.
            if (id === state.selectedId) {
                const barber = activeBarber();
                if (isOpen(barber) && state.info?.open) openSheet(barber.id);
            } else {
                chooseBarber(id);
            }
            return;
        }

        if (sheetRoot.hidden) return;
        if (event.target === sheetRoot || event.target.closest('[data-close]')) {
            closeSheet();
            return;
        }
        if (event.target.closest('[data-back]')) {
            state.step = 'time';
            state.notice = '';
            renderSheet();
            return;
        }
        const dayButton = event.target.closest('[data-day]');
        if (dayButton && !dayButton.disabled) {
            state.dayIndex = Number(dayButton.dataset.day);
            state.time = null;
            state.notice = '';
            renderSheet();
            return;
        }
        const timeButton = event.target.closest('[data-time]');
        if (timeButton) {
            state.time = timeButton.dataset.time;
            state.notice = '';
            renderSheet();
            return;
        }
        if (event.target.closest('[data-continue]')) {
            goToDetails();
            return;
        }
        if (event.target.closest('[data-confirm]')) confirmBooking();
    });

    document.addEventListener('input', event => {
        const input = event.target;
        if (!input.closest('[data-details]')) return;
        if (input.name === 'name' || input.name === 'phone') {
            state[input.name] = input.value;
            if (state.errors[input.name]) {
                delete state.errors[input.name];
                input.removeAttribute('aria-invalid');
                input.parentElement.querySelector('.field-error')?.remove();
            }
        }
    });

    document.addEventListener('submit', event => {
        if (!event.target.closest('[data-details]')) return;
        event.preventDefault();
        confirmBooking();
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !sheetRoot.hidden) closeSheet();
        // Keep the keyboard inside the booking window while it is open.
        if (event.key === 'Tab' && !sheetRoot.hidden) {
            const focusable = [...sheet.querySelectorAll('button:not([disabled]), input, a[href]')];
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    // The next free times stay fresh while the page is open.
    setInterval(() => {
        if (!document.hidden && sheetRoot.hidden && state.info) loadInfo().then(loadMine);
    }, 60000);

    $('#footer-year').textContent = String(new Date().getFullYear());
    renderTools();
    renderBand();
    startLoader();
    applyLanguage();
    loadInfo().then(loadMine);
    loadMe();
    startReveal();
    startCursor();
    startParallax();
}());
