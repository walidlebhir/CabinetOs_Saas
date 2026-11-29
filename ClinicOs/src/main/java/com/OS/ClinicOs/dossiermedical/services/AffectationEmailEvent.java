package com.OS.ClinicOs.dossiermedical.services;

import com.OS.ClinicOs.cabinet.entity.Cabinet;
import java.util.UUID;

public record AffectationEmailEvent(UUID demandeId, String email, String medecin, Cabinet cabinet) {}
