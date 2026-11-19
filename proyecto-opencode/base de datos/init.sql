SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =============================================================================
-- DDL ADAPTADO A MARIADB
-- =============================================================================

CREATE TABLE centros_educativos (
    id_centro CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    nombre_centro VARCHAR(255) NOT NULL,
    tipo_centro VARCHAR(50) NOT NULL CHECK (tipo_centro IN ('colegio', 'instituto', 'universidad', 'fp', 'otro')),
    codigo_oficial VARCHAR(100) UNIQUE,
    pais VARCHAR(100) NOT NULL,
    ciudad VARCHAR(100),
    direccion TEXT,
    contacto_admin_email VARCHAR(255) NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(20) DEFAULT 'activo' CHECK (estado IN ('activo', 'suspendido', 'inactivo'))
) ENGINE=InnoDB;

CREATE TABLE suscripciones_licencias (
    id_suscripcion CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    id_centro CHAR(36) NOT NULL,
    plan_tipo VARCHAR(50) NOT NULL CHECK (plan_tipo IN ('estandar', 'premium', 'enterprise_b2b')),
    limite_licencias_usuarios INT NOT NULL CHECK (limite_licencias_usuarios > 0),
    limite_peticiones_api_mes INT DEFAULT 100000,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    precio_anual_eur DECIMAL(10,2) NOT NULL CHECK (precio_anual_eur >= 0),
    estado_pago VARCHAR(20) DEFAULT 'al_dia' CHECK (estado_pago IN ('al_dia', 'pendiente', 'cancelado')),
    CONSTRAINT chk_fechas CHECK (fecha_fin > fecha_inicio),
    FOREIGN KEY (id_centro) REFERENCES centros_educativos(id_centro) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE claves_api_terceros (
    id_api_key CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    id_centro CHAR(36) NOT NULL,
    nombre_aplicacion VARCHAR(150) NOT NULL,
    api_key_hash VARCHAR(255) NOT NULL UNIQUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_expiracion TIMESTAMP NULL,
    cuota_diaria_usada INT DEFAULT 0,
    estado VARCHAR(20) DEFAULT 'activa' CHECK (estado IN ('activa', 'revocada', 'expirada')),
    FOREIGN KEY (id_centro) REFERENCES centros_educativos(id_centro) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE usuarios (
    id_usuario CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    id_centro CHAR(36) NOT NULL,
    rol VARCHAR(30) NOT NULL CHECK (rol IN ('administrador', 'docente', 'estudiante', 'profesional_apoyo')),
    nombre VARCHAR(100) NOT NULL,
    apellidos VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    fecha_alta TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ultimo_acceso TIMESTAMP NULL,
    FOREIGN KEY (id_centro) REFERENCES centros_educativos(id_centro) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE perfiles_accesibilidad (
    id_perfil CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    id_usuario CHAR(36) UNIQUE NOT NULL,
    modo_visual_preferido VARCHAR(50) DEFAULT 'estandar' CHECK (modo_visual_preferido IN ('estandar', 'texto_a_audio', 'alto_contraste', 'lectura_pantalla_screenreader')),
    velocidad_audio_defecto DECIMAL(3,2) DEFAULT 1.00 CHECK (velocidad_audio_defecto BETWEEN 0.5 AND 3.0),
    subtitulos_activos BOOLEAN DEFAULT FALSE,
    tamano_subtitulos VARCHAR(20) DEFAULT 'mediano' CHECK (tamano_subtitulos IN ('pequeno', 'mediano', 'grande')),
    formato_transcripcion VARCHAR(30) DEFAULT 'completa' CHECK (formato_transcripcion IN ('completa', 'resumen_puntos_clave')),
    nivel_simplificacion_cognitiva INT DEFAULT 0 CHECK (nivel_simplificacion_cognitiva BETWEEN 0 AND 3),
    lengua_signos_preferida VARCHAR(10) DEFAULT 'LSE',
    avatar_signos_activo BOOLEAN DEFAULT FALSE,
    fecha_ultima_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE materiales_aula (
    id_material CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    id_centro CHAR(36) NOT NULL,
    id_docente_propietario CHAR(36) NOT NULL,
    titulo VARCHAR(255) NOT NULL,
    asignatura VARCHAR(150) NOT NULL,
    tipo_contenido_origen VARCHAR(50) NOT NULL CHECK (tipo_contenido_origen IN ('texto_documento', 'audio_clase', 'video_aula', 'imagen_grafico', 'transmision_en_vivo')),
    ruta_archivo_origen TEXT NOT NULL,
    formato_mime VARCHAR(100),
    tamano_bytes BIGINT,
    fecha_subida TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_centro) REFERENCES centros_educativos(id_centro),
    FOREIGN KEY (id_docente_propietario) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE adaptaciones_contenido (
    id_adaptacion CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    id_material CHAR(36) NOT NULL,
    tipo_accesibilidad VARCHAR(30) NOT NULL CHECK (tipo_accesibilidad IN ('visual_audio', 'auditiva_subtitulo', 'auditiva_transcripcion', 'cognitiva_simplificado', 'cognitiva_paso_a_paso', 'gestual_avatar')),
    contenido_generado_texto TEXT,
    ruta_archivo_resultado TEXT,
    embedding_vectorial JSON,
    modelo_ia_utilizado VARCHAR(100) NOT NULL,
    fecha_generacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado_validacion VARCHAR(30) DEFAULT 'pendiente_revision' CHECK (estado_validacion IN ('pendiente_revision', 'aprobado_docente', 'corregido_docente', 'rechazado')),
    FOREIGN KEY (id_material) REFERENCES materiales_aula(id_material) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE lenguas_signos (
    codigo_iso VARCHAR(10) PRIMARY KEY,
    nombre_lengua VARCHAR(100) NOT NULL,
    variante_regional VARCHAR(100),
    dataset_referencia_origen VARCHAR(150)
) ENGINE=InnoDB;

CREATE TABLE glosas_y_avatares_signos (
    id_glosa CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    codigo_lengua VARCHAR(10) NOT NULL,
    palabra_concepto VARCHAR(150) NOT NULL,
    glosa_normalizada VARCHAR(150) NOT NULL,
    puntos_clave_pose JSON,
    ruta_animacion_avatar TEXT,
    nivel_dificultad VARCHAR(20) DEFAULT 'estandar',
    FOREIGN KEY (codigo_lengua) REFERENCES lenguas_signos(codigo_iso)
) ENGINE=InnoDB;

CREATE TABLE sesiones_traduccion_signos (
    id_sesion CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    id_usuario_signante CHAR(36),
    id_usuario_oyente CHAR(36),
    codigo_lengua VARCHAR(10) NOT NULL,
    direccion_traduccion VARCHAR(30) NOT NULL CHECK (direccion_traduccion IN ('signos_a_texto_voz', 'texto_voz_a_signos')),
    fps_camara INT DEFAULT 30,
    resolucion_video VARCHAR(20) DEFAULT '1080p',
    duracion_segundos INT,
    fecha_hora_sesion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario_signante) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_usuario_oyente) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (codigo_lengua) REFERENCES lenguas_signos(codigo_iso)
) ENGINE=InnoDB;

CREATE TABLE validaciones_docentes (
    id_validacion CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    id_adaptacion CHAR(36) NOT NULL,
    id_docente CHAR(36) NOT NULL,
    aprobado BOOLEAN NOT NULL,
    texto_corregido TEXT,
    observaciones_feedback TEXT,
    fecha_validacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_adaptacion) REFERENCES adaptaciones_contenido(id_adaptacion) ON DELETE CASCADE,
    FOREIGN KEY (id_docente) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE consentimientos_biometricos_rgpd (
    id_consentimiento CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    id_usuario CHAR(36) NOT NULL,
    tutor_legal_id CHAR(36),
    tipo_dato_biometrico VARCHAR(100) DEFAULT 'video_patron_gestual_rostro_manos',
    base_legal VARCHAR(100) DEFAULT 'RGPD Art. 9.2.a - Consentimiento Explicito',
    finalidad_tratamiento TEXT NOT NULL,
    otorgado BOOLEAN NOT NULL DEFAULT FALSE,
    fecha_otorgamiento TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_revocacion TIMESTAMP NULL,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    FOREIGN KEY (tutor_legal_id) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE auditoria_sistemas_ia_alto_riesgo (
    id_registro_auditoria CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    marco_normativo VARCHAR(100) DEFAULT 'Reglamento UE 2024/1689 (Ley de IA) - Anexo III',
    id_adaptacion CHAR(36),
    id_sesion_signos CHAR(36),
    evento VARCHAR(100) NOT NULL,
    confianza_inferencia DECIMAL(5,4),
    supervision_humana_intervino BOOLEAN DEFAULT FALSE,
    metricas_rendimiento JSON,
    timestamp_evento TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_adaptacion) REFERENCES adaptaciones_contenido(id_adaptacion),
    FOREIGN KEY (id_sesion_signos) REFERENCES sesiones_traduccion_signos(id_sesion)
) ENGINE=InnoDB;

CREATE TABLE datasets_y_entrenamiento (
    id_dataset CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    nombre_dataset VARCHAR(150) NOT NULL,
    tipo_datos VARCHAR(50) NOT NULL CHECK (tipo_datos IN ('academico_abierto', 'colaboracion_institucional', 'sintetico', 'piloto_controlado')),
    licencia_uso VARCHAR(100) NOT NULL,
    volumen_horas_video DECIMAL(8,2),
    lengua_signos_asociada VARCHAR(10),
    fecha_ingesta DATE DEFAULT (CURRENT_DATE),
    FOREIGN KEY (lengua_signos_asociada) REFERENCES lenguas_signos(codigo_iso)
) ENGINE=InnoDB;

CREATE INDEX idx_usuarios_centro ON usuarios(id_centro);
CREATE INDEX idx_materiales_centro_docente ON materiales_aula(id_centro, id_docente_propietario);
CREATE INDEX idx_adaptaciones_material ON adaptaciones_contenido(id_material);
CREATE INDEX idx_glosas_lengua_palabra ON glosas_y_avatares_signos(codigo_lengua, palabra_concepto);
CREATE INDEX idx_auditoria_timestamp ON auditoria_sistemas_ia_alto_riesgo(timestamp_evento);
CREATE INDEX idx_consentimientos_usuario ON consentimientos_biometricos_rgpd(id_usuario);

SET FOREIGN_KEY_CHECKS = 1;

-- =============================================================================
-- INSERCIÓN DE DATOS DE PRUEBA (SEED DATA)
-- =============================================================================

SET @centro_ies = UUID();
SET @centro_uni = UUID();

SET @usr_admin_ies = UUID();
SET @usr_docente_ies = UUID();
SET @usr_apoyo_ies = UUID();
SET @usr_est_signante = UUID();
SET @usr_est_visual = UUID();
SET @usr_docente_uni = UUID();
SET @usr_est_cognitivo = UUID();

SET @mat_historia = UUID();
SET @mat_fisica = UUID();
SET @mat_biologia = UUID();

SET @adap_subtitulos = UUID();
SET @adap_avatar = UUID();
SET @adap_audio = UUID();
SET @adap_lectura_facil = UUID();

SET @sesion_signos_1 = UUID();
SET @sesion_signos_2 = UUID();

INSERT INTO lenguas_signos (codigo_iso, nombre_lengua, variante_regional, dataset_referencia_origen) VALUES
('LSE', 'Lengua de Signos Española', 'Estándar Peninsular', 'CNSE-Corpus-2025'),
('LSC', 'Llengua de Signes Catalana', 'Cataluña', 'FESOCA-OpenSign'),
('ASL', 'American Sign Language', 'Norteamérica', 'WLASL-2000');

INSERT INTO centros_educativos (id_centro, nombre_centro, tipo_centro, codigo_oficial, pais, ciudad, direccion, contacto_admin_email, estado) VALUES
(@centro_ies, 'IES San Isidoro', 'instituto', '41009871', 'España', 'Sevilla', 'Calle Amor de Dios 28', 'direccion@iessanisidoro.es', 'activo'),
(@centro_uni, 'Universidad de Sevilla - ETSI', 'universidad', '41012345', 'España', 'Sevilla', 'Camino de los Descubrimientos s/n', 'accesibilidad@us.es', 'activo');

INSERT INTO suscripciones_licencias (id_centro, plan_tipo, limite_licencias_usuarios, limite_peticiones_api_mes, fecha_inicio, fecha_fin, precio_anual_eur, estado_pago) VALUES
(@centro_ies, 'premium', 800, 250000, '2026-09-01', '2027-08-31', 4200.00, 'al_dia'),
(@centro_uni, 'enterprise_b2b', 5000, 2000000, '2026-01-01', '2026-12-31', 18500.00, 'al_dia');

INSERT INTO claves_api_terceros (id_centro, nombre_aplicacion, api_key_hash, fecha_expiracion, cuota_diaria_usada, estado) VALUES
(@centro_ies, 'Plugin Moodle Centro', 'sha256_9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08', '2027-09-01 00:00:00', 412, 'activa'),
(@centro_uni, 'Portal Enseñanza Virtual US', 'sha256_4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a', '2027-01-01 00:00:00', 3890, 'activa');

INSERT INTO usuarios (id_usuario, id_centro, rol, nombre, apellidos, email, password_hash, ultimo_acceso) VALUES
(@usr_admin_ies, @centro_ies, 'administrador', 'Carmen', 'Ruiz Mendoza', 'c.ruiz@iessanisidoro.es', '$2y$10$hashadmin123', NOW()),
(@usr_docente_ies, @centro_ies, 'docente', 'Javier', 'Moreno Delgado', 'j.moreno@iessanisidoro.es', '$2y$10$hashdocente123', NOW()),
(@usr_apoyo_ies, @centro_ies, 'profesional_apoyo', 'Elena', 'Vázquez Soto', 'e.vazquez@iessanisidoro.es', '$2y$10$hashapoyo123', NOW()),
(@usr_est_signante, @centro_ies, 'estudiante', 'Lucía', 'Fernández Gil', 'l.fernandez@alumnos.iessanisidoro.es', '$2y$10$hashest1', NOW()),
(@usr_est_visual, @centro_ies, 'estudiante', 'Marco', 'Navarro Pérez', 'm.navarro@alumnos.iessanisidoro.es', '$2y$10$hashest2', NOW()),
(@usr_docente_uni, @centro_uni, 'docente', 'Dr. Alberto', 'Gómez Serrano', 'agomez@us.es', '$2y$10$hashdocenteuni', NOW()),
(@usr_est_cognitivo, @centro_uni, 'estudiante', 'Sofía', 'Ortega Castro', 'sortega@alum.us.es', '$2y$10$hashest3', NOW());

INSERT INTO perfiles_accesibilidad (id_usuario, modo_visual_preferido, velocidad_audio_defecto, subtitulos_activos, tamano_subtitulos, formato_transcripcion, nivel_simplificacion_cognitiva, lengua_signos_preferida, avatar_signos_activo) VALUES
(@usr_est_signante, 'estandar', 1.00, TRUE, 'grande', 'completa', 0, 'LSE', TRUE),
(@usr_est_visual, 'lectura_pantalla_screenreader', 1.75, FALSE, 'mediano', 'completa', 0, 'LSE', FALSE),
(@usr_est_cognitivo, 'alto_contraste', 0.90, TRUE, 'mediano', 'resumen_puntos_clave', 2, 'LSE', FALSE);

INSERT INTO materiales_aula (id_material, id_centro, id_docente_propietario, titulo, asignatura, tipo_contenido_origen, ruta_archivo_origen, formato_mime, tamano_bytes) VALUES
(@mat_historia, @centro_ies, @usr_docente_ies, 'La Revolución Industrial en Europa', 'Historia Contemporánea', 'video_aula', 's3://lexibridge-raw/ies-41009871/rev_industrial.mp4', 'video/mp4', 154829100),
(@mat_biologia, @centro_ies, @usr_docente_ies, 'La Célula Eucariota y sus Orgánulos', 'Biología y Geología', 'texto_documento', 's3://lexibridge-raw/ies-41009871/celula_eucariota.pdf', 'application/pdf', 2450120),
(@mat_fisica, @centro_uni, @usr_docente_uni, 'Fundamentos de Termodinámica Aplicada', 'Física II', 'audio_clase', 's3://lexibridge-raw/us-41012345/clase_termo_04.wav', 'audio/wav', 84920110);

INSERT INTO adaptaciones_contenido (id_adaptacion, id_material, tipo_accesibilidad, contenido_generado_texto, ruta_archivo_resultado, embedding_vectorial, modelo_ia_utilizado, estado_validacion) VALUES
(@adap_subtitulos, @mat_historia, 'auditiva_subtitulo', '1\n00:00:01,000 --> 00:00:04,500\nLa Revolución Industrial comenzó en Gran Bretaña a mediados del siglo XVIII.', 's3://lexibridge-out/sub_rev_ind.srt', '[0.0124, -0.8821, 0.4412, 0.1903]', 'Whisper-Large-v3-Edu', 'aprobado_docente'),
(@adap_avatar, @mat_historia, 'gestual_avatar', 'GLOSA: SIGLO XVIII GRAN-BRETAÑA REVOLUCION INDUSTRIA EMPEZAR', 's3://lexibridge-out/avatar_rev_ind.glb', '[0.5512, 0.1123, -0.3341, 0.8910]', 'LexiSign-Seq2Seq-v2.4', 'corregido_docente'),
(@adap_audio, @mat_biologia, 'visual_audio', 'Tema 2: La célula eucariota posee un núcleo definido protegido por una doble membrana...', 's3://lexibridge-out/audio_celula.mp3', '[-0.2210, 0.6712, 0.1104, -0.4419]', 'XTTS-v2-Neural-ES', 'aprobado_docente'),
(@adap_lectura_facil, @mat_fisica, 'cognitiva_simplificado', 'Idea principal: El calor siempre pasa de un objeto caliente a uno frío, nunca al revés por sí solo.', 's3://lexibridge-out/lectura_facil_termo.json', '[0.7812, -0.1190, 0.3321, 0.0045]', 'Llama-3.3-70B-EasyRead', 'pendiente_revision');

INSERT INTO glosas_y_avatares_signos (codigo_lengua, palabra_concepto, glosa_normalizada, puntos_clave_pose, ruta_animacion_avatar, nivel_dificultad) VALUES
('LSE', 'Revolución', 'REVOLUCION', '{"mano_der": [[0.45, 0.32, 0.11], [0.48, 0.35, 0.12]], "expresion_facial": "neutra_enfatica"}', 's3://lexibridge-assets/lse/revolucion.glb', 'estandar'),
('LSE', 'Célula', 'CELULA', '{"mano_izq": [[0.30, 0.50, 0.05]], "mano_der": [[0.35, 0.52, 0.06]]}', 's3://lexibridge-assets/lse/celula.glb', 'tecnico'),
('LSE', 'Termodinámica', 'CALOR-MOVIMIENTO-LEY', '{"mano_der": [[0.60, 0.20, 0.15]]}', 's3://lexibridge-assets/lse/termodinamica.glb', 'tecnico');

INSERT INTO sesiones_traduccion_signos (id_sesion, id_usuario_signante, id_usuario_oyente, codigo_lengua, direccion_traduccion, fps_camara, resolucion_video, duracion_segundos) VALUES
(@sesion_signos_1, @usr_est_signante, @usr_docente_ies, 'LSE', 'signos_a_texto_voz', 60, '1080p', 185),
(@sesion_signos_2, @usr_est_signante, @usr_apoyo_ies, 'LSE', 'texto_voz_a_signos', 30, '720p', 420);

INSERT INTO validaciones_docentes (id_adaptacion, id_docente, aprobado, texto_corregido, observaciones_feedback) VALUES
(@adap_subtitulos, @usr_docente_ies, TRUE, NULL, 'Sincronización y terminología histórica correctas.'),
(@adap_avatar, @usr_docente_ies, TRUE, 'GLOSA: SIGLO XVIII REINO-UNIDO REVOLUCION INDUSTRIA INICIAR', 'Ajustado el topónimo histórico de Gran Bretaña a Reino Unido según temario.');

INSERT INTO consentimientos_biometricos_rgpd (id_usuario, tutor_legal_id, finalidad_tratamiento, otorgado) VALUES
(@usr_est_signante, @usr_apoyo_ies, 'Captura de movimiento de manos y expresión facial exclusivamente para traducción bidireccional LSE en el aula.', TRUE);

INSERT INTO auditoria_sistemas_ia_alto_riesgo (id_adaptacion, id_sesion_signos, evento, confianza_inferencia, supervision_humana_intervino, metricas_rendimiento) VALUES
(@adap_avatar, NULL, 'GENERACION_GLOSA_Y_AVATAR', 0.9420, TRUE, '{"latencia_ms": 410, "wer_glosa": 0.04, "gpu": "A100"}'),
(NULL, @sesion_signos_1, 'RECONOCIMIENTO_GESTUAL_TIEMPO_REAL', 0.9185, FALSE, '{"latencia_frame_ms": 14.2, "fps_efectivos": 59.8, "keypoints_detectados": 133}'),
(@adap_lectura_facil, NULL, 'SIMPLIFICACION_COGNITIVA_NIVEL_2', 0.8850, FALSE, '{"indice_fernandez_huerta": 82.5, "tokens_generados": 145}');

INSERT INTO datasets_y_entrenamiento (nombre_dataset, tipo_datos, licencia_uso, volumen_horas_video, lengua_signos_asociada) VALUES
('Corpus Académico LSE Secundaria', 'colaboracion_inst