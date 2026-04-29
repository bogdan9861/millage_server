/*
  Warnings:

  - You are about to alter the column `fuelWaste` on the `Trip` table. The data in that column could be lost. The data in that column will be cast from `Int` to `Double`.

*/
-- DropForeignKey
ALTER TABLE `FuelExpence` DROP FOREIGN KEY `FuelExpence_carId_fkey`;

-- DropForeignKey
ALTER TABLE `FuelExpence` DROP FOREIGN KEY `FuelExpence_userId_fkey`;

-- DropIndex
DROP INDEX `FuelExpence_carId_fkey` ON `FuelExpence`;

-- DropIndex
DROP INDEX `FuelExpence_userId_fkey` ON `FuelExpence`;

-- AlterTable
ALTER TABLE `Trip` MODIFY `fuelWaste` DOUBLE NOT NULL;

-- AddForeignKey
ALTER TABLE `FuelExpence` ADD CONSTRAINT `FuelExpence_carId_fkey` FOREIGN KEY (`carId`) REFERENCES `Car`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `FuelExpence` ADD CONSTRAINT `FuelExpence_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
