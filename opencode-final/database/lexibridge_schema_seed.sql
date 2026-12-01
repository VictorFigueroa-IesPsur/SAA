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
  url_foto VARCHAR(500) NOT NULL DEFAULT '',
  url_video VARCHAR(500) NOT NULL DEFAULT ''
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
-- IES Ciudad Jardín (centro 1)
(1, 'Elena Morales Vázquez', 'emorales@iesciudadjardin.edu.es', 'docente', 'ninguno', FALSE, 100),
(1, 'Raúl Sánchez Ortega', 'rsanchez@iesciudadjardin.edu.es', 'docente', 'ninguno', FALSE, 100),
(1, 'Patricia León García', 'pleon@iesciudadjardin.edu.es', 'admin_centro', 'ninguno', FALSE, 100),
(1, 'Carlos Mendoza Ruiz', 'cmendoza@iesciudadjardin.edu.es', 'estudiante', 'auditiva', FALSE, 110),
(1, 'Lucía Fernández Gómez', 'lfernandez@iesciudadjardin.edu.es', 'estudiante', 'visual', TRUE, 135),
(1, 'Javier Navarro Pérez', 'jnavarro@iesciudadjardin.edu.es', 'estudiante', 'cognitiva', FALSE, 120),
(1, 'Noa Martín Ríos', 'nmartin@iesciudadjardin.edu.es', 'estudiante', 'lengua_signos', FALSE, 110),
(1, 'Daniel Romero Cruz', 'dromero@iesciudadjardin.edu.es', 'estudiante', 'multimodal', FALSE, 115),
(1, 'Irene Cabrera Soto', 'icabrera@iesciudadjardin.edu.es', 'estudiante', 'ninguno', FALSE, 100),
-- Universidad Pablo de Olavide (centro 2)
(2, 'Dr. Alberto Serrano Ortiz', 'aserrano@upo.es', 'admin_centro', 'ninguno', FALSE, 100),
(2, 'Dra. Carmen Vidal Ruiz', 'cvidal@upo.es', 'docente', 'ninguno', FALSE, 100),
(2, 'Prof. Miguel Herrera Luna', 'mherrera@upo.es', 'docente', 'ninguno', FALSE, 100),
(2, 'Marta Domínguez Lara', 'mdominguez@upo.es', 'estudiante', 'lengua_signos', FALSE, 110),
(2, 'Ana Beltrán Prieto', 'abeltran@upo.es', 'estudiante', 'visual', TRUE, 130),
(2, 'Pablo Iglesias Marín', 'piglesias@upo.es', 'estudiante', 'cognitiva', FALSE, 120),
(2, 'Sofía Reyes Campos', 'sreyes@upo.es', 'estudiante', 'auditiva', FALSE, 110),
(2, 'Hugo Medina Torres', 'hmedina@upo.es', 'estudiante', 'ninguno', FALSE, 100),
-- Colegio San Francisco de Paula (centro 3)
(3, 'María José Gallardo Peña', 'mjgallardo@sfpaula.es', 'admin_centro', 'ninguno', FALSE, 100),
(3, 'Antonio Ruiz Delgado', 'aruiz@sfpaula.es', 'docente', 'ninguno', FALSE, 100),
(3, 'Laura Vega Molina', 'lvega@sfpaula.es', 'docente', 'ninguno', FALSE, 100),
(3, 'Claudia Santos Gil', 'csantos@sfpaula.es', 'estudiante', 'visual', TRUE, 125),
(3, 'Mario Castillo León', 'mcastillo@sfpaula.es', 'estudiante', 'auditiva', FALSE, 110),
(3, 'Paula Ortiz Ramos', 'portiz@sfpaula.es', 'estudiante', 'cognitiva', FALSE, 115),
(3, 'Alejandro Díaz Vera', 'adiaz@sfpaula.es', 'estudiante', 'ninguno', FALSE, 100),
-- IES Nervión (centro 4)
(4, 'Francisco Javier Mora Gil', 'fjmora@iesnervion.es', 'admin_centro', 'ninguno', FALSE, 100),
(4, 'Beatriz Suárez Pardo', 'bsuarez@iesnervion.es', 'docente', 'ninguno', FALSE, 100),
(4, 'Rocío Campos Nieto', 'rcampos@iesnervion.es', 'docente', 'ninguno', FALSE, 100),
(4, 'Nicolás Vargas Peña', 'nvargas@iesnervion.es', 'estudiante', 'visual', TRUE, 130),
(4, 'Elena Rubio Marín', 'erubio@iesnervion.es', 'estudiante', 'lengua_signos', FALSE, 110),
(4, 'Sergio Lozano Cruz', 'slozano@iesnervion.es', 'estudiante', 'cognitiva', FALSE, 120),
(4, 'Valeria Pascual Gil', 'vpascual@iesnervion.es', 'estudiante', 'ninguno', FALSE, 100);

