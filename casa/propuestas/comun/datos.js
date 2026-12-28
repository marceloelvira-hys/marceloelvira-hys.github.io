// Datos de las propuestas (Etapa 1). En la Etapa 2 pasan a /casa/nucleo/ como proyectos.json, ambientes.json y materiales.json.
// Agregar un proyecto = agregar una ficha en PROYECTOS. El origen de cada medida: 'medido' (lo midió Marce), 'plano' o 'foto' (estimado).
window.ESTADOS={idea:'Idea',opciones:'Opciones',elegido:'Elegido',obra:'En obra',listo:'Listo',pronto:'Próximamente'};
window.PROYECTOS=[
{id:'entrepiso',n:'Cuarto del entrepiso',amb:'Entrepiso',piso:'1P',tipo:'Cuartos',est:'opciones',ic:'bed',img:'entrepiso',f:'Dos recámaras chicas que se convierten en un cuarto completo.',nota:'La maqueta 3D ya existe; en la Etapa 3 pasa a esta página.'},
{id:'escritorio',n:'Escritorio de las chicas',amb:'Dormitorio de las chicas',piso:'1P',tipo:'Muebles',est:'opciones',ic:'desk',img:'chicas',f:'Un escritorio doble a medida, con lugar de guardado.',link:'/casa-escritorio/',nota:'El diseñador con versiones ya funciona en su página actual.'},
{id:'terraza',n:'Sombra en la terraza',amb:'Terraza',piso:'2P',tipo:'Exterior',est:'opciones',ic:'umbrella',img:'terraza',f:'Diez formas de tapar el sol sobre la pileta.',link:'/casa-terraza/',nota:'Las diez opciones ya se pueden ver en su página actual.'},
{id:'cocina',n:'Luces de la cocina',amb:'Cocina y comedor diario',piso:'PB',tipo:'Luces',est:'opciones',ic:'lamp-pendant',img:'cocina',f:'Dos colgantes iguales para la cocina y el comedor diario.',nota:'Todavía no tiene página propia: se arma en la Etapa 3 con la planilla de luces.'},
{id:'escalera',n:'Mueble de la escalera',amb:'Escalera al 2.º piso',piso:'1P',tipo:'Muebles',est:'obra',ic:'books',img:'escalera',f:'Una biblioteca de 0,96 × 2,14 m dentro del nicho.',link:'/casa-muebles/#escalera',nota:'Hoy está en la página de muebles, junto con el del SUM.'},
{id:'sum',n:'Mueble de TV del SUM',amb:'SUM',piso:'2P',tipo:'Muebles',est:'obra',ic:'television-simple',img:'sum',f:'2,88 metros de guardado, con tapa de madera y varillado hasta el techo.',link:'/casa-muebles/'},
{id:'luces-escalera',n:'Luces de las escaleras',amb:'Escaleras',piso:'1P',tipo:'Luces',est:'pronto',ic:'stairs',img:'luces-escalera',f:'Que se pueda subir de noche sin encender toda la casa.',
 med:[['Spots de techo','5','plano'],['Colgante del pasillo de arriba','1','plano'],['Colgante de la escalera nueva','1','plano'],['Colgante de la escalera de madera','1','plano']],
 hoy:'La planilla de luces prevé ocho luminarias entre las dos escaleras. Ninguna está elegida.',falta:['Elegir los spots','Definir los tres colgantes','Decidir si va luz baja en los escalones']},
{id:'luces-sum',n:'Luces del SUM',amb:'SUM',piso:'2P',tipo:'Luces',est:'pronto',ic:'lightbulb',img:'luces-sum',f:'Una línea de luz bajo el techo inclinado.',
 med:[['Largo del ambiente','4,06 m','plano'],['Ancho del ambiente','3,96 m','plano'],['Luces sobre la isla','3','plano'],['Colgante','1','plano']],
 hoy:'La idea es una caja de luz recta, en tramos de 2 m, con la luz hacia abajo.',falta:['Medir el techo inclinado','Elegir la línea LED','Ubicar las tres luces de la isla']},
{id:'garage',n:'Garage',amb:'Garage',piso:'PB',tipo:'Ambientes',est:'pronto',ic:'garage',img:'',f:'Un lugar para cada cosa, empezando por las bicis.',
 med:[['Ancho','2,50 m','plano']],hoy:'Hay un estante alto, un mueble de madera y una barra de dominadas. La luz actual puede quedar.',falta:['Medir largo y alto','Listar qué se guarda','Definir dónde van las bicis']},
{id:'comedor',n:'Muebles del comedor',amb:'Comedor',piso:'PB',tipo:'Muebles',est:'pronto',ic:'fork-knife',img:'comedor',f:'Muebles nuevos para el ambiente con más historia de la casa.',
 med:[['Ambiente','4,00 × 4,36 m','medido'],['Altura','3,30 m','medido'],['Boiserie','1,02 m','medido'],['Aparador actual','2,455 × 0,485 × 0,767 m','medido'],['Hogar','1,485 × 1,336 × 0,236 m','medido']],
 hoy:'Quedan la boiserie, la pinotea y el hogar de madera con azulejos rojos. El ambiente ya está medido.',falta:['Decidir qué muebles hacen falta','Definir si el aparador se queda','Elegir maderas que convivan con la boiserie']}
];
window.P=id=>PROYECTOS.find(p=>p.id===id);
window.SUMDET={
 bajada:'El diseño está decidido y los cuerpos ya están armados. Faltan los frentes, los cajones y la tapa.',
 partes:[
  ['Cajonera izquierda','0,81 m','Tres cajones'],['Puertas centrales','3 × 0,54 m','Tres puertas batientes'],['Cajonera derecha','0,39 m','Tres cajones, contra la columna'],
  ['Tapa','2,88 m','Color madera, tono a confirmar'],['Estante flotante','1,30 m','La altura final depende de la TV'],['Varillado','1,00 m','Madera, del piso al techo']],
 med:[['Largo','2,88 m'],['Alto','0,80 m'],['Profundidad','0,59 / 0,45 / 0,19 m'],['Estante','1,30 m']],
 ops:[['Varillado de madera','Elegido',1],['Varillado blanco','Descartado',0],['Sin varillado','Descartado',0]],
 falta:['Tono de la tapa','Tamaño de la TV','Color y separación del varillado','Carpintero nuevo'],
 fotos:[['sum-e21','Cuerpos armados, sin frentes ni tapa'],['sum-e34','Desde el costado'],['sum-e25','Extremo derecho']],
 pdf:'/casa-muebles/muebles-sum-y-escalera.pdf',sec:'Mueble TV SUM'};
