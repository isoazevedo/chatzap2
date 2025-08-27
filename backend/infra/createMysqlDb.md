mysql -u root -p

CREATE DATABASE irba;

CREATE USER 'irba'@'%' IDENTIFIED BY 'irba';
GRANT ALL PRIVILEGES ON irba.\* TO 'irba'@'%' IDENTIFIED BY 'irba';

FLUSH PRIVILEGES;

mysql -u bb -p bb < bb.sql

admin@eassystems.com.br

admin = $2a$08$o/v5vnnv8SHOPgLf6GUHoeHQShqLmJtaQVSyKzcysybvHfG42hAv6

UPDATE Users
SET passwordHash = '$2a$08$o/v5vnnv8SHOPgLf6GUHoeHQShqLmJtaQVSyKzcysybvHfG42hAv6'
WHERE id = 1;
123456

20/10/2024 00:00

26/11/2024 00:00

"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2FybmFtZSI6IkNyaXMiLCJwcm9maWxlIjoiYWRtaW4iLCJpZCI6MiwidG9rZW5WZXJzaW9uIjoyLCJpYXQiOjE3MzI5MTU1NDMsImV4cCI6MTczMjkxNzk0M30.vPenAeAufvJ7MTojLEBP7Z-iwwD6kaSgtiQ8nPxHKNo"

"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2FybmFtZSI6IkNyaXMiLCJwcm9maWxlIjoiYWRtaW4iLCJpZCI6MiwidG9rZW5WZXJzaW9uIjoyLCJpYXQiOjE3MzI5MTU1NzksImV4cCI6MTczMjkxNzk3OX0.tTHqcXie58SIjITSbNvcuBrIUbKG_vHFNCd5D6LzLD0"
