-- CreateTable
CREATE TABLE "installed_plugins" (
    "id" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "installed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "installed_plugins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plugin_records" (
    "id" TEXT NOT NULL,
    "plugin_id" TEXT NOT NULL,
    "collection" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "plugin_records_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "plugin_records_plugin_id_collection_created_at_idx" ON "plugin_records"("plugin_id", "collection", "created_at");

-- AddForeignKey
ALTER TABLE "plugin_records" ADD CONSTRAINT "plugin_records_plugin_id_fkey" FOREIGN KEY ("plugin_id") REFERENCES "installed_plugins"("id") ON DELETE CASCADE ON UPDATE CASCADE;
