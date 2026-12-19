package com.relieflink.backend.service.workflow;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Comparator;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Stream;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.relieflink.backend.exception.BadRequestException;
import com.relieflink.backend.exception.ResourceNotFoundException;

/**
 * Shared safe file storage for verification documents (coordinator & volunteer).
 * Validates 5 MB limit, MIME type, magic bytes, UUID filenames, and path traversal bounds.
 */
@Service
public class DocumentStorageService {

    private static final long MAX_FILE_SIZE_BYTES = 5L * 1024L * 1024L;
    private static final Set<String> ALLOWED_MIME_TYPES = Set.of(
            "application/pdf", "image/png", "image/jpeg");

    private final Path baseDir;

    public DocumentStorageService(
            @Value("${relieflink.uploads.verification-dir:./uploads/verification-documents}") String baseDir) {
        this.baseDir = Paths.get(baseDir).toAbsolutePath().normalize();
    }

    public StoredFile storeVerificationDocument(String category, Long userId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Verification document file must not be empty");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new BadRequestException("Uploaded document exceeds maximum allowed size of 5 MB");
        }
        String contentType = file.getContentType() != null ? file.getContentType().toLowerCase() : "";
        if (!ALLOWED_MIME_TYPES.contains(contentType)) {
            throw new BadRequestException("Only PDF, PNG, and JPEG files are permitted");
        }
        String ext = extensionFor(contentType);

        Path target = null;
        try {
            if (!matchesMagicBytes(file, contentType)) {
                throw new BadRequestException("Uploaded file content does not match declared file type");
            }
            Path folder = folderFor(category, userId);
            Files.createDirectories(folder);

            // Keep the latest verification document for this user in the folder.
            clearExisting(folder);

            String storedName = UUID.randomUUID() + ext;
            target = folder.resolve(storedName).normalize();
            if (!target.startsWith(folder)) {
                throw new BadRequestException("Invalid upload target path");
            }
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

            String relativePath = category + "/user-" + userId + "/" + storedName;
            return new StoredFile(relativePath, storedName, contentType, file.getSize(), target);
        } catch (BadRequestException ex) {
            throw ex;
        } catch (IOException ex) {
            deleteQuietly(target);
            throw new IllegalStateException("Failed to store verification document", ex);
        }
    }

    public String findLatestFilename(String category, Long userId) {
        Path folder = folderFor(category, userId);
        if (!Files.exists(folder) || !Files.isDirectory(folder)) {
            return null;
        }
        try (Stream<Path> files = Files.list(folder)) {
            return files
                    .filter(Files::isRegularFile)
                    .max(Comparator.comparingLong(this::lastModifiedMillis))
                    .map(p -> p.getFileName().toString())
                    .orElse(null);
        } catch (IOException ex) {
            return null;
        }
    }

    public boolean hasDocument(String category, Long userId) {
        return findLatestFilename(category, userId) != null;
    }

    public DownloadedFile loadLatest(String category, Long userId, String downloadPrefix) {
        String filename = findLatestFilename(category, userId);
        if (filename == null) {
            throw new ResourceNotFoundException("No verification document found for user ID " + userId);
        }
        Path folder = folderFor(category, userId);
        Path target = folder.resolve(filename).normalize();
        if (!target.startsWith(folder) || !Files.exists(target) || !Files.isReadable(target)) {
            throw new ResourceNotFoundException("Verification document file is unavailable");
        }
        try {
            Resource resource = new UrlResource(target.toUri());
            String contentType = mimeForFilename(filename);
            String ext = filename.contains(".") ? filename.substring(filename.lastIndexOf('.')) : "";
            String downloadName = downloadPrefix + "-user-" + userId + ext;
            return new DownloadedFile(resource, contentType, downloadName);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to read verification document", ex);
        }
    }

    public void deleteQuietly(Path target) {
        if (target == null) return;
        try {
            Files.deleteIfExists(target);
        } catch (IOException ignored) {
            // Best-effort cleanup
        }
    }

    private Path folderFor(String category, Long userId) {
        if (category == null || !category.matches("^[a-z]+$")) {
            throw new BadRequestException("Invalid document category");
        }
        Path folder = baseDir.resolve(category).resolve("user-" + userId).normalize();
        if (!folder.startsWith(baseDir)) {
            throw new BadRequestException("Invalid document folder path");
        }
        return folder;
    }

    private void clearExisting(Path folder) throws IOException {
        try (Stream<Path> files = Files.list(folder)) {
            for (Path p : files.toList()) {
                if (Files.isRegularFile(p)) {
                    Files.deleteIfExists(p);
                }
            }
        }
    }

    private long lastModifiedMillis(Path p) {
        try {
            return Files.getLastModifiedTime(p).toMillis();
        } catch (IOException e) {
            return 0L;
        }
    }

    private boolean matchesMagicBytes(MultipartFile file, String contentType) throws IOException {
        byte[] header = new byte[8];
        int read;
        try (InputStream in = file.getInputStream()) {
            read = in.read(header);
        }
        if (read < 3) return false;
        return switch (contentType) {
            case "application/pdf" -> read >= 5
                    && header[0] == 0x25 && header[1] == 0x50 && header[2] == 0x44
                    && header[3] == 0x46 && header[4] == 0x2D;
            case "image/png" -> read >= 8
                    && (header[0] & 0xFF) == 0x89 && header[1] == 0x50 && header[2] == 0x4E && header[3] == 0x47
                    && header[4] == 0x0D && header[5] == 0x0A && header[6] == 0x1A && header[7] == 0x0A;
            case "image/jpeg" -> (header[0] & 0xFF) == 0xFF && (header[1] & 0xFF) == 0xD8 && (header[2] & 0xFF) == 0xFF;
            default -> false;
        };
    }

    private String extensionFor(String contentType) {
        return switch (contentType) {
            case "application/pdf" -> ".pdf";
            case "image/png" -> ".png";
            case "image/jpeg" -> ".jpg";
            default -> throw new BadRequestException("Unsupported file type");
        };
    }

    private String mimeForFilename(String name) {
        String lower = name.toLowerCase();
        if (lower.endsWith(".pdf")) return "application/pdf";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        return "application/octet-stream";
    }

    public record StoredFile(String relativePath, String storedName, String contentType, long fileSize, Path absolutePath) {}

    public record DownloadedFile(Resource resource, String contentType, String downloadName) {}
}
