package com.OS.ClinicOs.shared.filters;


import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimitinFIlter extends OncePerRequestFilter {

    private  final Map<String , Bucket> bucktes = new ConcurrentHashMap<>() ;
    private  final Bandwidth limit ;

    public RateLimitinFIlter(Bandwidth limit ){
        this.limit = limit ;
    }

    private Bucket createBucket() {
        return  Bucket.builder()
                .addLimit(limit)
                .build() ;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest requests ,
            HttpServletResponse response ,
            FilterChain filterchain
    )throws ServletException , IOException {
        String clientIp = requests.getRemoteAddr() ;
        Bucket bucket = bucktes.computeIfAbsent(
                clientIp ,
                ip->createBucket()
        );

        if(bucket.tryConsume(1)){
            filterchain.doFilter(requests , response );

        }else {
            response.setStatus(429);
            response.setContentType("application/json") ;
            response.getWriter().write(
                    "{\"message\":\"Too many requests\"}"
            );
        }
    }

}
