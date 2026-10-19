package com.OS.ClinicOs.chat.Dto;

import java.util.List;

// page de messages : messages tries du plus ancien au plus recent + indication de pagination
public record MessagePageResponse(
        List<MessageResponse> messages,
        boolean hasMore
) {
}
