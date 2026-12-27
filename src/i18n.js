/* OpenShifting — i18n (ru/en) */
(function (root) {
  const dict = {
    ru: {
      appName: 'OpenShifting',
      tagline: 'Локальный дневник и инструменты шифтинга',
      nav_dashboard: 'Главная', nav_scripts: 'Скрипты', nav_journal: 'Дневник', nav_methods: 'Методы',
      nav_portals: 'Порталы', nav_characters: 'Спутники', nav_affirmations: 'Аффирмации', nav_tools: 'Таймеры', nav_settings: 'Настройки',

      onboard_title: 'OpenShifting',
      onboard_sub: 'Всё хранится только на Ваших устройствах. Аккаунт локальный, сервера нет.',
      onboard_lang: 'Язык интерфейса', onboard_name: 'Как к Вам обращаться', onboard_name_ph: 'Имя или ник',
      onboard_email: 'Почта (необязательно)', onboard_email_ph: 'you@example.com',
      onboard_pass: 'Пароль блокировки (необязательно)', onboard_pass_ph: 'Оставьте пустым, если не нужен',
      onboard_note: 'Пароль шифрует данные на этом устройстве. Восстановить его нельзя.',
      onboard_start: 'Начать', onboard_google: 'Войти через Google',
      onboard_google_hint: 'Google-вход работает, если указать свой OAuth Client ID в настройках. Без него просто продолжайте без Google.',

      dash_hello: 'Здравствуйте', dash_streak: 'Серия дней', dash_shiftDays: 'Дней практики', dash_scripts: 'Скриптов',
      dash_quick: 'Быстрые действия', dash_newScript: 'Новый скрипт', dash_journal: 'Записать попытку',
      dash_enterPortal: 'Открыть портал', dash_timer: 'Таймер сессии',
      dash_todayFocus: 'Фокус на сегодня', dash_affirmation: 'Аффирмация дня',
      dash_lastScript: 'Последний скрипт', dash_noScript: 'Скриптов пока нет — создайте первый.',
      dash_plan: 'План на сегодня', dash_planWrite: 'Написать скрипт', dash_planRead: 'Прочитать скрипт перед сном',
      dash_planJournal: 'Записать попытку', dash_planMethod: 'Пройти метод', dash_planDone: 'сделано',

      scripts_title: 'Скрипты', scripts_new: 'Создать скрипт', scripts_search: 'Поиск по скриптам',
      scripts_type: 'Тип реальности',
      scripts_type_DR: 'DR — желаемая реальность', scripts_type_WR: 'WR — рабочая реальность',
      scripts_type_DRShort: 'DR', scripts_type_WRShort: 'WR',
      scripts_type_DRHint: 'DR — реальность, в которую Вы хотите попасть.',
      scripts_type_WRHint: 'WR — другая реальность, в которую Вы уже умеете возвращаться. Это не метод, а тип реальности: скрипт для WR пишется так же, как для DR.',
      scripts_method: 'Метод', scripts_noMethod: 'Без метода',
      scripts_tags: 'Теги (через запятую)', scripts_text: 'Текст скрипта', scripts_text_ph: 'Введите ваш скрипт…',
      scripts_aff: 'Аффирмация для чтения (необязательно)', scripts_aff_ph: 'Короткая фраза, которая всплывает во время чтения',
      scripts_scene: 'Картинка-обложка', scripts_scene_none: 'Без картинки',
      scripts_read: 'Читать', scripts_edit: 'Изменить', scripts_fav: 'В избранное', scripts_unfav: 'Убрать из избранного',
      scripts_delete: 'Удалить', scripts_words: 'слов', scripts_mins: 'мин',
      scripts_empty: 'Скриптов пока нет. Создайте первый или возьмите шаблон.',
      scripts_templates: 'Шаблоны', scripts_save: 'Сохранить', scripts_cancel: 'Отмена', scripts_confirmDel: 'Убрать скрипт?',
      scripts_all: 'Все', scripts_dr: 'DR', scripts_wr: 'WR', scripts_favs: 'Избранное',

      reader_speed: 'Скорость прокрутки', reader_font: 'Размер текста', reader_start: 'Читать', reader_stop: 'Пауза',
      reader_done: 'Отметить прочитанным', reader_back: 'Назад', reader_loop: 'Аффирмации во время чтения', reader_affirm: 'Аффирмация',
      reader_timer: 'Осталось', reader_words: 'слов',

      journal_title: 'Дневник попыток и симптомов', journal_new: 'Новая запись',
      journal_date: 'Дата', journal_mood: 'Настроение (1–10)', journal_sleep: 'Качество сна (1–10)',
      journal_symptoms: 'Симптомы', journal_note: 'Заметки', journal_outcome: 'Получилось?',
      journal_empty: 'Записей пока нет.', journal_total: 'Всего записей', journal_avgMood: 'Среднее настроение',
      journal_saveOk: 'Запись сохранена', journal_titleField: 'Заголовок',
      journal_yes: 'Да', journal_no: 'Нет', journal_partial: 'Частично',
      sym_tingle: 'Покалывание/мурашки', sym_float: 'Чувство парения', sym_fall: 'Ощущение падения',
      sym_heaviness: 'Тяжесть/давление', sym_flashes: 'Вспышки света', sym_sounds: 'Щелчки/звуки',
      sym_voices: 'Голоса/шёпот', sym_smell: 'Запахи', sym_numb: 'Онемение', sym_heat: 'Жар/холод',
      sym_dreams: 'Яркие сны', sym_none: 'Ничего особенного',

      methods_title: 'Методы шифтинга', methods_use: 'Сделать скрипт по методу', methods_steps: 'Шаги',
      methods_done: 'Понятно', methods_about: 'О методе', methods_new: 'Добавить свой метод',
      methods_name: 'Название', methods_desc: 'Описание', methods_stepsEdit: 'Шаги (по одному на строку)',
      methods_icon: 'Иконка', methods_empty: 'Шагов пока нет.', methods_custom: 'Свой метод', methods_edit: 'Изменить',
      methods_delete: 'Удалить метод', methods_confirmDel: 'Убрать метод?',
      methods_useInScript: 'Открыть скрипт с шагами метода',
      methods_mine: 'Мои методы', methods_builtin: 'Встроенные методы',

      portals_title: 'Порталы', portals_new: 'Создать портал',
      portals_scene: 'Сцена',
      portals_desc: 'Описание сцены', portals_aff: 'Утверждение при входе', portals_emoji: 'Картинка', portals_name: 'Название',
      portals_empty: 'Порталов пока нет. Создайте свой первый.', portals_exit: 'Выйти',
      portals_breath: 'Дышите ровно. Вы на своём месте.', portals_enter: 'Войти в портал',
      portals_hint: 'Портал — это место, в которое Вы входите перед сном или во время практики: картинка, описание сцены и утверждение. Нажмите на карточку, чтобы открыть портал на весь экран.',

      chars_title: 'Спутники', chars_new: 'Добавить спутника', chars_name: 'Имя', chars_role: 'Роль',
      chars_desc: 'Описание', chars_traits: 'Черты', chars_empty: 'Спутников пока нет.', chars_portrait: 'Портрет',
      chars_hint: 'Спутники — персонажи Вашей желаемой реальности: имя, роль, описание, черты и портрет. Они помогают удерживать внимание на DR.',

      aff_title: 'Аффирмации', aff_new: 'Добавить аффирмацию', aff_text: 'Текст аффирмации',
      aff_empty: 'Добавьте фразы, которые помогают Вам быть там.', aff_use_in_reader: 'Показывать во время чтения скрипта',
      aff_hint: 'Аффирмации показываются в режиме чтения скрипта по одной и по кругу. Случайного выбора здесь нет: Вы читаете их сами.',

      tools_title: 'Таймеры и практики', tools_session: 'Таймер сессии', tools_min: 'Минут', tools_seconds: 'секунд',
      tools_start: 'Старт', tools_pause: 'Пауза', tools_reset: 'Сброс', tools_done: 'Готово!',
      tools_breath: 'Дыхание 4-7-8', tools_inhale: 'Вдох', tools_hold: 'Задержка', tools_exhale: 'Выдох',
      tools_remind: 'Напоминание (минут)', tools_remindSet: 'Запланировать', tools_remindCleared: 'Напоминание убрано',

      settings_title: 'Настройки', settings_lang: 'Язык', settings_theme: 'Тема', settings_theme_dark: 'Тёмная', settings_theme_light: 'Светлая',
      settings_ui: 'Интерфейс',
      settings_motion: 'Плавные переходы', settings_motionHint: 'Плавное появление экранов и карточек, мягкие переходы между разделами.',
      settings_glass: 'Жидкое стекло', settings_glassHint: 'Полупрозрачные панели с размытием фона, как в iOS.',
      settings_profile: 'Профиль', settings_name: 'Имя', settings_email: 'Почта', settings_save: 'Сохранить',
      settings_security: 'Безопасность и пароль', settings_pwd: 'Новый пароль (блокировка)', settings_pwdHint: 'Пароль используется для шифрования хранилища. Пусто = без блокировки.',
      settings_lock: 'Заблокировать сейчас', settings_removePwd: 'Снять пароль', settings_pwdSet: 'Пароль установлен', settings_pwdRemoved: 'Пароль снят',
      settings_sync: 'Синхронизация между устройствами', settings_syncIntro: 'На ПК включите сервер синхронизации, на телефоне введите адрес и код.',
      settings_syncServer: 'Сервер синхронизации', settings_syncStart: 'Включить', settings_syncStop: 'Выключить',
      settings_syncCode: 'Код сопряжения', settings_syncAddr: 'Адрес для телефона', settings_syncScan: 'QR-код', settings_syncRunning: 'Сервер работает',
      settings_syncStopped: 'Сервер выключен', settings_syncHost: 'Адрес ПК (host:port)', settings_syncKey: 'Код',
      settings_syncGo: 'Синхронизировать', settings_syncOk: 'Синхронизировано', settings_syncErr: 'Не удалось подключиться',
      settings_syncLast: 'Последняя синхронизация', settings_port: 'Порт', settings_syncWarn: 'Включайте сервер только в доверенной сети: код защищает данные от чужих.',
      settings_data: 'Данные', settings_export: 'Экспорт файла', settings_import: 'Импорт файла', settings_imported: 'Импортировано',
      settings_about: 'О приложении', settings_aboutText: 'OpenShifting 1.0.1 — бесплатное приложение с открытым кодом. Всё хранится локально, синхронизация — напрямую между устройствами.',
      settings_storage: 'Где лежат данные', settings_storagePortable: 'Портативный режим: папка OpenShifting-data рядом с OpenShifting.exe',
      settings_storageInstall: 'Установленная версия: %APPDATA%\\OpenShifting\\data',

      lock_title: 'Введите пароль', lock_unlock: 'Открыть', lock_wrong: 'Неверный пароль', lock_logout: 'Заблокировать',

      common_save: 'Сохранить', common_cancel: 'Отмена', common_close: 'Закрыть', common_delete: 'Удалить',
      common_yes: 'Да', common_no: 'Нет', common_back: 'Назад', common_add: 'Добавить', common_edit: 'Изменить',
      common_apply: 'Применить', common_more: 'Показать все',

      toast_saved: 'Сохранено', toast_deleted: 'Удалено', toast_copied: 'Скопировано',
      plugin_error: 'Ошибка',

      scene_room: 'Комната', scene_forest: 'Лес', scene_city: 'Город', scene_sea: 'Море',
      scene_mountains: 'Горы', scene_space: 'Космос',
      img_none: 'Нет картинки', img_custom: 'Своя картинка', img_remove: 'Убрать картинку',

      ed_untitled: 'Без названия', ed_saved: 'Черновик сохранён', ed_autosave: 'Автосохранение', ed_mode: 'Режим чтения',
      ed_unsaved: 'Есть изменения…', ed_hint: 'Ctrl+B — жирный, Ctrl+S — сохранить',
      ed_placeholder: 'Введите ваш скрипт…', ed_save_exit: 'Сохранить и выйти', ed_save: 'Сохранить',
      ed_preview: 'Предпросмотр', ed_title: 'Название', ed_words: 'слов', ed_chars: 'симв.', ed_lines: 'строк',
      ed_bold: 'Жирный', ed_italic: 'Курсив', ed_underline: 'Подчёркнутый', ed_clear: 'Убрать оформление',
      ed_undo: 'Отменить', ed_redo: 'Повторить', ed_split: 'Абзац', ed_quote: 'Цитата',
      ed_aff_insert: 'Вставить аффирмацию из списка',
      ed_media: 'Медиа', ed_media_img: 'Фото', ed_media_audio: 'Аудио', ed_media_video: 'Видео',
      ed_media_remove: 'Убрать медиа', ed_media_empty: 'Медиа пока нет: вставьте фото, аудио или видео в нужное место скрипта.',
      ed_media_tooBig: 'Файл слишком большой', ed_media_hint: 'Медиа вставляется в позицию курсора.', ed_media_quota: 'Не хватило места для сохранения: уменьшите файл или удалите часть медиа.',

      err_title: 'Ошибка', err_not_found: 'Не найдено'
    },
    en: {
      appName: 'OpenShifting',
      tagline: 'Local-first shifting journal and toolkit',
      nav_dashboard: 'Home', nav_scripts: 'Scripts', nav_journal: 'Journal', nav_methods: 'Methods',
      nav_portals: 'Portals', nav_characters: 'Companions', nav_affirmations: 'Affirmations', nav_tools: 'Timers', nav_settings: 'Settings',

      onboard_title: 'OpenShifting',
      onboard_sub: 'Everything stays on your devices. The account is local, no server involved.',
      onboard_lang: 'Interface language', onboard_name: 'What should we call you', onboard_name_ph: 'Name or nickname',
      onboard_email: 'Email (optional)', onboard_email_ph: 'you@example.com',
      onboard_pass: 'Lock password (optional)', onboard_pass_ph: 'Leave empty if you do not need it',
      onboard_note: 'The password encrypts data on this device. It cannot be recovered.',
      onboard_start: 'Start', onboard_google: 'Sign in with Google',
      onboard_google_hint: 'Google sign-in works if you provide your own OAuth Client ID in settings. Otherwise just continue without Google.',

      dash_hello: 'Hi', dash_streak: 'Day streak', dash_shiftDays: 'Practice days', dash_scripts: 'Scripts',
      dash_quick: 'Quick actions', dash_newScript: 'New script', dash_journal: 'Log an attempt',
      dash_enterPortal: 'Enter a portal', dash_timer: 'Session timer',
      dash_todayFocus: 'Today’s focus', dash_affirmation: 'Affirmation of the day',
      dash_lastScript: 'Last script', dash_noScript: 'No scripts yet — create the first one.',
      dash_plan: 'Today’s plan', dash_planWrite: 'Write a script', dash_planRead: 'Read a script before sleep',
      dash_planJournal: 'Log an attempt', dash_planMethod: 'Go through a method', dash_planDone: 'done',

      scripts_title: 'Scripts', scripts_new: 'New script', scripts_search: 'Search scripts',
      scripts_type: 'Reality type',
      scripts_type_DR: 'DR — desired reality', scripts_type_WR: 'WR — working reality',
      scripts_type_DRShort: 'DR', scripts_type_WRShort: 'WR',
      scripts_type_DRHint: 'DR is the reality you want to shift to.',
      scripts_type_WRHint: 'WR is another reality you already know how to return to. It is a reality type, not a method: a WR script is written exactly like a DR script.',
      scripts_method: 'Method', scripts_noMethod: 'No method',
      scripts_tags: 'Tags (comma separated)', scripts_text: 'Script text', scripts_text_ph: 'Enter your script…',
      scripts_aff: 'Reading affirmation (optional)', scripts_aff_ph: 'A short line that surfaces while you read',
      scripts_scene: 'Cover image', scripts_scene_none: 'No image',
      scripts_read: 'Read', scripts_edit: 'Edit', scripts_fav: 'Favourite', scripts_unfav: 'Remove from favourites',
      scripts_delete: 'Delete', scripts_words: 'words', scripts_mins: 'min',
      scripts_empty: 'No scripts yet. Create one or start from a template.',
      scripts_templates: 'Templates', scripts_save: 'Save', scripts_cancel: 'Cancel', scripts_confirmDel: 'Remove script?',
      scripts_all: 'All', scripts_dr: 'DR', scripts_wr: 'WR', scripts_favs: 'Favourites',

      reader_speed: 'Scroll speed', reader_font: 'Text size', reader_start: 'Read', reader_stop: 'Pause',
      reader_done: 'Mark as read', reader_back: 'Back', reader_loop: 'Affirmations while reading', reader_affirm: 'Affirmation',
      reader_timer: 'Left', reader_words: 'words',

      journal_title: 'Attempts & symptoms journal', journal_new: 'New entry',
      journal_date: 'Date', journal_mood: 'Mood (1–10)', journal_sleep: 'Sleep quality (1–10)',
      journal_symptoms: 'Symptoms', journal_note: 'Notes', journal_outcome: 'Did it work?',
      journal_empty: 'No entries yet.', journal_total: 'Total entries', journal_avgMood: 'Average mood',
      journal_saveOk: 'Entry saved', journal_titleField: 'Title',
      journal_yes: 'Yes', journal_no: 'No', journal_partial: 'Partly',
      sym_tingle: 'Tingling', sym_float: 'Floating', sym_fall: 'Falling',
      sym_heaviness: 'Heaviness/pressure', sym_flashes: 'Light flashes', sym_sounds: 'Clicks/sounds',
      sym_voices: 'Voices/whispers', sym_smell: 'Smells', sym_numb: 'Numbness', sym_heat: 'Heat/cold',
      sym_dreams: 'Vivid dreams', sym_none: 'Nothing special',

      methods_title: 'Shifting methods', methods_use: 'Make a script from this method', methods_steps: 'Steps',
      methods_done: 'Got it', methods_about: 'About',
      methods_new: 'Add your own method', methods_name: 'Name', methods_desc: 'Description',
      methods_mine: 'My methods', methods_builtin: 'Built-in methods',
      methods_stepsEdit: 'Steps (one per line)', methods_icon: 'Icon', methods_empty: 'No steps yet.',
      methods_custom: 'Custom method', methods_edit: 'Edit', methods_delete: 'Delete method', methods_confirmDel: 'Remove method?',
      methods_useInScript: 'Open a script with the method steps',

      portals_title: 'Portals', portals_new: 'New portal', portals_scene: 'Scene',
      portals_desc: 'Scene description', portals_aff: 'Entry affirmation', portals_emoji: 'Picture', portals_name: 'Name',
      portals_empty: 'No portals yet. Create your first one.', portals_exit: 'Exit',
      portals_breath: 'Breathe evenly. You are in your place.', portals_enter: 'Enter portal',
      portals_hint: 'A portal is a place you enter before sleep or during practice: a picture, a scene description and an affirmation. Click a card to open the portal full screen.',

      chars_title: 'Companions', chars_new: 'Add companion', chars_name: 'Name', chars_role: 'Role',
      chars_desc: 'Description', chars_traits: 'Traits', chars_empty: 'No companions yet.', chars_portrait: 'Portrait',
      chars_hint: 'Companions are characters of your desired reality: name, role, description, traits and portrait. They help keep your attention on the DR.',

      aff_title: 'Affirmations', aff_new: 'Add affirmation', aff_text: 'Affirmation text',
      aff_empty: 'Add phrases that help you be there.', aff_use_in_reader: 'Show while reading a script',
      aff_hint: 'Affirmations appear one by one in the reader. There is no random picker here: you read them yourself.',

      tools_title: 'Timers & practices', tools_session: 'Session timer', tools_min: 'Minutes', tools_seconds: 'seconds',
      tools_start: 'Start', tools_pause: 'Pause', tools_reset: 'Reset', tools_done: 'Done!',
      tools_breath: '4-7-8 breathing', tools_inhale: 'Inhale', tools_hold: 'Hold', tools_exhale: 'Exhale',
      tools_remind: 'Reminder (minutes)', tools_remindSet: 'Schedule', tools_remindCleared: 'Reminder cleared',

      settings_title: 'Settings', settings_lang: 'Language', settings_theme: 'Theme', settings_theme_dark: 'Dark', settings_theme_light: 'Light',
      settings_ui: 'Interface',
      settings_motion: 'Smooth transitions', settings_motionHint: 'Screens and cards ease in, sections fade between each other.',
      settings_glass: 'Liquid glass', settings_glassHint: 'Translucent panels with background blur, like on iOS.',
      settings_profile: 'Profile', settings_name: 'Name', settings_email: 'Email', settings_save: 'Save',
      settings_security: 'Security & password', settings_pwd: 'New password (lock)', settings_pwdHint: 'The password encrypts storage. Empty = no lock.',
      settings_lock: 'Lock now', settings_removePwd: 'Remove password', settings_pwdSet: 'Password set', settings_pwdRemoved: 'Password removed',
      settings_sync: 'Device sync', settings_syncIntro: 'Start the sync server on the desktop, then enter address and code on the phone.',
      settings_syncServer: 'Sync server', settings_syncStart: 'Start', settings_syncStop: 'Stop',
      settings_syncCode: 'Pairing code', settings_syncAddr: 'Address for the phone', settings_syncScan: 'QR code', settings_syncRunning: 'Server is running',
      settings_syncStopped: 'Server is off', settings_syncHost: 'Desktop address (host:port)', settings_syncKey: 'Code',
      settings_syncGo: 'Sync now', settings_syncOk: 'Synced', settings_syncErr: 'Cannot connect',
      settings_syncLast: 'Last sync', settings_port: 'Port', settings_syncWarn: 'Only enable in a trusted network: the code protects data from others.',
      settings_data: 'Data', settings_export: 'Export file', settings_import: 'Import file', settings_imported: 'Imported',
      settings_about: 'About', settings_aboutText: 'OpenShifting 1.0.1 — free and open source. All data stays local; sync is device-to-device.',
      settings_storage: 'Where data lives', settings_storagePortable: 'Portable mode: OpenShifting-data folder next to OpenShifting.exe',
      settings_storageInstall: 'Installed version: %APPDATA%\\OpenShifting\\data',

      lock_title: 'Enter password', lock_unlock: 'Unlock', lock_wrong: 'Wrong password', lock_logout: 'Lock',

      common_save: 'Save', common_cancel: 'Cancel', common_close: 'Close', common_delete: 'Delete',
      common_yes: 'Yes', common_no: 'No', common_back: 'Back', common_add: 'Add', common_edit: 'Edit',
      common_apply: 'Apply', common_more: 'Show all',

      toast_saved: 'Saved', toast_deleted: 'Deleted', toast_copied: 'Copied',
      plugin_error: 'Error',

      scene_room: 'Room', scene_forest: 'Forest', scene_city: 'City', scene_sea: 'Sea',
      scene_mountains: 'Mountains', scene_space: 'Space',
      img_none: 'No image', img_custom: 'Custom image', img_remove: 'Remove image',

      ed_untitled: 'Untitled', ed_saved: 'Draft saved', ed_autosave: 'Autosave', ed_mode: 'Reader mode',
      ed_unsaved: 'Unsaved changes…', ed_hint: 'Ctrl+B — bold, Ctrl+S — save',
      ed_placeholder: 'Enter your script…', ed_save_exit: 'Save and exit', ed_save: 'Save',
      ed_preview: 'Preview', ed_title: 'Title', ed_words: 'words', ed_chars: 'chars', ed_lines: 'lines',
      ed_bold: 'Bold', ed_italic: 'Italic', ed_underline: 'Underline', ed_clear: 'Clear formatting',
      ed_undo: 'Undo', ed_redo: 'Redo', ed_split: 'Paragraph', ed_quote: 'Quote',
      ed_aff_insert: 'Insert an affirmation from the list',
      ed_media: 'Media', ed_media_img: 'Photo', ed_media_audio: 'Audio', ed_media_video: 'Video',
      ed_media_remove: 'Remove media', ed_media_empty: 'No media yet: insert a photo, audio or video where it belongs in the script.',
      ed_media_tooBig: 'File is too large', ed_media_hint: 'Media is inserted at the cursor.', ed_media_quota: 'Not enough storage: make the file smaller or remove some media.',

      err_title: 'Error', err_not_found: 'Not found'
    }
  };

  const methods = [
    { id: 'raven', name: 'Raven', icon: 'moon', desc: {
        ru: 'Метод счёта: считаете от 100 до 1, на каждом числе добавляя намерение и аффирмацию.',
        en: 'Counting method: count from 100 to 1, adding your intention and an affirmation at each number.' },
      steps: {
        ru: ['Лягте, расслабьтесь, закройте глаза.', 'Сформулируйте намерение: «Я перехожу в …»', 'Считайте от 100 до 1.', 'На каждом числе повторяйте аффирмацию или дополняйте её.', 'На 1 почувствуйте себя уже там и представьте комнату.'],
        en: ['Lie down, relax, close your eyes.', 'State the intention: “I am shifting to …”', 'Count from 100 down to 1.', 'At each number repeat or extend the affirmation.', 'At 1, feel yourself already there and picture the room.'] } },
    { id: 'alice', name: 'Alice in Wonderland', icon: 'portals', desc: {
        ru: 'Метод кроличьей норы: спускаетесь по ощущениям и «падаете» в желаемую реальность.',
        en: 'Rabbit-hole method: descend through sensations and “fall” into your desired reality.' },
      steps: {
        ru: ['Представьте дыру или лестницу вниз.', 'Ощущайте падение, ветер, лёгкость.', 'Считайте от 100 до 1, вспоминая факты о DR.', 'В конце — мягкая посадка и картинка DR.'],
        en: ['Picture a hole or stairs going down.', 'Feel the fall, the wind, the lightness.', 'Count 100 to 1 while recalling facts about your DR.', 'End with a soft landing and a view of your DR.'] } },
    { id: 'julia', name: 'Julia', icon: 'star', desc: {
        ru: 'Метод «I am»: повторяете утверждение «я уже там» и ищете доказательства в настоящем.',
        en: '“I am” method: repeat that you are already there and look for evidence in the present.' },
      steps: {
        ru: ['Скажите: «Я в …» и добавьте деталь.', 'Повторяйте как можно дольше без усилия.', 'Замечайте, что мир уже отвечает.', 'Засыпайте с этой мыслью.'],
        en: ['Say: “I am in …” and add a detail.', 'Repeat as long as it feels effortless.', 'Notice the world already responding.', 'Fall asleep holding the thought.'] } },
    { id: 'pillow', name: 'Pillow', icon: 'moon', desc: {
        ru: 'Метод подушки: перед сном кладёте под подушку записанное намерение или просто держите его в голове.',
        en: 'Pillow method: put your written intention under the pillow before sleep, or simply hold it in mind.' },
      steps: {
        ru: ['Запишите намерение на листе.', 'Положите под подушку.', 'Засыпая, повторяйте намерение.', 'Утром запишите сны и ощущения.'],
        en: ['Write the intention on paper.', 'Put it under the pillow.', 'Repeat it while falling asleep.', 'In the morning write down dreams and feelings.'] } },
    { id: 'sunni', name: 'Sunni', icon: 'image', desc: {
        ru: 'Метод визуализации перед сном: подробная сцена DR и погружение в ощущения.',
        en: 'Before-sleep visualization: a detailed DR scene and immersing in feelings.' },
      steps: {
        ru: ['Сядьте удобно, расслабьтесь.', 'Опишите сцену DR в деталях — 5 минут.', 'Погружайтесь в ощущения.', 'Засыпайте, повторяя короткую аффирмацию.'],
        en: ['Sit comfortably and relax.', 'Describe your DR scene in detail for 5 minutes.', 'Immerse yourself in the feelings.', 'Fall asleep repeating a short affirmation.'] } },
    { id: 'estelle', name: 'Estelle', icon: 'image', desc: {
        ru: 'Метод зеркала: смотрите на себя в зеркало и говорите, кто Вы в DR.',
        en: 'Mirror method: look at yourself and tell who you are in your DR.' },
      steps: {
        ru: ['Встаньте перед зеркалом.', 'Опишите образ себя из DR.', 'Улыбнитесь и скажите: «Я это уже».', 'Запишите, что почувствовали.'],
        en: ['Stand before a mirror.', 'Describe your DR self.', 'Smile and say: “I already am”.', 'Write down what you felt.'] } }
  ];

  root.OSI18N = { dict, methods };
})(this);