INSERT INTO materiales_educativos (
  centro_id, autor_id, asignatura, titulo, contenido_original,
  version_lectura_facil, pasos_cognitivos, descripcion_visual_audio,
  transcripcion_clase, glosas_lse
) VALUES
(
  1, 1, 'Sistemas Informáticos y Redes',
  'Arquitectura de Redes Segmentadas con VLANs y Firewall',
  'La segmentación mediante redes de área local virtuales (VLAN IEEE 802.1Q) permite aislar dominios de difusión en conmutadores de capa 2, reduciendo la superficie de ataque lateral y obligando a que el tráfico inter-VLAN atraviese un cortafuegos perimetral o un router con capacidades de inspección. Cada VLAN se identifica con una etiqueta en la trama Ethernet, de modo que los equipos pertenecientes a una VLAN solo reciben tráfico de difusión de su propio segmento. Esta práctica mejora el rendimiento, simplifica la administración y refuerza la seguridad, ya que un incidente en la red de alumnos no compromete directamente los servidores administrativos. Para comunicar dos VLANs es necesario enrutar el tráfico, lo que permite aplicar políticas de filtrado, listas de control de acceso y registro de eventos.',
  'Una VLAN divide una red grande en redes pequeñas. Cada grupo tiene su propio espacio. Los ordenadores de alumnos no se mezclan con los de administración. Un cortafuegos revisa los datos que pasan de un grupo a otro. Así la red es más segura y más fácil de cuidar.',
  JSON_ARRAY(
    'Paso 1: Identificar los grupos de la red: administración, aulas, servidores e invitados.',
    'Paso 2: Crear una VLAN para cada grupo y asignarle un número identificador.',
    'Paso 3: Configurar los puertos del switch: puertos de acceso para equipos y puertos troncales para unir switches.',
    'Paso 4: Configurar el router o firewall para permitir solo el tráfico necesario entre VLANs.',
    'Paso 5: Comprobar la comunicación con pruebas de ping y revisar el registro del firewall.'
  ),
  'Diagrama de topología en estrella. En el centro aparece un cortafuegos OPNsense conectado a un switch gestionable. Del switch salen tres ramas con colores: azul para Administración (VLAN 10), verde para Aulas (VLAN 20) y naranja para Servidores (VLAN 30). Una línea roja discontinua indica tráfico bloqueado entre Aulas y Servidores. Iconos de ordenador, servidor y escudo ayudan a identificar cada zona. Debajo hay una tabla simple con columnas: VLAN, nombre, red IP y puerto del switch.',
  '[00:00] Bienvenidos a la sesión de redes. Hoy veremos cómo aislar el tráfico de aula mediante VLANs 802.1Q. [00:35] Primero identificamos los grupos: administración, aulas y servidores. [01:10] Después configuramos el switch con puertos de acceso y troncales. [02:00] Por último, el cortafuegos decide qué tráfico puede pasar entre VLANs. [02:40] Recordad: segmentar la red reduce riesgos y facilita la administración.',
  JSON_ARRAY('HOY', 'NOSOTROS', 'APRENDER', 'RED', 'DIVIDIR', 'SEGURIDAD', 'CORTAFUEGOS', 'PROTEGER')
),
(
  1, 2, 'Montaje y Mantenimiento de Equipos',
  'Prevención de Riesgos y Seguridad en el Taller',
  'El trabajo en un taller de montaje y mantenimiento de equipos informáticos exige aplicar medidas de prevención de riesgos laborales antes, durante y después de cada intervención. Antes de abrir un equipo, es imprescindible desconectarlo de la corriente eléctrica, descargar la electricidad estática mediante pulsera antiestática y organizar el espacio de trabajo. Durante la manipulación de componentes, se deben evitar golpes, humedad y contacto con líquidos, prestando especial atención a baterías, fuentes de alimentación y condensadores. Al finalizar, el técnico debe verificar el montaje, gestionar correctamente los residuos electrónicos y documentar la intervención. Estas medidas protegen la salud de la persona, evitan daños en el hardware y garantizan un entorno profesional seguro.',
  'En el taller hay que trabajar con cuidado. Antes de tocar un ordenador, se apaga y se desenchufa. También se usa pulsera antiestática. Durante la reparación, se cuidan las piezas y se evita el agua. Al terminar, se revisa el equipo y se recogen los residuos. Estas normas protegen a la persona y al ordenador.',
  JSON_ARRAY(
    'Paso 1: Apagar el equipo, desenchufarlo y retirar cables o dispositivos conectados.',
    'Paso 2: Colocarse la pulsera antiestática y preparar una mesa limpia y ordenada.',
    'Paso 3: Abrir el equipo con las herramientas adecuadas y guardar los tornillos en un recipiente.',
    'Paso 4: Manipular los componentes por los bordes, sin tocar conectores ni circuitos sensibles.',
    'Paso 5: Volver a montar, comprobar el funcionamiento y dejar el puesto limpio.'
  ),
  'Ilustración de un taller con una mesa de trabajo ordenada. Sobre la mesa hay un ordenador abierto, una pulsera antiestática azul conectada a tierra, destornilladores, recipientes para tornillos y una alfombrilla. Señales visuales indican: “Desenchufar”, “Usar pulsera antiestática”, “No líquidos” y “Recoger residuos”. A la derecha se ve un técnico con guantes y gafas de protección revisando una placa base.',
  '[00:00] Hola a todos. Antes de abrir un equipo, lo primero es la seguridad. [00:25] Apagamos, desenchufamos y usamos pulsera antiestática. [01:00] Durante el montaje, manipulamos las piezas con cuidado y por los bordes. [01:40] Al terminar, comprobamos que todo funciona y dejamos el taller recogido. [02:10] La seguridad protege a las personas y también a los equipos.',
  JSON_ARRAY('SEGURIDAD', 'TALLER', 'ORDENADOR', 'APAGAR', 'DESENCHUFAR', 'CUIDADO', 'REVISAR')
),
(
  2, 11, 'Inteligencia Artificial Aplicada',
  'Funcionamiento de la Atención en Modelos Transformer',
  'El mecanismo de autoatención escalada por producto punto calcula pesos de relevancia entre todos los tokens de una secuencia de entrada mediante matrices Query, Key y Value, permitiendo capturar dependencias a larga distancia en paralelo. A diferencia de las redes recurrentes, que procesan la información paso a paso, los Transformers pueden analizar toda la secuencia simultáneamente y asignar mayor importancia a las palabras contextualmente relacionadas. La arquitectura multi-cabeza repite este proceso en varios subespacios, capturando relaciones sintácticas y semánticas diferentes. Posteriormente, las capas feed-forward, la normalización y las conexiones residuales estabilizan el aprendizaje. Este diseño es la base de muchos modelos actuales de lenguaje, traducción, resumen y generación de código.',
  'Un modelo Transformer lee todas las palabras de una frase a la vez. No las lee una por una. Para entender la frase, compara cada palabra con las demás. Así sabe qué palabras son importantes entre sí. Por ejemplo, puede unir un pronombre con la palabra correcta, aunque estén lejos. Esto ayuda a traducir, resumir y responder preguntas.',
  JSON_ARRAY(
    'Paso 1: Convertir cada palabra o token en números que el modelo pueda procesar.',
    'Paso 2: Crear las matrices Query, Key y Value para cada token.',
    'Paso 3: Comparar tokens y calcular qué palabras deben prestarse más atención.',
    'Paso 4: Combinar la información importante en una nueva representación.',
    'Paso 5: Pasar el resultado por capas adicionales para generar la salida final.'
  ),
  'Gráfico matricial de calor. En el eje horizontal y vertical aparece la frase “El alumno que llegó tarde entregó la tarea”. Las celdas más brillantes conectan “alumno” con “entregó” y “que” con “llegó”. A la derecha hay tres bloques etiquetados Query, Key y Value, con flechas hacia una matriz de atención y después hacia la salida del modelo.',
  '[00:00] En esta clase analizamos la atención en los modelos Transformer. [00:30] A diferencia de las redes recurrentes, el Transformer lee toda la secuencia en paralelo. [01:10] Cada palabra se compara con las demás mediante Query, Key y Value. [01:50] Las celdas más brillantes del mapa de atención muestran qué relaciones son más importantes. [02:30] Gracias a esto, el modelo entiende mejor el contexto completo.',
  JSON_ARRAY('INTELIGENCIA-ARTIFICIAL', 'LEER', 'PALABRA', 'TODAS', 'JUNTAS', 'RELACIONAR', 'ENTENDER', 'FRASE')
),
(
  2, 12, 'Accesibilidad Digital',
  'Principios WCAG para Contenido Educativo Inclusivo',
  'Las Pautas de Accesibilidad para el Contenido Web (WCAG) proporcionan un marco técnico para que personas con distintas capacidades puedan percibir, comprender, navegar e interactuar con contenidos digitales. Sus cuatro principios fundamentales son: perceptible, operable, comprensible y robusto. En un contexto educativo, esto implica ofrecer alternativas textuales para imágenes, subtítulos o transcripciones para audio, contraste suficiente, navegación por teclado, estructura semántica clara y mensajes de error comprensibles. Aplicar WCAG no solo beneficia al alumnado con discapacidad, sino que mejora la experiencia general: contenidos mejor organizados, más legibles y utilizables en diferentes dispositivos. La accesibilidad debe incorporarse desde el diseño, no añadirse al final como un parche.',
  'Las reglas WCAG ayudan a que una web la puedan usar más personas. Una web accesible se puede ver, entender y usar con facilidad. Por ejemplo: las imágenes deben tener texto alternativo. Los vídeos necesitan subtítulos. Los botones se deben poder usar con teclado. Cuando una web es accesible, mejora para todos.',
  JSON_ARRAY(
    'Paso 1: Hacer el contenido perceptible: texto alternativo, contraste y subtítulos.',
    'Paso 2: Hacerlo operable: teclado, foco visible y controles claros.',
    'Paso 3: Hacerlo comprensible: lenguaje claro, estructura y mensajes de ayuda.',
    'Paso 4: Hacerlo robusto: HTML semántico compatible con tecnologías de apoyo.',
    'Paso 5: Revisar con usuarios y herramientas automáticas antes de publicar.'
  ),
  'Infografía dividida en cuatro bloques con iconos: ojo para Perceptible, teclado para Operable, libro para Comprensible y engranaje para Robusto. Cada bloque tiene dos ejemplos prácticos. En la parte inferior aparece una barra con el mensaje: “Diseñar con accesibilidad desde el inicio”. Los colores tienen alto contraste y etiquetas visibles.',
  '[00:00] Hoy hablamos de accesibilidad digital en educación. [00:25] Las WCAG se basan en cuatro principios: perceptible, operable, comprensible y robusto. [01:05] Si una imagen tiene texto alternativo, una persona ciega puede entenderla con un lector de pantalla. [01:45] Si un botón se puede usar con teclado, más personas pueden navegar. [02:20] La accesibilidad no es un extra: es parte de la calidad del contenido.',
  JSON_ARRAY('ACCESIBILIDAD', 'WEB', 'VER', 'ENTENDER', 'TECLADO', 'SUBTITULOS', 'AYUDA')
),
(
  3, 19, 'Lengua y Comunicación',
  'Cómo hacer un resumen claro',
  'Un resumen es un texto breve que recoge las ideas principales de un contenido más largo, eliminando detalles secundarios, ejemplos repetitivos y datos accesorios, pero manteniendo la información esencial con palabras propias. Para elaborar un buen resumen conviene realizar una primera lectura comprensiva, identificar el tema central, subrayar las ideas clave y reconocer la estructura del texto original. Después, se redacta una versión más corta con frases claras, conectores sencillos y un orden lógico. El resumen no debe incluir opiniones personales ni copiar literalmente frases largas, salvo términos técnicos imprescindibles. Su finalidad es demostrar comprensión y facilitar el estudio, la memorización y la comunicación de la información.',
  'Un resumen cuenta lo más importante de un texto. Es corto y claro. No copia todo el texto. No añade opiniones. Usa tus propias palabras. Sirve para entender y estudiar mejor.',
  JSON_ARRAY(
    'Paso 1: Leer el texto completo con calma para entender el tema general.',
    'Paso 2: Subrayar las ideas principales y marcar las palabras importantes.',
    'Paso 3: Separar las ideas principales de los ejemplos o detalles secundarios.',
    'Paso 4: Escribir un borrador corto con tus propias palabras.',
    'Paso 5: Revisar que el resumen sea claro, breve y fiel al texto original.'
  ),
  'Esquema visual en cinco pasos con iconos: un libro abierto, un marcador amarillo, dos columnas de “importante” y “secundario”, un lápiz escribiendo y una marca de revisión. Flechas conectan los pasos de izquierda a derecha. Debajo aparece un ejemplo de texto largo tachado y un recuadro verde con el resumen final.',
  '[00:00] Hoy vamos a aprender a hacer un resumen. [00:20] Primero leemos el texto completo. [00:45] Después subrayamos las ideas principales. [01:15] Quitamos ejemplos y detalles secundarios. [01:40] Por último, escribimos lo importante con nuestras propias palabras y lo revisamos.',
  JSON_ARRAY('HOY', 'APRENDER', 'RESUMEN', 'LEER', 'SUBRAYAR', 'ESCRIBIR', 'IMPORTANTE')
),
(
  4, 26, 'Tecnología y Digitalización',
  'Qué es la ciberseguridad',
  'La ciberseguridad comprende el conjunto de prácticas, tecnologías y procesos diseñados para proteger sistemas, redes, programas y datos frente a ataques digitales, accesos no autorizados, robos o daños. Incluye medidas técnicas como antivirus, cortafuegos, cifrado, copias de seguridad y autenticación multifactor, pero también hábitos humanos como usar contraseñas robustas, detectar correos de phishing y mantener los dispositivos actualizados. En el ámbito educativo, la ciberseguridad es especialmente importante porque se manejan datos personales del alumnado, materiales docentes y plataformas de aprendizaje. Un incidente puede interrumpir clases, causar pérdida de información o exponer datos sensibles. Por eso, la seguridad digital es una responsabilidad compartida entre el centro, el profesorado y el alumnado.',
  'La ciberseguridad protege ordenadores, móviles y datos. Sirve para evitar robos, virus y accesos no permitidos. También depende de nuestras acciones. Es importante usar contraseñas seguras, desconfiar de mensajes raros y actualizar los dispositivos. Cuidar la seguridad digital ayuda a toda la clase.',
  JSON_ARRAY(
    'Paso 1: Crear contraseñas largas, diferentes y difíciles de adivinar.',
    'Paso 2: Activar la verificación en dos pasos cuando esté disponible.',
    'Paso 3: Desconfiar de enlaces, archivos o mensajes inesperados.',
    'Paso 4: Actualizar el sistema y las aplicaciones con frecuencia.',
    'Paso 5: Hacer copias de seguridad de los archivos importantes.'
  ),
  'Ilustración de un escudo digital delante de un portátil, una tablet y un móvil. Alrededor aparecen iconos de candado, huella digital, copia de seguridad en la nube y aviso de phishing. Un cartel rojo marca un correo sospechoso y un cartel verde marca una contraseña segura. La escena transmite protección, atención y buenos hábitos digitales.',
  '[00:00] La ciberseguridad es como un escudo digital. [00:20] Protege nuestros dispositivos y nuestros datos. [00:50] No solo depende de programas: también depende de nuestros hábitos. [01:20] Usa contraseñas seguras, activa la verificación en dos pasos y cuidado con el phishing. [02:00] Actualizar y hacer copias de seguridad evita muchos problemas.',
  JSON_ARRAY('SEGURIDAD', 'PROTEGER', 'ORDENADOR', 'DATOS', 'CONTRASEÑA', 'CUIDADO', 'AYUDA')
);

