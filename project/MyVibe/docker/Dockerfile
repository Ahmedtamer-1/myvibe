# MyVibe web server for local testing: Apache + PHP 8.3 (same PHP version as Hostinger)
FROM php:8.3-apache
RUN docker-php-ext-install pdo_mysql \
 && a2enmod rewrite headers expires \
 && sed -ri 's/AllowOverride None/AllowOverride All/' /etc/apache2/apache2.conf \
 && printf 'upload_max_filesize=200M\npost_max_size=210M\nmemory_limit=256M\nmax_execution_time=300\n' > /usr/local/etc/php/conf.d/myvibe.ini
COPY website/ /var/www/html/
RUN chown -R www-data:www-data /var/www/html/uploads
