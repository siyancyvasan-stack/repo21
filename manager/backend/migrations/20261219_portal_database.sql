-- MariaDB: retain existing rows and make repeated runs safe.
ALTER TABLE FuelEntry ADD COLUMN IF NOT EXISTS isFullTank BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS MobileAuthToken (
    id VARCHAR(191) NOT NULL PRIMARY KEY,
    tenantId VARCHAR(191) NOT NULL,
    userId VARCHAR(191) NOT NULL,
    tokenHash CHAR(64) NOT NULL UNIQUE,
    deviceId CHAR(36) NOT NULL,
    deviceName VARCHAR(120) NOT NULL,
    platform VARCHAR(16),
    createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    lastUsedAt DATETIME(3),
    revokedAt DATETIME(3),
    revokeReason VARCHAR(64),
    INDEX mobile_device_tokens (userId, deviceId, revokedAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS TenantPortalSettings (
    tenantId VARCHAR(191) NOT NULL,
    section VARCHAR(32) NOT NULL,
    payload JSON NOT NULL,
    updatedById VARCHAR(191) NOT NULL,
    updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (tenantId, section)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