INSERT INTO diccionario_signos (
  centro_id, palabra_clave, glosa_lse, categoria,
  configuracion_manual, ubicacion_espacial, movimiento, expresion_facial, url_foto, url_video
) VALUES
(NULL, 'hola', 'HOLA', 'Saludos', 'Mano abierta plana con dedos juntos', 'Lateral derecho de la frente', 'Desplazamiento corto hacia afuera', 'Sonrisa abierta y contacto visual', '/api/sign-photo/1', 'https://www.spreadthesign.com/es.es/word/1774/hola/'),
(NULL, 'gracias', 'GRACIAS', 'Cortesía', 'Mano plana con dedos extendidos', 'Barbilla', 'Movimiento suave hacia adelante y abajo', 'Expresión amable y asentimiento leve', '/api/sign-photo/2', 'https://www.spreadthesign.com/es.es/word/2899/gracias/'),
(NULL, 'aprender', 'APRENDER', 'Educación', 'Mano en pinza abierta cerrándose', 'Frente lateral', 'Aproximación de los dedos hacia la sien', 'Atención e interés', '/api/sign-photo/3', 'https://www.spreadthesign.com/es.es/word/688/aprender/'),
(NULL, 'adios', 'ADIOS', 'Saludos', 'Mano abierta con palma hacia fuera', 'Espacio neutro, a un lado de la cabeza', 'Movimiento lateral de la mano', 'Expresión cordial', '/api/sign-photo/4', 'https://www.spreadthesign.com/es.es/word/2914/adios/'),
(NULL, 'por favor', 'POR-FAVOR', 'Cortesía', 'Mano plana sobre el pecho', 'Centro del pecho', 'Movimiento circular suave sobre el pecho', 'Expresión amable', '/api/sign-photo/5', 'https://www.spreadthesign.com/es.es/word/2901/por-favor/'),
(NULL, 'si', 'SI', 'Básico', 'Puño cerrado', 'Espacio neutro a la altura de la cabeza', 'Movimiento de asentimiento hacia abajo', 'Afirmación con la cabeza', '/api/sign-photo/6', 'https://www.spreadthesign.com/es.es/word/3167/si/'),
(NULL, 'no', 'NO', 'Básico', 'Índice y pulgar extendidos cerrándose', 'Espacio neutro frente a la cara', 'Cierre de dedos como pinza', 'Negación leve', '/api/sign-photo/7', 'https://www.spreadthesign.com/es.es/word/3174/no/'),
(NULL, 'ayuda', 'AYUDA', 'Apoyo', 'Puño cerrado sobre palma abierta', 'Espacio neutro frente al pecho', 'Ambas manos se elevan juntas', 'Expresión de solicitud', '/api/sign-photo/8', 'https://www.spreadthesign.com/es.es/word/3198/ayuda/'),
(NULL, 'casa', 'CASA', 'Lugares', 'Manos en forma de tejado', 'Espacio neutro frente a la cabeza', 'Puntas de dedos se tocan formando triángulo', 'Neutra', '/api/sign-photo/9', 'https://www.spreadthesign.com/es.es/word/2500/casa/'),
(NULL, 'escuela', 'ESCUELA', 'Educación', 'Manos planas aplaudiendo dos veces', 'Espacio neutro frente al cuerpo', 'Dos golpes suaves de palma sobre palma', 'Atenta', '/api/sign-photo/10', 'https://www.spreadthesign.com/es.es/word/2833/escuela/'),
(NULL, 'estudiar', 'ESTUDIAR', 'Educación', 'Mano abierta mirando el papel', 'Delante de la cara', 'Dedos miran hacia la palma opuesta', 'Concentración', '/api/sign-photo/11', 'https://www.spreadthesign.com/es.es/word/688/estudiar/'),
(NULL, 'libro', 'LIBRO', 'Educación', 'Manos juntas abriéndose', 'Espacio neutro frente al cuerpo', 'Apertura como abrir un libro', 'Neutra', '/api/sign-photo/12', 'https://www.spreadthesign.com/es.es/word/2018/libro/'),
(NULL, 'profesor', 'PROFESOR', 'Educación', 'Manos en pinza a los lados de la cabeza', 'Lados de la frente', 'Movimiento hacia adelante desde la sien', 'Seria y clara', '/api/sign-photo/13', 'https://www.spreadthesign.com/es.es/word/2141/profesor/'),
(NULL, 'alumno', 'ALUMNO', 'Educación', 'Mano tomando desde arriba hacia abajo', 'Frente al cuerpo', 'Movimiento de tomar y bajar', 'Neutra', '/api/sign-photo/14', 'https://www.spreadthesign.com/es.es/word/4576/alumno/'),
(1, 'red', 'RED-CONEXION', 'Informática', 'Índices y pulgares entrelazados en malla', 'Espacio neutro frente al pecho', 'Desplazamiento horizontal alterno', 'Neutra explicativa', '/api/sign-photo/15', 'https://www.spreadthesign.com/es.es/word/11549/red/'),
(1, 'seguridad', 'PROTEGER-SEGURIDAD', 'Informática', 'Antebrazos cruzados con puños cerrados', 'Delante del torso', 'Presión firme hacia el centro', 'Firmeza y tranquilidad', '/api/sign-photo/16', 'https://www.spreadthesign.com/es.es/word/3196/seguridad/'),
(2, 'inteligencia artificial', 'IA-CEREBRO-MAQUINA', 'Tecnología', 'Índice tocando sien seguido de manos en garra', 'Sien derecha y espacio frontal', 'Toque breve y oscilación alterna', 'Concentración', '/api/sign-photo/17', 'https://www.spreadthesign.com/es.es/word/628494/inteligencia+artificial/');

