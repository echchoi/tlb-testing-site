FROM drupal:10.4.5-php8.3-apache

# Install additional PHP extensions needed by Drupal
RUN docker-php-ext-install pdo_mysql mysqli && \
    docker-php-ext-enable pdo_mysql mysqli

# Enable Apache mod_rewrite (required for clean URLs)
RUN a2enmod rewrite

# Install Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Install Drush (Drupal CLI) globally
RUN composer global require drush/drush:^12 && \
    ln -s /root/.composer/vendor/bin/drush /usr/local/bin/drush

# Copy custom modules, themes, and config
COPY custom-modules /opt/drupal/web/modules/custom
COPY custom-themes /opt/drupal/web/themes/custom
COPY config/sync /opt/drupal/config/sync

# Set proper permissions
RUN chown -R www-data:www-data /opt/drupal/web/sites/default && \
    chmod -R 755 /opt/drupal/web/sites/default

# PHP recommended settings for Drupal
RUN echo "upload_max_filesize = 100M" >> /usr/local/etc/php/conf.d/drupal.ini && \
    echo "post_max_size = 100M" >> /usr/local/etc/php/conf.d/drupal.ini && \
    echo "max_execution_time = 300" >> /usr/local/etc/php/conf.d/drupal.ini && \
    echo "memory_limit = 256M" >> /usr/local/etc/php/conf.d/drupal.ini

EXPOSE 80