// uso: proyectos donde está · e: existe en la casa / elegido / a confirmar / a prueba
window.MATERIALES=[
{id:'melamina',n:'Melamina blanca',g:'Placas',e:'Elegido',uso:['sum','escalera']},
{id:'roble',n:'Madera clara',g:'Maderas',e:'A confirmar',uso:['sum','escalera']},
{id:'varillado',n:'Varillado de madera',g:'Maderas',e:'Elegido',uso:['sum']},
{id:'pinotea-miel',n:'Pinotea miel',g:'Maderas',e:'En la casa',uso:['entrepiso','escritorio']},
{id:'pinotea-oscura',n:'Pinotea oscura',g:'Maderas',e:'En la casa',uso:['comedor']},
{id:'gris-madera',n:'Símil madera gris',g:'Pisos',e:'En la casa',uso:['sum','luces-sum','escalera']},
{id:'damero',n:'Damero',g:'Pisos',e:'En la casa',uso:['cocina']},
{id:'calcareo',n:'Calcáreo de corazones',g:'Pisos',e:'En la casa',uso:[]},
{id:'granito',n:'Granito negro',g:'Piedras',e:'En la casa',uso:['cocina']},
{id:'azulejo',n:'Azulejo rojo del hogar',g:'Piedras',e:'En la casa',uso:['comedor']},
{id:'hierro',n:'Hierro negro',g:'Herrajes',e:'En la casa',uso:['escalera','terraza']},
{id:'opal',n:'Opal estriado',g:'Luces',e:'A confirmar',uso:['cocina']},
{id:'aqua',n:'Verde agua',g:'Colores',e:'En la casa',uso:['escritorio']},
{id:'violeta',n:'Violeta del sillón',g:'Telas',e:'En la casa',uso:['escritorio']}];
window.M=id=>MATERIALES.find(m=>m.id===id);
window.TAPAS=['roble','pinotea-miel','gris-madera','melamina'];
window.FRENTES=['melamina','aqua','violeta','gris-madera'];
// Un solo dato para la pared del escritorio: lo leen las dos páginas.
window.COTAS=[['Pared del escritorio','1,92 m','medido'],['Contramarco de la puerta','0,13 m','foto'],['Largo útil para el mueble','1,79 m','cuenta']];
window.ORIGEN={medido:'Lo midió Marce',plano:'Sale del plano',foto:'Estimado por foto, falta medir',cuenta:'1,92 − 0,13'};
window.VERSEJ=[
 {n:'Tapa clara',q:'Marce',p:'sum',top:'roble',fr:'melamina',f:'Ejemplo'},
 {n:'Como el piso de abajo',q:'Euge',p:'sum',top:'pinotea-miel',fr:'melamina',f:'Ejemplo'},
 {n:'Con frentes verde agua',q:'Euge',p:'sum',top:'roble',fr:'aqua',f:'Ejemplo'}];
window.VARS={
 a:{n:'La Banderola',t:'Revista',i:'sum'},b:{n:'Doble Damero',t:'Showroom',i:'cocina'},c:{n:'Zaguán Abierto',t:'La casa como menú',i:'escalera'},d:{n:'Taller Bovedilla',t:'Estudio de autor',i:'chicas'}};
window.PANT={portada:'Portada',proyecto:'Proyecto',pronto:'Próximamente',materiales:'Materiales y versiones'};
