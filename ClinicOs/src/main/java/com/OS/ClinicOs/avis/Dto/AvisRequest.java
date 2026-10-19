package com.OS.ClinicOs.avis.Dto;

import java.util.UUID;

public record AvisRequest(
        UUID id_patient ,
        UUID rendezvous_id ,
        String commantaire
) {
}
