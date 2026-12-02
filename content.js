// Módulos de lectura. Tipos de bloque:
//  {t:"h", x}            subtítulo
//  {t:"p", x}            párrafo (HTML)
//  {t:"code", c}         bloque de código Prolog
//  {t:"tip", x}          recuadro destacado
//  {t:"mc", id, q, o:[...], a, e}   multiple choice (a = índice correcto, e = explicación)
//  {t:"model", id, titulo, enunciado, base, prueba, solucion, explicacion}  ejercicio de modelado
//  {t:"exam", ref}       punto de parcial (id de parciales.js)
window.MODULOS = [
{
  id: "m1", n: 1, titulo: "Predicados, individuos y universo cerrado",
  resumen: "Qué es el paradigma lógico, cómo se arma una base de conocimiento y cómo se consulta.",
  bloques: [
    {t:"h", x:"Un paradigma declarativo"},
    {t:"p", x:"En el paradigma imperativo escribís una secuencia de pasos y vas pisando variables en memoria. En el <b>declarativo</b> no hay algoritmo: describís <i>qué</i> es verdad y un motor se encarga del <i>cómo</i>. En lógico ese motor es el <b>motor de inferencia</b> de Prolog: vos escribís conocimiento y después le hacés preguntas."},
    {t:"p", x:"Una aplicación lógica tiene dos partes: la <b>base de conocimiento</b> (un archivo <code>.pl</code> con lo que sabemos) y las <b>consultas</b> que hacemos desde la consola."},
    {t:"code", c:String.raw`% comidas.pl
pastas(ravioles).
pastas(fideos).`},
    {t:"h", x:"Predicados, aridad e individuos"},
    {t:"p", x:"<code>pastas</code> es un <b>predicado</b>. Tiene <b>aridad 1</b> (recibe un argumento), por eso lo nombramos <code>pastas/1</code>. Los predicados de aridad 1 se llaman <b>monádicos</b> y expresan una característica. <code>ravioles</code> y <code>fideos</code> son <b>individuos</b> (átomos): van en minúscula."},
    {t:"p", x:"Cada línea terminada en punto es una <b>cláusula</b>. Si no tiene condiciones es un <b>hecho</b>: algo que asumimos verdadero. Un predicado es el conjunto de todas las cláusulas con el mismo nombre y la misma aridad."},
    {t:"code", c:String.raw`?- pastas(ravioles).
true.
?- pastas(ñoquis).
false.`},
    {t:"tip", x:"El punto final es obligatorio, tanto en la base como en las consultas. Sin punto, la consola te deja seguir escribiendo en otra línea (aparece un <code>|</code>)."},
    {t:"mc", id:"m1-q1", q:"¿Qué significa <code>pastas/1</code>?", o:["Que hay una sola pasta en la base","El predicado pastas con aridad 1","Que pastas es la primera regla del archivo","Que pastas devuelve un valor"], a:1, e:"La barra indica la <b>aridad</b>: cuántos argumentos recibe. <code>come/2</code> y <code>come/3</code> serían dos predicados distintos."},
    {t:"h", x:"Principio de universo cerrado"},
    {t:"p", x:"¿Por qué <code>pastas(ñoquis)</code> da false si nunca dijimos que los ñoquis <i>no</i> son pastas? Porque Prolog trabaja con el <b>principio de universo cerrado</b>: todo lo que no puede probar a partir de la base se considera falso. Lo desconocido es falso."},
    {t:"p", x:"Consecuencia práctica: <b>nunca se escribe lo que no es</b>. Si las berenjenas no son pastas, simplemente no escribimos nada."},
    {t:"mc", id:"m1-q2", q:"Te piden modelar \"las berenjenas en escabeche no son pastas\". ¿Qué escribís?", o:["<code>pastas(berenjenas) :- false.</code>","<code>not(pastas(berenjenas)).</code>","<code>noPastas(berenjenas).</code>","Nada"], a:3, e:"Por universo cerrado, lo que no está en la base ya es falso. Escribir negaciones como hechos es un error conceptual."},
    {t:"h", x:"Predicados poliádicos: relaciones"},
    {t:"p", x:"Con más de un argumento, un predicado expresa una <b>relación</b> entre individuos (predicado <b>poliádico</b>). El <b>orden de los argumentos importa</b> y el significado de cada posición lo decidís vos: tenés que respetarlo siempre."},
    {t:"code", c:String.raw`come(juan, ravioles).
come(brenda, fideos).

?- come(brenda, fideos).
true.
?- come(fideos, brenda).
false.
?- come(brenda, fideos, ricos).
ERROR: Undefined procedure: come/3`},
    {t:"tip", x:"Escribí las cláusulas de un mismo predicado <b>juntas</b>. Si las intercalás con otro predicado, SWI-Prolog tira un warning de <i>discontiguous</i>."},
    {t:"mc", id:"m1-q3", q:"Con la base de arriba, ¿qué responde <code>?- come(juan, fideos).</code>?", o:["true","false","ERROR","Pide más datos"], a:1, e:"No está en la base y no se puede deducir: por universo cerrado es false."},
    {t:"h", x:"Definición por extensión"},
    {t:"p", x:"Un conjunto de hechos para un predicado es su <b>definición por extensión</b>: enumerás uno por uno los elementos, como <code>Animales = {tigre, oso, elefante}</code>. La desventaja es que hay que listar todo y no dice nada sobre <i>por qué</i> algo pertenece al conjunto. En el módulo 2 vemos la definición <b>por comprensión</b> (reglas)."}
  ]
},
{
  id: "m2", n: 2, titulo: "Variables, reglas e inversibilidad",
  resumen: "Consultas existenciales, reglas con AND y OR, unificación y la idea de inversibilidad.",
  bloques: [
    {t:"h", x:"Variables"},
    {t:"p", x:"Todo lo que empieza con <b>mayúscula</b> (o con guión bajo) es una <b>variable</b>: una incógnita. Con variables no pregunto \"¿es cierto que…?\" sino \"¿quiénes cumplen…?\"."},
    {t:"code", c:String.raw`?- pastas(Pasta).
Pasta = ravioles ;
Pasta = fideos.

?- come(Persona, ravioles).
Persona = juan ;
false.`},
    {t:"p", x:"Prolog da una solución por vez; con <code>;</code> le pedís la siguiente. El <code>false</code> final significa \"no hay más\"."},
    {t:"p", x:"La <b>variable anónima</b> <code>_</code> se usa cuando no te importa el valor: <code>pastas(_)</code> pregunta si existe alguna pasta. Cada <code>_</code> es independiente de los otros."},
    {t:"h", x:"Tipos de consulta"},
    {t:"p", x:"<b>Individual</b>: todos los argumentos están <i>instanciados</i> (son valores). Responde true o false. <b>Existencial</b>: algún argumento está <i>libre</i> (es una variable). Prolog busca los individuos que satisfacen la relación."},
    {t:"h", x:"Inversibilidad"},
    {t:"p", x:"Un predicado es <b>inversible</b> cuando admite consultas con variables libres en sus argumentos. Los hechos son totalmente inversibles. Más adelante vamos a ver predicados que no lo son, o que lo son sólo para algunos argumentos (\"inversible para el segundo argumento\"). En los parciales <b>siempre te van a pedir inversibilidad</b>, así que esto es central."},
    {t:"mc", id:"m2-q1", q:"¿Qué tipo de consulta es <code>?- come(juan, Comida).</code>?", o:["Individual","Existencial","Universal","Es inválida: no se puede mezclar átomos y variables"], a:1, e:"Tiene un argumento libre (<code>Comida</code>), así que pregunta qué individuos cumplen la relación."},
    {t:"h", x:"Reglas"},
    {t:"p", x:"Una <b>regla</b> dice que algo es cierto <i>si</i> se cumplen ciertas condiciones. \"Todo humano es mortal\" se escribe al revés de la lógica (q si p): <b>consecuente :- antecedentes.</b> Esta forma se llama <b>cláusula de Horn</b>."},
    {t:"code", c:String.raw`mortal(Persona) :- humano(Persona).
humano(socrates).

?- mortal(socrates).
true.
?- mortal(Quien).
Quien = socrates.`},
    {t:"p", x:"No escribimos <code>mortal(socrates)</code>: se <b>infiere</b>. Si mañana agregamos <code>humano(platon)</code>, platon pasa a ser mortal sin tocar la regla."},
    {t:"h", x:"Unificación, no asignación"},
    {t:"p", x:"En Prolog <b>no hay asignación</b>. Cuando aparece <code>Quien = socrates</code>, la variable se <b>unifica</b> con ese valor: el motor encontró un valor que hace verdadera la consulta. Los predicados <b>no devuelven</b> nada: se cumplen o no. Por eso <code>X = X + 1</code> no \"incrementa\" nada: es una condición que nunca se cumple."},
    {t:"mc", id:"m2-q2", q:"En <code>mortal(Persona) :- humano(Persona).</code>, ¿qué es <code>humano(Persona)</code>?", o:["El consecuente","Un antecedente","Un hecho","Una asignación"], a:1, e:"A la izquierda de <code>:-</code> va el consecuente (lo que se concluye); a la derecha, los antecedentes (lo que tiene que cumplirse)."},
    {t:"h", x:"Conjunción (AND) y disyunción (OR)"},
    {t:"p", x:"<b>AND</b>: en el cuerpo de una regla, la <b>coma</b>. Todas las condiciones tienen que cumplirse. Una variable que aparece en varias condiciones tiene que tomar el <i>mismo</i> valor en todas."},
    {t:"code", c:String.raw`afortunado(Persona) :- docente(Persona), viveEn(Persona, lanus).`},
    {t:"p", x:"<b>OR</b>: se escribe <b>repitiendo la cláusula</b>, una por cada camino posible."},
    {t:"code", c:String.raw`afortunado(Persona) :- docente(Persona).
afortunado(Persona) :- viveEn(Persona, lanus).`},
    {t:"tip", x:"El castellano engaña: \"Julián gusta de las morochas <b>y</b> de las chicas con onda\" es un <b>OR</b> (le gusta una chica si es morocha o si tiene onda). Siempre preguntate: ¿tiene que cumplir las dos cosas a la vez?"},
    {t:"mc", id:"m2-q3", q:"\"Pedro gusta de Ana y de Nora\". ¿Cómo se modela?", o:["<code>gusta(pedro, ana), gusta(pedro, nora).</code> en una sola línea","Dos hechos: <code>gusta(pedro, ana).</code> y <code>gusta(pedro, nora).</code>","<code>gusta(pedro, [ana, nora]).</code>","<code>gusta(pedro, ana) :- gusta(pedro, nora).</code>"], a:1, e:"Son dos afirmaciones verdaderas independientes: dos hechos. La lista funcionaría peor: perderías poder preguntar <code>gusta(Quien, nora)</code> directamente."},
    {t:"h", x:"Distinto: \\="},
    {t:"p", x:"<code>A \\= B</code> se cumple si A y B <b>no</b> unifican. Se usa mucho para que dos variables no tomen el mismo valor:"},
    {t:"code", c:String.raw`hermano(H1, H2) :-
    progenitor(Padre, H1),
    progenitor(Padre, H2),
    H1 \= H2.`},
    {t:"tip", x:"Poné el <code>\\=</code> <b>después</b> de ligar las dos variables. Si las comparás libres, <code>X \\= Y</code> falla (dos variables libres siempre unifican)."},
    {t:"mc", id:"m2-q4", q:"Sin la condición <code>H1 \\= H2</code>, ¿qué pasaría con <code>hermano(bart, X)</code>?", o:["Nada, funciona igual","Daría X = bart entre las respuestas: bart sería hermano de sí mismo","Daría error","No encontraría a lisa"], a:1, e:"Bart y bart comparten progenitor, así que la regla se cumpliría para el mismo individuo."},
    {t:"mc", id:"m2-q5", q:"¿Qué es una definición por <b>comprensión</b>?", o:["Una lista de hechos","Una regla que describe la condición para pertenecer","Un comentario que explica el predicado","Una consulta existencial"], a:1, e:"Por extensión enumerás; por comprensión das la propiedad: <code>afortunado(P) :- docente(P), viveEn(P, lanus).</code>"},
    {t:"model", id:"m2-familia", titulo:"Modelado: la familia Simpson",
      enunciado:"Con la base de <code>progenitor/2</code> (el primero es progenitor del segundo), definí <b>hermano/2</b>, <b>abuelo/2</b>, <b>tio/2</b> (tío, sobrino) y <b>primo/2</b>. Reutilizá lo que ya tengas.",
      base:String.raw`progenitor(homero, bart).
progenitor(homero, lisa).
progenitor(homero, maggie).
progenitor(abe, homero).
progenitor(abe, herbert).
progenitor(herbert, pepe).
progenitor(mona, homero).
progenitor(jacqueline, marge).
progenitor(jacqueline, patty).
progenitor(jacqueline, selma).
progenitor(selma, ling).
progenitor(marge, bart).
progenitor(marge, lisa).
progenitor(marge, maggie).`,
      prueba:"primo(bart, Primo).",
      solucion:String.raw`hermano(H1, H2) :-
    progenitor(Padre, H1),
    progenitor(Padre, H2),
    H1 \= H2.

abuelo(Abuelo, Nieto) :-
    progenitor(Abuelo, Padre),
    progenitor(Padre, Nieto).

tio(Tio, Sobrino) :-
    progenitor(Padre, Sobrino),
    hermano(Padre, Tio).

primo(Primo1, Primo2) :-
    tio(Tio, Primo1),
    progenitor(Tio, Primo2).`,
      explicacion:"Las reglas se construyen sobre otras reglas: <code>primo</code> usa <code>tio</code> que usa <code>hermano</code>. Todas son inversibles porque terminan apoyándose en hechos. Vas a ver respuestas repetidas (por mamá y por papá): no importa en la cursada."},
    {t:"exam", ref:"unen-1"}
  ]
},
{
  id: "m3", n: 3, titulo: "Individuos simples y compuestos",
  resumen: "Números, aritmética con is, listas, functores, pattern matching y polimorfismo.",
  bloques: [
    {t:"h", x:"Números y el operador is"},
    {t:"p", x:"Los números se escriben como literales y se comparan con <code>&lt;</code>, <code>&gt;</code>, <code>=&lt;</code> (¡no <code>&lt;=</code>!), <code>&gt;=</code>. Pero <code>=</code> <b>no evalúa</b>: unifica estructuras."},
    {t:"code", c:String.raw`?- 5 = 2 + 3.
false.        % el 5 no es la expresión 2 + 3
?- X is 2 + 3.
X = 5.
?- 4 is 24 - 6.
false.`},
    {t:"p", x:"<code>Variable is Expresion</code> evalúa la expresión de la derecha y la unifica con la izquierda. La derecha tiene que estar <b>totalmente ligada</b>:"},
    {t:"code", c:String.raw`siguiente(N, S) :- S is N + 1.

?- siguiente(4, S).
S = 5.
?- siguiente(N, 5).
ERROR: Arguments are not sufficiently instantiated`},
    {t:"tip", x:"Los predicados aritméticos (<code>is</code>, <code>&lt;</code>, <code>&gt;</code>, etc.) <b>no son inversibles</b>: <code>X &gt; 3</code> con X libre es error, porque Prolog no conoce el universo de números. Antes de comparar o calcular, las variables tienen que llegar ligadas (generadas)."},
    {t:"mc", id:"m3-q1", q:"¿Qué responde <code>?- Total = 10 + 5.</code>?", o:["Total = 15","Total = 10+5","false","ERROR"], a:1, e:"<code>=</code> unifica sin evaluar: Total queda ligado a la <i>expresión</i> <code>10+5</code>. Para calcular, <code>is</code>."},
    {t:"mc", id:"m3-q2", q:"Con <code>precio(P, Final) :- Final is P * 1.21.</code>, ¿cuál consulta da error?", o:["<code>precio(100, F).</code>","<code>precio(100, 121.0).</code>","<code>precio(X, 121).</code>","Ninguna"], a:2, e:"Con X libre, la expresión <code>X * 1.21</code> no se puede evaluar: <i>not sufficiently instantiated</i>."},
    {t:"p", x:"Los <b>strings</b> van entre comillas dobles (<code>\"Jorge Luis Borges\"</code>) y sirven para textos con espacios."},
    {t:"h", x:"Pattern matching: relaciones, no funciones"},
    {t:"p", x:"En Haskell el pattern matching toma la <b>primera</b> ecuación que encaja. En Prolog el motor prueba <b>todas</b> las cláusulas que unifican, porque una relación puede tener varias respuestas:"},
    {t:"code", c:String.raw`valor(0, 1).
valor(X, X).

?- valor(0, V).
V = 1 ;
V = 0.`},
    {t:"h", x:"Listas"},
    {t:"p", x:"<code>[]</code> es la lista vacía; <code>[1, 4, 9]</code> una lista de 3. La lista es recursiva: <code>[Cabeza | Cola]</code> es una lista con al menos un elemento, donde la cola es otra lista. Patrones útiles: <code>[]</code>, <code>[X]</code> (exactamente uno), <code>[X | Xs]</code> (al menos uno), <code>[A, B | Resto]</code> (al menos dos)."},
    {t:"p", x:"Predicados que tenés que saber <b>usar</b> (no implementar):"},
    {t:"code", c:String.raw`length([a, b, c], N).          % N = 3
member(X, [5, 8]).             % X = 5 ; X = 8  (inversible para el 1º)
append([1, 3], [2], L).        % L = [1, 3, 2]
append(X, Y, [1, 2]).          % todas las formas de partir la lista
nth0(0, [a, b, c], E).         % E = a   (índice desde 0)
nth1(Pos, [a, b, c], b).       % Pos = 2 (índice desde 1)
last([1, 2, 3], U).            % U = 3
reverse([1, 2, 3], R).         % R = [3, 2, 1]
sum_list([7, 2, 6], T).        % T = 15  (también sumlist/2)
list_to_set([2, 3, 2], S).     % S = [2, 3]  (saca repetidos)
max_member(M, [3, 9, 1]).      % M = 9   (también min_member/2)
subset([1, 2], [1, 2, 3]).     % true
select(X, [a, b, c], Resto).   % X = a, Resto = [b, c] ; ...
permutation([1, 2, 3], P).     % todas las permutaciones
between(1, 5, X).              % X = 1 ; 2 ; ... ; 5`},
    {t:"mc", id:"m3-q3", q:"¿Por qué <code>member(4, Lista)</code> con Lista libre no tiene sentido?", o:["Porque member sólo funciona con átomos","Porque hay infinitas listas que contienen un 4","Porque member necesita la lista ordenada","Sí tiene sentido: da Lista = [4]"], a:1, e:"member es inversible para el primer argumento, no para la lista: Prolog no puede enumerar el universo de listas posibles."},
    {t:"mc", id:"m3-q4", q:"¿Con qué patrón unifica <code>[7]</code> y <code>[1,2]</code> pero <b>no</b> <code>[]</code>?", o:["<code>[X]</code>","<code>[X | Xs]</code>","<code>[_, _ | _]</code>","<code>[]</code>"], a:1, e:"<code>[X | Xs]</code> pide al menos un elemento. Para <code>[7]</code>: X = 7, Xs = []."},
    {t:"h", x:"Functores: individuos compuestos"},
    {t:"p", x:"Un <b>functor</b> agrupa información relacionada en un solo individuo: <code>fecha(22, 8, 1979)</code>. Tiene nombre y aridad, y se parece a una tupla con nombre. <b>No es un predicado</b>: no tiene valor de verdad, no lo podés consultar solo. Vive <i>dentro</i> de un predicado:"},
    {t:"code", c:String.raw`nacio(karla, fecha(22, 8, 1979)).
nacio(sergio, fecha(14, 10, 1986)).

?- nacio(Quien, fecha(_, _, 1986)).
Quien = sergio.
?- nacio(_, fecha(_, _, Anio)).
Anio = 1979 ; Anio = 1986.`},
    {t:"tip", x:"Lo que <b>no</b> se puede: usar una variable como nombre de functor (<code>nacio(_, F(_, _, A))</code> es error de sintaxis)."},
    {t:"mc", id:"m3-q5", q:"En <code>compro(cliente(231, \"Nelson\"), producto(pirufio, 239)).</code>, ¿qué son <code>cliente/2</code> y <code>producto/2</code>?", o:["Predicados","Functores","Variables","Listas"], a:1, e:"Son individuos compuestos dentro del predicado <code>compro/2</code>. No se pueden consultar por sí solos."},
    {t:"h", x:"Polimorfismo con functores"},
    {t:"p", x:"Lo más importante del módulo. Cuando tenés cosas heterogéneas que comparten algo (deportes, posts, piezas), las modelás con distintos functores dentro del <b>mismo</b> predicado, y escribís un predicado auxiliar con una cláusula por functor:"},
    {t:"code", c:String.raw`practica(ana, natacion([pecho, crawl], 1200, 10)).   % estilos, metros, medallas
practica(deby, futbol(2, 15, 5)).                    % medallas, goles, expulsiones
practica(zaffa, rugby(pilar, 0)).                    % posición, medallas

medallas(Alguien, Medallas) :-
    practica(Alguien, Deporte),
    cuantasMedallas(Deporte, Medallas).

cuantasMedallas(natacion(_, _, M), M).
cuantasMedallas(futbol(M, _, _), M).
cuantasMedallas(rugby(_, M), M).`},
    {t:"p", x:"<code>medallas/2</code> trata a todos los deportes por igual: son <b>polimórficos</b>. Si mañana aparece <code>polo(Handicap)</code>, agregás una cláusula a <code>cuantasMedallas</code> (o a <code>esBueno</code>) y <code>medallas</code> no cambia."},
    {t:"h", x:"Predicado generador"},
    {t:"p", x:"En <code>medallas/2</code>, el hecho <code>practica/2</code> <b>liga</b> <code>Alguien</code> y <code>Deporte</code> antes de llamar a <code>cuantasMedallas</code>. A un predicado que se usa para recorrer el universo de valores posibles de una variable lo llamamos <b>generador</b>. Es la herramienta para lograr inversibilidad: generá primero, después preguntá."},
    {t:"mc", id:"m3-q6", q:"¿Qué ventaja da modelar los deportes como functores dentro de <code>practica/2</code>?", o:["Prolog corre más rápido","Podés tratar a todos los deportistas en forma indistinta (polimorfismo)","Evita tener que usar variables","Hace que los predicados sean funciones"], a:1, e:"Un solo <code>buenDeportista(A) :- practica(A, D), esBueno(D).</code> sirve para todos los deportes, presentes y futuros."},
    {t:"model", id:"m3-deportes", titulo:"Modelado: buen deportista",
      enunciado:"Definí <b>buenDeportista/1</b> (inversible). En natación es bueno si nada más de 1000 metros diarios <i>o</i> más de 3 estilos; en fútbol si goles menos expulsiones da más de 5; en rugby si es wing o pilar; en polo si el handicap es mayor a 6.",
      base:String.raw`% natacion(Estilos, MetrosDiarios, Medallas)
practica(ana, natacion([pecho, crawl], 1200, 10)).
practica(luis, natacion([perrito], 200, 0)).
practica(vicky, natacion([crawl, mariposa, pecho, espalda], 800, 0)).
% futbol(Medallas, Goles, Expulsiones)
practica(deby, futbol(2, 15, 5)).
practica(mati, futbol(1, 11, 7)).
% rugby(Posicion, Medallas)
practica(zaffa, rugby(pilar, 0)).
% polo(Handicap)
practica(gise, polo(8)).`,
      prueba:"buenDeportista(Quien).",
      solucion:String.raw`buenDeportista(Alguien) :-
    practica(Alguien, Deporte),
    esBueno(Deporte).

esBueno(natacion(Estilos, _, _)) :-
    length(Estilos, Cantidad),
    Cantidad > 3.
esBueno(natacion(_, Metros, _)) :-
    Metros > 1000.
esBueno(futbol(_, Goles, Expulsiones)) :-
    Goles - Expulsiones > 5.
esBueno(rugby(Posicion, _)) :-
    member(Posicion, [wing, pilar]).
esBueno(polo(Handicap)) :-
    Handicap > 6.`,
      explicacion:"Una cláusula de <code>esBueno/1</code> por caso. Ojo con <code>Goles - Expulsiones &gt; 5</code>: los operadores de comparación sí evalúan las dos expresiones. Respuesta: ana, vicky, deby, zaffa, gise."},
    {t:"tip", x:"Con lo que ya sabés, podés resolver estos puntos de parcial:"},
    {t:"exam", ref:"layton-1"},
    {t:"exam", ref:"bidones-0"},
    {t:"exam", ref:"bidones-1a"},
    {t:"exam", ref:"bidones-2a"},
    {t:"exam", ref:"poke-2"},
    {t:"exam", ref:"tuiderr-1"},
    {t:"exam", ref:"tuiderr-2a"},
    {t:"exam", ref:"bidones-3a"},
    {t:"exam", ref:"bidones-3c"}
  ]
},
{
  id: "m4", n: 4, titulo: "Orden superior: not, forall y findall",
  resumen: "Predicados que reciben consultas. Negación, para todo, juntar soluciones en listas y cómo mantener la inversibilidad.",
  bloques: [
    {t:"p", x:"Un predicado de <b>orden superior</b> recibe como argumento <i>otra consulta</i>. Los tres que vas a usar en todos los parciales son <code>not/1</code>, <code>forall/2</code> y <code>findall/3</code>."},
    {t:"h", x:"not/1"},
    {t:"p", x:"<code>not(Consulta)</code> se cumple si la consulta <b>no</b> se puede probar (∄x / p(x))."},
    {t:"code", c:String.raw`juega(julia, 3).
juega(beto, 6).

yeta(Numero) :- not(juega(_, Numero)).

?- yeta(25).
true.
?- yeta(N).
false.      % ¡no inversible!`},
    {t:"p", x:"¿Por qué <code>yeta(N)</code> da false? Prolog sabe encontrar los individuos que <i>cumplen</i> algo, no los que <i>no</i> lo cumplen: no conoce el universo de números. Solución: <b>generar</b> la variable antes del not."},
    {t:"code", c:String.raw`yeta(Numero) :-
    between(1, 36, Numero),
    not(juega(_, Numero)).`},
    {t:"tip", x:"Regla de oro: <b>toda variable que querés que salga como respuesta tiene que estar ligada antes de entrar a un not</b>."},
    {t:"p", x:"<code>not</code> tiene aridad 1. Para negar una conjunción usá doble paréntesis: <code>not((p(X), q(X)))</code>."},
    {t:"mc", id:"m4-q1", q:"¿Por qué <code>perroComun(P) :- not(perroFamoso(P)).</code> no es inversible?", o:["Porque not no acepta variables","Porque Prolog no conoce el universo de perros: sólo los famosos","Porque falta el punto","Sí es inversible"], a:1, e:"Solución: <code>perroComun(P) :- perro(P), not(perroFamoso(P)).</code> El generador <code>perro/1</code> liga P antes del not."},
    {t:"mc", id:"m4-q2", q:"¿Cuál niega correctamente \"vive en Lanús y es docente\"?", o:["<code>not(viveEn(P, lanus), docente(P))</code>","<code>not((viveEn(P, lanus), docente(P)))</code>","<code>not viveEn(P, lanus), not docente(P)</code>","<code>\\=(viveEn(P, lanus), docente(P))</code>"], a:1, e:"La primera llama a <code>not/2</code>, que no existe. Los paréntesis extra convierten la conjunción en un solo argumento."},
    {t:"h", x:"forall/2"},
    {t:"p", x:"<code>forall(Antecedente, Consecuente)</code> se cumple si <b>para todo</b> lo que cumple el antecedente, también se cumple el consecuente (∀x / p(x) ⇒ q(x))."},
    {t:"code", c:String.raw`terminoAnio(Alumno, Anio) :-
    alumno(Alumno),
    anio(Anio),
    forall(materia(Materia, Anio), aprobo(Alumno, Materia)).

aprobo(Alumno, Materia) :- nota(Alumno, Materia, Nota), Nota >= 6.`},
    {t:"p", x:"Fijate qué variables quedan <b>libres</b> dentro del forall: ésas son las que se cuantifican universalmente. Acá queremos que <code>Materia</code> recorra todas, pero <code>Alumno</code> y <code>Anio</code> tienen que llegar <b>ligados</b>. Si Alumno llegara libre, el forall preguntaría \"¿todos los alumnos aprobaron todas las materias?\"."},
    {t:"tip", x:"Implicación vacía: si el antecedente no se cumple para nadie, el forall es <b>verdadero</b>. <code>terminoAnio(nicolas, 5)</code> sin el generador <code>anio/1</code> da true porque no hay materias de 5º. Por eso conviene generar el dominio."},
    {t:"mc", id:"m4-q3", q:"<code>coleccionista(A) :- forall(tiene(A, Cosa), vale(Cosa)).</code> ¿Qué pasa con <code>?- coleccionista(Quien).</code>?", o:["Devuelve los coleccionistas uno por uno","Responde true sin ligar Quien, si todas las cosas de todos valen; si no, false","Error de instanciación","Devuelve una lista de coleccionistas"], a:1, e:"A llega libre, así que el forall pregunta por todas las personas a la vez. Arreglo: <code>tiene(A, _)</code> antes del forall."},
    {t:"mc", id:"m4-q4", q:"Querés \"un auto le viene perfecto a una persona si tiene todo lo que ella quiere\", inversible. ¿Qué falta en <code>leVienePerfecto(Auto, P) :- forall(quiere(P, C), vieneCon(Auto, C)).</code>?", o:["Nada","Generar Auto y P antes del forall","Cambiar forall por findall","Agregar un not"], a:1, e:"<code>auto(Auto), persona(P), forall(...)</code>. Las dos variables de la cabeza tienen que llegar ligadas."},
    {t:"h", x:"Del not al forall (y vuelta)"},
    {t:"p", x:"Son equivalentes: ∀x p(x) ⇒ q(x) es lo mismo que ∄x p(x) ∧ ¬q(x). \"Todos los que cumplen p cumplen q\" = \"no hay ninguno que cumpla p y no cumpla q\". Siempre preferí la forma <b>asertiva</b> (forall): el doble not es más difícil de leer."},
    {t:"code", c:String.raw`% Mejor
estudioso(A) :- alumno(A), forall(materia(M), estudio(A, M)).
% Equivalente, pero peor
estudioso(A) :- alumno(A), not((materia(M), not(estudio(A, M)))).
% "No estudia ninguna": acá not es lo natural
dificil(A) :- alumno(A), not(estudio(A, _)).`},
    {t:"p", x:"Dos clásicos con listas (acá <code>member</code> dentro del forall está bien porque el dominio <b>es</b> una lista):"},
    {t:"code", c:String.raw`incluido(A, B) :- forall(member(X, A), member(X, B)).
disjuntos(A, B) :- forall(member(X, A), not(member(X, B))).`},
    {t:"h", x:"findall/3"},
    {t:"p", x:"<code>findall(Plantilla, Consulta, Lista)</code> junta en una lista todas las soluciones de la consulta. Lo necesitás cuando tenés que <b>contar, sumar, sacar máximo</b> o trabajar con el conjunto entero."},
    {t:"code", c:String.raw`cantidadDeHijos(Padre, Cantidad) :-
    persona(Padre),                         % generar ANTES
    findall(Hijo, padre(Padre, Hijo), Hijos),
    length(Hijos, Cantidad).

minutosQueJugo(Nene, Total) :-
    nene(Nene),
    findall(Min, jugoCon(Nene, _, Min), Minutos),
    sum_list(Minutos, Total).`},
    {t:"p", x:"<code>findall</code> <b>no liga</b> las variables de la consulta hacia afuera. Si <code>Padre</code> llegara libre, el findall juntaría los hijos de todos los padres y la cantidad sería la total."},
    {t:"tip", x:"findall siempre se cumple: si no hay soluciones, la lista es <code>[]</code>. Ojo con cómo generás: si el generador es <code>persona/1</code>, bart tiene 0 hijos; si es <code>padre(P, _)</code>, para bart da false. Elegí lo que pide el enunciado."},
    {t:"p", x:"La consulta puede ser compuesta (entre paréntesis) y la plantilla puede ser un functor, para armar individuos nuevos:"},
    {t:"code", c:String.raw`findall(Hijo, (padre(P, Hijo), varon(Hijo)), Varones)
findall(puntos(Equipo, Pts), puntaje(Equipo, Pts), Tabla)`},
    {t:"p", x:"Para sacar repetidos: <code>list_to_set/2</code>. Para generar sin repetir soluciones: <code>distinct(X, Consulta)</code> (lo usan los profes en las soluciones)."},
    {t:"mc", id:"m4-q5", q:"<code>totalMinutos(N, T) :- findall(M, jugoCon(N, _, M), L), sum_list(L, T).</code> ¿Qué da <code>totalMinutos(Nene, T)</code>?", o:["Los minutos de cada nene, uno por uno","La suma de los minutos de todos los nenes, sin ligar Nene","Error","false"], a:1, e:"Nene llega libre al findall, que no la liga: junta todo. Hay que generar <code>Nene</code> antes."},
    {t:"mc", id:"m4-q6", q:"Para \"existe al menos un testigo del delito\", ¿qué conviene?", o:["<code>findall(T, testigo(D, T), Ts), length(Ts, N), N &gt; 0</code>","<code>testigo(D, _)</code>","<code>forall(testigo(D, T), true)</code>","<code>not(not(testigo(D, _)))</code>"], a:1, e:"Es una existencia simple: no hace falta armar una lista ni contar. Contar con findall para preguntar existencia es un code smell."},
    {t:"mc", id:"m4-q7", q:"¿Qué tiene de malo <code>feliz(G) :- gobernante(G), findall(D, diario(D), Ds), forall(member(X, Ds), oficialista(X, G)).</code>?", o:["No es inversible","Arma una lista para después desarmarla con member: debería ser <code>forall(diario(D), oficialista(D, G))</code>","forall no acepta member","Nada"], a:1, e:"findall seguido de member son operaciones inversas. Es un error conceptual típico que descuenta puntos."},
    {t:"model", id:"m4-coleccionista", titulo:"Modelado: coleccionistas",
      enunciado:"Definí <b>coleccionista/1</b> (inversible): alguien es coleccionista si <i>todo</i> lo que tiene es valioso. Un libro de un premio Nobel es valioso; una foto con más de 3 personas, o anterior a 1990, también; el whisky también. Después definí <b>cantidadDeValiosas/2</b>, que relaciona a una persona con cuántas cosas valiosas tiene.",
      base:String.raw`tiene(juan, foto([juan, hugo, pedro, lorena, laura], 1988)).
tiene(juan, foto([juan], 1977)).
tiene(juan, libro(saramago, "Ensayo sobre la ceguera")).
tiene(juan, bebida(whisky)).
tiene(valeria, libro(borges, "Ficciones")).
tiene(lucas, bebida(cusenier)).
tiene(pedro, foto([juan, hugo, pedro, lorena, laura], 1988)).
tiene(pedro, foto([pedro], 2010)).
tiene(pedro, libro(octavioPaz, "Salamandra")).

premioNobel(octavioPaz).
premioNobel(saramago).`,
      prueba:"coleccionista(Quien).",
      solucion:String.raw`coleccionista(Alguien) :-
    persona(Alguien),
    forall(tiene(Alguien, Cosa), valiosa(Cosa)).

persona(Alguien) :- distinct(Alguien, tiene(Alguien, _)).

valiosa(libro(Autor, _)) :- premioNobel(Autor).
valiosa(foto(Gente, _)) :- length(Gente, Cantidad), Cantidad > 3.
valiosa(foto(_, Anio)) :- Anio < 1990.
valiosa(bebida(whisky)).

cantidadDeValiosas(Persona, Cantidad) :-
    persona(Persona),
    findall(Cosa, (tiene(Persona, Cosa), valiosa(Cosa)), Cosas),
    length(Cosas, Cantidad).`,
      explicacion:"Juan es coleccionista. Fijate en la trampa de <code>cantidadDeValiosas</code>: la foto de 1988 con 5 personas es valiosa por <i>dos</i> cláusulas y el findall la cuenta dos veces. Para contar bien: <code>list_to_set</code> sobre la lista, o un findall sobre <code>(tiene(P, C), once(valiosa(C)))</code>."},
    {t:"tip", x:"Ahora ya podés hacer la mayoría de los puntos de parcial:"},
    {t:"exam", ref:"unen-3"},
    {t:"exam", ref:"unen-5"},
    {t:"exam", ref:"unen-6a"},
    {t:"exam", ref:"unen-6b"},
    {t:"exam", ref:"bidones-1b"},
    {t:"exam", ref:"bidones-2b"},
    {t:"exam", ref:"bidones-2c"},
    {t:"exam", ref:"bidones-2d"},
    {t:"exam", ref:"tuiderr-2b"},
    {t:"exam", ref:"tuiderr-4"},
    {t:"exam", ref:"tuiderr-5"},
    {t:"exam", ref:"tuiderr-6"},
    {t:"exam", ref:"poke-6"},
    {t:"exam", ref:"poke-7"},
    {t:"exam", ref:"layton-4"},
    {t:"exam", ref:"layton-5"}
  ]
},
{
  id: "m5", n: 5, titulo: "Recursividad",
  resumen: "Predicados definidos en términos de sí mismos: sobre relaciones y sobre listas.",
  bloques: [
    {t:"p", x:"Un predicado es recursivo cuando se define en términos de sí mismo. Siempre necesitás <b>un caso base</b> (corta la recursión) y <b>al menos un caso recursivo</b>."},
    {t:"h", x:"Recursión sobre relaciones: ancestros"},
    {t:"p", x:"Mis ancestros son mis padres <b>y</b> (o lógico) los ancestros de mis padres:"},
    {t:"code", c:String.raw`ancestro(Padre, Persona) :- padre(Padre, Persona).
ancestro(Ancestro, Persona) :-
    padre(Padre, Persona),
    ancestro(Ancestro, Padre).`},
    {t:"code", c:String.raw`kilometrosViaje(Origen, Destino, Kms) :-
    distancia(Origen, Destino, Kms).
kilometrosViaje(Origen, Destino, Total) :-
    distancia(Origen, Intermedio, Kms1),
    kilometrosViaje(Intermedio, Destino, Kms2),
    Total is Kms1 + Kms2.`},
    {t:"tip", x:"Orden: el <code>is</code> va <b>después</b> de la llamada recursiva, cuando <code>Kms2</code> ya está ligado. Si lo ponés antes, error de instanciación."},
    {t:"h", x:"Recursión sobre listas"},
    {t:"p", x:"La lista es una estructura recursiva, así que los predicados sobre listas salen naturalmente: caso base con <code>[]</code> (o con un elemento), caso recursivo con <code>[X | Xs]</code>."},
    {t:"code", c:String.raw`% member propio: está en la cabeza o está en la cola
miembro(X, [X | _]).
miembro(X, [_ | Cola]) :- miembro(X, Cola).

% suma de una lista
suma([], 0).
suma([X | Xs], Total) :-
    suma(Xs, Resto),
    Total is X + Resto.

% posición desde 1
enesimo(1, [E | _], E).
enesimo(Pos, [_ | Resto], E) :-
    enesimo(PosCola, Resto, E),
    Pos is PosCola + 1.`},
    {t:"p", x:"En <code>miembro</code> no hay cláusula para <code>[]</code>: en una lista vacía no hay nada, y por <b>universo cerrado</b> no hace falta decirlo."},
    {t:"mc", id:"m5-q1", q:"¿Por qué en <code>enesimo/3</code> el <code>Pos is PosCola + 1</code> va al final?", o:["Por estilo","Porque PosCola recién está ligada después de la llamada recursiva","Porque is tiene que ir siempre al final de una regla","Porque si no, no compila"], a:1, e:"Así el predicado es inversible para la posición: primero la recursión encuentra PosCola y después se calcula Pos."},
    {t:"mc", id:"m5-q2", q:"¿Qué falta en <code>contar([_ | Xs], N) :- contar(Xs, M), N is M + 1.</code>?", o:["Nada","El caso base <code>contar([], 0).</code>","Un not","Un findall"], a:1, e:"Sin caso base, al llegar a <code>[]</code> ninguna cláusula unifica y todo falla."},
    {t:"mc", id:"m5-q3", q:"Si sólo hay <code>distancia(a, b, 10).</code> y <code>distancia(b, c, 5).</code>, ¿qué da <code>kilometrosViaje(c, a, K)</code>?", o:["K = 15","false","Error","K = -15"], a:1, e:"La relación no es simétrica. Para ir en los dos sentidos se agrega otro predicado que pruebe <code>kilometrosViaje(Destino, Origen, K)</code>."},
    {t:"h", x:"Recursión que genera"},
    {t:"p", x:"Una recursión bien armada puede <b>generar</b> listas: si cada elemento sale de un predicado generador, con la lista libre Prolog construye todas las posibilidades. Es la base del módulo 7."},
    {t:"code", c:String.raw`todasValidas([]).
todasValidas([R | Rs]) :- respuestaValida(R), todasValidas(Rs).

?- length(L, 2), todasValidas(L).
L = [v, v] ; L = [v, f] ; L = [f, v] ; L = [f, f].`},
    {t:"mc", id:"m5-q4", q:"¿Por qué <code>todasValidas(L) :- forall(member(X, L), respuestaValida(X)).</code> no sirve para <b>generar</b> listas?", o:["Sí sirve","Porque con L libre, member no tiene qué recorrer: forall no liga nada","Porque forall no acepta member","Porque respuestaValida no es inversible"], a:1, e:"forall sólo verifica, nunca liga variables hacia afuera. Para generar necesitás recursión (o maplist)."},
    {t:"model", id:"m5-canierias", titulo:"Modelado: cañerías",
      enunciado:"Piezas: <code>codo(Color)</code>, <code>canio(Color, Metros)</code>, <code>canilla(Tipo, Color, Ancho)</code>. Una cañería es una lista de piezas. (1) <b>precio/2</b> de una cañería: codo $5; caño $3 el metro; canilla triangular $20, las demás $12 hasta 5 cm de ancho y $15 si son más anchas. (2) <b>puedoEnchufar/2</b> entre dos piezas: mismo color, o azul a la izquierda de rojo, o rojo a la izquierda de negro. (3) <b>bienArmada/1</b>: cada pieza se puede enchufar a la siguiente.",
      base:"% Probá con: [codo(azul), canio(rojo, 2), canilla(triangular, negro, 4)]",
      prueba:"precio([codo(azul), canio(rojo, 2), canilla(triangular, negro, 4)], P).",
      solucion:String.raw`precio([], 0).
precio([Pieza | Piezas], Total) :-
    precioPieza(Pieza, Precio),
    precio(Piezas, Resto),
    Total is Precio + Resto.

precioPieza(codo(_), 5).
precioPieza(canio(_, Metros), Precio) :- Precio is 3 * Metros.
precioPieza(canilla(triangular, _, _), 20).
precioPieza(canilla(Tipo, _, Ancho), 12) :- Tipo \= triangular, Ancho =< 5.
precioPieza(canilla(Tipo, _, Ancho), 15) :- Tipo \= triangular, Ancho > 5.

puedoEnchufar(Izq, Der) :-
    color(Izq, C1),
    color(Der, C2),
    enchufables(C1, C2).

enchufables(Color, Color).
enchufables(azul, rojo).
enchufables(rojo, negro).

color(codo(C), C).
color(canio(C, _), C).
color(canilla(_, C, _), C).

bienArmada([_]).
bienArmada([P1, P2 | Resto]) :-
    puedoEnchufar(P1, P2),
    bienArmada([P2 | Resto]).`,
      explicacion:"Precio da 5 + 6 + 20 = 31. <code>color/2</code> abstrae el polimorfismo de las piezas. El patrón <code>[P1, P2 | Resto]</code> recorre la lista de a pares, y la recursión sigue con <code>[P2 | Resto]</code> (no con Resto, porque P2 tiene que enchufarse con el siguiente)."},
    {t:"exam", ref:"tuiderr-3"},
    {t:"exam", ref:"layton-2"},
    {t:"exam", ref:"layton-3"}
  ]
},
{
  id: "m6", n: 6, titulo: "Diseño: acoplamiento y code smells",
  resumen: "Cómo se corrige un parcial más allá de que funcione: expresividad, delegación y errores conceptuales.",
  bloques: [
    {t:"p", x:"En el parcial no alcanza con que funcione. Se evalúa que uses las ideas del paradigma. Diseñar es definir <b>componentes</b> (predicados e individuos), sus <b>responsabilidades</b> y sus <b>relaciones</b>."},
    {t:"h", x:"Acoplamiento"},
    {t:"p", x:"Es cuánto un componente conoce de otro. Si <code>terminoAnio</code> usa <code>aprobo/2</code> y cambia la forma de guardar notas (pasa a ser una lista con aplazos), sólo cambia <code>aprobo</code>: el acoplamiento es el adecuado. Delegar en predicados con buen nombre baja el impacto de los cambios."},
    {t:"h", x:"Code smells: lo que descuenta puntos"},
    {t:"p", x:"<b>1. Doble negación en vez de forall.</b> <code>not((p(X), not(q(X))))</code> funciona, pero <code>forall(p(X), q(X))</code> se lee como la regla."},
    {t:"p", x:"<b>2. Duplicar lógica en vez de usar polimorfismo.</b> Contar bares copados por un lado y museos copados por otro y sumar. Mejor: <code>copada/1</code> con una cláusula por tipo y un solo findall."},
    {t:"code", c:String.raw`cosasCopadas(Ciudad, Cosas) :-
    findall(Cosa, (puntoDeInteres(Cosa, Ciudad), copada(Cosa)), Cosas).
copada(museo(cienciasNaturales)).
copada(bar(Variedades)) :- Variedades > 4.`},
    {t:"p", x:"<b>3. Contar para preguntar existencia.</b> <code>findall + length + Cantidad &gt; 0</code> en vez de <code>testigo(D, _)</code>. Igual con <code>length(Hijos, 0)</code> en vez de <code>not(padre(P, _))</code>."},
    {t:"p", x:"<b>4. findall seguido de member.</b> Arma una lista para desarmarla. Consultá directamente."},
    {t:"code", c:String.raw`% MAL
estaComplicado(P) :- findall(H, (padre(P, H), edad(H, E), E < 18), Hs),
                     member(H, Hs), problematico(H).
% BIEN
estaComplicado(P) :- padre(P, H), edad(H, E), E < 18, problematico(H).`},
    {t:"p", x:"<b>5. Lazy predicate.</b> Un predicado que sólo llama a otro sin agregar nada (<code>estaComplicado(P) :- personaComplicada(P).</code>)."},
    {t:"p", x:"<b>6. Incógnitas innecesarias.</b> <code>numeroDeLaSuerte(joaquin, N) :- N is 8.</code> → <code>numeroDeLaSuerte(joaquin, 8).</code>"},
    {t:"p", x:"<b>7. Poca expresividad.</b> Nombres como <code>cumpleCond/1</code>, <code>CantVarCer</code>, <code>X</code>, <code>A</code>. El nombre tiene que decir la regla de negocio."},
    {t:"p", x:"<b>8. No parametrizar.</b> <code>contieneCarne/1</code>, <code>contieneHuevo/1</code>, <code>contieneLeche/1</code> → <code>contiene(Ingrediente, carne)</code>: agregás un individuo a la relación."},
    {t:"p", x:"<b>9. No inversible cuando se pidió.</b> No es un error conceptual en sí, pero en el parcial es requisito explícito."},
    {t:"p", x:"<b>10. Repetir datos que se pueden inferir</b> (por ejemplo escribir <code>mortal(socrates)</code> si ya sale de una regla) o escribir lo que es falso."},
    {t:"tip", x:"Lista de errores frecuentes de la cátedra: <a href='http://wiki.uqbar.org/wiki/articles/errores-frecuentes-al-programar-en-logico.html' target='_blank'>wiki de Uqbar</a>."},
    {t:"mc", id:"m6-q1", q:"<code>noTieneHijos(P) :- persona(P), findall(H, padre(P, H), Hs), length(Hs, 0).</code> ¿Qué smell tiene?", o:["Ninguno","Contar para expresar una negación: debería ser <code>not(padre(P, _))</code>","No es inversible","Lazy predicate"], a:1, e:"\"No tiene hijos\" es p ∧ ¬q. La versión con not dice exactamente eso."},
    {t:"mc", id:"m6-q2", q:"<code>hijoUnico(P) :- padre(Pa, P), findall(H, padre(Pa, H), Hs), length(Hs, 1).</code> ¿Cuál es la versión conceptualmente mejor?", o:["La misma con list_to_set","<code>padre(Pa, P), not((padre(Pa, Otro), Otro \\= P))</code>","<code>padre(Pa, P), forall(padre(Pa, H), true)</code>","<code>padre(Pa, P), not(padre(Pa, _))</code>"], a:1, e:"Hijo único = su padre no tiene otro hijo distinto de él."},
    {t:"mc", id:"m6-q3", q:"¿Qué está mal en <code>precioFinal(P, F) :- F1 is P * 2, F is F1.</code>?", o:["Nada","Incógnita innecesaria: <code>F is P * 2</code> alcanza","No es inversible para P (y eso es el error principal)","Debería usar ="], a:1, e:"La variable intermedia no aporta nada. (Que no sea inversible para P es inevitable con aritmética.)"},
    {t:"mc", id:"m6-q4", q:"Tenés <code>esVegano(I) :- not(tieneCarne(I)), not(tieneHuevo(I)), not(tieneLeche(I)).</code> ¿Cómo lo mejorás?", o:["Usar findall","Parametrizar: <code>contiene(I, Elemento)</code> + <code>noVegano(carne).</code> etc., y <code>not((noVegano(E), contiene(I, E)))</code>","Agregar más predicados tieneX","Cambiar los not por forall de member"], a:1, e:"Agregar un individuo a la relación evita un predicado por cada caso y deja agregar elementos nuevos sin tocar reglas."},
    {t:"mc", id:"m6-q5", q:"¿Cuándo está bien usar <code>member</code> dentro de un <code>forall</code>?", o:["Nunca","Cuando el dominio que querés recorrer es una lista (por ejemplo, los sketches de un show)","Siempre que haya un findall antes","Sólo con listas de números"], a:1, e:"Si la lista viene dada (es un argumento), recorrerla con member está perfecto. Lo malo es armarla con findall sólo para recorrerla."},
    {t:"mc", id:"m6-q6", q:"Un compañero escribe <code>cumple(X) :- forall(mov(X, M), ok(M)).</code> ¿Qué le criticás primero?", o:["Que use forall","Expresividad: X, mov, ok y cumple no dicen nada del negocio (y además no genera X)","Que falta un findall","Nada"], a:1, e:"Sin el enunciado al lado, nadie entiende qué condición se verifica. Y si se pidió inversible, falta generar X."},
    {t:"exam", ref:"final25-1"},
    {t:"exam", ref:"final25-2"},
    {t:"exam", ref:"final25-3"}
  ]
},
{
  id: "m7", n: 7, titulo: "Explosión combinatoria y orden superior II",
  resumen: "Generar todas las combinaciones posibles, maplist, call y el patrón del máximo. Es el último punto de todos los parciales.",
  bloques: [
    {t:"p", x:"El último punto de casi todos los parciales es armar <b>todas las combinaciones posibles</b> que cumplen algo: shows, timelines, tours, tripulaciones, secuencias de acciones. En otros paradigmas es durísimo; en lógico sale casi gratis porque el motor prueba todas las ramas."},
    {t:"h", x:"El patrón: tomar o no tomar"},
    {t:"p", x:"Para cada elemento de una lista de candidatos, hay dos cláusulas recursivas: una lo <b>incluye</b> y otra lo <b>saltea</b>. Prolog explora ambas ramas."},
    {t:"code", c:String.raw`actividades(Plata, Posibles) :-
    findall(A, actividad(A), Todas),
    actividadesPosibles(Todas, Plata, Posibles).

actividadesPosibles([], _, []).
actividadesPosibles([A | As], Plata, [A | Posibles]) :-     % la hago
    costo(A, Costo),
    Plata >= Costo,
    Resto is Plata - Costo,
    actividadesPosibles(As, Resto, Posibles).
actividadesPosibles([_ | As], Plata, Posibles) :-           % no la hago
    actividadesPosibles(As, Plata, Posibles).`},
    {t:"p", x:"Esto genera <b>subconjuntos</b> respetando el orden de los candidatos (sin permutaciones). Otra forma muy usada en las soluciones de la cátedra es con <code>select/3</code>, que saca un elemento cualquiera de la lista; ésta genera también los distintos órdenes:"},
    {t:"code", c:String.raw`subconjunto(_, []).
subconjunto(Conjunto, [E | Resto]) :-
    select(E, Conjunto, Sobrantes),
    subconjunto(Sobrantes, Resto).`},
    {t:"tip", x:"Receta para el último punto: (1) armá la lista de <b>candidatos</b> con findall (y list_to_set si hay repetidos); (2) <b>generá</b> la combinación (subconjunto, permutation, recursión); (3) <b>filtrá</b> con las condiciones globales (total, cantidad, no vacía). Generar y después testear."},
    {t:"mc", id:"m7-q1", q:"En <code>actividadesPosibles</code>, ¿por qué la tercera cláusula no pregunta si alcanza la plata?", o:["Es un error","Porque representa \"no la hago\", sea porque no alcanza o porque no quiero","Porque ya se verificó en la segunda","Porque costo no es inversible"], a:1, e:"Saltear una actividad es siempre válido. Así salen todas las combinaciones, incluida la lista vacía (me quedo en casa)."},
    {t:"mc", id:"m7-q2", q:"Pedís \"todos los shows de duración menor a 30\". ¿Dónde va la condición de duración total?", o:["Antes de generar la lista","Después de generar cada combinación (o acumulando en la recursión)","Dentro del findall de candidatos","No hace falta"], a:1, e:"La duración total depende de la combinación entera, así que sólo se puede verificar una vez armada (o restando lo que queda, como la plata)."},
    {t:"h", x:"maplist/3"},
    {t:"p", x:"<code>maplist(Pred, Lista, Transformada)</code> es el <code>map</code> de Haskell: relaciona cada elemento con su transformación. El predicado recibe sus <b>últimos dos argumentos</b> de las listas, así que podés aplicarlo parcialmente:"},
    {t:"code", c:String.raw`?- maplist(duracion, [lutherapia, malPuntuado], Ds).
Ds = [15, 6].
?- maplist(plus(1), [5, 6, 7], R).      % plus(1, X, Y): Y = X + 1
R = [6, 7, 8].
?- maplist(succ, Orig, [2, 8, 3]).      % ¡también al revés!
Orig = [1, 7, 2].
?- maplist(between(1), [2, 3], L).      % explosión combinatoria
L = [1, 1] ; L = [1, 2] ; L = [1, 3] ; L = [2, 1] ; ...`},
    {t:"p", x:"<code>maplist/2</code> verifica que todos cumplan (<code>maplist(respuestaValida, L)</code>) y, a diferencia de forall, <b>puede generar</b>."},
    {t:"tip", x:"maplist es tan inversible como el predicado que le pasás: <code>maplist(abs, X, [4, 2])</code> da error porque abs no es inversible."},
    {t:"mc", id:"m7-q3", q:"¿Qué da <code>?- maplist(length, [[a], [b, c], []], L).</code>?", o:["L = [1, 2, 0]","L = 3","false","L = [[1], [2], [0]]"], a:0, e:"length/2 se aplica a cada sublista y el resultado va en la posición correspondiente."},
    {t:"h", x:"call/N: tus propios predicados de orden superior"},
    {t:"p", x:"<code>call(Pred, Arg1, Arg2...)</code> invoca un predicado recibido por parámetro, agregándole argumentos. Así se implementan maplist y filter:"},
    {t:"code", c:String.raw`miMaplist(_, [], []).
miMaplist(P, [X | Xs], [Y | Ys]) :-
    call(P, X, Y),
    miMaplist(P, Xs, Ys).

filtrar(Criterio, Lista, Filtrada) :-
    findall(X, (member(X, Lista), call(Criterio, X)), Filtrada).
% built-in equivalente: include(Criterio, Lista, Filtrada)`},
    {t:"p", x:"En bidones, si cada acción es un predicado <code>llenarChico(EstadoAnterior, EstadoNuevo)</code>, se puede escribir <code>call(Accion, Estado, NuevoEstado)</code>."},
    {t:"h", x:"El patrón del máximo (y del mínimo)"},
    {t:"p", x:"\"El mejor\" = es válido y <b>no existe otro válido mejor</b>:"},
    {t:"code", c:String.raw`mejorTour(Limite, Tour) :-
    tourValido(Tour, Limite, Paradas),
    not((tourValido(_, Limite, Otras), Otras > Paradas)).`},
    {t:"p", x:"Alternativa con listas: findall de los valores y <code>max_member/2</code>, si sólo necesitás el número."},
    {t:"mc", id:"m7-q4", q:"<code>masViejo(P) :- edad(P, E), not((edad(_, E2), E2 &gt; E)).</code> Si dos personas empatan con la edad máxima…", o:["No responde ninguna","Responde las dos","Responde sólo la primera","Error"], a:1, e:"Para cada una, no existe nadie con edad estrictamente mayor. Si querés sólo una, el enunciado tendría que decir cómo desempatar."},
    {t:"mc", id:"m7-q5", q:"¿Diferencia entre <code>subconjunto</code> con select y el de \"tomar o no tomar\"?", o:["Ninguna","El de select genera también los distintos órdenes ([a,b] y [b,a]); el otro respeta el orden original","El de select no genera la lista vacía","El de tomar o no tomar no termina"], a:1, e:"Para un timeline donde el orden no importa pero los tests aceptan cualquier orden, select sirve. Si querés cada conjunto una sola vez, usá tomar/no tomar."},
    {t:"h", x:"Efecto colateral: assert y retract"},
    {t:"p", x:"Existen <code>assert/1</code> y <code>retract/1</code>, que agregan o sacan cláusulas de la base en tiempo de ejecución. Rompen la idea de no tener efecto colateral; en la cursada sólo hay que saber que existen y por qué no los usamos en los parciales."},
    {t:"model", id:"m7-barco", titulo:"Modelado: tripulación pirata",
      enunciado:"Un pirata sólo quiere llevar cocineros, piratas bravos y piratas de más de 40 años. Definí <b>tripulacion/1</b> que genere todas las tripulaciones posibles (sin repetir integrantes) cuya ferocidad total sea <b>mayor a 10</b>: un cocinero aporta 2, un pirata bravo 5 y cualquier otro 0.",
      base:String.raw`cocinero(donato).
cocinero(pietro).
pirata(felipe, 27).
pirata(marcos, 39).
pirata(facundo, 45).
pirata(tomas, 20).
pirata(betina, 26).
pirata(gonzalo, 22).
bravo(tomas).
bravo(felipe).
bravo(marcos).
bravo(betina).`,
      prueba:"tripulacion(T).",
      solucion:String.raw`tripulacion(Tripulacion) :-
    findall(P, puedeSubir(P), ConRepetidos),
    list_to_set(ConRepetidos, Candidatos),
    elegir(Candidatos, Tripulacion),
    maplist(ferocidad, Tripulacion, Ferocidades),
    sum_list(Ferocidades, Total),
    Total > 10.

puedeSubir(P) :- cocinero(P).
puedeSubir(P) :- pirata(P, _), bravo(P).
puedeSubir(P) :- pirata(P, Edad), Edad > 40.

elegir([], []).
elegir([C | Cs], [C | Elegidos]) :- elegir(Cs, Elegidos).
elegir([_ | Cs], Elegidos) :- elegir(Cs, Elegidos).

ferocidad(P, 2) :- cocinero(P).
ferocidad(P, 5) :- pirata(P, _), bravo(P).
ferocidad(P, 0) :- pirata(P, _), not(bravo(P)).`,
      explicacion:"Candidatos con findall + list_to_set, combinaciones con tomar/no tomar, y la condición global al final con maplist + sum_list. Gonzalo nunca aparece. Ojo con la ferocidad: si no tuviera la cláusula del 0, facundo haría fallar el maplist."},
    {t:"tip", x:"Con esto ya podés hacer los últimos puntos de todos los parciales:"},
    {t:"exam", ref:"unen-2"},
    {t:"exam", ref:"unen-4"},
    {t:"exam", ref:"unen-6c"},
    {t:"exam", ref:"tuiderr-7"},
    {t:"exam", ref:"layton-6"},
    {t:"exam", ref:"layton-7"},
    {t:"exam", ref:"layton-8"},
    {t:"exam", ref:"bidones-3d"},
    {t:"exam", ref:"poke-3"}
  ]
}
];

