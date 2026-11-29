package com.OS.ClinicOs.shared.config;


import io.github.bucket4j.Bandwidth;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Duration;


/***
 * configuration de ratelimiting par utilisation de dependance bucket4j
 *
 */


@Configuration
public class RateLimitingConifg {

    @Bean
    public Bandwidth limit(){
        return Bandwidth.builder()
                .capacity(60)
                .refillIntervally(
                        60 ,
                        Duration.ofMinutes(2)
                ).build() ;


    }
}
