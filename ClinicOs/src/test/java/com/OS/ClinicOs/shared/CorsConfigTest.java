package com.OS.ClinicOs.shared;

import com.OS.ClinicOs.shared.config.CorsConfig;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.web.cors.DefaultCorsProcessor;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class CorsConfigTest {
    private static final String AWS_ORIGIN = "http://clinic-test.eu-west-3.elb.amazonaws.com";
    private final ApplicationContextRunner context = new ApplicationContextRunner()
            .withUserConfiguration(CorsConfig.class);

    @Test
    void defaultsToLocalFrontend() {
        context.run(ctx -> assertThat(configuration(ctx.getBean(CorsConfig.class)).getAllowedOrigins())
                .containsExactly("http://localhost:3000"));
    }

    @Test
    void usesDeployedFrontendWhenNoExplicitCorsOverrideExists() {
        context.withPropertyValues("app.frontend-url=" + AWS_ORIGIN)
                .run(ctx -> assertThat(configuration(ctx.getBean(CorsConfig.class)).getAllowedOrigins())
                        .containsExactly(AWS_ORIGIN));
    }

    @Test
    void normalizesAnExplicitListWithoutBroadeningIt() {
        var cors = configuration(new CorsConfig(" https://clinic.example, ,http://localhost:3000,https://clinic.example "));
        assertThat(cors.getAllowedOrigins()).containsExactly("https://clinic.example", "http://localhost:3000");
        assertThat(cors.checkOrigin("https://untrusted.example")).isNull();
    }

    @Test
    void allowsDeployedPreflightButRejectsUntrustedOrigin() throws Exception {
        var config = new CorsConfig(AWS_ORIGIN);
        var request = new MockHttpServletRequest("OPTIONS", "/authentification/login");
        request.setServerName("backend.internal");
        request.addHeader("Origin", AWS_ORIGIN);
        request.addHeader("Access-Control-Request-Method", "POST");
        request.addHeader("Access-Control-Request-Headers", "content-type,authorization");
        var response = new MockHttpServletResponse();
        assertThat(new DefaultCorsProcessor().processRequest(configuration(config), request, response)).isTrue();
        assertThat(response.getHeader("Access-Control-Allow-Origin")).isEqualTo(AWS_ORIGIN);
        assertThat(response.getHeader("Access-Control-Allow-Credentials")).isEqualTo("true");

        request.removeHeader("Origin");
        request.addHeader("Origin", "https://untrusted.example");
        var denied = new MockHttpServletResponse();
        assertThat(new DefaultCorsProcessor().processRequest(configuration(config), request, denied)).isFalse();
        assertThat(denied.getStatus()).isEqualTo(403);
        assertThat(denied.getHeader("Access-Control-Allow-Origin")).isNull();
    }

    @Test
    void refusesWildcardOrEmptyOriginsWithCredentials() {
        assertThatThrownBy(() -> new CorsConfig("*")).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> new CorsConfig(" , ")).isInstanceOf(IllegalArgumentException.class);
    }

    private static org.springframework.web.cors.CorsConfiguration configuration(CorsConfig config) {
        return config.corsConfigurationSource().getCorsConfiguration(new MockHttpServletRequest("GET", "/"));
    }
}
