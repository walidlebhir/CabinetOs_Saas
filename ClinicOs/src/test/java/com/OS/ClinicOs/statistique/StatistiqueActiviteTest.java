package com.OS.ClinicOs.statistique;

import com.OS.ClinicOs.statistique.services.StatistiqueService;
import com.OS.ClinicOs.renezvous.repository.RendezvousRepository;
import com.OS.ClinicOs.renezvous.entity.Rendezvous;
import com.OS.ClinicOs.renezvous.entity.Enum.Status_RendezVous;
import com.OS.ClinicOs.user.repository.UserRepository;
import com.OS.ClinicOs.user.entity.User;
import com.OS.ClinicOs.user.entity.Enum.Role;
import com.OS.ClinicOs.cabinet.repository.CabinetRepository;
import com.OS.ClinicOs.medecin.repository.MedecinRepository;
import com.OS.ClinicOs.secretaire.repository.SecretaireRepository;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.UserDetails;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;

class StatistiqueActiviteTest {
    @Test
    void countsAppointmentsBeforeOpeningAndAfterClosing() {
        var users = mock(UserRepository.class);
        var appointments = mock(RendezvousRepository.class);
        var principal = mock(UserDetails.class);
        when(principal.getUsername()).thenReturn("stats@example.test");
        var user = mock(User.class);
        when(user.getRole()).thenReturn(Role.SUPER_ADMIN);
        when(users.findByEmailAndDeletedAtIsNull("stats@example.test")).thenReturn(user);
        var service = new StatistiqueService(users, mock(CabinetRepository.class),
                mock(MedecinRepository.class), mock(SecretaireRepository.class), appointments);
        var early = mock(Rendezvous.class);
        when(early.getHeureDebut()).thenReturn(LocalTime.of(7, 30));
        when(early.getStatus()).thenReturn(Status_RendezVous.CONFIRME);
        var late = mock(Rendezvous.class);
        when(late.getHeureDebut()).thenReturn(LocalTime.of(23, 15));
        when(late.getStatus()).thenReturn(Status_RendezVous.TERMINE);
        when(appointments.findActiviteDuJour(null, LocalDate.now())).thenReturn(List.of(early, late));
        var points = service.getActiviteJournaliere(null, principal);
        assertEquals(24, points.size());
        assertEquals(1, points.get(7).rendezvous());
        assertEquals(1, points.get(23).rendezvous());
        assertEquals(2, points.stream().mapToLong(p -> p.acceptes()).sum());
    }
}
