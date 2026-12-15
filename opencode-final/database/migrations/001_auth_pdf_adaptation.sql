-- 001_auth_pdf_adaptation.sql
ALTER TABLE lexibridge_db.usuarios ADD COLUMN pin_hash VARCHAR(255) NULL;
ALTER TABLE lexibridge_db.usuarios ADD COLUMN pin_intentos INT NOT NULL DEFAULT 0;
ALTER TABLE lexibridge_db.usuarios ADD COLUMN pin_bloqueado_hasta DATETIME NULL;

ALTER TABLE lexibridge_db.materiales_educativos MODIFY contenido_original MEDIUMTEXT NOT NULL;
ALTER TABLE lexibridge_db.materiales_educativos MODIFY version_lectura_facil MEDIUMTEXT NOT NULL;
ALTER TABLE lexibridge_db.materiales_educativos MODIFY transcripcion_clase MEDIUMTEXT NOT NULL;
ALTER TABLE lexibridge_db.materiales_educativos ADD COLUMN origen_pdf_nombre VARCHAR(255) NULL;
ALTER TABLE lexibridge_db.materiales_educativos ADD COLUMN origen_pdf_paginas INT NULL;
ALTER TABLE lexibridge_db.materiales_educativos ADD COLUMN origen_pdf_paginas_ocr INT NULL;

CREATE INDEX idx_materiales_centro_creado ON lexibridge_db.materiales_educativos (centro_id, creado_en);
CREATE INDEX idx_sesiones_centro_fecha ON lexibridge_db.sesiones_accesibilidad (centro_id, fecha_sesion);
CREATE INDEX idx_sesiones_centro_modulo ON lexibridge_db.sesiones_accesibilidad (centro_id, modulo);
CREATE INDEX idx_signos_centro_categoria ON lexibridge_db.diccionario_signos (centro_id, categoria);
