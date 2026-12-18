package com.nearly.video;

import java.io.InputStream;
import java.nio.file.Path;

public interface MediaStorageService {
    String buildUploadUrl(String videoId, String fileName);
    String store(String storageKey, InputStream data, String contentType);
    Path resolveLocalPath(String storageKey);
    String resolvePublicUrl(String storageKey);
    void delete(String storageKey);
}
