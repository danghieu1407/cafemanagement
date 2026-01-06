FROM dunglas/frankenphp:latest

# Install PostgreSQL client library and PHP PDO PostgreSQL extension
RUN install-php-extensions pdo_pgsql pgsql

# Copy application files (already done via volumes, but this is for reference)
WORKDIR /app



