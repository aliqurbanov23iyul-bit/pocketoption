UPDATE qt_bot.telegram_settings SET settings = settings || jsonb_build_object(
 'welcome', replace(settings->>'welcome','test siqnalları','sintetik siqnallar'),
 'ready', replace(settings->>'ready','Test siqnalı','Siqnal')
) WHERE id=1;
