/* Ejercicios, objetivos y divisiones. Datos puros: la lógica está en motor.js */
(function (raiz) {
"use strict";

var GRUPOS = { pecho:"Pecho", espalda:"Espalda", hombros:"Hombros", biceps:"Bíceps", triceps:"Tríceps",
  cuadriceps:"Cuádriceps", isquios:"Femorales", gluteos:"Glúteos", gemelos:"Gemelos", abdomen:"Abdomen" };

/* Dentro de cada patrón, el orden es el orden de preferencia.
   eq: gym (gimnasio) · man (mancuernas y banco) · cor (peso corporal y barra fija)
   u: seg = se mide en segundos · lastre = el peso es extra al corporal · barra: usa barra de 20 kg
   niv: 1 cualquiera · 2 intermedio · 3 avanzado */
function e(id, n, g, pat, eq, inc, sec, co, er, x) {
  var o = { id:id, n:n, g:g, pat:pat, eq:eq, inc:inc, sec:sec ? sec.split(" ") : [], co:co, er:er, niv:1 };
  for (var k in (x || {})) o[k] = x[k];
  return o;
}

var EJERCICIOS = [
/* PECHO */
e("press-banca","Pecho acostado con barra","pecho","press-h","gym",2.5,"triceps hombros","Omóplatos juntos y hacia abajo, pies clavados en el piso. Bajás la barra a la parte baja del pecho tocando suave y empujás hasta extender los codos.","Rebotar la barra en el pecho y abrir los codos a 90°. Mantenelos a unos 45° del torso.",{barra:1}),
e("press-mancuernas","Pecho acostado con mancuernas","pecho","press-h","man",2,"triceps hombros","Mancuernas a los costados del pecho, codos a 45°. Empujás arriba y un poco adentro sin chocarlas, y bajás hasta sentir el estiramiento.","Cortar el recorrido abajo, que es donde el pecho más trabaja."),
e("press-maquina","Pecho en máquina, empujando","pecho","press-h","gym",5,"triceps hombros","Asiento a la altura en que las manijas quedan a mitad del pecho. Empujás sin despegar los omóplatos del respaldo y volvés lento.","Adelantar los hombros al final del empuje."),
e("flexiones","Flexiones de brazos","pecho","press-h","cor",0,"triceps hombros","Manos un poco más anchas que los hombros, cuerpo en línea recta. Bajás hasta rozar el piso con el pecho y subís entero.","Hundir la cadera o bajar solo la cabeza.",{u:"lastre"}),
e("press-inclinado","Pecho en banco inclinado con mancuernas","pecho","press-inc","man",2,"hombros triceps","Banco a 30°, no más. Empujás arriba y un poco adentro sin chocarlas, bajás hasta sentir el estiramiento.","Banco a 45° o más: deja de ser pecho y pasa a ser hombro."),
e("press-inclinado-barra","Pecho en banco inclinado con barra","pecho","press-inc","gym",2.5,"hombros triceps","Banco a 30°. Bajás la barra a la parte alta del pecho, justo debajo de la clavícula, y empujás en línea recta.","Bajar la barra al medio del pecho, que obliga a abrir los codos.",{barra:1}),
e("flexiones-declinadas","Flexiones con los pies en una silla","pecho","press-inc","cor",0,"hombros triceps","Pies sobre una silla o banco, cuerpo recto. Bajás el pecho entre las manos y empujás hasta extender.","Arquear la lumbar. Apretá abdomen y glúteos.",{u:"lastre"}),
e("fondos","Fondos en paralelas","pecho","fondo","gym",2.5,"triceps hombros","Brazos extendidos y torso apenas inclinado adelante. Bajás hasta que el hombro quede a la altura del codo y empujás hasta arriba.","Bajar de más. Si sentís pinchazo en el hombro, frená antes o cambialo por press cerrado.",{u:"lastre",niv:2}),
e("press-declinado","Pecho en banco en bajada","pecho","fondo","gym",5,"triceps","Banco apenas en bajada. Llevás la barra o las manijas a la parte baja del pecho y empujás.","Usar un banco demasiado declinado: con 15° alcanza."),
e("flexiones-lentas","Flexiones lentas con pausa abajo","pecho","fondo","cor",0,"triceps hombros","Bajás en 3 segundos, pausa de 1 segundo rozando el piso y subís fuerte.","Apoyar el cuerpo en el piso durante la pausa.",{u:"lastre"}),
e("aperturas","Pecho en máquina, cerrando los brazos","pecho","apertura","gym",2.5,"","Codos apenas flexionados y fijos todo el recorrido. Juntás los brazos al frente en arco, apretás un segundo y abrís lento.","Flexionar y extender los codos, que lo transforma en un press."),
e("cruce-poleas","Pecho en poleas, cruzando los brazos","pecho","apertura","gym",2.5,"hombros","Poleas abajo. Subís las manos en arco hasta la altura de la cara, juntándolas al frente, y bajás controlado.","Usar tanto peso que terminás empujando con el hombro."),
e("aperturas-mancuernas","Aperturas de pecho con mancuernas","pecho","apertura","man",2,"","Acostado, brazos abiertos con los codos apenas doblados. Bajás hasta el estiramiento y cerrás como abrazando un árbol.","Bajar de más con peso alto. Acá se va liviano."),
e("flexiones-abiertas","Flexiones con las manos separadas","pecho","apertura","cor",0,"triceps","Manos bien separadas, bajás lento buscando estirar el pecho y subís apretando al centro.","Abrir tanto que moleste el hombro.",{u:"lastre"}),

/* ESPALDA */
e("jalon-pecho","Espalda en polea alta, tirando al pecho","espalda","tir-v","gym",2.5,"biceps","Rodillas trabadas, agarre más ancho que los hombros. Pecho arriba, tirás hacia la clavícula llevando los codos abajo y atrás. Subís controlado.","Tirarse hacia atrás con todo el cuerpo. El torso casi no se mueve."),
e("dominadas","Dominadas","espalda","tir-v","cor",2.5,"biceps","Colgado, primero bajás los hombros y después tirás llevando el pecho a la barra. Bajás controlado hasta extender.","Medio recorrido con envión. Mejor 5 completas que 10 a medias; si no llegás, usá banda o asistida.",{u:"lastre",niv:2}),
e("jalon-neutro","Espalda en polea alta, manos juntas","espalda","tir-v","gym",2.5,"biceps","Con el agarre en V, tirás hacia la parte alta del pecho con los codos pegados al cuerpo. Estirá bien arriba.","Encoger los hombros al subir."),
e("pullover","Espalda acostado, mancuerna detrás de la cabeza","espalda","tir-v","man",2,"pecho","Acostado con la mancuerna sobre el pecho, brazos casi rectos. La llevás atrás de la cabeza hasta el estiramiento y volvés con el dorsal.","Doblar los codos y convertirlo en tríceps."),
e("dominadas-negativas","Dominadas, solo la bajada","espalda","tir-v","cor",0,"biceps","Subís con ayuda de un salto o una silla y bajás en 4 o 5 segundos hasta extender los brazos.","Dejarse caer. Toda la serie está en la bajada.",{u:"lastre"}),
e("remo-barra","Remo con barra, parado","espalda","tir-h","gym",2.5,"biceps","Torso a unos 45°, espalda neutra. Tirás hacia el ombligo llevando los codos atrás, apretás un segundo y bajás controlado.","Acompañar con impulso de cadera y redondear la lumbar.",{barra:1,niv:2}),
e("remo-mancuerna","Remo con mancuerna, un brazo por vez","espalda","tir-h","man",2,"biceps","Rodilla y mano en el banco, espalda paralela al piso. Tirás hacia la cadera con el codo pegado y estirás abajo. Las reps son por lado.","Rotar el torso para levantar más peso."),
e("remo-polea","Remo sentado en polea","espalda","tir-h","gym",5,"biceps","Espalda recta, rodillas apenas dobladas. Tirás la manija al abdomen juntando los omóplatos y volvés dejando estirar.","Hamacar el torso adelante y atrás."),
e("remo-maquina","Remo en máquina","espalda","tir-h","gym",5,"biceps","Pecho contra el apoyo todo el tiempo. Tirás los codos atrás, pausa de un segundo y volvés lento.","Despegar el pecho para llegar más atrás."),
e("remo-invertido","Remo colgado de una barra baja","espalda","tir-h","cor",0,"biceps","Colgado de una barra baja o mesa firme, cuerpo recto y talones en el piso. Llevás el pecho a la barra.","Dejar caer la cadera. Cuanto más horizontal, más difícil.",{u:"lastre"}),

/* HOMBROS */
e("press-militar","Hombros sentado, mancuernas hacia arriba","hombros","press-v","man",2,"triceps","Respaldo casi vertical, mancuernas a la altura de las orejas. Empujás hasta casi juntarlas y bajás controlado.","Arquear la lumbar para llegar arriba. Apretá abdomen y glúteos."),
e("press-militar-barra","Hombros parado, barra hacia arriba","hombros","press-v","gym",2.5,"triceps abdomen","Barra en la clavícula, glúteos y abdomen apretados. Empujás en línea recta pasando la cabeza adelante al final.","Convertirlo en un press inclinado tirando el torso atrás.",{barra:1,niv:2}),
e("press-hombro-maquina","Hombros en máquina, empujando arriba","hombros","press-v","gym",5,"triceps","Espalda pegada al respaldo, manijas a la altura de las orejas. Empujás sin bloquear fuerte y bajás lento.","Bajar solo hasta la mitad."),
e("flexiones-pica","Flexiones para hombros, cadera arriba","hombros","press-v","cor",0,"triceps","Cadera bien alta formando una V invertida. Bajás la cabeza hacia el piso, un poco adelante de las manos, y empujás.","Bajar la cadera, que lo vuelve una flexión común.",{u:"lastre"}),
e("elev-laterales","Hombros al costado con mancuernas","hombros","lateral","man",1,"","Codos apenas flexionados. Subís hacia afuera hasta la altura del hombro y bajás en 2 o 3 segundos.","Demasiado peso y envión de cadera. Livianas y bien hechas alcanza."),
e("lateral-polea","Hombros al costado en polea","hombros","lateral","gym",1.25,"","Polea abajo, el cable cruza por delante del cuerpo. Subís hasta la altura del hombro sin encogerlo. Las reps son por lado.","Subir con el trapecio."),
e("lateral-maquina","Hombros al costado en máquina","hombros","lateral","gym",2.5,"","Codos contra las almohadillas. Subís hasta la altura del hombro, pausa corta y bajás lento.","Soltar el peso en la bajada."),
e("caminata-pared","Plancha tocando los hombros","hombros","lateral","cor",0,"abdomen","En posición de flexión, tocás con una mano el hombro contrario alternando, sin mover la cadera.","Rotar la cadera en cada toque.",{u:"lastre"}),
e("face-pull","Polea con soga hacia la cara","hombros","posterior","gym",2.5,"espalda","Cuerda a la altura de la cara. Tirás hacia la frente separando las manos y terminás con los codos altos.","Tirarlo como remo, con los codos bajos."),
e("pajaros","Hombro de atrás con mancuernas","hombros","posterior","man",1,"espalda","Torso inclinado y espalda recta. Abrís los brazos hacia los costados con los codos apenas doblados.","Tirar con la espalda juntando los omóplatos."),
e("pec-deck-inverso","Hombro de atrás en máquina","hombros","posterior","gym",2.5,"espalda","De frente al respaldo, brazos a la altura del hombro. Abrís hasta quedar en línea y volvés lento.","Cortar el recorrido por exceso de peso."),
e("superman-y","Boca abajo, brazos en Y","hombros","posterior","cor",0,"espalda","Boca abajo, brazos en Y con los pulgares arriba. Levantás brazos y pecho, pausa de 2 segundos y bajás.","Tirar la cabeza hacia atrás.",{u:"lastre"}),

/* BÍCEPS */
e("curl-z","Bíceps con barra ondulada","biceps","biceps","gym",2.5,"","Codos pegados al torso. Subís sin adelantar los codos y bajás hasta extender casi del todo.","Balancear el torso. Si te pasa, apoyá la espalda contra la pared."),
e("curl-martillo","Bíceps martillo con mancuernas","biceps","biceps","man",2,"","Palmas enfrentadas todo el recorrido, codos fijos al costado.","Rotar la muñeca al subir. El pulgar mira siempre arriba."),
e("curl-inclinado","Bíceps en banco inclinado","biceps","biceps","man",2,"","Banco a 60°, brazos colgando atrás del cuerpo. Subís girando la palma hacia arriba y bajás hasta estirar del todo.","Adelantar los codos para ayudarse."),
e("curl-polea","Bíceps en polea","biceps","biceps","gym",2.5,"","De pie frente a la polea, codos quietos. Subís, apretás un segundo y bajás lento.","Alejarse mucho y tirar con la espalda."),
e("dominadas-supinas","Dominadas con las palmas hacia vos","biceps","biceps","cor",2.5,"espalda","Palmas hacia vos, manos al ancho de hombros. Subís hasta pasar el mentón y bajás lento.","Bajar solo hasta la mitad.",{u:"lastre"}),

/* TRÍCEPS */
e("tricep-polea","Tríceps en polea, hacia abajo","triceps","triceps","gym",2.5,"","Codos pegados al costado y fijos: solo se mueve el antebrazo. Extendés hasta abajo, apretás y volvés a 90°.","Separar los codos del cuerpo, que lo convierte en un press."),
e("tricep-cabeza","Tríceps con mancuerna detrás de la cabeza","triceps","triceps","man",2,"","Mancuerna con las dos manos atrás de la cabeza, codos apuntando al techo. Extendés y bajás hasta estirar bien.","Abrir los codos hacia los costados."),
e("press-frances","Tríceps acostado con barra ondulada","triceps","triceps","gym",2.5,"","Acostado, bajás la barra hacia la frente o apenas atrás moviendo solo el antebrazo, y extendés.","Mover el hombro y transformarlo en pullover.",{niv:2}),
e("press-cerrado","Tríceps acostado con barra, manos juntas","triceps","triceps","gym",2.5,"pecho","Manos al ancho de hombros. Bajás a la parte baja del pecho con los codos pegados y empujás.","Agarrar tan cerrado que duelan las muñecas.",{barra:1,niv:2}),
e("flexiones-diamante","Flexiones con las manos juntas","triceps","triceps","cor",0,"pecho","Manos juntas bajo el pecho formando un rombo. Bajás con los codos pegados y empujás. Si cuesta, apoyá las rodillas.","Abrir los codos.",{u:"lastre"}),
e("fondos-banco","Tríceps apoyado en un banco","triceps","triceps","cor",0,"pecho","Manos en el borde del banco, piernas adelante. Bajás hasta 90° de codo y empujás.","Bajar de más y cargar el frente del hombro.",{u:"lastre"}),

/* CUÁDRICEPS */
e("sentadilla","Sentadilla con barra","cuadriceps","rodilla","gym",5,"gluteos abdomen","Barra sobre el trapecio, pies al ancho de hombros. Tomás aire, apretás el abdomen, bajás hasta pasar la paralela y subís empujando el piso.","Que suba primero la cadera. Cadera y pecho suben juntos.",{barra:1}),
e("sentadilla-goblet","Sentadilla con mancuerna al pecho","cuadriceps","rodilla","man",2,"gluteos abdomen","Mancuerna contra el pecho, codos adentro. Bajás profundo con el torso derecho y subís empujando el piso.","Levantar los talones. Si te pasa, poné una cuña bajo el talón."),
e("sentadilla-frontal","Sentadilla con barra adelante","cuadriceps","rodilla","gym",2.5,"gluteos abdomen","Barra apoyada en los hombros, codos altos. Bajás con el torso lo más vertical posible.","Dejar caer los codos, que te tira hacia adelante.",{barra:1,niv:3}),
e("sentadilla-libre","Sentadilla sin peso","cuadriceps","rodilla","cor",0,"gluteos","Bajás en 3 segundos, pausa de 1 segundo abajo y subís.","Cortar la profundidad cuando empieza a quemar.",{u:"lastre"}),
e("prensa","Prensa de piernas","cuadriceps","rodilla2","gym",10,"gluteos","Pies al ancho de hombros en el centro de la plataforma. Bajás hasta unos 90° o un poco más y empujás sin bloquear.","Bajar tanto que la pelvis se despega y la lumbar se redondea."),
e("hack","Sentadilla en máquina","cuadriceps","rodilla2","gym",5,"gluteos","Espalda y cadera pegadas al respaldo, pies en el medio. Bajás pasando los 90° y subís sin bloquear.","Pies muy adelante, lo que le saca el estímulo al cuádriceps."),
e("subida-banco","Subida al banco con mancuernas","cuadriceps","rodilla2","man",2,"gluteos","Un pie entero sobre el banco. Subís empujando con ese talón y bajás lento. Las reps son por pierna.","Impulsarte con la pierna de abajo."),
e("subida-silla","Subida a una silla sin peso","cuadriceps","rodilla2","cor",0,"gluteos","Un pie entero sobre una silla firme. Subís con esa pierna y bajás en 3 segundos. Las reps son por pierna.","Saltar con la pierna de apoyo.",{u:"lastre"}),
e("bulgara","Sentadilla a una pierna, pie atrás en el banco","cuadriceps","uni","man",2,"gluteos","Empeine de atrás sobre un banco, pie de adelante a un paso largo. Bajás casi vertical y subís con ese talón. Las reps son por pierna.","Pie de adelante muy cerca del banco."),
e("zancada","Estocadas caminando con mancuernas","cuadriceps","uni","man",2,"gluteos","Paso largo adelante bajando la rodilla de atrás casi al piso, empujás con el talón de adelante. Las reps son por pierna.","Pasos cortos: le tiran toda la carga a la rodilla."),
e("zancada-atras","Estocadas hacia atrás sin peso","cuadriceps","uni","cor",0,"gluteos","Paso largo atrás, bajás la rodilla casi al piso y volvés empujando con el pie de adelante. Las reps son por pierna.","Inclinar el torso y empujar con la pierna de atrás.",{u:"lastre"}),
e("extension-cuadriceps","Sillón de cuádriceps","cuadriceps","extension","gym",5,"","Rodillas alineadas con el eje de la máquina. Extendés del todo, apretás un segundo y bajás lento.","Tirar el peso con envión."),
e("sissy","Sentadilla con los talones elevados","cuadriceps","extension","man",2,"","Talones sobre una cuña o discos, mancuerna al pecho. Bajás profundo con el torso vertical.","Hacerla corta y rápida."),
e("isometrica-pared","Sentado contra la pared, sin silla","cuadriceps","extension","cor",0,"","Espalda contra la pared, rodillas a 90°. Aguantás quieto respirando.","Apoyar las manos en los muslos.",{u:"seg"}),

/* ISQUIOS Y GLÚTEOS */
e("rumano","Peso muerto con piernas casi estiradas, barra","isquios","bisagra","gym",5,"gluteos espalda","Rodilla apenas blanda. Llevás la cadera atrás mientras la barra baja rozando el muslo, frenás en el estiramiento y subís apretando el glúteo.","Flexionar rodillas. El movimiento es de cadera.",{barra:1}),
e("peso-muerto","Peso muerto desde el piso","isquios","bisagra","gym",5,"gluteos espalda","Barra sobre el medio del pie, brazos rectos, lumbar neutra. Empujás el piso con las piernas y llevás la cadera adelante con la barra pegada.","Tirar con la espalda antes de que se muevan las piernas.",{barra:1,niv:2}),
e("rumano-mancuernas","Peso muerto con piernas casi estiradas, mancuernas","isquios","bisagra","man",2,"gluteos espalda","Mancuernas pegadas a los muslos. Cadera atrás con la espalda recta hasta sentir el estiramiento, y subís.","Redondear la espalda para llegar más abajo."),
e("rumano-una-pierna","Inclinación a una pierna sin peso","isquios","bisagra","cor",0,"gluteos","Parado en una pierna, llevás el torso adelante y la otra pierna atrás en línea recta. Las reps son por pierna.","Abrir la cadera hacia el costado.",{u:"lastre"}),
e("femoral-tumb","Camilla de femorales, boca abajo","isquios","femoral","gym",5,"","Rodillo sobre el tendón de Aquiles y cadera pegada al banco. Flexionás al máximo, pausa y bajás en 2 o 3 segundos.","Levantar la cadera del banco para llegar más arriba."),
e("femoral-sent","Femorales en máquina, sentado","isquios","femoral","gym",5,"","Rodillo ajustado sobre los muslos. Flexionás al máximo, pausa abajo y volvés lento.","Recorrido corto. Buscá el rango completo aunque bajes el peso."),
e("femoral-mancuerna","Femorales con mancuerna en los pies","isquios","femoral","man",2,"","Boca abajo en el banco con la mancuerna entre los pies. Flexionás hasta 90° y bajás lento.","Soltar la bajada."),
e("femoral-deslizante","Femorales en el piso con un trapo","isquios","femoral","cor",0,"gluteos","Boca arriba con los talones sobre un trapo, cadera arriba. Estirás las piernas lento y las traés de vuelta.","Dejar caer la cadera.",{u:"lastre"}),
e("hip-thrust","Glúteos con barra, subiendo la cadera","gluteos","gluteo","gym",5,"isquios","Espalda alta en el banco, barra sobre la cadera. Subís hasta quedar en línea recta y apretás el glúteo un segundo.","Arquear la lumbar arriba. Mentón al pecho y pelvis metida.",{barra:1}),
e("hip-thrust-mancuerna","Glúteos con mancuerna, subiendo la cadera","gluteos","gluteo","man",2,"isquios","Espalda alta en el banco, mancuerna sobre la cadera. Subís hasta la línea recta y apretás un segundo.","Empujar con la punta del pie. Va desde el talón."),
e("patada-polea","Patada de glúteo en polea","gluteos","gluteo","gym",2.5,"","Tobillera en la polea baja. Llevás la pierna atrás apretando el glúteo sin mover la espalda. Las reps son por pierna.","Arquear la lumbar para llegar más lejos."),
e("puente-gluteo","Subida de cadera a una pierna","gluteos","gluteo","cor",0,"isquios","Boca arriba, un pie apoyado y el otro en el aire. Subís la cadera, apretás un segundo y bajás. Las reps son por pierna.","Subir con la lumbar.",{u:"lastre"}),
e("abductores","Máquina de abrir las piernas","gluteos","abductor","gym",5,"","Torso apenas inclinado adelante. Abrís al máximo, pausa de un segundo y cerrás lento.","Envión y medio recorrido."),
e("abduccion-acostado","Subir la pierna acostado de costado","gluteos","abductor","cor",0,"","De costado, subís la pierna de arriba con la punta del pie mirando apenas al piso. Las reps son por pierna.","Girar la cadera hacia atrás.",{u:"lastre"}),

/* GEMELOS */
e("gemelo-pie","Gemelos parado en máquina","gemelos","gemelo","gym",5,"","Puntas en el escalón. Bajás al estiramiento máximo, pausa de un segundo, subís lo más alto posible y pausa arriba.","Rebotes rápidos de medio recorrido."),
e("gemelo-sent","Gemelos sentado en máquina","gemelos","gemelo","gym",5,"","Rodillas a 90° bajo la almohadilla. Rango completo con pausa arriba y abajo.","Apurarlo. Es el que más gente hace rápido y sin resultado."),
e("gemelo-mancuerna","Gemelos parado con mancuerna","gemelos","gemelo","man",2,"","Un pie en el escalón, mancuerna del mismo lado. Bajás a fondo y subís con pausa. Las reps son por pierna.","No llegar arriba del todo."),
e("gemelo-una-pierna","Gemelos a una pierna sin peso","gemelos","gemelo","cor",0,"","Un pie en el borde de un escalón, mano en la pared. Bajás a fondo y subís con pausa. Las reps son por pierna.","Rebotar.",{u:"lastre"}),

/* ABDOMEN */
e("plancha","Plancha","abdomen","core","cor",0,"","Cuerpo en línea recta de la cabeza al talón. Apretás glúteos y abdomen y metés un poco la pelvis.","Cadera alta (descansás) o hundida (le tira todo a la lumbar).",{u:"seg"}),
e("crunch-polea","Abdominales en polea","abdomen","core","gym",2.5,"","De rodillas con la cuerda a los costados de la cabeza. Enrollás la columna llevando los codos a los muslos.","Bajar con la cadera en vez de enrollar el abdomen."),
e("rueda-abs","Abdominales con rueda","abdomen","core","man",0,"","De rodillas, rodás adelante con la pelvis metida. Llegás hasta donde puedas sin perder esa posición.","Dejar que la lumbar se arquee: ahí tenés que frenar.",{u:"lastre",niv:2}),
e("rodillas-colgado","Subir las rodillas colgado","abdomen","core","cor",0,"","Colgado de la barra, subís las rodillas al pecho enrollando la pelvis y bajás sin balanceo.","Hamacarse para tomar impulso.",{u:"lastre"}),
e("plancha-lateral","Plancha de costado","abdomen","core","cor",0,"","Apoyo en un antebrazo, cuerpo recto de costado. El tiempo es por lado.","Dejar caer la cadera.",{u:"seg"}),
e("bicho-muerto","Abdominales boca arriba, brazo y pierna","abdomen","core","cor",0,"","Boca arriba, lumbar pegada al piso. Estirás brazo y pierna contrarios y volvés. Las reps son por lado.","Despegar la lumbar.",{u:"lastre"})
];

/* Nombre técnico: para buscarlos y para los videos. */
var TECNICO = {
  "press-banca":"Press banca con barra", "press-mancuernas":"Press plano con mancuernas", "press-maquina":"Press de pecho en máquina",
  "press-inclinado":"Press inclinado con mancuernas", "press-inclinado-barra":"Press inclinado con barra", "flexiones-declinadas":"Flexiones con pies elevados",
  "press-declinado":"Press declinado en máquina o multipower", "flexiones-lentas":"Flexiones con pausa abajo", "aperturas":"Aperturas en pec-deck o polea", "cruce-poleas":"Cruce de poleas bajas",
  "aperturas-mancuernas":"Aperturas con mancuernas", "flexiones-abiertas":"Flexiones con manos abiertas", "jalon-pecho":"Jalón al pecho agarre ancho",
  "jalon-neutro":"Jalón agarre neutro cerrado", "pullover":"Pullover con mancuerna", "dominadas-negativas":"Dominadas negativas", "remo-barra":"Remo con barra a 45°",
  "remo-mancuerna":"Remo con mancuerna a un brazo", "remo-maquina":"Remo en máquina con pecho apoyado", "remo-invertido":"Remo invertido",
  "press-militar":"Press militar sentado con mancuernas", "press-militar-barra":"Press militar de pie con barra", "press-hombro-maquina":"Press de hombros en máquina", "flexiones-pica":"Flexiones en pica",
  "elev-laterales":"Elevaciones laterales", "lateral-polea":"Elevación lateral en polea", "lateral-maquina":"Elevación lateral en máquina", "caminata-pared":"Toques de hombro en plancha",
  "face-pull":"Face pull", "pajaros":"Pájaros con mancuernas", "pec-deck-inverso":"Pec-deck inverso", "superman-y":"Elevación en Y boca abajo",
  "curl-z":"Curl con barra Z", "curl-martillo":"Curl martillo", "curl-inclinado":"Curl en banco inclinado", "curl-polea":"Curl en polea baja",
  "dominadas-supinas":"Dominadas supinas", "tricep-polea":"Extensión de tríceps en polea", "tricep-cabeza":"Extensión sobre la cabeza con mancuerna", "press-frances":"Press francés con barra Z",
  "press-cerrado":"Press banca agarre cerrado", "flexiones-diamante":"Flexiones diamante", "fondos-banco":"Fondos en banco", "sentadilla":"Sentadilla trasera",
  "sentadilla-goblet":"Sentadilla goblet", "sentadilla-frontal":"Sentadilla frontal", "sentadilla-libre":"Sentadilla sin peso con pausa", "prensa":"Prensa 45°",
  "hack":"Hack squat", "subida-banco":"Subida al banco", "subida-silla":"Subida a la silla sin peso", "bulgara":"Sentadilla búlgara",
  "zancada":"Zancada caminando con mancuernas", "zancada-atras":"Zancada hacia atrás sin peso", "extension-cuadriceps":"Extensión de cuádriceps", "sissy":"Sentadilla con talones elevados",
  "isometrica-pared":"Silla contra la pared", "rumano":"Peso muerto rumano", "peso-muerto":"Peso muerto convencional", "rumano-mancuernas":"Peso muerto rumano con mancuernas",
  "rumano-una-pierna":"Bisagra a una pierna sin peso", "femoral-tumb":"Curl femoral tumbado", "femoral-sent":"Curl femoral sentado", "femoral-mancuerna":"Curl femoral con mancuerna",
  "femoral-deslizante":"Curl femoral deslizante", "hip-thrust":"Hip thrust con barra", "hip-thrust-mancuerna":"Hip thrust con mancuerna",
  "puente-gluteo":"Puente de glúteo a una pierna", "abductores":"Abductores en máquina", "abduccion-acostado":"Abducción acostado de lado", "gemelo-pie":"Gemelo de pie en máquina",
  "gemelo-sent":"Gemelo sentado", "gemelo-mancuerna":"Gemelo de pie con mancuerna", "gemelo-una-pierna":"Gemelo a una pierna sin peso", "plancha":"Plancha frontal",
  "crunch-polea":"Crunch en polea alta", "rueda-abs":"Rueda abdominal", "rodillas-colgado":"Elevación de rodillas colgado", "plancha-lateral":"Plancha lateral",
  "bicho-muerto":"Bicho muerto"
};
EJERCICIOS.forEach(function (x) { if (TECNICO[x.id]) x.tec = TECNICO[x.id]; });

/* rol: P básico principal · A accesorio · I aislamiento.  [series, min, max, RIR, descanso en s] */
var OBJETIVOS = {
  hipertrofia: { n:"Hipertrofia", d:"Ganar músculo", P:[4,6,10,"2",150], A:[3,8,12,"1–2",90], I:[3,12,15,"1",60],
    que:"De 6 a 15 repeticiones, terminando cada serie casi sin resto, y de 10 a 20 series por músculo a la semana.",
    comer:"Lo que gastás en el día o un poco más, con 1,6 a 2,2 g de proteína por kilo." },
  volumen: { n:"Volumen", d:"Subir de peso y masa", P:[4,6,8,"2",150], A:[4,8,12,"1–2",90], I:[3,10,15,"1",60],
    que:"Más series que en hipertrofia, para aprovechar que estás comiendo de más.",
    comer:"Comé de 250 a 400 kcal por día de más. Apuntá a subir entre 0,25 y 0,5 % de tu peso por semana." },
  fuerza: { n:"Fuerza", d:"Levantar más peso", P:[5,3,5,"2",180], A:[3,6,8,"2",120], I:[3,8,12,"1–2",75],
    que:"Ejercicios grandes con mucho peso, pocas repeticiones y descansos largos.",
    comer:"Lo que gastás o apenas más. No cortes los carbohidratos antes de entrenar." },
  definicion: { n:"Definición", d:"Bajar grasa sin perder músculo", P:[3,6,8,"2",150], A:[3,8,12,"2",90], I:[2,12,15,"1",60],
    que:"Mismos pesos con menos series: la carga alta es lo que le dice al cuerpo que conserve el músculo.",
    comer:"Comé de 300 a 500 kcal por día de menos, 2 g de proteína por kilo y 8.000 a 10.000 pasos por día." },
  resistencia: { n:"Resistencia", d:"Aguante y estado físico", P:[3,12,15,"2",75], A:[3,15,20,"2",60], I:[2,15,20,"1",45],
    que:"Repeticiones altas con descansos cortos.",
    comer:"Lo que gastás en el día, con carbohidratos suficientes para rendir." }
};

var S = {
  fbA:["Cuerpo completo 1","rodilla P,press-h P,tir-h A,bisagra A,lateral I,core I,biceps I,gemelo I"],
  fbB:["Cuerpo completo 2","bisagra P,tir-v P,press-v A,uni A,press-inc A,triceps I,core I,gemelo I"],
  fbC:["Cuerpo completo 3","rodilla2 P,press-inc P,tir-h A,gluteo A,posterior I,biceps I,triceps I,gemelo I"],
  fbD:["Cuerpo completo 4","uni A,tir-v P,press-h A,femoral I,lateral I,triceps I,biceps I,core I"],
  toA:["Parte de arriba 1","press-h P,tir-h P,press-v A,tir-v A,lateral I,biceps I,triceps I,posterior I"],
  piA:["Piernas 1","rodilla P,bisagra A,rodilla2 A,femoral I,gemelo I,core I,extension I"],
  toB:["Parte de arriba 2","tir-v P,press-inc P,tir-h A,apertura I,posterior I,triceps I,biceps I,lateral I"],
  piB:["Piernas 2","bisagra P,rodilla2 A,gluteo A,femoral I,gemelo I,core I,abductor I"],
  toC:["Parte de arriba 3","press-inc P,tir-h P,press-h A,tir-v A,lateral I,biceps I,triceps I"],
  piC:["Piernas 3","rodilla P,gluteo A,uni A,femoral I,extension I,gemelo I,core I"],
  emA:["Pecho, hombros y tríceps 1","press-h P,press-v P,press-inc A,lateral I,triceps I,apertura I,triceps I"],
  tiA:["Espalda y bíceps 1","tir-v P,tir-h P,tir-v A,posterior I,biceps I,biceps I,core I"],
  emB:["Pecho, hombros y tríceps 2","press-inc P,press-v A,fondo A,lateral I,triceps I,apertura I,triceps I"],
  tiB:["Espalda y bíceps 2","tir-h P,tir-v A,tir-h A,posterior I,biceps I,biceps I,core I"],
  pecTri:["Pecho y tríceps","press-h P,press-inc A,fondo A,apertura I,triceps I,triceps I,core I"],
  espBi:["Espalda y bíceps","tir-v P,tir-h P,tir-h A,posterior I,biceps I,biceps I,core I"],
  piHo:["Piernas y hombros","rodilla P,press-v P,bisagra A,lateral I,femoral I,gemelo I,posterior I"],
  hoAb:["Hombros y abdomen","press-v P,press-v A,lateral I,posterior I,lateral I,core I,core I"],
  pecho:["Pecho","press-h P,press-inc P,fondo A,apertura I,apertura I,press-h A"],
  espalda:["Espalda","tir-v P,tir-h P,tir-h A,tir-v A,posterior I,tir-h A"],
  piernas:["Piernas","rodilla P,bisagra A,rodilla2 A,femoral I,extension I,gemelo I,abductor I"],
  hombros:["Hombros","press-v P,press-v A,lateral I,posterior I,lateral I,posterior I"],
  brazos:["Brazos","biceps A,triceps A,biceps I,triceps I,biceps I,triceps I"],
  gluteos:["Glúteos y femorales","gluteo P,bisagra A,uni A,femoral I,abductor I,gluteo I"],
  abdomen:["Abdomen","core I,core I,core I,core I"]
};
var DIAS = {};
Object.keys(S).forEach(function (k) {
  DIAS[k] = { n:S[k][0], slots:S[k][1].split(",").map(function (x) { var p = x.split(" "); return { pat:p[0], rol:p[1] }; }) };
});

/* fam: full = cuerpo completo · sector = por sectores · mixto = repartido en bloques */
var DIVISIONES = [
  { id:"fb2", n:"Cuerpo completo (full body)", fam:"full", dias:["fbA","fbB"], rec:1, por:"Con dos días, es la única forma de tocar cada músculo dos veces por semana." },
  { id:"tp2", n:"Parte de arriba y piernas", fam:"bloques", dias:["toA","piA"], por:"Sesiones más enfocadas, pero cada músculo se trabaja una sola vez por semana." },
  { id:"fb3", n:"Cuerpo completo (full body)", fam:"full", dias:["fbA","fbB","fbC"], rec:1, por:"Cada músculo tres veces por semana. Es lo que mejor rinde con tres días." },
  { id:"ppl3", n:"Pecho, espalda y piernas", fam:"bloques", dias:["emA","tiA","piA"], por:"Un día para pecho, hombros y tríceps, otro para espalda y bíceps, y otro para piernas." },
  { id:"se3", n:"Por sectores", fam:"sector", dias:["pecTri","espBi","piHo"], por:"Dos sectores por día y una semana entera para recuperarlos." },
  { id:"tp4", n:"Parte de arriba y piernas", fam:"bloques", dias:["toA","piA","toB","piB"], rec:1, por:"Cada músculo dos veces por semana, con tres días para recuperar." },
  { id:"fb4", n:"Cuerpo completo (full body)", fam:"full", dias:["fbA","fbB","fbC","fbD"], por:"Frecuencia máxima, con pocas series por músculo cada día." },
  { id:"se4", n:"Por sectores", fam:"sector", dias:["pecTri","espBi","piernas","hoAb"], por:"Un foco claro por día. Cada músculo se trabaja fuerte una vez por semana." },
  { id:"tpp5", n:"Mixta de 5 días", fam:"bloques", dias:["toA","piA","emB","tiB","piB"], rec:1, por:"Dos días de parte de arriba y piernas, más tres más enfocados. Casi todo se trabaja dos veces por semana." },
  { id:"se5", n:"Por sectores", fam:"sector", dias:["pecho","espalda","piernas","hombros","brazos"], por:"La clásica: un sector por día." },
  { id:"fb5", n:"Cuerpo completo (full body)", fam:"full", dias:["fbA","fbB","fbC","fbD","fbA"], por:"Mucha frecuencia. Conviene con sesiones cortas." },
  { id:"ppl6", n:"Pecho, espalda y piernas, dos vueltas", fam:"bloques", dias:["emA","tiA","piA","emB","tiB","piB"], rec:1, por:"Mucho volumen y cada músculo dos veces. Exige dormir y comer bien." },
  { id:"tp6", n:"Parte de arriba y piernas, tres vueltas", fam:"bloques", dias:["toA","piA","toB","piB","toC","piC"], por:"Cada músculo tres veces por semana." },
  { id:"se6", n:"Por sectores", fam:"sector", dias:["pecho","espalda","piernas","hombros","brazos","gluteos"], por:"Un sector por día, con un día extra de glúteos y femorales." }
];

/* La rutina que ya tenías armada, tal cual: [ejercicio, series, min, max, RIR, descanso] */
var PROPIA = { id:"propia", n:"Tu rutina de 4 días", fam:"bloques", por:"La rutina de cuatro días que ya tenías armada, con los mismos ejercicios y rangos.", dias:[
  ["Parte de arriba 1",[["press-banca",4,6,8,"2",150],["remo-barra",4,8,10,"2",120],["press-militar",3,8,10,"2",90],["jalon-pecho",3,10,12,"1–2",90],["elev-laterales",3,12,15,"0–1",60],["curl-z",3,10,12,"1",60],["tricep-polea",3,10,12,"1",60]]],
  ["Piernas 1",[["sentadilla",4,6,8,"2",180],["rumano",3,8,10,"2",120],["prensa",3,10,12,"1–2",90],["zancada",3,8,10,"2",90],["femoral-tumb",3,12,15,"1",60],["gemelo-pie",4,10,15,"0–1",60],["plancha",3,30,45,"",45]]],
  ["Parte de arriba 2",[["dominadas",4,6,10,"2",120],["press-inclinado",4,8,10,"2",120],["remo-mancuerna",3,10,12,"1–2",90],["fondos",3,8,12,"2",90],["aperturas",3,12,15,"1",60],["face-pull",3,15,20,"1",60],["curl-martillo",3,10,12,"1",60]]],
  ["Piernas 2",[["peso-muerto",4,5,6,"2–3",180],["hack",3,8,10,"2",120],["bulgara",3,8,10,"2",90],["femoral-sent",3,12,15,"1",60],["abductores",3,15,20,"1",45],["gemelo-sent",4,12,15,"0–1",60],["rueda-abs",3,10,15,"1",60]]]
]};

/* Zonas que pueden molestar y los ejercicios que más las cargan. Orientativo: no es un diagnóstico. */
var ZONAS = {
  hombro:["Hombro","press-banca press-inclinado-barra press-inclinado press-militar press-militar-barra press-hombro-maquina flexiones-pica fondos fondos-banco aperturas aperturas-mancuernas cruce-poleas flexiones-abiertas pullover dominadas"],
  codo:["Codo","press-frances tricep-cabeza flexiones-diamante press-cerrado fondos fondos-banco curl-z dominadas dominadas-supinas dominadas-negativas"],
  muneca:["Muñeca","curl-z press-cerrado press-frances press-militar-barra sentadilla-frontal flexiones flexiones-declinadas flexiones-lentas flexiones-abiertas flexiones-diamante flexiones-pica caminata-pared fondos-banco"],
  lumbar:["Espalda baja","peso-muerto rumano rumano-mancuernas rumano-una-pierna remo-barra sentadilla sentadilla-frontal press-militar-barra pajaros superman-y rueda-abs"],
  cadera:["Cadera","sentadilla sentadilla-frontal sentadilla-goblet peso-muerto prensa hack bulgara zancada zancada-atras subida-banco subida-silla abductores abduccion-acostado"],
  rodilla:["Rodilla","sentadilla sentadilla-frontal sentadilla-goblet sentadilla-libre hack bulgara zancada zancada-atras subida-banco subida-silla extension-cuadriceps sissy isometrica-pared"],
  tobillo:["Tobillo","gemelo-pie gemelo-sent gemelo-mancuerna gemelo-una-pierna zancada zancada-atras bulgara subida-banco subida-silla sentadilla-goblet sentadilla-libre"]
};
Object.keys(ZONAS).forEach(function (z) { ZONAS[z] = { n:ZONAS[z][0], ej:ZONAS[z][1].split(" ") }; });

/* Nombres anteriores de días y rutinas: lo ya guardado se muestra con los nuevos. */
var ANTES = {"Cuerpo completo A": "Cuerpo completo 1",
  "Cuerpo completo B": "Cuerpo completo 2",
  "Cuerpo completo C": "Cuerpo completo 3",
  "Cuerpo completo D": "Cuerpo completo 4",
  "Torso A": "Parte de arriba 1",
  "Torso B": "Parte de arriba 2",
  "Torso C": "Parte de arriba 3",
  "Pierna A": "Piernas 1",
  "Pierna B": "Piernas 2",
  "Pierna C": "Piernas 3",
  "Empuje A": "Pecho, hombros y tríceps 1",
  "Empuje B": "Pecho, hombros y tríceps 2",
  "Tirón A": "Espalda y bíceps 1",
  "Tirón B": "Espalda y bíceps 2",
  "Pierna y hombros": "Piernas y hombros",
  "Glúteos e isquios": "Glúteos y femorales",
  "Torso y pierna": "Parte de arriba y piernas",
  "Empuje, tirón y pierna": "Pecho, espalda y piernas",
  "Torso, pierna, empuje, tirón y pierna": "Mixta de 5 días",
  "Empuje, tirón y pierna, dos vueltas": "Pecho, espalda y piernas, dos vueltas",
  "Torso y pierna, tres vueltas": "Parte de arriba y piernas, tres vueltas",
  "Full body": "Cuerpo completo (full body)",
  "Tu Torso y Pierna": "Tu rutina de 4 días"};

var D = { ANTES:ANTES, ZONAS:ZONAS, GRUPOS:GRUPOS, EJERCICIOS:EJERCICIOS, OBJETIVOS:OBJETIVOS, DIAS:DIAS, DIVISIONES:DIVISIONES, PROPIA:PROPIA,
  EQUIPOS:{ gym:"Gimnasio completo", man:"Mancuernas y banco", cor:"Peso corporal y barra fija" },
  NIVELES:{ 1:"Principiante", 2:"Intermedio", 3:"Avanzado" } };
if (typeof module !== "undefined") module.exports = D; else raiz.Datos = D;
})(this);
