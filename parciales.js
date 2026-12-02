// Parciales de Lógico: enunciados divididos por punto, con base de conocimiento y solución.
// Fuentes: docs y repos de pdep-sm (Sábados Mañana, UTN FRBA).
window.PARCIALES = [
{
  id: "unen",
  titulo: "Unen Canto con Prolog",
  fecha: "Parcial 26/08/2023",
  fuente: "https://docs.google.com/document/d/1N_nPrGLK9XVqJnm4xashWbnyfwv8yz36oR89_bsx4mU/",
  solucionRepo: "https://github.com/pdep-sm/2024-simulacro-logico-clase",
  intro: "Los Honguitos quieren armar shows con sus sketches. Para cada sketch se necesitan roles (musicales o teatrales) y cada integrante puede cumplir algunos.",
  base: String.raw`% puedeCumplir(Persona, Rol)
puedeCumplir(jorge, instrumentista(guitarra)).
puedeCumplir(daniel, instrumentista(guitarra)).
puedeCumplir(daniel, actor(narrador)).
puedeCumplir(daniel, instrumentista(tuba)).
puedeCumplir(daniel, actor(paciente)).
puedeCumplir(marcos, actor(narrador)).
puedeCumplir(marcos, actor(psicologo)).
puedeCumplir(marcos, instrumentista(percusion)).
puedeCumplir(daniel, instrumentista(percusion)).
puedeCumplir(carlos, instrumentista(violin)).
puedeCumplir(carlitos, instrumentista(piano)).
puedeCumplir(daniel, actor(canto)).
puedeCumplir(carlos, actor(canto)).
puedeCumplir(carlitos, actor(canto)).
puedeCumplir(marcos, actor(canto)).
puedeCumplir(jorge, actor(canto)).
puedeCumplir(jorge, instrumentista(bolarmonio)).

% necesita(Sketch, Rol)
necesita(payadaDeLaVaca, instrumentista(guitarra)).
necesita(malPuntuado, actor(narrador)).
necesita(laBellaYGraciosaMozaMarchoseALavarLaRopa, actor(canto)).
necesita(laBellaYGraciosaMozaMarchoseALavarLaRopa, instrumentista(violin)).
necesita(laBellaYGraciosaMozaMarchoseALavarLaRopa, instrumentista(tuba)).
necesita(lutherapia, actor(paciente)).
necesita(lutherapia, actor(psicologo)).
necesita(cantataDelAdelantadoDonRodrigoDiazDeCarreras, actor(narrador)).
necesita(cantataDelAdelantadoDonRodrigoDiazDeCarreras, instrumentista(percusion)).
necesita(cantataDelAdelantadoDonRodrigoDiazDeCarreras, actor(canto)).
necesita(rhapsodyInBalls, instrumentista(bolarmonio)).
necesita(rhapsodyInBalls, instrumentista(piano)).

% duracion(Sketch, Minutos)
duracion(payadaDeLaVaca, 9).
duracion(malPuntuado, 6).
duracion(laBellaYGraciosaMozaMarchoseALavarLaRopa, 8).
duracion(lutherapia, 15).
duracion(cantataDelAdelantadoDonRodrigoDiazDeCarreras, 17).
duracion(rhapsodyInBalls, 7).`,
  puntos: [
    { id: "unen-1", n: "1", modulo: 2,
      enunciado: "Programar <b>interprete/2</b>, que relacione a una persona con un sketch en el que puede participar. <i>Inversible.</i>",
      prueba: "interprete(daniel, Sketch).",
      solucion: String.raw`interprete(Persona, Sketch):-
    puedeCumplir(Persona, Rol),
    necesita(Sketch, Rol).`,
      explicacion: "Una conjunción simple: la variable compartida <code>Rol</code> une los dos hechos. Como ambos son hechos, el predicado es totalmente inversible." },
    { id: "unen-2", n: "2", modulo: 7,
      enunciado: "Se precisa <b>duracionTotal/2</b>, que relacione una lista de sketches con la duración total que tomaría realizarlos a todos. <i>Inversible para la duración.</i>",
      prueba: "duracionTotal([malPuntuado, rhapsodyInBalls], D).",
      solucion: String.raw`duracionTotal(Sketches, Duracion):-
    maplist(duracion, Sketches, Duraciones),
    sum_list(Duraciones, Duracion).

% Alternativa con findall (también vale):
% duracionTotal(Sketches, Duracion):-
%     findall(D, (member(S, Sketches), duracion(S, D)), Duraciones),
%     sum_list(Duraciones, Duracion).`,
      explicacion: "<code>maplist(duracion, Sketches, Duraciones)</code> transforma cada sketch en su duración (como un <code>map</code> de Haskell)." },
    { id: "unen-3", n: "3", modulo: 4,
      enunciado: "Saber si un sketch <b>puede ser interpretado</b> por un conjunto de intérpretes. Sucede cuando en ese conjunto hay intérpretes que cubren <i>todos</i> los roles necesarios para el sketch. <i>Inversible para el sketch.</i>",
      prueba: "puedeSerInterpretado(Sketch, [daniel, marcos]).",
      solucion: String.raw`puedeSerInterpretado(Sketch, Interpretes):-
    sketch(Sketch),
    forall(necesita(Sketch, Rol),
           (member(Persona, Interpretes), puedeCumplir(Persona, Rol))).

sketch(Sketch):- duracion(Sketch, _).`,
      explicacion: "\"Todos los roles\" ⇒ <code>forall</code>. Como el sketch tiene que ser inversible, lo <b>generamos antes</b> del forall con <code>sketch/1</code>; si no, el forall preguntaría por todos los sketches a la vez." },
    { id: "unen-4", n: "4", modulo: 7,
      enunciado: "Hacer <b>generarShow/3</b> que relacione: un conjunto de posibles intérpretes, una duración máxima, y una lista <i>no vacía</i> de sketches (un show) que puedan ser interpretados por esos intérpretes y duren menos que la duración máxima. <i>Inversible para el show.</i>",
      prueba: "generarShow([daniel, marcos, jorge], 20, Show).",
      solucion: String.raw`generarShow(Interpretes, DuracionMaxima, Show):-
    sketchesPosibles(Interpretes, Sketches),
    subconjunto(Sketches, Show),
    Show \= [],
    duracionTotal(Show, Duracion),
    Duracion =< DuracionMaxima.

sketchesPosibles(Interpretes, Sketches):-
    findall(Sketch, puedeSerInterpretado(Sketch, Interpretes), Sketches).

subconjunto(_, []).
subconjunto(Conjunto, [Elemento|Resto]):-
    select(Elemento, Conjunto, RestoConjunto),
    subconjunto(RestoConjunto, Resto).`,
      explicacion: "Explosión combinatoria: armo la lista de candidatos con findall y después genero todos los subconjuntos. <code>select/3</code> saca un elemento de la lista (así no se repite). Primero genero, después filtro por duración." },
    { id: "unen-5", n: "5", modulo: 4,
      enunciado: "Un <b>participante estrella</b> de un show es aquel que puede participar en <i>todos</i> los sketches que lo componen. Relacionar un show con un participante estrella. <i>Inversible para la estrella.</i>",
      prueba: "estrella([malPuntuado, payadaDeLaVaca], E).",
      solucion: String.raw`estrella(Show, Estrella):-
    interprete(Estrella),
    forall(member(Sketch, Show), interprete(Estrella, Sketch)).

interprete(Interprete):-
    distinct(Interprete, puedeCumplir(Interprete, _)).`,
      explicacion: "Genero la estrella (si no, el forall quedaría con la variable libre). <code>distinct/2</code> evita que la misma persona aparezca varias veces como respuesta." },
    { id: "unen-6a", n: "6a", modulo: 4,
      enunciado: "<b>puramenteMusical/1</b>: un show lo es cuando en todos sus sketches sólo se precisan roles de instrumentista. <i>No necesita ser inversible.</i>",
      prueba: "puramenteMusical([rhapsodyInBalls, payadaDeLaVaca]).",
      solucion: String.raw`puramenteMusical(Show):-
    forall(member(Sketch, Show), esMusical(Sketch)).

esMusical(Sketch):-
    forall(necesita(Sketch, Rol), esInstrumentista(Rol)).

esInstrumentista(instrumentista(_)).`,
      explicacion: "Dos forall anidados vía un predicado auxiliar con nombre expresivo. El pattern matching sobre el functor <code>instrumentista(_)</code> resuelve el tipo de rol." },
    { id: "unen-6b", n: "6b", modulo: 4,
      enunciado: "<b>todosCortitos/1</b>: todos los sketches del show duran menos de 10 minutos.",
      prueba: "todosCortitos([malPuntuado, rhapsodyInBalls]).",
      solucion: String.raw`todosCortitos(Show):-
    forall(member(Sketch, Show), esCorto(Sketch)).

esCorto(Sketch):-
    duracion(Sketch, Duracion),
    Duracion < 10.`,
      explicacion: "Acá el <code>member</code> dentro del forall está bien: el dominio <i>es</i> una lista." },
    { id: "unen-6c", n: "6c", modulo: 7,
      enunciado: "<b>juntaATodos/1</b>: pasa sólo si la única manera de que el show suceda es que participen <i>todos</i> los intérpretes que conocemos.",
      prueba: "juntaATodos([rhapsodyInBalls, laBellaYGraciosaMozaMarchoseALavarLaRopa, lutherapia]).",
      solucion: String.raw`juntaATodos(Show):-
    forall(interprete(Interprete), esNecesario(Interprete, Show)).

% Un intérprete es necesario si hay algún rol de algún sketch del show
% que sólo él puede cumplir.
esNecesario(Interprete, Show):-
    member(Sketch, Show),
    necesita(Sketch, Rol),
    puedeCumplir(Interprete, Rol),
    not((puedeCumplir(Otro, Rol), Otro \= Interprete)).`,
      explicacion: "Reformular: \"todos son imprescindibles\". Un intérprete es imprescindible si cubre un rol que nadie más cubre (<code>not</code> de que exista otro)." }
  ]
},
{
  id: "tuiderr",
  titulo: "Tuiderr",
  fecha: "Parcial 13/07/2024",
  fuente: "https://docs.google.com/document/d/1t445F8ufUreHdVUW5tWrJ5g0tCYsxO3ajeuNdqyLEj4/",
  solucionRepo: "https://github.com/pdep-sm/simulacro-2025",
  intro: "En Tuiderr hay Posts de dos tipos: un <code>tuid(Autor, Contenido)</code> (contenido = lista de palabras) o un <code>retuid(Retuideador, PostRetuideado)</code>. Una <b>publicación</b> es un Post aprobado; un Post puede estar publicado o en proceso (<code>paraAprobar</code>). El año actual es 2024. Existen nth0/3 y nth1/3.",
  base: String.raw`% publicacion(Fecha, Post).
publicacion(fecha(25, 01, 2013), tuid(coirotomas, ["es", "mi", "cumple", "arrodillense"])).
publicacion(fecha(26, 01, 2014), tuid(fanDeTusk, ["paga", "Tuiderr", "en", "vez", "de", "quejarte", "queridito"])).
publicacion(fecha(06, 07, 2014), tuid(matifreyre, ["que", "bueno", "Les", "Luthiers"])).
publicacion(fecha(25, 12, 2014), tuid(melonTusk, ["ser", "millonario", "es", "más", "difícil", "que", "ser", "pobre"])).
publicacion(fecha(23, 07, 2023), tuid(melonTusk, ["ahora", "se", "llama", "Z"])).
publicacion(fecha(18, 05, 2024), tuid(alumnoFrustrado, ["pdep", "hace", "los", "peores", "parciales"])).
publicacion(fecha(05, 06, 2024), retuid(fanDeTusk, tuid(melonTusk, ["ser", "millonario", "es", "más", "difícil", "que", "ser", "pobre"]))).
publicacion(fecha(18, 05, 2024), retuid(alumno2, tuid(alumnoFrustrado, ["pdep", "hace", "los", "peores", "parciales"]))).
publicacion(fecha(23, 06, 2024), tuid(bornoPot, ["para", "mas", "contenido", "gatito", "enBio"])).
publicacion(fecha(23, 06, 2024), tuid(bornoPot, ["para", "menos", "contenido", "gatito", "enBio"])).
publicacion(fecha(23, 06, 2024), tuid(bornoPot, ["para", "otro", "contenido", "gatito", "enBio"])).
publicacion(fecha(23, 06, 2024), tuid(bornoPot, ["para", "diferente", "contenido", "gatito", "enBio"])).
publicacion(fecha(23, 06, 2024), tuid(bornoPot, ["para", "parecido", "contenido", "gatito", "enBio"])).
publicacion(fecha(23, 06, 2024), tuid(bornoPot, ["para", "distinto", "contenido", "gatito", "enBio"])).
publicacion(fecha(23, 06, 2024), tuid(coirotomas, ["compren", "bitcoin", "es", "el", "futuro"])).
publicacion(fecha(27, 06, 2024), tuid(estafador238, ["cryptos", "gratis", "en", "link", "pongan", "datos"])).
publicacion(fecha(06, 07, 2024), retuid(matifreyre, tuid(matifreyre, ["que", "bueno", "Les", "Luthiers"]))).

% paraAprobar(Fecha, Post).
paraAprobar(fecha(20, 03, 2023), tuid(leocesario, ["miren", "este", "lechoncito"])).
paraAprobar(fecha(25, 01, 2024), tuid(coirotomas, ["cumplí", "30", "me", "duele", "la", "espalda"])).
paraAprobar(fecha(17, 11, 2024), retuid(leocesario, tuid(coirotomas, ["es", "mi", "cumple", "arrodillense"]))).
paraAprobar(fecha(23, 06, 2024), tuid(bornoPot, ["gatito", "enBio", "clickea", "el", "link"])).

anioActual(2024).`,
  puntos: [
    { id: "tuiderr-1", n: "1", modulo: 3,
      enunciado: "Hacer <b>publicacionDe/2</b>, que relacione a un usuario con el contenido de una de sus publicaciones (si retuideó algo, el contenido es el del post retuideado).",
      prueba: "publicacionDe(alumno2, Contenido).",
      solucion: String.raw`publicacionDe(Usuario, Contenido):-
    publicacion(_, Post),
    postDe(Usuario, Contenido, Post).

% postDe(Usuario, Contenido, Post)
postDe(Usuario, Contenido, tuid(Usuario, Contenido)).
postDe(Usuario, Contenido, retuid(Usuario, Post)):-
    postDe(_, Contenido, Post).`,
      explicacion: "Pattern matching sobre los dos functores. La segunda cláusula es recursiva para que funcione aunque haya retuids de retuids (con los datos dados alcanza con un nivel)." },
    { id: "tuiderr-2a", n: "2a", modulo: 3,
      enunciado: "<b>contieneFrase/3</b>: relaciona dos palabras con un Post si están escritas en forma consecutiva en su contenido. <i>No necesita ser inversible para las dos palabras.</i>",
      prueba: "contieneFrase(\"compren\", \"bitcoin\", Post).",
      solucion: String.raw`contieneFrase(Palabra1, Palabra2, Post):-
    contenido(Contenido, Post),
    sonConsecutivas(Palabra1, Palabra2, Contenido).

sonConsecutivas(Palabra1, Palabra2, Contenido):-
    nth1(Indice, Contenido, Palabra1),
    nth0(Indice, Contenido, Palabra2).
% Alternativa: append(_, [Palabra1, Palabra2 | _], Contenido).

contenido(Contenido, Post):-
    post(Post),
    postDe(_, Contenido, Post).

post(Post):- post(_, Post).
post(Fecha, Post):- publicacion(Fecha, Post).
post(Fecha, Post):- paraAprobar(Fecha, Post).`,
      explicacion: "Truco de índices: si Palabra1 está en la posición N contando desde 1, la siguiente está en la posición N contando desde 0. <code>post/1</code> genera todos los Posts (publicados y en proceso)." },
    { id: "tuiderr-2b", n: "2b", modulo: 4,
      enunciado: "<b>esDeBot/1</b>: se cumple para cualquier Post que cumpla al menos una: (1) contiene \"gatito enBio\"; (2) no es de este año; (3) es un ReTuid de un Post anterior a 2015.",
      prueba: "esDeBot(Post).",
      solucion: String.raw`esDeBot(Post):-
    contieneFrase("gatito", "enBio", Post).
esDeBot(Post):-
    anioActual(AnioActual),
    post(fecha(_, _, Anio), Post),
    Anio \= AnioActual.
esDeBot(retuid(Usuario, Post)):-
    post(retuid(Usuario, Post)),
    post(fecha(_, _, Anio), Post),
    Anio < 2015.`,
      explicacion: "\"Al menos una\" ⇒ una cláusula por condición (OR). El año actual se parametriza en un hecho en vez de escribir 2024 a mano." },
    { id: "tuiderr-3", n: "3", modulo: 5,
      enunciado: "<b>verdaderoAutor/2</b>: relaciona un Post con su autor verdadero. En los ReTuids, el verdadero autor es el que publicó el Tuid original.",
      prueba: "verdaderoAutor(retuid(fanDeTusk, tuid(melonTusk, C)), Autor).",
      solucion: String.raw`verdaderoAutor(Post, Autor):-
    post(Post),
    autorOriginal(Post, Autor).

autorOriginal(tuid(Autor, _), Autor).
autorOriginal(retuid(_, Post), Autor):-
    autorOriginal(Post, Autor).`,
      explicacion: "Genero el Post una sola vez en la regla de entrada y la recursión trabaja sobre la estructura: el caso base es el tuid, el caso recursivo \"pela\" un retuid. (Ojo: los tests del enunciado escriben los argumentos al revés, <code>verdaderoAutor(Autor, Post)</code>; acá se usa el orden del enunciado: Post, Autor.)" },
    { id: "tuiderr-4", n: "4", modulo: 4,
      enunciado: "<b>postsParaPublicar/2</b>: relaciona un usuario con la lista de sus Posts en proceso de aprobación que no son de bot.",
      prueba: "postsParaPublicar(coirotomas, Posts).",
      solucion: String.raw`postsParaPublicar(Usuario, Posts):-
    usuario(Usuario),
    findall(Post,
        (paraAprobar(_, Post), postDe(Usuario, Post), not(esDeBot(Post))),
        Posts).

usuario(Usuario):- distinct(Usuario, postDe(Usuario, _)).

postDe(Usuario, Post):- post(Post), postDe(Usuario, _, Post).`,
      explicacion: "Genero el usuario <b>antes</b> del findall: si no, el findall junta los posts de todos. La consulta del findall es compuesta, por eso va entre paréntesis." },
    { id: "tuiderr-5", n: "5", modulo: 4,
      enunciado: "<b>favorecido/1</b>: un usuario lo es cuando en sus Posts no tiene ReTuids (es \"100% ORISHINAL\") y además nunca incluyó la frase \"cryptos gratis\".",
      prueba: "favorecido(U).",
      solucion: String.raw`favorecido(Usuario):-
    usuario(Usuario),
    not(postDe(Usuario, retuid(_, _))),
    not((postDe(Usuario, Post), contieneFrase("cryptos", "gratis", Post))).`,
      explicacion: "\"Nunca\" / \"no tiene\" ⇒ <code>not</code>. El segundo not niega una conjunción: doble paréntesis porque <code>not</code> es de aridad 1." },
    { id: "tuiderr-6", n: "6", modulo: 4,
      enunciado: "<b>esteEsWallE/1</b>: un usuario con altas chances de ser bot: todos sus Posts son de bot, o existe un día en el que hizo más de 5 Posts.",
      prueba: "esteEsWallE(U).",
      solucion: String.raw`esteEsWallE(Usuario):-
    usuario(Usuario),
    forall(postDe(Usuario, Post), esDeBot(Post)).
esteEsWallE(Usuario):-
    post(Fecha, Usuario, _),
    findall(Post, post(Fecha, Usuario, Post), Posts),
    length(Posts, Cantidad),
    Cantidad > 5.

post(Fecha, Usuario, Post):-
    post(Fecha, Post),
    postDe(Usuario, Post).`,
      explicacion: "Dos cláusulas (OR). En la segunda, <code>post(Fecha, Usuario, _)</code> genera fecha y usuario antes del findall. Acá contar sí tiene sentido: el enunciado pide \"más de 5\"." },
    { id: "tuiderr-7", n: "7", modulo: 7,
      enunciado: "<b>elMejorTimeline/2</b>: relaciona un número de publicaciones pedidas con una lista de esa cantidad de posts (sin repetir) que pueden ser: posts de usuarios favorecidos, posts cuyo verdadero autor sea melonTusk, o posts con la frase \"paga Tuiderr\". <i>No necesita ser inversible para la cantidad.</i>",
      prueba: "elMejorTimeline(3, T).",
      solucion: String.raw`elMejorTimeline(Cantidad, Publicaciones):-
    length(Publicaciones, Cantidad),
    findall(Post, mejorPost(Post), MejoresPosts),
    list_to_set(MejoresPosts, Candidatos),
    subconjunto(Candidatos, Publicaciones).

subconjunto(_, []).
subconjunto(Original, [Elemento|Resto]):-
    select(Elemento, Original, RestoOriginal),
    subconjunto(RestoOriginal, Resto).

mejorPost(Post):-
    publicacion(_, Post),
    condicionMejorPost(Post).

condicionMejorPost(Post):- postDe(Usuario, Post), favorecido(Usuario).
condicionMejorPost(Post):- verdaderoAutor(Post, melonTusk).
condicionMejorPost(Post):- contieneFrase("paga", "Tuiderr", Post).`,
      explicacion: "<code>length(Publicaciones, Cantidad)</code> con la cantidad conocida crea una lista de N variables libres; después <code>subconjunto</code> las llena con candidatos sin repetir. Como usa <code>select</code>, el orden importa: salen todas las permutaciones (los tests aceptan cualquier orden)." }
  ]
},
{
  id: "layton",
  titulo: "El profesor Layton y la corrección tardía",
  fecha: "Simulacro 2026",
  fuente: "https://docs.google.com/document/d/1TGMVpdAsX6kkM_0BMbGW0CoZ1dzr23aGOSBdR3MGweM/",
  solucionRepo: "https://github.com/pdep-sm/2026Simulacro",
  intro: "El examen tiene 10 preguntas con respuesta <code>v</code> o <code>f</code>; cada correcta suma 1 punto. El profesor perdió la clave de respuestas y no corrigió el examen de Noel. <b>Todos los puntos deben ser inversibles salvo que se diga lo contrario.</b>",
  base: String.raw`alumno(julieta,  corregido([f, f, v, f, v, f, f, v, f, f], 7)).
alumno(ramiro,   corregido([f, v, v, v, f, v, f, v, v, v], 5)).
alumno(milagros, corregido([f, v, v, v, f, f, f, v, f, v], 3)).
alumno(bruno,    corregido([v, v, f, v, f, f, v, f, f, v], 1)).
alumno(paula,    corregido([f, v, f, f, f, v, f, v, f, v], 6)).
alumno(leandro,  corregido([f, v, f, v, v, f, f, f, f, v], 4)).
alumno(noel,     sinCorregir([f, f, v, v, v, f, f, v, v, v])).

respuestaValida(v).
respuestaValida(f).`,
  puntos: [
    { id: "layton-1", n: "1", modulo: 3,
      enunciado: "Modelar <b>respuestasDe/2</b>, que relacione el nombre de un alumno con la lista de respuestas de su examen.",
      prueba: "respuestasDe(noel, R).",
      solucion: String.raw`respuestasDe(Alumno, Respuestas):-
    alumno(Alumno, Examen),
    respuestasExamen(Examen, Respuestas).

respuestasExamen(corregido(Respuestas, _), Respuestas).
respuestasExamen(sinCorregir(Respuestas), Respuestas).`,
      explicacion: "Polimorfismo con functores: <code>respuestasExamen/2</code> sabe sacar las respuestas de cualquier tipo de examen." },
    { id: "layton-2", n: "2", modulo: 5,
      enunciado: "<b>respuestasBienFormadas/1</b>: se cumple cuando a la vez: es una lista, tiene 10 respuestas y todas son válidas. <i>Inversible.</i>",
      prueba: "respuestasBienFormadas([v,f,v,f,v,f,v,f,v,f]).",
      solucion: String.raw`respuestasBienFormadas(Respuestas):-
    length(Respuestas, 10),
    todasValidas(Respuestas).

todasValidas([]).
todasValidas([Respuesta|Resto]):-
    respuestaValida(Respuesta),
    todasValidas(Resto).

% Alternativa no recursiva: maplist(respuestaValida, Respuestas).`,
      explicacion: "Para que sea inversible no puedo usar <code>forall(member(...))</code>: con la lista libre no generaría nada. Con <code>length</code> creo 10 variables y la recursión las <b>genera</b> (v o f cada una): 2^10 listas posibles." },
    { id: "layton-3", n: "3", modulo: 5,
      enunciado: "<b>puntaje/3</b>: relaciona una lista de respuestas a evaluar, una lista que se asume correcta y la nota que obtendría la primera. <i>No necesita ser inversible para las listas.</i>",
      prueba: "puntaje([v,v,f,v,f,f,v,f,f,v], [v,v,v,v,v,v,v,v,v,v], N).",
      solucion: String.raw`puntaje(Respuestas, Solucion, Nota):-
    respuestasBienFormadas(Solucion),
    coincidencias(Respuestas, Solucion, Nota).

coincidencias([], [], 0).
coincidencias([R|Rs], [R|Ss], Nota):-
    coincidencias(Rs, Ss, NotaResto),
    Nota is NotaResto + 1.
coincidencias([R|Rs], [S|Ss], Nota):-
    R \= S,
    coincidencias(Rs, Ss, Nota).

% Alternativa con findall:
% findall(I, (nth0(I, Respuestas, X), nth0(I, Solucion, X)), Cs), length(Cs, Nota).`,
      explicacion: "Recorro las dos listas en paralelo. Si las cabezas coinciden (misma variable <code>R</code> en el patrón), sumo 1. La tercera cláusula pide <code>R \\= S</code> para que las cláusulas sean excluyentes y no haya soluciones de más." },
    { id: "layton-4", n: "4", modulo: 4,
      enunciado: "<b>correctorAutomatico/3</b>: relaciona una lista de respuestas correctas, un alumno y la nota que le corresponde según esa lista (no la nota ya puesta). <i>No necesita ser inversible para la lista.</i>",
      prueba: "correctorAutomatico([v,v,v,v,v,v,v,v,v,v], Alumno, Nota).",
      solucion: String.raw`correctorAutomatico(Solucion, Alumno, Nota):-
    respuestasDe(Alumno, Respuestas),
    puntaje(Respuestas, Solucion, Nota).`,
      explicacion: "Pura delegación en lo que ya existe. <code>respuestasDe</code> genera al alumno." },
    { id: "layton-5", n: "5", modulo: 4,
      enunciado: "<b>posibleSolucion/1</b>: se cumple para un conjunto de respuestas bien formadas que, usado como clave, da el puntaje correcto a <i>todos</i> los alumnos corregidos.",
      prueba: "posibleSolucion(S).",
      solucion: String.raw`posibleSolucion(Solucion):-
    respuestasBienFormadas(Solucion),
    forall(alumno(Alumno, corregido(_, Nota)),
           correctorAutomatico(Solucion, Alumno, Nota)).`,
      explicacion: "Generar y testear: <code>respuestasBienFormadas</code> genera las 1024 claves posibles y el forall se queda con las que respetan todas las notas puestas." },
    { id: "layton-6", n: "6", modulo: 7,
      enunciado: "<b>rangoDeNotas/3</b>: relaciona un alumno con su nota más baja y más alta entre todas las posibles soluciones del examen.",
      prueba: "rangoDeNotas(noel, Min, Max).",
      solucion: String.raw`rangoDeNotas(Alumno, Nota, Nota):-
    alumno(Alumno, corregido(_, Nota)).
rangoDeNotas(Alumno, Minima, Maxima):-
    alumno(Alumno, sinCorregir(_)),
    findall(Nota,
        (posibleSolucion(Solucion), correctorAutomatico(Solucion, Alumno, Nota)),
        Notas),
    min_member(Minima, Notas),
    max_member(Maxima, Notas).`,
      explicacion: "Para los corregidos el rango es la nota misma (misma variable dos veces en la cabeza). Para los demás junto todas las notas posibles y tomo mínimo y máximo." },
    { id: "layton-7", n: "7", modulo: 7,
      enunciado: "<b>nota/2</b>: los alumnos corregidos ya tienen su nota; los sin corregir tienen el promedio entre los límites de su rango.",
      prueba: "nota(noel, N).",
      solucion: String.raw`nota(Alumno, Nota):-
    rangoDeNotas(Alumno, Minima, Maxima),
    Nota is (Minima + Maxima) / 2.`,
      explicacion: "Como el rango de un corregido es (N, N), el promedio da N: una sola cláusula sirve para los dos casos." },
    { id: "layton-8", n: "8", modulo: 7,
      enunciado: "<b>correccionCompleta/2</b>: relaciona una lista de nombres de alumnos con una lista de sus notas. <i>No necesita ser inversible para el primer argumento.</i>",
      prueba: "correccionCompleta([julieta, noel], Notas).",
      solucion: String.raw`correccionCompleta(Alumnos, Notas):-
    maplist(nota, Alumnos, Notas).`,
      explicacion: "Transformar una lista elemento a elemento ⇒ <code>maplist</code>." }
  ]
},
{
  id: "bidones",
  titulo: "Duro de Matar 3 (y el problema de los bidones)",
  fecha: "Parcial 08/07/2017",
  fuente: "https://docs.google.com/document/d/1-09GZDTEqFgjbnHIjVx7jgZtzMS-RljS11XHnufAejU/",
  solucionRepo: "https://github.com/pdep-sm/2026bidones",
  intro: "Simon da órdenes representadas con <code>simonDice/2</code>, que relaciona una orden con la lista de personas que la cumplieron. Las órdenes son <code>irA(Lugar, Barrio)</code>, <code>irA(Calle1, Calle2, Barrio)</code> o <code>hacer(Accion, Barrio)</code>. Además, Simon hizo ataques: en Sixth Avenue hubo una explosión; en Chinatown una amenaza de 5 horas; en Upper West Side una amenaza de 2 horas; hubo explosiones en el World Trade Center y en un bote; en la escuela de Arthur, una amenaza de 3 horas. <b>Todo debe ser inversible salvo que se indique lo contrario.</b>",
  base: String.raw`simonDice(irA(calle138, amsterdam, harlem), [mcClane]).
simonDice(hacer(vestirCartel, harlem), [mcClane]).
simonDice(irA(west72nd, broadway, upperWestSide), [mcClane, zeus]).
simonDice(hacer(resolverAcertijo, upperWestSide), [mcClane, zeus]).
simonDice(irA(wallStreetStation, worldTradeCenter), [mcClane, zeus]).
simonDice(hacer(atenderTelefono, worldTradeCenter), [zeus]).
simonDice(irA(tompkinsSquarePark, eastVillage), [mcClane, zeus]).
simonDice(hacer(desarmarBomba, eastVillage), [mcClane, zeus]).
simonDice(irA(yankeeStadium, bronx), [zeus]).

accion(llenarChico).
accion(llenarGrande).
accion(vaciarChico).
accion(vaciarGrande).
accion(ponerChicoEnGrande).
accion(ponerGrandeEnChico).`,
  puntos: [
    { id: "bidones-0", n: "0", modulo: 3,
      enunciado: "<b>Modelar los ataques</b> (explosiones y amenazas con su duración) como hechos en la base de conocimiento. Pensá cómo distinguir una explosión de una amenaza sin inventar dos predicados distintos.",
      prueba: "ataque(Barrio, Tipo).",
      solucion: String.raw`ataque(sixthAvenue, explosion).
ataque(chinatown, amenaza(5)).
ataque(upperWestSide, amenaza(2)).
ataque(worldTradeCenter, explosion).
ataque(bote, explosion).
ataque(escuelaDeArthur, amenaza(3)).`,
      explicacion: "Un átomo <code>explosion</code> y un functor <code>amenaza(Horas)</code>: individuos polimórficos. La amenaza lleva su dato y la explosión no necesita ninguno." },
    { id: "bidones-1a", n: "1a", modulo: 3,
      enunciado: "<b>pasoPor/2</b>: relaciona a una persona con un barrio si esa persona estuvo en ese barrio.",
      prueba: "pasoPor(Persona, Barrio).",
      solucion: String.raw`pasoPor(Persona, Barrio):-
    simonDice(Orden, Personas),
    member(Persona, Personas),
    barrio(Orden, Barrio).

barrio(irA(_, Barrio), Barrio).
barrio(irA(_, _, Barrio), Barrio).
barrio(hacer(_, Barrio), Barrio).`,
      explicacion: "<code>member</code> con el primer argumento libre recorre la lista de personas. <code>barrio/2</code> abstrae el pattern matching sobre los tres tipos de orden (irA/2 e irA/3 son functores distintos)." },
    { id: "bidones-1b", n: "1b", modulo: 4,
      enunciado: "Relacionar a una persona con <b>todos los barrios</b> por los que pasó, sin repetir.",
      prueba: "barriosDe(zeus, Barrios).",
      solucion: String.raw`barriosDe(Persona, Barrios):-
    persona(Persona),
    findall(Barrio, pasoPor(Persona, Barrio), BarriosRepetidos),
    list_to_set(BarriosRepetidos, Barrios).

persona(Persona):- distinct(Persona, pasoPor(Persona, _)).`,
      explicacion: "Generar la persona antes del findall (si no, junta los barrios de todos). <code>list_to_set</code> saca repetidos." },
    { id: "bidones-2a", n: "2a", modulo: 3,
      enunciado: "<b>posibleCulpable/2</b>: una persona que estuvo en un barrio en el que hubo una explosión.",
      prueba: "posibleCulpable(Persona, Barrio).",
      solucion: String.raw`posibleCulpable(Persona, Barrio):-
    pasoPor(Persona, Barrio),
    ataque(Barrio, explosion).`,
      explicacion: "Conjunción simple, inversible porque los dos predicados lo son. Con estos datos, McClane y Zeus son posibles culpables del World Trade Center." },
    { id: "bidones-2b", n: "2b", modulo: 4,
      enunciado: "Saber si un barrio <b>explotó por culpa de McClane</b>: ese barrio explotó y McClane fue el único que estuvo ahí.",
      prueba: "explotoPorCulpaDeMcClane(B).",
      solucion: String.raw`explotoPorCulpaDeMcClane(Barrio):-
    ataque(Barrio, explosion),
    pasoPor(mcClane, Barrio),
    not((pasoPor(Otro, Barrio), Otro \= mcClane)).`,
      explicacion: "\"Fue el único\" = estuvo él y no existe otro distinto que haya estado. No hace falta contar con findall." },
    { id: "bidones-2c", n: "2c", modulo: 4,
      enunciado: "<b>afortunado/1</b>: estuvo en barrios amenazados por un total de al menos 8 horas (sumando todos los barrios), pero en ninguno que haya explotado.",
      prueba: "afortunado(P).",
      solucion: String.raw`afortunado(Persona):-
    barriosDe(Persona, Barrios),
    not((member(Barrio, Barrios), ataque(Barrio, explosion))),
    findall(Horas, (member(Barrio, Barrios), ataque(Barrio, amenaza(Horas))), ListaHoras),
    sum_list(ListaHoras, Total),
    Total >= 8.`,
      explicacion: "Uso los barrios <i>sin repetir</i> del punto 1b, si no sumaría dos veces las horas de un barrio visitado dos veces. \"Ninguno explotó\" ⇒ not." },
    { id: "bidones-2d", n: "2d", modulo: 4,
      enunciado: "<b>puedoEcharA/1</b>: el jefe puede echar a cualquiera que, en <i>todos</i> los barrios en que estuvo, o bien hubo explosiones o bien estuvo amenazado por al menos 3 horas. Debe poder preguntar <code>puedoEcharA(mcClane)</code> y también <code>puedoEcharA(Quien)</code>.",
      prueba: "puedoEcharA(Quien).",
      solucion: String.raw`puedoEcharA(Persona):-
    persona(Persona),
    forall(pasoPor(Persona, Barrio), barrioPeligroso(Barrio)).

barrioPeligroso(Barrio):- ataque(Barrio, explosion).
barrioPeligroso(Barrio):- ataque(Barrio, amenaza(Horas)), Horas >= 3.`,
      explicacion: "Que el jefe \"vuelva a preguntar\" = inversible ⇒ generar la persona antes del forall. El OR va en un predicado aparte con dos cláusulas. (Con estos datos da false: los dos pasaron por barrios sin ataques, como Harlem.)" },
    { id: "bidones-3a", n: "3a/b", modulo: 3,
      enunciado: "<b>Bidones</b>: ¿cómo obtener exactamente 4 litros con un bidón de 5 y otro de 3? (a) Plantear un modelo para el estado de ambos bidones. (b) Hacer un predicado que relacione una acción con un estado anterior y uno posterior. Ej: con los dos vacíos y \"llenar chico\", el chico pasa a 3 y el grande queda igual; no se puede llenar el chico si ya está lleno. Con el grande en 5 y el chico vacío, \"pasar del grande al chico\" deja el chico en 3 y el grande en 2. <i>Tip: existen min y max: <code>N is min(4, 5)</code>. Inversible sólo para el estado posterior.</i>",
      prueba: "ejecutar(Accion, estado(0, 5), Nuevo).",
      solucion: String.raw`% Modelo: estado(LitrosChico, LitrosGrande)

ejecutar(llenarChico, estado(LC, LG), estado(3, LG)):- LC < 3.
ejecutar(llenarGrande, estado(LC, LG), estado(LC, 5)):- LG < 5.
ejecutar(vaciarChico, estado(LC, LG), estado(0, LG)):- LC > 0.
ejecutar(vaciarGrande, estado(LC, LG), estado(LC, 0)):- LG > 0.
ejecutar(ponerChicoEnGrande, estado(LC, LG), estado(NLC, NLG)):-
    LC > 0, LG < 5,
    NLG is min(LG + LC, 5),
    NLC is LC - (NLG - LG).
ejecutar(ponerGrandeEnChico, estado(LC, LG), estado(NLC, NLG)):-
    LG > 0, LC < 3,
    NLC is min(LG + LC, 3),
    NLG is LG - (NLC - LC).`,
      explicacion: "No hay estado mutable: cada acción <b>relaciona</b> un estado viejo con uno nuevo (functor <code>estado/2</code>). El pattern matching en la cabeza arma el nuevo estado." },
    { id: "bidones-3c", n: "3c", modulo: 3,
      enunciado: "Un predicado que relacione un estado de bidones con una cantidad de litros objetivo: se cumple si alguno de los bidones tiene exactamente esa cantidad. <i>No requiere ser inversible.</i>",
      prueba: "objetivoLogrado(estado(3, 4), 4).",
      solucion: String.raw`objetivoLogrado(estado(Objetivo, _), Objetivo).
objetivoLogrado(estado(_, Objetivo), Objetivo).`,
      explicacion: "Dos hechos con pattern matching: la misma variable en el estado y en el objetivo obliga a que sean iguales." },
    { id: "bidones-3d", n: "3d", modulo: 7,
      enunciado: "<b>resolverBidones/3</b>: relaciona los litros a obtener, un límite máximo de acciones y la lista de acciones que lo resuelve, empezando con ambos bidones vacíos. <code>resolverBidones(3, 1, A)</code> ⇒ <code>A = [llenarChico]</code>. <i>Inversible sólo para el tercer argumento.</i>",
      prueba: "resolverBidones(4, 6, Acciones).",
      solucion: String.raw`resolverBidones(Objetivo, Limite, Acciones):-
    resolverBidones(Objetivo, Limite, Acciones, estado(0, 0)).

resolverBidones(Objetivo, _, [], Estado):-
    objetivoLogrado(Estado, Objetivo).
resolverBidones(Objetivo, Limite, [Accion|Acciones], Estado):-
    Limite > 0,
    accion(Accion),
    ejecutar(Accion, Estado, NuevoEstado),
    NuevoLimite is Limite - 1,
    resolverBidones(Objetivo, NuevoLimite, Acciones, NuevoEstado).`,
      explicacion: "Recursión con un acumulador de estado (predicado auxiliar de aridad 4). El límite corta la búsqueda: sin él, Prolog podría llenar y vaciar para siempre. Cada acción posible es una rama del árbol de soluciones." }
  ]
},
{
  id: "pokemango",
  titulo: "Traveling PokeManGo Problem",
  fecha: "Simulacro 2022/2023",
  fuente: "https://docs.google.com/document/d/13XMc33QiaeayvmQe0eMeV_mChkXmaPJ1W5Nira9jV7E/",
  solucionRepo: "https://github.com/pdep-sm/2023-simulacro-logico-matifreyre",
  intro: "Queremos conquistar los 5 gimnasios más importantes de la ciudad pasando por todos una sola vez, maximizando la cantidad de pokeparadas dentro de un límite de minutos. Un tour es una lista de gimnasios (cada etapa es un gimnasio). Un camino se puede recorrer en los dos sentidos. Útiles: <code>permutation/2</code> y <code>list_to_set/2</code>.",
  base: String.raw`% camino(GymA, GymB, DuracionMin, CantidadPokeparadas).
camino(plaza_de_mayo, congreso, 9, 15).
camino(plaza_de_mayo, teatro_colon, 11, 15).
camino(plaza_de_mayo, abasto_shopping, 19, 28).
camino(plaza_de_mayo, cementerio_recoleta, 26, 36).
camino(congreso, teatro_colon, 10, 11).
camino(congreso, cementerio_recoleta, 15, 16).
camino(teatro_colon, abasto_shopping, 13, 20).
camino(teatro_colon, cementerio_recoleta, 17, 24).
camino(abasto_shopping, cementerio_recoleta, 27, 32).`,
  puntos: [
    { id: "poke-2", n: "2", modulo: 3,
      enunciado: "Un camino se puede recorrer de A hacia B o de B hacia A. Definir una abstracción <b>trayecto/4</b> que refleje eso.",
      prueba: "trayecto(congreso, Otro, Min, Paradas).",
      solucion: String.raw`trayecto(Gym, OtroGym, Minutos, Paradas):- camino(Gym, OtroGym, Minutos, Paradas).
trayecto(Gym, OtroGym, Minutos, Paradas):- camino(OtroGym, Gym, Minutos, Paradas).`,
      explicacion: "Una relación no es simétrica por defecto: la hacemos simétrica con dos cláusulas (OR)." },
    { id: "poke-3", n: "3-5", modulo: 7,
      enunciado: "Implementar <b>mejorTour/2</b>: relaciona un límite de minutos con un tour que pasa por todos los gimnasios una sola vez, dentro del límite, y que maximiza la cantidad de pokeparadas. <i>No necesita ser inversible para el límite.</i> Test: <code>mejorTour(50, [abasto_shopping, teatro_colon, plaza_de_mayo, congreso, cementerio_recoleta])</code>.",
      prueba: "mejorTour(50, Tour).",
      solucion: String.raw`mejorTour(Limite, Tour):-
    tourValido(Tour, Limite, Paradas),
    not((tourValido(_, Limite, OtrasParadas), OtrasParadas > Paradas)).

tourValido(Gimnasios, Limite, Paradas):-
    gimnasios(Gimnasios),
    totales(Gimnasios, Minutos, Paradas),
    Minutos =< Limite.

totales([_], 0, 0).
totales([Origen, Destino|Resto], Minutos, Paradas):-
    trayecto(Origen, Destino, Min, P),
    totales([Destino|Resto], MinutosResto, ParadasResto),
    Minutos is Min + MinutosResto,
    Paradas is P + ParadasResto.

gimnasios(Gimnasios):-
    findall(Gym, trayecto(Gym, _, _, _), ConRepetidos),
    list_to_set(ConRepetidos, SinRepetidos),
    permutation(SinRepetidos, Gimnasios).`,
      explicacion: "Patrón del <b>máximo</b>: es el mejor si no existe otro válido que lo supere (<code>not</code> + comparación). <code>permutation</code> genera todos los órdenes y <code>totales</code> recorre de a pares <code>[A, B | Resto]</code>." },
    { id: "poke-6", n: "6", modulo: 4,
      enunciado: "Un gimnasio está ocupado por un equipo de un color (rojo, azul o amarillo). Agregar esa información sin modificar lo anterior: el shopping de un color, el Congreso de otro y los demás de un tercero.",
      prueba: "ocupa(Gym, Color).",
      solucion: String.raw`ocupa(plaza_de_mayo, azul).
ocupa(congreso, rojo).
ocupa(teatro_colon, azul).
ocupa(abasto_shopping, amarillo).
ocupa(cementerio_recoleta, azul).`,
      explicacion: "Nueva información = nuevos hechos, sin tocar lo que ya había." },
    { id: "poke-7", n: "7", modulo: 4,
      enunciado: "<b>estaSitiado/1</b>: un gimnasio está sitiado cuando todos sus vecinos (conectados directo por un camino) están ocupados por equipos de un mismo color, distinto del color del gimnasio. Test: congreso está sitiado; plaza_de_mayo no.",
      prueba: "estaSitiado(G).",
      solucion: String.raw`estaSitiado(Gym):-
    ocupa(Gym, Color),
    trayecto(Gym, Vecino, _, _),
    ocupa(Vecino, ColorVecino),
    Color \= ColorVecino,
    forall(trayecto(Gym, OtroVecino, _, _), ocupa(OtroVecino, ColorVecino)).`,
      explicacion: "Truco: tomo <i>un</i> vecino para fijar el color candidato y después verifico con forall que todos los vecinos tienen ese color. (Puede repetir la respuesta una vez por vecino; para la cursada no importa.)" }
  ]
},
{
  id: "final25",
  titulo: "Final 02/08/2025: Parte B (lógico)",
  fecha: "Examen final",
  fuente: "https://docs.google.com/document/d/1TgwUus2BPGQIdTh1duILlXGilwAC3SHXHBt6YbpVILI/",
  solucionRepo: "",
  intro: "<code>viaja/2</code> relaciona a una persona con un medio de transporte: <code>avión(Aerolinea, Minutos, internacional|doméstico)</code>, <code>tren(Trayecto, VelocidadPromedio)</code> o <code>bicicleta(Tipo)</code>. Se da esta solución:<pre class='code'>noEsSustentable(Persona):-\n  findall(A, (viaja(Persona, avión(A,_,internacional))), Aviones),\n  findall(T, viaja(Persona, tren(T,_)), Trenes),\n  findall(V, viaja(Persona, V), Todos),\n  length(Aviones, CAviones),\n  length(Trenes, CTrenes),\n  length(Todos, CTodos),\n  CTodos is CAviones + CTrenes.</pre>",
  base: String.raw`viaja(lola, avión(latam, 180, internacional)).
viaja(lola, bicicleta(urbana)).
viaja(fran, tren(retiroRosario, 90)).
viaja(fran, avión(aerolineas, 90, doméstico)).
viaja(fran, tren(cabaLujan, 70)).
viaja(lucia, avión(united, 300, internacional)).`,
  puntos: [
    { id: "final25-1", n: "1", modulo: 6, teorico: true,
      enunciado: "Explicar y justificar qué se está consultando con <code>?- noEsSustentable(lola).</code> (¿qué responde y por qué?).",
      solucion: String.raw`Responde false.
Aviones = [latam] (1 internacional), Trenes = [] (0), Todos = 2 viajes
(avión + bicicleta). La última línea pregunta si 2 es 1 + 0: falso.

El predicado intenta decir "una persona no es sustentable si TODOS sus
viajes son en avión internacional o en tren", pero lo hace contando
elementos de listas. Lola anda en bici, así que no todos sus viajes
contaminan: no es "no sustentable".`,
      explicacion: "Fijate que <code>is</code> se usa como comparación: <code>CTodos</code> ya está ligado cuando llega." },
    { id: "final25-2", n: "2", modulo: 6, teorico: true,
      enunciado: "Justificar V o F: (a) La solución es poco declarativa. (b) La solución utiliza polimorfismo.",
      solucion: String.raw`(a) VERDADERO. Resuelve un "para todos" de forma algorítmica: arma
tres listas y compara cantidades en vez de expresar la regla lógica
(forall). Además arma listas que no necesita (findall + length).

(b) FALSO. Cada medio de transporte se trata por separado con su propio
findall y su propio pattern matching. No hay un predicado común
(p. ej. contamina/1) que trate a los medios en forma indistinta;
si se agrega un medio nuevo contaminante hay que tocar la regla.`,
      explicacion: "Los code smells que aparecen: findall+length para un forall, no polimorfismo, nombres poco expresivos (A, T, V)." },
    { id: "final25-3", n: "3", modulo: 6,
      enunciado: "Implementar una <b>solución superadora</b> de <code>noEsSustentable/1</code> (inversible).",
      prueba: "noEsSustentable(P).",
      solucion: String.raw`noEsSustentable(Persona):-
    persona(Persona),
    forall(viaja(Persona, Medio), contamina(Medio)).

persona(Persona):- distinct(Persona, viaja(Persona, _)).

contamina(avión(_, _, internacional)).
contamina(tren(_, _)).`,
      explicacion: "<code>forall</code> expresa la regla tal cual, <code>contamina/1</code> trata a los medios polimórficamente, y generar la persona lo hace inversible. Responde sólo lucia: fran viaja en tren, pero también en un avión doméstico, que no contamina según la regla." }
  ]
}
];
