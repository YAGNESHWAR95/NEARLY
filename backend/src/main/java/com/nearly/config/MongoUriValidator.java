package com.nearly.config;

import com.mongodb.MongoClientSettings;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.mongo.MongoClientSettingsBuilderCustomizer;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.stereotype.Component;

import java.net.URI;

/**
 * Validates MongoDB URI configuration before MongoClient initialization without ever
 * logging passwords, usernames, or complete connection strings.
 */
@Component
public class MongoUriValidator implements MongoClientSettingsBuilderCustomizer {
    private static final Logger log = LoggerFactory.getLogger(MongoUriValidator.class);

    private final String mongoUri;
    private final Environment environment;
    private volatile boolean loggedOnce = false;

    public MongoUriValidator(
            @Value("${spring.data.mongodb.uri:}") String mongoUri,
            Environment environment
    ) {
        this.mongoUri = mongoUri;
        this.environment = environment;
    }

    @Override
    public void customize(MongoClientSettings.Builder clientSettingsBuilder) {
        validateOnStartup();
    }

    public void validateOnStartup() {
        boolean isCloudProfile = environment.acceptsProfiles(Profiles.of("demo", "prod"));
        ValidatedMongoTarget target = validateAndSanitize(mongoUri, isCloudProfile);
        if (!loggedOnce) {
            loggedOnce = true;
            if (target.database() == null || target.database().isBlank()) {
                log.warn("MongoDB configuration host='{}' omits a database name in the URI path; driver will default to 'test'. "
                        + "Append '/nearly_college_demo' after '.mongodb.net/' if targeting the college demo database.", target.host());
            } else {
                log.info("MongoDB target verified: scheme='{}', host='{}', database='{}'",
                        target.scheme(), target.host(), target.database());
            }
        }
    }

    public record ValidatedMongoTarget(String scheme, String host, String database) {}

    public static ValidatedMongoTarget validateAndSanitize(String rawUri, boolean requireNonLocalhost) {
        if (rawUri == null || rawUri.isBlank()) {
            throw new IllegalStateException("MONGODB_URI environment variable is required and cannot be blank.");
        }
        String trimmed = rawUri.trim();
        if (!trimmed.startsWith("mongodb://") && !trimmed.startsWith("mongodb+srv://")) {
            throw new IllegalStateException("MONGODB_URI must start with 'mongodb://' or 'mongodb+srv://'.");
        }

        if (trimmed.contains("<cluster>")
                || trimmed.contains("<db_user>")
                || trimmed.contains("<url_encoded_password>")
                || trimmed.contains("<password>")) {
            throw new IllegalStateException(
                    "MONGODB_URI still contains template placeholders (<...>). Replace with your actual MongoDB Atlas connection string.");
        }

        URI parsed;
        try {
            String singleHostUri = sanitizeForUriParse(trimmed);
            parsed = URI.create(singleHostUri);
        } catch (Exception ex) {
            throw new IllegalStateException("MONGODB_URI syntax is invalid. Verify URL-encoded credentials and Atlas host format.");
        }

        String host = parsed.getHost();
        if (host == null || host.isBlank()) {
            throw new IllegalStateException("MONGODB_URI does not contain a valid hostname.");
        }
        String lowerHost = host.toLowerCase();

        if ("cluster.mongodb.net".equals(lowerHost)) {
            throw new IllegalStateException(
                    "MONGODB_URI uses the placeholder hostname 'cluster.mongodb.net'. "
                            + "Replace it with your real MongoDB Atlas hostname (for example, 'cluster0.<cluster-id>.mongodb.net') copied from Atlas -> Connect -> Drivers.");
        }

        if (requireNonLocalhost && (lowerHost.equals("localhost") || lowerHost.equals("127.0.0.1") || lowerHost.equals("::1"))) {
            throw new IllegalStateException(
                    "Localhost MONGODB_URI ('" + host + "') is not permitted when running with 'demo' or 'prod' profile.");
        }

        String path = parsed.getPath();
        String db = (path != null && path.length() > 1) ? path.substring(1) : "";
        return new ValidatedMongoTarget(parsed.getScheme(), host, db);
    }

    private static String sanitizeForUriParse(String uri) {
        int schemeIdx = uri.indexOf("://");
        int atIdx = uri.indexOf('@', schemeIdx + 3);
        int hostStart = atIdx >= 0 ? atIdx + 1 : schemeIdx + 3;
        int pathIdx = uri.indexOf('/', hostStart);
        String hostsPart = pathIdx >= 0 ? uri.substring(hostStart, pathIdx) : uri.substring(hostStart);
        if (hostsPart.contains(",")) {
            String firstHost = hostsPart.substring(0, hostsPart.indexOf(','));
            String prefix = uri.substring(0, schemeIdx + 3);
            String suffix = pathIdx >= 0 ? uri.substring(pathIdx) : "";
            return prefix + firstHost + suffix;
        }
        if (atIdx >= 0) {
            String prefix = uri.substring(0, schemeIdx + 3);
            String suffix = uri.substring(atIdx + 1);
            return prefix + suffix;
        }
        return uri;
    }
}
