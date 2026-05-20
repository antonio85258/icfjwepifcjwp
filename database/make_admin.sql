-- После регистрации пользователя замените email и выполните файл,
-- чтобы дать пользователю доступ к админ-панели.
UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';
