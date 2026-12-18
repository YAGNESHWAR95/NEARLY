package com.nearly.video;

import com.nearly.config.NearlyProperties;
import com.nearly.exception.ApiException;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.Set;

/**
 * Local filesystem object-storage adapter for development/single-node deployments.
 * Enforces stream size limits, content-type validation, path-traversal protection, and safe deletion.
 */
@Service
@ConditionalOnProperty(name = "nearly.storage.mode", havingValue = "local", matchIfMissing = true)
public class LocalMediaStorageService implements MediaStorageService {
    static final long MAX_BYTES = 50L * 1024 * 1024;
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "video/mp4",
            "video/webm",
            "video/quicktime"
    );

    private final Path rootDir;
    private final String cdnBaseUrl;

    public LocalMediaStorageService(NearlyProperties properties) {
        this.rootDir = Path.of(properties.storage().localDir()).toAbsolutePath().normalize();
        this.cdnBaseUrl = properties.storage().cdnBaseUrl();
        try {
            Files.createDirectories(this.rootDir);
        } catch (IOException e) {
            throw new IllegalStateException("Unable to initialize media storage directory", e);
        }
    }

    @Override
    public String buildUploadUrl(String videoId, String fileName) {
        return "/api/v1/media/upload/" + videoId;
    }

    @Override
    public String store(String storageKey, InputStream data, String contentType) {
        if (contentType == null || ALLOWED_CONTENT_TYPES.stream().noneMatch(t -> contentType.toLowerCase().startsWith(t))) {
            throw ApiException.badRequest("UNSUPPORTED_MEDIA_TYPE", "Unsupported video content type.");
        }
        Path target = resolveSafePath(storageKey);
        try {
            Files.createDirectories(target.getParent());
            long totalBytes = 0;
            byte[] buffer = new byte[8192];
            try (OutputStream out = Files.newOutputStream(
                    target, StandardOpenOption.CREATE, StandardOpenOption.TRUNCATE_EXISTING)) {
                int read;
                while ((read = data.read(buffer)) != -1) {
                    totalBytes += read;
                    if (totalBytes > MAX_BYTES) {
                        out.close();
                        Files.deleteIfExists(target);
                        throw ApiException.badRequest("VIDEO_TOO_LARGE", "Uploaded video exceeds 50 MB limit.");
                    }
                    out.write(buffer, 0, read);
                }
            }
            if (totalBytes == 0) {
                Files.deleteIfExists(target);
                throw ApiException.badRequest("EMPTY_MEDIA_UPLOAD", "Uploaded video stream cannot be empty.");
            }
            return resolvePublicUrl(storageKey);
        } catch (ApiException ex) {
            throw ex;
        } catch (IOException e) {
            throw ApiException.badRequest("MEDIA_STORE_FAILED", "Failed to store uploaded media file.");
        }
    }

    @Override
    public Path resolveLocalPath(String storageKey) {
        return resolveSafePath(storageKey);
    }

    @Override
    public String resolvePublicUrl(String storageKey) {
        String normalizedBase = cdnBaseUrl.endsWith("/") ? cdnBaseUrl.substring(0, cdnBaseUrl.length() - 1) : cdnBaseUrl;
        return normalizedBase + "/" + storageKey;
    }

    @Override
    public void delete(String storageKey) {
        if (storageKey == null || storageKey.isBlank()) return;
        try {
            Files.deleteIfExists(resolveSafePath(storageKey));
        } catch (IOException ignored) {
        }
    }

    private Path resolveSafePath(String storageKey) {
        if (storageKey == null || storageKey.isBlank() || storageKey.contains("..")
                || storageKey.contains("\\") || storageKey.contains("\0") || storageKey.startsWith("/")) {
            throw ApiException.badRequest("INVALID_STORAGE_KEY", "Invalid media storage path.");
        }
        Path target = rootDir.resolve(storageKey).normalize();
        if (!target.startsWith(rootDir)) {
            throw ApiException.badRequest("INVALID_STORAGE_KEY", "Invalid media storage path.");
        }
        return target;
    }
}
