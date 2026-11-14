package com.OS.ClinicOs.shared.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.Cache;
import org.springframework.cache.interceptor.CacheErrorHandler;


/**
 * EXception Handler for redic cache
 *
 */

public class RedisCacheErrorHandler implements CacheErrorHandler {

    private static final Logger log = LoggerFactory.getLogger(RedisCacheErrorHandler.class);

    @Override
    public void handleCacheGetError(RuntimeException exception, Cache cache, Object key) {
        log.debug("Cache GET ignore (cache indisponible) cache={} key={} : {}", cache.getName(), key, exception.getMessage());
    }

    @Override
    public void handleCachePutError(RuntimeException exception, Cache cache, Object key, Object value) {
        log.debug("Cache PUT ignore (cache indisponible) cache={} key={} : {}", cache.getName(), key, exception.getMessage());
    }

    @Override
    public void handleCacheEvictError(RuntimeException exception, Cache cache, Object key) {
        log.debug("Cache EVICT ignore (cache indisponible) cache={} key={} : {}", cache.getName(), key, exception.getMessage());
    }

    @Override
    public void handleCacheClearError(RuntimeException exception, Cache cache) {
        log.debug("Cache CLEAR ignore (cache indisponible) cache={} : {}", cache.getName(), exception.getMessage());
    }
}