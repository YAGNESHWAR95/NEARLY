package com.nearly.admin;

import com.nearly.business.BusinessRepository;
import com.nearly.offer.OfferRepository;
import com.nearly.security.UserPrincipal;
import com.nearly.video.VideoRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/reports")
public class ReportController {
    private final ReportRepository reportRepository;
    private final OfferRepository offerRepository;
    private final BusinessRepository businessRepository;
    private final VideoRepository videoRepository;

    public ReportController(
            ReportRepository reportRepository,
            OfferRepository offerRepository,
            BusinessRepository businessRepository,
            VideoRepository videoRepository
    ) {
        this.reportRepository = reportRepository;
        this.offerRepository = offerRepository;
        this.businessRepository = businessRepository;
        this.videoRepository = videoRepository;
    }

    public record CreateReportRequest(
            @NotBlank String targetType,
            @NotBlank String targetId,
            @NotBlank String reason,
            @NotBlank String details
    ) {}

    public record CreateReportResponse(String id, String status) {}

    @PostMapping
    public ResponseEntity<CreateReportResponse> submitReport(
            @Valid @RequestBody CreateReportRequest request,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        String type = request.targetType().trim().toUpperCase();
        String targetTitle = request.targetId();
        String businessName = "Reported listing";

        if ("OFFER".equals(type)) {
            var offerOpt = offerRepository.findById(request.targetId());
            if (offerOpt.isPresent()) {
                targetTitle = offerOpt.get().getTitle();
                businessName = businessRepository.findById(offerOpt.get().getBusinessId())
                        .map(b -> b.getName()).orElse(businessName);
            }
        } else if ("VIDEO".equals(type)) {
            var vidOpt = videoRepository.findById(request.targetId());
            if (vidOpt.isPresent()) {
                targetTitle = vidOpt.get().getCaption();
                businessName = businessRepository.findById(vidOpt.get().getBusinessId())
                        .map(b -> b.getName()).orElse(businessName);
            }
        } else if ("BUSINESS".equals(type)) {
            var bizOpt = businessRepository.findById(request.targetId());
            if (bizOpt.isPresent()) {
                targetTitle = bizOpt.get().getName();
                businessName = bizOpt.get().getName();
            }
        }

        ReportDocument report = new ReportDocument();
        report.setReporterUserId(principal.getId());
        report.setTargetType(type);
        report.setTargetId(request.targetId());
        report.setTargetTitle(targetTitle);
        report.setBusinessName(businessName);
        report.setReason(request.reason().trim());
        report.setDetails(request.details().trim());
        report.setStatus("OPEN");
        report = reportRepository.save(report);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new CreateReportResponse(report.getId(), report.getStatus()));
    }
}