INSERT INTO sesiones_accesibilidad (
  centro_id, usuario_id, material_id, modulo, motor_procesamiento, latencia_ms, tiempo_ahorrado_seg
) VALUES
(1, 3, 1, 'visual', 'msedge-tts', 120, 480),
(1, 2, 1, 'auditivo', 'groq-whisper', 900, 600),
(1, 4, 1, 'cognitivo', 'motor-lectura-facil', 15, 540),
(1, 5, 1, 'voz_a_signos', 'conversor-glosas-lse', 10, 300),
(1, 7, 1, 'signos_a_voz', 'groq-whisper-tiempo-real', 850, 420),
(1, 6, 2, 'cognitivo', 'motor-lectura-facil', 14, 560),
(2, 13, 3, 'signos_a_voz', 'groq-whisper', 780, 420),
(2, 14, 3, 'visual', 'msedge-tts', 140, 360),
(2, 15, 3, 'cognitivo', 'motor-lectura-facil', 18, 510),
(2, 16, 5, 'auditivo', 'groq-whisper', 920, 580),
(2, 13, 5, 'voz_a_signos', 'conversor-glosas-lse', 12, 400),
(3, 21, 6, 'visual', 'msedge-tts', 110, 300),
(3, 23, 6, 'cognitivo', 'motor-lectura-facil', 20, 450),
(3, 22, 6, 'auditivo', 'groq-whisper', 880, 520),
(4, 28, 4, 'visual', 'msedge-tts', 130, 320),
(4, 30, 4, 'cognitivo', 'motor-lectura-facil', 16, 390),
(4, 29, 4, 'signos_a_voz', 'groq-whisper-tiempo-real', 840, 410);
