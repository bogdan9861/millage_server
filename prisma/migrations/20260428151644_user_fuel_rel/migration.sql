-- AlterTable
ALTER TABLE `FuelExpence` ADD COLUMN `userId` VARCHAR(191) NULL;

-- AddForeignKey
ALTER TABLE `FuelExpence` ADD CONSTRAINT `FuelExpence_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
