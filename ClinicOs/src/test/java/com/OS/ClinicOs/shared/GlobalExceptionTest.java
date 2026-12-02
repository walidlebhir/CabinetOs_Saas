package com.OS.ClinicOs.shared;

import com.OS.ClinicOs.shared.exception.GlobalException;
import com.OS.ClinicOs.shared.exception.exception_per.AccountDesactiveException;
import com.OS.ClinicOs.shared.exception.exception_per.RessourceNotFoundException;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.BadSqlGrammarException;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.sql.SQLException;

import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class GlobalExceptionTest {
    private MockMvc api(RuntimeException failure) {
        return MockMvcBuilders.standaloneSetup(new FailingController(failure))
                .setControllerAdvice(new GlobalException()).build();
    }

    @RestController
    static class FailingController {
        private final RuntimeException failure;
        FailingController(RuntimeException failure) { this.failure = failure; }
        @GetMapping("/failure")
        public void fail() { throw failure; }
    }

    @Test
    void databaseUnavailableReturns503WithoutTechnicalDetails() throws Exception {
        api(new DataAccessResourceFailureException("private-host:5432"))
                .perform(get("/failure")).andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.status").value(503))
                .andExpect(jsonPath("$.path").value("/failure"))
                .andExpect(content().string(not(containsString("private-host"))));
    }

    @Test
    void integrityConflictUses409RatherThanGenericDatabaseHandler() throws Exception {
        api(new DataIntegrityViolationException("private-table"))
                .perform(get("/failure")).andExpect(status().isConflict())
                .andExpect(content().string(not(containsString("private-table"))));
    }

    @Test
    void malformedSqlIsAnInternalErrorRatherThanAnOutage() throws Exception {
        api(new BadSqlGrammarException("query", "SELECT private_data", new SQLException()))
                .perform(get("/failure")).andExpect(status().isInternalServerError())
                .andExpect(content().string(not(containsString("private_data"))));
    }

    @Test
    void inactiveAccountReturns403() throws Exception {
        api(new AccountDesactiveException("Compte desactive"))
                .perform(get("/failure")).andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value("Compte desactive"));
    }

    @Test
    void missingResourceStillReturns404() throws Exception {
        api(new RessourceNotFoundException("Cabinet introuvable"))
                .perform(get("/failure")).andExpect(status().isNotFound());
    }

    @Test
    void unexpectedFailureDoesNotExposeItsMessage() throws Exception {
        api(new IllegalStateException("sensitive-internal-detail"))
                .perform(get("/failure")).andExpect(status().isInternalServerError())
                .andExpect(content().string(not(containsString("sensitive-internal-detail"))));
    }
}
