-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Route" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "origin" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "duration" TEXT,
    "price" REAL NOT NULL,
    "schedule" TEXT
);
INSERT INTO "new_Route" ("destination", "duration", "id", "origin", "price", "schedule") SELECT "destination", "duration", "id", "origin", "price", "schedule" FROM "Route";
DROP TABLE "Route";
ALTER TABLE "new_Route" RENAME TO "Route";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
