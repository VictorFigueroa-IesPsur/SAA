-- Esquema relacional B2B y datos sintéticos para LexiBridge
CREATE DATABASE IF NOT EXISTS lexibridge_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE lexibridge_db;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS sesiones_accesibilidad;
DROP TABLE IF EXISTS diccionario_signos;
DROP TABLE IF EXISTS materiales_educativos;
DROP TABLE IF EXISTS usuarios;
DROP TABLE IF EXISTS centros_educativos;
SET FOREIGN_KEY_CHECKS = 1;

-- Instituciones educativas clientes (B2B)
CREATE TABLE centros_educativos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  tipo_centro ENUM('Colegio', 'Instituto', 'Formacion_Profesional', 'Universidad') NOT NULL,
  ciudad VARCHAR(100) NOT NULL,
  plan_licencia ENUM('Starter_Aula', 'Campus_Pro', 'Enterprise_Red') NOT NULL DEFAULT 'Campus_Pro',
  alumnos_activos INT NOT NULL DEFAULT 0,
  fecha_alta DATE NOT NULL,
  codigo_acceso VARCHAR(40) NOT NULL DEFAULT ''
) ENGINE=InnoDB;

-- Docentes, administradores y alumnado
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  centro_id INT NOT NULL,
  nombre_completo VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  rol ENUM('admin_centro', 'docente', 'estudiante') NOT NULL,
  perfil_accesibilidad ENUM('ninguno', 'visual', 'auditiva', 'cognitiva', 'lengua_signos', 'multimodal') NOT NULL DEFAULT 'ninguno',
  preferencia_contraste BOOLEAN NOT NULL DEFAULT FALSE,
  escala_fuente TINYINT UNSIGNED NOT NULL DEFAULT 100,
  CONSTRAINT fk_usuarios_centro FOREIGN KEY (centro_id) REFERENCES centros_educativos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Materiales educativos adaptados en los cuatro modos
CREATE TABLE materiales_educativos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  centro_id INT NOT NULL,
  autor_id INT NOT NULL,
  asignatura VARCHAR(100) NOT NULL,
  titulo VARCHAR(180) NOT NULL,
  contenido_original TEXT NOT NULL,
  version_lectura_facil TEXT NOT NULL,
  pasos_cognitivos JSON NOT NULL,
  descripcion_visual_audio TEXT NOT NULL,
  transcripcion_clase TEXT NOT NULL,
  glosas_lse JSON NOT NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_materiales_centro FOREIGN KEY (centro_id) REFERENCES centros_educativos(id) ON DELETE CASCADE,
  CONSTRAINT fk_materiales_autor FOREIGN KEY (autor_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Diccionario de glosas en Lengua de Signos Española (LSE)
CREATE TABLE diccionario_signos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  centro_id INT NULL,
  palabra_clave VARCHAR(80) NOT NULL,
  glosa_lse VARCHAR(80) NOT NULL,
  categoria VARCHAR(60) NOT NULL,
  configuracion_manual VARCHAR(120) NOT NULL,
  ubicacion_espacial VARCHAR(120) NOT NULL,
  movimiento VARCHAR(150) NOT NULL,
  expresion_facial VARCHAR(100) NOT NULL,
  url_foto VARCHAR(500) NOT NULL DEFAULT ''
) ENGINE=InnoDB;

