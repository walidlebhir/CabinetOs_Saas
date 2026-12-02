package com.OS.ClinicOs.shared.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.Cache;
import org.springframework.cache.interceptor.CacheErrorHandler;


/** Les echecs du cache laissent le service acceder a sa source de donnees. */

public class RedisCacheErrorHandler implements CacheErrorHandler {

    private static final Logger log = LoggerFactory.getLogger(RedisCacheErrorHandler.class);

    @Override
    public void handleCacheGetError(RuntimeException exception, Cache cache, Object key) {
        log.warn("Cache GET indisponible : cache={}, erreur={}", cache.getName(), exception.getClass().getSimpleName());
    }

    @Override
    public void handleCachePutError(RuntimeException exception, Cache cache, Object key, Object value) {
        log.warn("Cache PUT indisponible : cache={}, erreur={}", cache.getName(), exception.getClass().getSimpleName());
    }

    @Override
    public void handleCacheEvictError(RuntimeException exception, Cache cache, Object key) {
        log.warn("Cache EVICT indisponible : cache={}, erreur={}", cache.getName(), exception.getClass().getSimpleName());
    }

    @Override
    public void handleCacheClearError(RuntimeException exception, Cache cache) {
        log.warn("Cache CLEAR indisponible : cache={}, erreur={}", cache.getName(), exception.getClass().getSimpleName());
    }
}