window.MACHETE = String.raw`
<h3>Checklist de inversibilidad</h3>
<ul>
<li>¿La variable llega libre a un <code>not</code>, <code>forall</code>, <code>findall</code>, <code>is</code>, <code>&lt;</code>, <code>&gt;</code>, <code>\=</code>? → <b>generala antes</b>.</li>
<li>Generadores típicos: un hecho de la base (<code>persona(P)</code>), <code>distinct(X, pred(X, _))</code>, <code>between/3</code>, <code>member(X, ListaConocida)</code>.</li>
<li>findall nunca liga hacia afuera; forall nunca liga hacia afuera; not nunca liga.</li>
<li>member es inversible para el elemento, no para la lista. append sí es inversible.</li>
</ul>
<h3>Traducción del enunciado</h3>
<table>
<tr><td>"y" (ambas cosas)</td><td>coma</td></tr>
<tr><td>"o", "al menos una"</td><td>varias cláusulas</td></tr>
<tr><td>"todos", "cada"</td><td><code>forall(p(X), q(X))</code></td></tr>
<tr><td>"ninguno", "nunca", "no tiene"</td><td><code>not(...)</code></td></tr>
<tr><td>"el único"</td><td>cumple y <code>not((otro cumple, Otro \= X))</code></td></tr>
<tr><td>"cuántos", "total", "más de N"</td><td><code>findall</code> + <code>length</code> / <code>sum_list</code></td></tr>
<tr><td>"el mayor", "el mejor"</td><td><code>not((otro válido, Otro &gt; Este))</code> o <code>max_member</code></td></tr>
<tr><td>"sin repetir"</td><td><code>list_to_set</code> / <code>distinct</code> / <code>select</code></td></tr>
<tr><td>"todas las combinaciones", "armar"</td><td>candidatos + subconjunto/permutation + filtro</td></tr>
<tr><td>transformar cada elemento</td><td><code>maplist</code></td></tr>
<tr><td>"es de tipo X" con datos distintos</td><td>functores + predicado polimórfico</td></tr>
</table>
<h3>Sintaxis que se olvida</h3>
<ul>
<li>Menor o igual es <code>=&lt;</code>, no <code>&lt;=</code>.</li>
<li><code>=</code> unifica, <code>is</code> evalúa (la derecha ligada), <code>\=</code> no unifican.</li>
<li><code>not</code> de una conjunción: <code>not((a, b))</code>. En findall/forall, la consulta compuesta entre paréntesis.</li>
<li>Recursión: el <code>is</code> después de la llamada recursiva.</li>
<li>Cláusulas del mismo predicado, juntas.</li>
<li>Strings con comillas dobles; átomos en minúscula; variables en mayúscula.</li>
</ul>`;
