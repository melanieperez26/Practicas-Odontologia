ALTER TABLE "Pacientes" ADD COLUMN "registrado_por_id" INTEGER;
CREATE INDEX "Pacientes_registrado_por_id_idx" ON "Pacientes"("registrado_por_id");
ALTER TABLE "Pacientes" ADD CONSTRAINT "Pacientes_registrado_por_id_fkey"
    FOREIGN KEY ("registrado_por_id") REFERENCES "Usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;
