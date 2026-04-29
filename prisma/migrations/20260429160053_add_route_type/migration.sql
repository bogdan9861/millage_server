/*
  Warnings:

  - You are about to drop the column `roadType` on the `Trip` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `Trip` DROP COLUMN `roadType`,
    ADD COLUMN `routeType` ENUM('CITY', 'MOTORWAY', 'MIXED') NOT NULL DEFAULT 'CITY';
