package com.nearly.video;

import com.nearly.analytics.AnalyticsEventType;
import com.nearly.analytics.AnalyticsService;
import com.nearly.exception.ApiException;
import com.nearly.merchant.MerchantService;
import com.nearly.security.UserPrincipal;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Set;

@RestController
@RequestMapping("/api/v1")
public class MediaController {
    private static final Set<String> ALLOWED_MIME = Set.of("video/mp4", "video/webm", "video/quicktime");

    private final VideoRepository videoRepository;
    private final MediaStorageService storageService;
    private final AnalyticsService analyticsService;
    private final MerchantService merchantService;

    public MediaController(
            VideoRepository videoRepository,
            MediaStorageService storageService,
            AnalyticsService analyticsService,
            MerchantService merchantService
    ) {
        this.videoRepository = videoRepository;
        this.storageService = storageService;
        this.analyticsService = analyticsService;
        this.merchantService = merchantService;
    }

    @PutMapping("/media/upload/{videoId}")
    public ResponseEntity<Void> uploadVideoBinary(
            @PathVariable String videoId,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestHeader(value = HttpHeaders.CONTENT_TYPE, required = false) String contentType,
            InputStream body
    ) {
        VideoDocument video = videoRepository.findById(videoId)
                .orElseThrow(() -> ApiException.notFound("Video upload intent not found."));
        merchantService.requireOwnedBusiness(principal, video.getBusinessId());
        if (contentType == null || ALLOWED_MIME.stream().noneMatch(m -> contentType.toLowerCase().startsWith(m))) {
            throw ApiException.badRequest("UNSUPPORTED_MEDIA_TYPE", "Upload content type must be MP4, WebM, or MOV.");
        }
        String publicUrl = storageService.store(video.getStorageKey(), body, contentType);
        video.setVideoUrl(publicUrl);
        videoRepository.save(video);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/media/{*storageKey}")
    public ResponseEntity<Resource> serveMedia(@PathVariable String storageKey) {
        String clean = storageKey.startsWith("/") ? storageKey.substring(1) : storageKey;
        Path path = storageService.resolveLocalPath(clean);
        if (!Files.exists(path)) {
            throw ApiException.notFound("Media file not found.");
        }
        MediaType mediaType = clean.endsWith(".webm")
                ? MediaType.valueOf("video/webm")
                : clean.endsWith(".mov")
                    ? MediaType.valueOf("video/quicktime")
                    : MediaType.valueOf("video/mp4");
        return ResponseEntity.ok()
                .contentType(mediaType)
                .header("X-Content-Type-Options", "nosniff")
                .header(HttpHeaders.CACHE_CONTROL, "public, max-age=86400")
                .body(new FileSystemResource(path));
    }

    @PostMapping("/videos/{videoId}/view")
    public ResponseEntity<Void> recordView(
            @PathVariable String videoId,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        VideoDocument video = videoRepository.findById(videoId)
                .orElseThrow(() -> ApiException.notFound("Video not found."));
        video.setViewCount(video.getViewCount() + 1);
        videoRepository.save(video);
        analyticsService.recordEvent(
                AnalyticsEventType.VIDEO_VIEW,
                video.getBusinessId(),
                video.getBranchId(),
                video.getLinkedOfferId(),
                principal != null ? principal.getId() : null,
                null,
                null
        );
        return ResponseEntity.noContent().build();
    }
}
