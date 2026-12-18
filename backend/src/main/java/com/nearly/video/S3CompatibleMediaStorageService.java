package com.nearly.video;

import com.nearly.config.NearlyProperties;
import com.nearly.exception.ApiException;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HexFormat;

/**
 * Production S3/R2-compatible object storage adapter using SigV4 pre-signed PUT URLs and CDN delivery.
 * Requires STORAGE_ENDPOINT, STORAGE_BUCKET, STORAGE_ACCESS_KEY, STORAGE_SECRET_KEY, and CDN_BASE_URL.
 */
@Service
@ConditionalOnProperty(name = "nearly.storage.mode", havingValue = "s3")
public class S3CompatibleMediaStorageService implements MediaStorageService {
    private static final DateTimeFormatter AMZ_DATE_FMT = DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss'Z'");
    private static final DateTimeFormatter DATE_STAMP_FMT = DateTimeFormatter.ofPattern("yyyyMMdd");

    private final URI endpoint;
    private final String bucket;
    private final String accessKey;
    private final String secretKey;
    private final String cdnBaseUrl;
    private final HttpClient httpClient;

    public S3CompatibleMediaStorageService(NearlyProperties properties) {
        NearlyProperties.StorageProps props = properties.storage();
        if (isBlank(props.endpoint()) || isBlank(props.bucket())
                || isBlank(props.accessKey()) || isBlank(props.secretKey()) || isBlank(props.cdnBaseUrl())) {
            throw new IllegalStateException(
                    "S3 storage mode requires STORAGE_ENDPOINT, STORAGE_BUCKET, STORAGE_ACCESS_KEY, STORAGE_SECRET_KEY, and CDN_BASE_URL.");
        }
        this.endpoint = URI.create(props.endpoint().endsWith("/")
                ? props.endpoint().substring(0, props.endpoint().length() - 1) : props.endpoint());
        this.bucket = props.bucket();
        this.accessKey = props.accessKey();
        this.secretKey = props.secretKey();
        this.cdnBaseUrl = props.cdnBaseUrl().endsWith("/")
                ? props.cdnBaseUrl().substring(0, props.cdnBaseUrl().length() - 1) : props.cdnBaseUrl();
        this.httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
    }

    @Override
    public String buildUploadUrl(String videoId, String fileName) {
        String sanitized = fileName.replaceAll("[^a-zA-Z0-9._-]", "_");
        String objectKey = "videos/" + videoId + "-" + sanitized;
        return generatePresignedUrl("PUT", objectKey, 900);
    }

    @Override
    public String store(String storageKey, InputStream data, String contentType) {
        throw ApiException.badRequest("DIRECT_UPLOAD_REQUIRED",
                "In S3 storage mode, clients must upload directly to the signed object storage URL.");
    }

    @Override
    public Path resolveLocalPath(String storageKey) {
        throw ApiException.notFound("Local file serving is disabled when STORAGE_MODE=s3; use CDN URL.");
    }

    @Override
    public String resolvePublicUrl(String storageKey) {
        validateKey(storageKey);
        return cdnBaseUrl + "/" + storageKey;
    }

    @Override
    public void delete(String storageKey) {
        validateKey(storageKey);
        try {
            String presignedDelete = generatePresignedUrl("DELETE", storageKey, 120);
            HttpRequest req = HttpRequest.newBuilder(URI.create(presignedDelete))
                    .DELETE()
                    .timeout(Duration.ofSeconds(10))
                    .build();
            HttpResponse<Void> res = httpClient.send(req, HttpResponse.BodyHandlers.discarding());
            if (res.statusCode() >= 400 && res.statusCode() != 404) {
                throw ApiException.badRequest("MEDIA_DELETE_FAILED", "Object storage deletion failed with HTTP " + res.statusCode());
            }
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw ApiException.badRequest("MEDIA_DELETE_FAILED", "Failed to delete object from cloud storage.");
        }
    }

    String generatePresignedUrl(String method, String objectKey, int expiresSeconds) {
        validateKey(objectKey);
        ZonedDateTime now = ZonedDateTime.now(ZoneOffset.UTC);
        String amzDate = AMZ_DATE_FMT.format(now);
        String dateStamp = DATE_STAMP_FMT.format(now);
        String region = "auto";
        String scope = dateStamp + "/" + region + "/s3/aws4_request";

        String host = endpoint.getPort() > 0 ? endpoint.getHost() + ":" + endpoint.getPort() : endpoint.getHost();
        String canonicalUri = "/" + bucket + "/" + objectKey;
        String query = "X-Amz-Algorithm=AWS4-HMAC-SHA256"
                + "&X-Amz-Credential=" + urlEncode(accessKey + "/" + scope)
                + "&X-Amz-Date=" + amzDate
                + "&X-Amz-Expires=" + expiresSeconds
                + "&X-Amz-SignedHeaders=host";

        String canonicalRequest = method + "\n"
                + canonicalUri + "\n"
                + query + "\n"
                + "host:" + host + "\n\n"
                + "host\n"
                + "UNSIGNED-PAYLOAD";

        String stringToSign = "AWS4-HMAC-SHA256\n"
                + amzDate + "\n"
                + scope + "\n"
                + sha256Hex(canonicalRequest);

        byte[] signingKey = getSignatureKey(secretKey, dateStamp, region, "s3");
        String signature = HexFormat.of().formatHex(hmacSha256(signingKey, stringToSign));

        return endpoint + canonicalUri + "?" + query + "&X-Amz-Signature=" + signature;
    }

    private void validateKey(String key) {
        if (isBlank(key) || key.contains("..") || key.contains("\\") || key.startsWith("/")) {
            throw ApiException.badRequest("INVALID_STORAGE_KEY", "Invalid object storage key.");
        }
    }

    private static boolean isBlank(String val) {
        return val == null || val.isBlank();
    }

    private static String urlEncode(String value) {
        return java.net.URLEncoder.encode(value, StandardCharsets.UTF_8).replace("+", "%20");
    }

    private static String sha256Hex(String data) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private static byte[] hmacSha256(byte[] key, String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(key, "HmacSHA256"));
            return mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private static byte[] getSignatureKey(String key, String dateStamp, String region, String service) {
        byte[] kDate = hmacSha256(("AWS4" + key).getBytes(StandardCharsets.UTF_8), dateStamp);
        byte[] kRegion = hmacSha256(kDate, region);
        byte[] kService = hmacSha256(kRegion, service);
        return hmacSha256(kService, "aws4_request");
    }
}
