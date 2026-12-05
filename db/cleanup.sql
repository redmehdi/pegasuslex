-- Limpieza periódica según la política de privacidad (/privacidad/).
-- Ejecútalo en phpMyAdmin (pestaña SQL) una vez al mes, o con `npm run db:cleanup`.

-- Suscripciones al boletín no confirmadas tras 30 días.
DELETE FROM newsletter_subscribers
 WHERE status = 'pendiente' AND created_at < UTC_TIMESTAMP() - INTERVAL 30 DAY;

-- Registros sin actividad desde hace 24 meses.
DELETE FROM registrations
 WHERE created_at < UTC_TIMESTAMP() - INTERVAL 24 MONTH;
