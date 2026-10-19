package com.OS.ClinicOs.shared.exception.exception_per;

public class RendezvousDansLePasseException extends RuntimeException {

    public RendezvousDansLePasseException() {
        super("Impossible de reserver un rendez-vous dans le passe");
    }

    public RendezvousDansLePasseException(String message) {
        super(message);
    }
}
