package com.OS.ClinicOs.shared.exception.exception_per;

public class RegleMetierException extends RuntimeException {

    public RegleMetierException() {
        super();
    }

    public RegleMetierException(String message) {
        super(message);
    }

    public RegleMetierException(String message, Throwable cause) {
        super(message, cause);
    }
}