-- Registro de sesiones y métricas de impacto inclusivo B2B
CREATE TABLE sesiones_accesibilidad (
  id INT AUTO_INCREMENT PRIMARY KEY,
  centro_id INT NOT NULL,
  usuario_id INT NOT NULL,
  material_id INT NULL,
  modulo ENUM('visual', 'auditivo', 'cognitivo', 'signos_a_voz', 'voz_a_signos') NOT NULL,
  motor_procesamiento VARCHAR(60) NOT NULL,
  latencia_ms INT NOT NULL,
  tiempo_ahorrado_seg INT NOT NULL,
  fecha_sesion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sesiones_centro FOREIGN KEY (centro_id) REFERENCES centros_educativos(id) ON DELETE CASCADE,
  CONSTRAINT fk_sesiones_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  CONSTRAINT fk_sesiones_material FOREIGN KEY (material_id) REFERENCES materiales_educativos(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Datos sintéticos iniciales
INSERT INTO centros_educativos (nombre, tipo_centro, ciudad, plan_licencia, alumnos_activos, fecha_alta, codigo_acceso) VALUES
('IES Ciudad Jardín', 'Formacion_Profesional', 'Sevilla', 'Campus_Pro', 640, '2026-09-01', 'CIUDAD2026'),
('Universidad Pablo de Olavide - Escuela Politécnica', 'Universidad', 'Sevilla', 'Enterprise_Red', 1850, '2026-09-10', 'UPO2026'),
('Colegio San Francisco de Paula', 'Colegio', 'Sevilla', 'Campus_Pro', 420, '2026-09-15', 'SFPAULA2026'),
('IES Nervión', 'Instituto', 'Sevilla', 'Starter_Aula', 310, '2026-10-02', 'NERVION2026');

INSERT INTO usuarios (centro_id, nombre_completo, email, rol, perfil_accesibilidad, preferencia_contraste, escala_fuente) VALUES
(1, 'Elena Morales Vázquez', 'emorales@iesciudadjardin.edu.es', 'docente', 'ninguno', FALSE, 100),
(1, 'Carlos Mendoza Ruiz', 'cmendoza@iesciudadjardin.edu.es', 'estudiante', 'auditiva', FALSE, 110),
(1, 'Lucía Fernández Gómez', 'lfernandez@iesciudadjardin.edu.es', 'estudiante', 'visual', TRUE, 135),
(1, 'Javier Navarro Pérez', 'jnavarro@iesciudadjardin.edu.es', 'estudiante', 'cognitiva', FALSE, 120),
(2, 'Dr. Alberto Serrano Ortiz', 'aserrano@upo.es', 'admin_centro', 'ninguno', FALSE, 100),
(2, 'Marta Domínguez Lara', 'mdominguez@upo.es', 'estudiante', 'lengua_signos', FALSE, 110);

INSERT INTO materiales_educativos (
  centro_id, autor_id, asignatura, titulo, contenido_original,
  version_lectura_facil, pasos_cognitivos, descripcion_visual_audio,
  transcripcion_clase, glosas_lse
) VALUES
(
  1, 1, 'Sistemas Informáticos y Redes',
  'Arquitectura de Redes Segmentadas con VLANs y Firewall',
  'La segmentación mediante redes de área local virtuales (VLAN IEEE 802.1Q) permite aislar dominios de difusión en conmutadores de capa 2, reduciendo la superficie de ataque lateral y obligando a que el tráfico inter-VLAN atraviese un cortafuegos perimetral.',
  'Una VLAN divide una red grande en varias redes pequeñas y seguras. Así, los ordenadores de administración no se mezclan con los ordenadores de los alumnos. Un cortafuegos vigila los datos que pasan de una red a otra.',
  JSON_ARRAY(
    'Paso 1: Separar los equipos por grupos de trabajo usando etiquetas VLAN.',
    'Paso 2: Configurar el switch para que cada grupo tenga su propio canal privado.',
    'Paso 3: Activar el firewall para revisar y autorizar el paso de datos entre grupos.'
  ),
  'Diagrama de topología en estrella: En el centro aparece un cortafuegos OPNsense conectado a un switch gestionable. Del switch salen tres ramas diferenciadas por colores: azul para Administración, verde para Aulas y naranja para Servidores.',
  '[00:00] Bienvenidos a la sesión de redes. Hoy veremos cómo aislar el tráfico de aula mediante VLANs 802.1Q y filtrar paquetes en el firewall perimetral.',
  JSON_ARRAY('HOY', 'NOSOTROS', 'APRENDER', 'RED', 'DIVIDIR', 'SEGURIDAD', 'CORTAFUEGOS', 'PROTEGER')
),
(
  2, 5, 'Inteligencia Artificial Aplicada',
  'Funcionamiento de la Atención en Modelos Transformer',
  'El mecanismo de autoatención escalada por producto punto calcula pesos de relevancia entre todos los tokens de una secuencia de entrada mediante matrices Query, Key y Value, permitiendo capturar dependencias a larga distancia en paralelo.',
  'Un modelo Transformer lee todas las palabras de una frase al mismo tiempo. Para entender el significado, calcula qué palabras tienen más relación entre sí, como unir un sujeto con su verbo aunque estén lejos.',
  JSON_ARRAY(
    'Paso 1: Convertir cada palabra de la frase en una lista de números llamada vector.',
    'Paso 2: Comparar cada palabra con todas las demás para medir su relación.',
    'Paso 3: Dar más importancia a las palabras clave para generar la respuesta final.'
  ),
  'Gráfico matricial de calor (heatmap): Muestra las palabras de una oración en ambos ejes. Las celdas más brillantes conectan los pronombres con los sustantivos a los que hacen referencia.',
  '[00:00] En esta clase analizamos por qué los Transformers superan a las redes recurrentes gracias al cálculo paralelo de atención.',
  JSON_ARRAY('INTELIGENCIA-ARTIFICIAL', 'LEER', 'PALABRA', 'TODAS', 'JUNTAS', 'RELACIONAR', 'ENTENDER', 'FRASE')
);

INSERT INTO diccionario_signos (
  centro_id, palabra_clave, glosa_lse, categoria,
  configuracion_manual, ubicacion_espacial, movimiento, expresion_facial, url_foto
) VALUES
(NULL, 'hola', 'HOLA', 'Saludos', 'Mano abierta plana con dedos juntos', 'Lateral derecho de la frente', 'Desplazamiento corto hacia afuera', 'Sonrisa abierta y contacto visual', '/api/sign-photo/1'),
(NULL, 'gracias', 'GRACIAS', 'Cortesía', 'Mano plana con dedos extendidos', 'Barbilla', 'Movimiento suave hacia adelante y abajo', 'Expresión amable y asentimiento leve', '/api/sign-photo/2'),
(NULL, 'aprender', 'APRENDER', 'Educación', 'Mano en pinza abierta cerrándose', 'Frente lateral', 'Aproximación de los dedos hacia la sien', 'Atención e interés', '/api/sign-photo/3'),
(1, 'red', 'RED-CONEXION', 'Informática', 'Índices y pulgares entrelazados en malla', 'Espacio neutro frente al pecho', 'Desplazamiento horizontal alterno', 'Neutra explicativa', '/api/sign-photo/4'),
(1, 'seguridad', 'PROTEGER-SEGURIDAD', 'Informática', 'Antebrazos cruzados con puños cerrados', 'Delante del torso', 'Presión firme hacia el centro', 'Firmeza y tranquilidad', '/api/sign-photo/5'),
(2, 'inteligencia artificial', 'IA-CEREBRO-MAQUINA', 'Tecnología', 'Índice tocando sien seguido de manos en garra', 'Sien derecha y espacio frontal', 'Toque breve y oscilación alterna', 'Concentración', '/api/sign-photo/6');

INSERT INTO sesiones_accesibilidad (
  centro_id, usuario_id, material_id, modulo, motor_procesamiento, latencia_ms, tiempo_ahorrado_seg
) VALUES
(1, 3, 1, 'visual', 'web-speech-tts', 12, 480),
(1, 2, 1, 'auditivo', 'web-speech-stt', 25, 600),
(1, 4, 1, 'cognitivo', 'motor-lectura-facil', 15, 540),
(1, 2, 1, 'voz_a_signos', 'conversor-glosas-lse', 10, 300),
(2, 6, 2, 'signos_a_voz', 'mediapipe-camara', 40, 420);
