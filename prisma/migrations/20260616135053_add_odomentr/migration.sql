-- AlterTable
ALTER TABLE `User` MODIFY `role` ENUM('ADMIN', 'DRIVER', 'MANAGER') NOT NULL DEFAULT 'DRIVER';

-- CreateTable
CREATE TABLE `OdometrReport` (
    `id` VARCHAR(191) NOT NULL,
    `imageUrl` VARCHAR(191) NOT NULL,
    `carId` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `OdometrReport` ADD CONSTRAINT `OdometrReport_carId_fkey` FOREIGN KEY (`carId`) REFERENCES `Car`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
