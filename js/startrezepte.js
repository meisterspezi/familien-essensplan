// Startbestand: einfache Rezepte für vier Portionen (zwei Erwachsene, zwei Kinder).
// Neue Einträge bietet die App unter „Rezepte“ zum Übernehmen an. Kennungen nie ändern, sonst entstehen Doppelte.
// Mengen und Zeiten sind Schätzwerte und noch nicht probegekocht.
// Zutat: [Name, Menge, Einheit, Abteilung]
const O = 'Obst & Gemüse', B = 'Brot & Backwaren', F = 'Fleisch & Wurst', I = 'Fisch', K = 'Kühlregal & Eier', T = 'Trockenwaren & Gläser', E = 'Tiefkühl';
const WALNUSS = 'Walnüsse für das jüngere Kind mahlen oder sehr fein hacken, an ganzen Nüssen können kleine Kinder sich verschlucken.';

const r = (name, arten, warm, aktiv, gesamt, zutaten, schritte, kinder = '') => ({
  name, arten, warm, aktiv, gesamt, portionen: 4, schritte, kinder, sterne: {}, archiviert: false,
  zutaten: zutaten.map(([n, menge, einheit, abteilung]) => ({ name: n, menge, einheit, abteilung })),
});
const f = ['fruehstueck'], m = ['mittag'], a = ['abend'], ma = ['mittag', 'abend'];

export const STARTREZEPTE = {
  'haferbrei-apfel': r('Haferbrei mit Apfel', f, true, 10, 10, [
    ['Haferflocken', 200, 'g', T], ['Milch', 800, 'ml', K], ['Äpfel', 2, 'Stück', O], ['Zimt', null, '', T]],
    ['Haferflocken und Milch unter Rühren aufkochen und 3 Minuten bei kleiner Hitze quellen lassen.', 'Äpfel waschen, mit Schale grob raspeln und unterrühren.', 'Mit etwas Zimt bestreuen.'],
    'Vor dem Essen kurz abkühlen lassen.'),
  'haferbrei-banane': r('Haferbrei mit Banane', f, true, 10, 10, [
    ['Haferflocken', 200, 'g', T], ['Milch', 800, 'ml', K], ['Bananen', 2, 'Stück', O]],
    ['Haferflocken und Milch unter Rühren aufkochen und 3 Minuten bei kleiner Hitze quellen lassen.', 'Eine Banane zerdrücken und unterrühren, sie süßt den Brei. Die andere in Scheiben darauflegen.'],
    'Vor dem Essen kurz abkühlen lassen.'),
  'brot-quark-marmelade': r('Vollkornbrot mit Quark und Marmelade', f, false, 5, 5, [
    ['Vollkornbrot', 300, 'g', B], ['Magerquark', 250, 'g', K], ['Marmelade', 80, 'g', T], ['Äpfel', 2, 'Stück', O]],
    ['Brot mit Quark bestreichen und einen Klecks Marmelade daraufgeben.', 'Äpfel in Spalten schneiden und dazu essen.'], 'Marmelade dünn streichen, der Quark macht schon cremig.'),
  'muesli-banane-walnuss': r('Müsli mit Joghurt, Banane und Walnüssen', f, false, 5, 5, [
    ['Haferflocken', 200, 'g', T], ['Naturjoghurt', 600, 'g', K], ['Bananen', 2, 'Stück', O], ['Walnüsse', 60, 'g', T]],
    ['Haferflocken mit Joghurt verrühren.', 'Bananen in Scheiben schneiden, Walnüsse hacken und beides darübergeben.'], WALNUSS),
  'brot-kaese-paprika': r('Vollkornbrot mit Käse und Paprika', f, false, 5, 5, [
    ['Vollkornbrot', 300, 'g', B], ['Käse in Scheiben', 120, 'g', K], ['Paprika', 2, 'Stück', O], ['Butter', 30, 'g', K]],
    ['Brot dünn mit Butter bestreichen und mit Käse belegen.', 'Paprika in Streifen schneiden und dazu essen.']),
  'broetchen-ei-kaese': r('Vollkornbrötchen mit Ei und Käse', f, false, 10, 15, [
    ['Vollkornbrötchen', 6, 'Stück', B], ['Eier', 4, 'Stück', K], ['Käse in Scheiben', 100, 'g', K], ['Gurken', 0.5, 'Stück', O], ['Butter', 30, 'g', K]],
    ['Eier 9 bis 10 Minuten hart kochen, kalt abschrecken und schälen.', 'Brötchen aufschneiden, mit Butter bestreichen und mit Käse oder Eischeiben belegen.', 'Gurke in Scheiben dazu reichen.']),
  'joghurt-apfel-hafer': r('Joghurt mit Apfel, Haferflocken und Walnüssen', f, false, 10, 10, [
    ['Naturjoghurt', 600, 'g', K], ['Äpfel', 2, 'Stück', O], ['Haferflocken', 120, 'g', T], ['Walnüsse', 60, 'g', T]],
    ['Äpfel waschen und mit Schale raspeln.', 'Mit Joghurt und Haferflocken mischen und 5 Minuten ziehen lassen.', 'Walnüsse hacken und darüberstreuen.'], WALNUSS),

  'spaghetti-bolognese': r('Spaghetti Bolognese mit viel Gemüse', m, true, 20, 40, [
    ['Spaghetti', 350, 'g', T], ['Rinderhackfleisch', 400, 'g', F], ['Zwiebeln', 1, 'Stück', O], ['Knoblauchzehen', 1, 'Stück', O], ['Möhren', 200, 'g', O], ['Zucchini', 200, 'g', O],
    ['Stückige Tomaten', 2, 'Dose', T], ['Tomatenmark', 2, 'EL', T], ['Öl', 2, 'EL', T], ['Oregano', 1, 'TL', T], ['Parmesan, gerieben', 50, 'g', K], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Zwiebel und Knoblauch fein würfeln. Möhren und Zucchini grob raspeln.', 'Öl in einem großen Topf erhitzen. Hackfleisch darin etwa 5 Minuten krümelig braten, bis es nirgends mehr rosa ist.', 'Zwiebel, Knoblauch, Möhren und Zucchini zugeben und 5 Minuten mitbraten. Tomatenmark kurz unterrühren.', 'Tomaten und Oregano zugeben. Bei kleiner Hitze 20 Minuten köcheln lassen, dann mit Salz und Pfeffer abschmecken.', 'Inzwischen die Spaghetti nach Packungsangabe in Salzwasser kochen. Mit Soße und Parmesan servieren.'],
    'Spaghetti für das jüngere Kind klein schneiden. Wer keine Gemüsestücke mag, bekommt die Soße kurz püriert.'),
  'ofenkartoffeln-kraeuterquark': r('Ofenkartoffeln mit Kräuterquark', m, true, 15, 55, [
    ['Kartoffeln, festkochend', 1200, 'g', O], ['Öl', 3, 'EL', T], ['Paprikapulver', 1, 'TL', T], ['Magerquark', 500, 'g', K], ['Naturjoghurt', 150, 'g', K], ['Schnittlauch', 1, 'Bund', O], ['Gurken', 1, 'Stück', O], ['Paprika', 1, 'Stück', O], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Backofen auf 200 °C Ober-/Unterhitze vorheizen. Kartoffeln gründlich waschen und mit Schale in Spalten schneiden.', 'Kartoffeln mit Öl, Paprikapulver und Salz mischen. Nebeneinander auf ein Blech mit Backpapier legen.', '35 bis 40 Minuten backen, nach der Hälfte wenden. Sie sind fertig, wenn eine Gabel leicht hineingleitet.', 'Quark und Joghurt glatt rühren. Schnittlauch in Röllchen schneiden, unterheben und mit Salz und Pfeffer würzen.', 'Gurke und Paprika in Streifen schneiden und dazu reichen.'],
    'Einen Teil des Quarks ohne Schnittlauch lassen. Gurke und Paprika für das jüngere Kind in dünne Streifen schneiden.'),
  'haehnchen-reis-pfanne': r('Hähnchen-Reis-Pfanne', m, true, 25, 30, [
    ['Reis', 250, 'g', T], ['Hähnchenbrustfilet', 400, 'g', F], ['Zwiebeln', 1, 'Stück', O], ['Paprika', 1, 'Stück', O], ['Möhren', 200, 'g', O], ['Erbsen, tiefgekühlt', 200, 'g', E], ['Gemüsebrühe', 200, 'ml', T], ['Frischkäse', 100, 'g', K], ['Öl', 2, 'EL', T], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Reis nach Packungsangabe kochen.', 'Zwiebel und Paprika würfeln, Möhren in dünne Scheiben schneiden. Danach das Hähnchen auf einem eigenen Brett in mundgerechte Stücke schneiden.', '1 EL Öl in einer großen Pfanne erhitzen. Hähnchen 6 bis 8 Minuten rundum braten, bis es innen ganz weiß ist. Herausnehmen.', 'Restliches Öl in die Pfanne geben. Zwiebel, Paprika und Möhren 5 Minuten braten. Mit der Brühe ablöschen und zugedeckt 5 Minuten garen.', 'Erbsen und Frischkäse einrühren und 3 Minuten köcheln lassen. Hähnchen und Reis unterheben, heiß werden lassen und abschmecken.'],
    'Das Hähnchen für das jüngere Kind besonders klein schneiden. Mögen die Kinder nichts Gemischtes, alles getrennt auf den Teller geben.'),
  'moehren-linsen-suppe': r('Möhren-Linsen-Suppe mit Brot', ma, true, 15, 35, [
    ['Rote Linsen', 250, 'g', T], ['Möhren', 500, 'g', O], ['Kartoffeln, festkochend', 300, 'g', O], ['Zwiebeln', 1, 'Stück', O], ['Knoblauchzehen', 1, 'Stück', O], ['Öl', 1, 'EL', T], ['Tomatenmark', 1, 'EL', T], ['Gemüsebrühe', 1300, 'ml', T], ['Zitronensaft', 1, 'EL', T], ['Naturjoghurt', 80, 'g', K], ['Vollkornbrot', 200, 'g', B], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Möhren, Kartoffeln, Zwiebel und Knoblauch schälen und klein würfeln. Linsen in einem Sieb abspülen.', 'Öl in einem großen Topf erhitzen. Zwiebel und Knoblauch 3 Minuten anschwitzen, dann das Tomatenmark kurz mitrösten.', 'Möhren, Kartoffeln, Linsen und Brühe zugeben. Aufkochen und zugedeckt bei kleiner Hitze 20 Minuten kochen, bis alles weich ist.', 'Suppe pürieren. Ist sie zu dick, etwas Wasser zugeben. Mit Zitronensaft, Salz und Pfeffer abschmecken.', 'Auf jeden Teller 1 EL Joghurt geben und das Brot dazu reichen.'],
    'Die Suppe vor dem Servieren gut abkühlen lassen, sie bleibt lange heiß.'),
  'ofenfisch-pueree-brokkoli': r('Ofenfisch mit Kartoffelpüree und Brokkoli', m, true, 25, 45, [
    ['Seelachsfilet ohne Gräten, tiefgekühlt', 600, 'g', I], ['Kartoffeln, mehligkochend', 1000, 'g', O], ['Brokkoli', 500, 'g', O], ['Milch', 200, 'ml', K], ['Butter', 30, 'g', K], ['Öl', 1, 'EL', T], ['Zitronensaft', 1, 'EL', T], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Am Vorabend: Fisch in einer abgedeckten Schüssel im Kühlschrank auftauen lassen.', 'Backofen auf 180 °C Ober-/Unterhitze vorheizen. Kartoffeln schälen, in Stücke schneiden und in Salzwasser etwa 20 Minuten weich kochen.', 'Auftauwasser wegschütten und den Fisch trocken tupfen. In eine Auflaufform legen, mit Öl und Zitronensaft beträufeln, salzen und pfeffern.', 'Fisch 15 bis 20 Minuten backen, bis er sich mit der Gabel leicht zerteilen lässt und innen nicht mehr glasig ist.', 'Brokkoli in Röschen teilen und in wenig Salzwasser zugedeckt 6 bis 8 Minuten garen.', 'Milch und Butter erwärmen. Kartoffeln abgießen, zerstampfen und die Milch unterrühren. Mit Salz abschmecken.'],
    'Den Fisch auf dem Teller zerteilen und auf Gräten prüfen, auch wenn „ohne Gräten“ auf der Packung steht.'),
  'pfannkuchen': r('Pfannkuchen mit Käse oder Apfelmus', m, true, 40, 40, [
    ['Weizenmehl', 150, 'g', T], ['Vollkornmehl', 150, 'g', T], ['Eier', 4, 'Stück', K], ['Milch', 500, 'ml', K], ['Öl', 3, 'EL', T], ['Käse, gerieben', 150, 'g', K], ['Apfelmus ohne Zuckerzusatz', 350, 'g', T], ['Möhren', 300, 'g', O], ['Äpfel', 1, 'Stück', O], ['Zitronensaft', 1, 'EL', T], ['Salz', null, '', T]],
    ['Beide Mehlsorten mit Salz und Milch glatt rühren, dann die Eier unterrühren. Teig 10 Minuten stehen lassen.', 'Möhren und Apfel schälen und grob raspeln. Mit Zitronensaft und 1 TL Öl zu einem Salat mischen.', 'Etwas Öl in einer beschichteten Pfanne erhitzen. Eine Kelle Teig dünn verteilen und bei mittlerer Hitze etwa 2 Minuten backen, dann wenden.', 'Für herzhafte Pfannkuchen sofort nach dem Wenden Käse daraufstreuen. Nach 1 bis 2 Minuten zusammenklappen.', 'Die übrigen Pfannkuchen ohne Käse fertig backen und mit Apfelmus servieren. Den Salat dazu reichen.'],
    'Teig rühren und Apfelmus verstreichen können beide selbst.'),
  'gemuesepizza': r('Gemüsepizza vom Blech', ma, true, 30, 100, [
    ['Weizenmehl', 400, 'g', T], ['Trockenhefe', 1, 'Päckchen', T], ['Öl', 2, 'EL', T], ['Stückige Tomaten', 1, 'Dose', T], ['Tomatenmark', 1, 'EL', T], ['Oregano', 1, 'TL', T], ['Zucchini', 200, 'g', O], ['Paprika', 1, 'Stück', O], ['Champignons', 150, 'g', O], ['Käse, gerieben', 200, 'g', K], ['Salz', null, '', T]],
    ['Mehl, Hefe und 1 TL Salz mischen. 240 ml lauwarmes Wasser und Öl zugeben und 5 bis 8 Minuten zu einem glatten Teig kneten. Abgedeckt an einem warmen Ort 45 Minuten gehen lassen.', 'Tomaten in einem Sieb abtropfen lassen. Mit Tomatenmark, Oregano und etwas Salz verrühren.', 'Zucchini, Paprika und Champignons in dünne Scheiben oder Streifen schneiden.', 'Backofen auf 220 °C Ober-/Unterhitze vorheizen. Teig auf Backpapier in Blechgröße ausrollen und auf das Blech ziehen.', 'Mit Soße bestreichen, mit Gemüse belegen und mit Käse bestreuen. 18 bis 22 Minuten backen, bis der Rand goldbraun ist.'],
    'Jedes Kind belegt seine eigene Ecke.'),
  'linsen-bolognese': r('Vollkornnudeln mit Linsen-Bolognese', m, true, 15, 35, [
    ['Vollkornnudeln', 350, 'g', T], ['Rote Linsen', 200, 'g', T], ['Zwiebeln', 1, 'Stück', O], ['Möhren', 200, 'g', O], ['Passierte Tomaten', 700, 'g', T], ['Tomatenmark', 2, 'EL', T], ['Gemüsebrühe', 300, 'ml', T], ['Oregano', 1, 'TL', T], ['Öl', 2, 'EL', T], ['Käse, gerieben', 60, 'g', K], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Zwiebel fein würfeln, Möhren raspeln. Linsen in einem Sieb abspülen.', 'Zwiebel und Möhren im Öl 5 Minuten anbraten, Tomatenmark kurz mitrösten.', 'Linsen, passierte Tomaten, Brühe und Oregano zugeben. 15 bis 20 Minuten köcheln lassen, bis die Linsen weich sind. Öfter umrühren, sie setzen leicht an.', 'Nudeln nach Packungsangabe kochen. Soße abschmecken und mit Käse servieren.']),
  'ofengemuese-kraeuterquark': r('Ofengemüse mit Kartoffeln und Kräuterquark', m, true, 20, 55, [
    ['Kartoffeln, festkochend', 1000, 'g', O], ['Möhren', 400, 'g', O], ['Paprika', 2, 'Stück', O], ['Zwiebeln', 2, 'Stück', O], ['Öl', 3, 'EL', T], ['Magerquark', 500, 'g', K], ['Milch', 50, 'ml', K], ['Schnittlauch', 1, 'Bund', O], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Backofen auf 200 °C Ober-/Unterhitze vorheizen.', 'Kartoffeln waschen und klein würfeln, Möhren in dünne Stifte schneiden. Mit 2 EL Öl und Salz auf einem Blech mischen und 20 Minuten backen.', 'Paprika und Zwiebeln in Stücke schneiden, mit dem restlichen Öl zugeben, wenden und weitere 15 bis 20 Minuten backen.', 'Quark mit Milch und Schnittlauch verrühren und würzen.'],
    'Einen Teil des Quarks ohne Schnittlauch lassen.'),
  'haehnchen-brokkoli-reis': r('Hähnchenpfanne mit Brokkoli und Reis', m, true, 25, 30, [
    ['Reis', 250, 'g', T], ['Hähnchenbrustfilet', 400, 'g', F], ['Brokkoli', 500, 'g', O], ['Möhren', 200, 'g', O], ['Zwiebeln', 1, 'Stück', O], ['Gemüsebrühe', 200, 'ml', T], ['Frischkäse', 100, 'g', K], ['Öl', 2, 'EL', T], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Reis nach Packungsangabe kochen.', 'Brokkoli in kleine Röschen teilen, Möhren in dünne Scheiben schneiden, Zwiebel würfeln. Danach das Hähnchen auf einem eigenen Brett klein schneiden.', 'Hähnchen in 1 EL Öl 6 bis 8 Minuten braten, bis es innen ganz weiß ist. Herausnehmen.', 'Gemüse im restlichen Öl 3 Minuten braten, Brühe zugeben und zugedeckt 6 bis 8 Minuten garen.', 'Frischkäse einrühren, Hähnchen zugeben, heiß werden lassen und abschmecken. Mit Reis servieren.']),
  'kartoffelsuppe': r('Kartoffelsuppe mit Lauch und Karotten', ma, true, 20, 45, [
    ['Kartoffeln, mehligkochend', 800, 'g', O], ['Möhren', 300, 'g', O], ['Lauch', 1, 'Stück', O], ['Zwiebeln', 1, 'Stück', O], ['Gemüsebrühe', 1200, 'ml', T], ['Milch', 100, 'ml', K], ['Öl', 1, 'EL', T], ['Vollkornbrot', 200, 'g', B], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Kartoffeln und Möhren schälen und würfeln. Lauch längs halbieren, gründlich waschen und in Ringe schneiden. Zwiebel würfeln.', 'Zwiebel und Lauch im Öl 5 Minuten anschwitzen.', 'Kartoffeln, Möhren und Brühe zugeben und zugedeckt 20 Minuten kochen.', 'Etwa die Hälfte pürieren, Milch einrühren und abschmecken. Mit Brot servieren.'], 'Gut abkühlen lassen. Ganz püriert mögen sie viele Kinder lieber.'),
  'lachs-kartoffeln-spinat': r('Lachs aus dem Ofen mit Kartoffeln und Spinat', m, true, 20, 40, [
    ['Lachsfilet', 500, 'g', I], ['Kartoffeln, festkochend', 1000, 'g', O], ['Spinat, tiefgekühlt', 600, 'g', E], ['Zwiebeln', 1, 'Stück', O], ['Milch', 50, 'ml', K], ['Öl', 2, 'EL', T], ['Zitronensaft', 1, 'EL', T], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Kartoffeln schälen und in Salzwasser etwa 20 Minuten kochen. Backofen auf 180 °C Ober-/Unterhitze vorheizen.', 'Lachs trocken tupfen, in eine Form legen, mit 1 EL Öl und Zitronensaft beträufeln und salzen. 15 bis 20 Minuten backen, bis er innen nicht mehr glasig ist.', 'Zwiebel würfeln und im restlichen Öl anschwitzen. Spinat zugeben, zugedeckt auftauen und heiß werden lassen. Milch einrühren und würzen.'],
    'Den Fisch auf dem Teller zerteilen und auf Gräten prüfen.'),
  'rindergulasch': r('Rindergulasch mit Paprika und Vollkornnudeln', m, true, 30, 135, [
    ['Rindergulasch', 500, 'g', F], ['Vollkornnudeln', 350, 'g', T], ['Paprika', 3, 'Stück', O], ['Zwiebeln', 2, 'Stück', O], ['Passierte Tomaten', 400, 'g', T], ['Tomatenmark', 2, 'EL', T], ['Paprikapulver', 1, 'EL', T], ['Gemüsebrühe', 400, 'ml', T], ['Lorbeerblätter', 1, 'Stück', T], ['Öl', 2, 'EL', T], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Fleisch trocken tupfen und in zwei Portionen im heißen Öl kräftig anbraten. Herausnehmen.', 'Zwiebeln würfeln und im selben Topf 5 Minuten braten. Tomatenmark und Paprikapulver kurz unterrühren, mit der Brühe ablöschen.', 'Fleisch, passierte Tomaten und Lorbeerblatt zugeben. Zugedeckt bei kleiner Hitze 75 Minuten schmoren.', 'Paprika in Stücke schneiden, zugeben und weitere 20 bis 30 Minuten schmoren, bis das Fleisch zart ist.', 'Nudeln kochen. Lorbeerblatt herausnehmen und das Gulasch abschmecken.'],
    'Fleisch für das jüngere Kind klein zupfen.'),

  'brotzeit-kaese-gurke': r('Brotzeit mit Käse und Gurke', a, false, 10, 10, [
    ['Vollkornbrot', 400, 'g', B], ['Käse in Scheiben', 150, 'g', K], ['Gurken', 1, 'Stück', O], ['Butter', 30, 'g', K]],
    ['Brot, Butter und Käse auf den Tisch stellen.', 'Gurke in Scheiben oder Stifte schneiden.']),
  'brotzeit-hummus': r('Brotzeit mit Hummus und Karotten', a, false, 15, 15, [
    ['Vollkornbrot', 400, 'g', B], ['Kichererbsen', 1, 'Dose', T], ['Sesammus', 2, 'EL', T], ['Zitronensaft', 2, 'EL', T], ['Öl', 2, 'EL', T], ['Möhren', 300, 'g', O], ['Salz', null, '', T]],
    ['Kichererbsen abgießen und abspülen. Mit Sesammus, Zitronensaft, Öl, etwas Salz und 3 bis 4 EL Wasser cremig pürieren.', 'Möhren schälen und in Stifte schneiden. Mit Hummus und Brot servieren.'],
    'Für das jüngere Kind die Möhren raspeln oder in sehr dünne Stifte schneiden, an harten Stücken können kleine Kinder sich verschlucken.'),
  'tomatensuppe': r('Tomatensuppe mit Brot', a, true, 10, 25, [
    ['Passierte Tomaten', 700, 'g', T], ['Zwiebeln', 1, 'Stück', O], ['Möhren', 100, 'g', O], ['Gemüsebrühe', 400, 'ml', T], ['Milch', 100, 'ml', K], ['Öl', 1, 'EL', T], ['Vollkornbrot', 300, 'g', B], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Zwiebel und Möhre klein würfeln und im Öl 5 Minuten anschwitzen.', 'Passierte Tomaten und Brühe zugeben und 15 Minuten köcheln lassen.', 'Pürieren, Milch einrühren und abschmecken. Danach nicht mehr kochen lassen. Mit Brot servieren.'], 'Die Möhre süßt die Suppe, Zucker ist nicht nötig.'),
  'nudelsalat': r('Nudelsalat mit Tomaten, Gurke und Mozzarella', a, false, 15, 25, [
    ['Vollkornnudeln', 300, 'g', T], ['Cocktailtomaten', 250, 'g', O], ['Gurken', 1, 'Stück', O], ['Mozzarella', 250, 'g', K], ['Öl', 3, 'EL', T], ['Essig', 2, 'EL', T], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Nudeln nach Packungsangabe kochen und kalt abspülen.', 'Tomaten vierteln, Gurke und Mozzarella würfeln.', 'Alles mit Öl, Essig, Salz und Pfeffer mischen.'], 'Tomaten für das jüngere Kind immer vierteln, ganze sind zum Verschlucken gefährlich.'),
  'gemuese-omelett': r('Gemüse-Omelett mit Brot', a, true, 20, 20, [
    ['Eier', 6, 'Stück', K], ['Milch', 50, 'ml', K], ['Paprika', 1, 'Stück', O], ['Champignons', 100, 'g', O], ['Käse, gerieben', 50, 'g', K], ['Öl', 1, 'EL', T], ['Vollkornbrot', 300, 'g', B], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Paprika und Champignons klein schneiden und im Öl 5 Minuten braten.', 'Eier mit Milch, Salz und Pfeffer verquirlen und darübergießen.', 'Käse darüberstreuen und zugedeckt bei kleiner Hitze 8 bis 10 Minuten stocken lassen, bis das Ei durch und durch fest ist. Mit Brot servieren.']),

  // Zweite Lieferung
  'haferbrei-beeren': r('Haferbrei mit warmen Beeren', f, true, 10, 10, [
    ['Haferflocken', 200, 'g', T], ['Milch', 800, 'ml', K], ['Beeren, tiefgekühlt', 250, 'g', E]],
    ['Beeren in einem kleinen Topf aufkochen und 2 bis 3 Minuten sprudelnd kochen lassen.', 'Haferflocken und Milch unter Rühren aufkochen und 3 Minuten bei kleiner Hitze quellen lassen.', 'Brei auf Schüsseln verteilen und die Beeren daraufgeben.'],
    'Vor dem Essen gut abkühlen lassen. Tiefgekühlte Beeren immer durchkochen, sie können Keime enthalten.'),
  'ruehrei-brot-tomaten': r('Rührei mit Vollkornbrot und Tomaten', f, true, 15, 15, [
    ['Eier', 6, 'Stück', K], ['Milch', 50, 'ml', K], ['Butter', 20, 'g', K], ['Vollkornbrot', 300, 'g', B], ['Tomaten', 3, 'Stück', O], ['Salz', null, '', T]],
    ['Eier mit Milch und einer Prise Salz verquirlen.', 'Butter in einer Pfanne schmelzen. Eier hineingeben und bei mittlerer Hitze langsam zusammenschieben, bis nichts mehr flüssig ist.', 'Tomaten in Spalten schneiden und mit dem Brot dazu reichen.']),
  'bananen-hafer-pfannkuchen': r('Kleine Bananen-Hafer-Pfannkuchen', f, true, 25, 25, [
    ['Bananen', 3, 'Stück', O], ['Eier', 4, 'Stück', K], ['Haferflocken', 150, 'g', T], ['Milch', 100, 'ml', K], ['Öl', 2, 'EL', T], ['Naturjoghurt', 200, 'g', K]],
    ['Bananen, Eier, Haferflocken und Milch pürieren. 5 Minuten quellen lassen.', 'Etwas Öl in einer beschichteten Pfanne erhitzen. Je Pfannkuchen 2 EL Teig hineingeben und bei mittlerer Hitze 2 Minuten je Seite backen.', 'Mit Joghurt servieren.'],
    'Reife Bananen süßen genug, Zucker ist nicht nötig.'),
  'quark-obst-hafer': r('Quark mit Obst und Haferflocken', f, false, 10, 10, [
    ['Magerquark', 500, 'g', K], ['Milch', 100, 'ml', K], ['Bananen', 2, 'Stück', O], ['Äpfel', 1, 'Stück', O], ['Haferflocken', 120, 'g', T], ['Honig', 1, 'EL', T]],
    ['Quark mit Milch und Honig cremig rühren.', 'Bananen in Scheiben schneiden, Apfel waschen und raspeln.', 'Obst und Haferflocken auf den Quark geben.']),
  'brot-frischkaese-gurke': r('Vollkornbrot mit Frischkäse und Gurke', f, false, 5, 5, [
    ['Vollkornbrot', 300, 'g', B], ['Frischkäse', 150, 'g', K], ['Gurken', 1, 'Stück', O], ['Äpfel', 2, 'Stück', O]],
    ['Brot mit Frischkäse bestreichen und mit Gurkenscheiben belegen.', 'Äpfel in dünne Spalten schneiden und dazu essen.']),

  'chili-ohne-fleisch': r('Mildes Chili mit Bohnen, Mais und Reis', m, true, 20, 40, [
    ['Reis', 250, 'g', T], ['Kidneybohnen', 2, 'Dose', T], ['Mais', 1, 'Dose', T], ['Stückige Tomaten', 2, 'Dose', T], ['Paprika', 2, 'Stück', O], ['Möhren', 200, 'g', O], ['Zwiebeln', 1, 'Stück', O], ['Tomatenmark', 2, 'EL', T], ['Paprikapulver', 2, 'TL', T], ['Naturjoghurt', 150, 'g', K], ['Öl', 2, 'EL', T], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Zwiebel und Paprika würfeln, Möhren raspeln. Bohnen und Mais abgießen und abspülen.', 'Zwiebel, Paprika und Möhren im Öl 5 Minuten braten. Tomatenmark und Paprikapulver kurz unterrühren.', 'Tomaten zugeben und 15 Minuten köcheln lassen. Bohnen und Mais zugeben und weitere 5 Minuten kochen.', 'Inzwischen den Reis nach Packungsangabe kochen.', 'Chili abschmecken und mit Reis und einem Klecks Joghurt servieren.'],
    'Ohne Schärfe kochen. Die Erwachsenen würzen am Tisch nach.'),
  'nudelauflauf-brokkoli': r('Nudelauflauf mit Brokkoli', m, true, 20, 50, [
    ['Vollkornnudeln', 350, 'g', T], ['Brokkoli', 500, 'g', O], ['Möhren', 200, 'g', O], ['Milch', 300, 'ml', K], ['Frischkäse', 150, 'g', K], ['Eier', 2, 'Stück', K], ['Käse, gerieben', 150, 'g', K], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Backofen auf 200 °C Ober-/Unterhitze vorheizen. Brokkoli in kleine Röschen teilen, Möhren in dünne Scheiben schneiden.', 'Nudeln in Salzwasser 2 Minuten kürzer als angegeben kochen. Das Gemüse die letzten 4 Minuten mitkochen. Alles abgießen und in eine Auflaufform geben.', 'Milch, Frischkäse, Eier, Salz und Pfeffer verquirlen und darübergießen. Mit Käse bestreuen.', '25 bis 30 Minuten backen, bis die Soße fest und der Käse goldbraun ist.'],
    'Vor dem Essen etwas abkühlen lassen, innen bleibt der Auflauf lange heiß.'),
  'kichererbsen-curry': r('Mildes Kichererbsen-Curry mit Reis', m, true, 20, 35, [
    ['Reis', 250, 'g', T], ['Kichererbsen', 2, 'Dose', T], ['Kokosmilch', 1, 'Dose', T], ['Stückige Tomaten', 1, 'Dose', T], ['Möhren', 300, 'g', O], ['Spinat, tiefgekühlt', 300, 'g', E], ['Zwiebeln', 1, 'Stück', O], ['Currypulver, mild', 2, 'TL', T], ['Öl', 1, 'EL', T], ['Salz', null, '', T]],
    ['Reis nach Packungsangabe kochen.', 'Zwiebel würfeln, Möhren in dünne Scheiben schneiden. Beides im Öl 5 Minuten braten, Currypulver kurz unterrühren.', 'Tomaten, Kokosmilch und Spinat zugeben und 12 Minuten köcheln lassen, bis die Möhren weich sind.', 'Kichererbsen abgießen, abspülen und 5 Minuten mitkochen. Mit Salz abschmecken und mit Reis servieren.'],
    'Für das jüngere Kind die Kichererbsen leicht zerdrücken.'),
  'haehnchen-vom-blech': r('Hähnchen vom Blech mit Kartoffeln und Gemüse', m, true, 20, 55, [
    ['Hähnchenbrustfilet', 400, 'g', F], ['Kartoffeln, festkochend', 1000, 'g', O], ['Paprika', 2, 'Stück', O], ['Zucchini', 300, 'g', O], ['Naturjoghurt', 200, 'g', K], ['Paprikapulver', 2, 'TL', T], ['Öl', 3, 'EL', T], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Backofen auf 200 °C Ober-/Unterhitze vorheizen. Kartoffeln waschen, klein würfeln, mit 1 EL Öl und Salz auf einem Blech mischen und 20 Minuten backen.', 'Paprika und Zucchini in Stücke schneiden. Danach das Hähnchen auf einem eigenen Brett in große Würfel schneiden und mit dem restlichen Öl, Paprikapulver, Salz und Pfeffer mischen.', 'Gemüse und Hähnchen auf das Blech geben und weitere 20 bis 25 Minuten backen, bis das Hähnchen innen ganz weiß ist.', 'Joghurt mit etwas Salz verrühren und dazu reichen.'],
    'Das Hähnchen für das jüngere Kind klein schneiden.'),
  'frikadellen-moehrenstampf': r('Frikadellen mit Möhren-Kartoffel-Stampf', m, true, 30, 45, [
    ['Rinderhackfleisch', 400, 'g', F], ['Haferflocken', 50, 'g', T], ['Eier', 1, 'Stück', K], ['Zwiebeln', 1, 'Stück', O], ['Senf', 1, 'TL', T], ['Kartoffeln, mehligkochend', 800, 'g', O], ['Möhren', 500, 'g', O], ['Milch', 150, 'ml', K], ['Butter', 20, 'g', K], ['Öl', 2, 'EL', T], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Kartoffeln und Möhren schälen und klein schneiden. In Salzwasser etwa 20 Minuten weich kochen.', 'Zwiebel sehr fein würfeln. Mit Hackfleisch, Haferflocken, Ei, Senf, Salz und Pfeffer verkneten und 5 Minuten stehen lassen.', 'Acht flache Frikadellen formen. Im Öl bei mittlerer Hitze 5 bis 6 Minuten je Seite braten, bis sie innen nirgends mehr rosa sind.', 'Kartoffeln und Möhren abgießen, mit Milch und Butter zerstampfen und abschmecken.'],
    'Beim Formen können beide helfen. Danach gründlich Hände waschen.'),
  'nudeln-lachs-erbsen': r('Nudeln mit Lachs und Erbsen', m, true, 20, 25, [
    ['Vollkornnudeln', 350, 'g', T], ['Lachsfilet', 400, 'g', I], ['Erbsen, tiefgekühlt', 300, 'g', E], ['Zwiebeln', 1, 'Stück', O], ['Gemüsebrühe', 200, 'ml', T], ['Frischkäse', 150, 'g', K], ['Zitronensaft', 1, 'EL', T], ['Öl', 1, 'EL', T], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Nudeln nach Packungsangabe kochen.', 'Zwiebel fein würfeln. Lachs in Würfel schneiden und dabei auf Gräten prüfen.', 'Zwiebel im Öl 3 Minuten anschwitzen. Brühe und Frischkäse einrühren, Erbsen zugeben und aufkochen.', 'Lachs in die Soße legen und bei kleiner Hitze 6 bis 8 Minuten garen, bis er innen nicht mehr glasig ist.', 'Mit Zitronensaft, Salz und Pfeffer abschmecken und die Nudeln unterheben.'],
    'Den Fisch auf dem Teller noch einmal auf Gräten prüfen.'),
  'seelachs-tomatensosse': r('Seelachs in Tomatensoße mit Reis', m, true, 20, 35, [
    ['Seelachsfilet ohne Gräten, tiefgekühlt', 600, 'g', I], ['Reis', 250, 'g', T], ['Stückige Tomaten', 2, 'Dose', T], ['Zucchini', 300, 'g', O], ['Zwiebeln', 1, 'Stück', O], ['Oregano', 1, 'TL', T], ['Öl', 2, 'EL', T], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Am Vorabend: Fisch in einer abgedeckten Schüssel im Kühlschrank auftauen lassen.', 'Reis nach Packungsangabe kochen.', 'Zwiebel und Zucchini würfeln und im Öl 5 Minuten braten. Tomaten und Oregano zugeben und 10 Minuten köcheln lassen. Abschmecken.', 'Auftauwasser wegschütten und den Fisch trocken tupfen. In Stücke schneiden, salzen, in die Soße legen und zugedeckt 8 bis 10 Minuten garen, bis er leicht zerfällt.', 'Mit Reis servieren.'],
    'Den Fisch auf dem Teller zerteilen und auf Gräten prüfen, auch wenn „ohne Gräten“ auf der Packung steht.'),
  'kartoffel-brokkoli-auflauf': r('Kartoffel-Brokkoli-Auflauf', m, true, 25, 65, [
    ['Kartoffeln, festkochend', 1000, 'g', O], ['Brokkoli', 500, 'g', O], ['Milch', 250, 'ml', K], ['Eier', 3, 'Stück', K], ['Käse, gerieben', 150, 'g', K], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Backofen auf 200 °C Ober-/Unterhitze vorheizen. Kartoffeln schälen und in dünne Scheiben schneiden. In Salzwasser 8 Minuten vorkochen.', 'Brokkoli in Röschen teilen und die letzten 3 Minuten mitkochen. Alles abgießen und in eine Auflaufform geben.', 'Milch, Eier, Salz und Pfeffer verquirlen und darübergießen. Mit Käse bestreuen.', '30 bis 35 Minuten backen, bis die Kartoffeln weich sind und das Ei fest ist.']),
  'linsen-spaetzle': r('Linsen mit Spätzle', m, true, 20, 55, [
    ['Tellerlinsen', 250, 'g', T], ['Spätzle aus dem Kühlregal', 500, 'g', K], ['Möhren', 300, 'g', O], ['Lauch', 1, 'Stück', O], ['Zwiebeln', 1, 'Stück', O], ['Gemüsebrühe', 900, 'ml', T], ['Tomatenmark', 1, 'EL', T], ['Essig', 2, 'EL', T], ['Öl', 1, 'EL', T], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Zwiebel und Möhren klein würfeln. Lauch längs halbieren, gründlich waschen und in dünne Ringe schneiden. Linsen in einem Sieb abspülen.', 'Gemüse im Öl 5 Minuten anbraten, Tomatenmark kurz mitrösten.', 'Linsen und Brühe zugeben. Zugedeckt bei kleiner Hitze 30 bis 40 Minuten kochen, bis die Linsen weich sind. Bei Bedarf etwas Wasser nachgießen.', 'Spätzle nach Packungsangabe zubereiten.', 'Linsen mit Essig, Salz und Pfeffer abschmecken und mit den Spätzle servieren.'],
    'Für die Kinder den Essig erst am Schluss und sparsam zugeben.'),
  'gebratener-reis-ei': r('Gebratener Reis mit Ei und Gemüse', m, true, 25, 35, [
    ['Reis', 250, 'g', T], ['Eier', 5, 'Stück', K], ['Möhren', 200, 'g', O], ['Paprika', 1, 'Stück', O], ['Erbsen, tiefgekühlt', 200, 'g', E], ['Zwiebeln', 1, 'Stück', O], ['Sojasoße', 2, 'EL', T], ['Öl', 3, 'EL', T]],
    ['Reis nach Packungsangabe kochen.', 'Zwiebel und Paprika klein würfeln, Möhren raspeln. Im Öl in einer großen Pfanne 6 Minuten braten. Erbsen zugeben und 3 Minuten mitbraten.', 'Gemüse an den Rand schieben. Eier verquirlen, in die Mitte gießen und unter Rühren braten, bis sie ganz fest sind.', 'Reis und Sojasoße zugeben, alles mischen und 3 Minuten braten.'],
    'Sojasoße ist salzig. Für die Kinder erst eine Portion ohne herausnehmen.'),
  'putengeschnetzeltes': r('Putengeschnetzeltes mit Champignons und Nudeln', m, true, 25, 30, [
    ['Putenbrustfilet', 400, 'g', F], ['Vollkornnudeln', 350, 'g', T], ['Champignons', 300, 'g', O], ['Möhren', 200, 'g', O], ['Zwiebeln', 1, 'Stück', O], ['Gemüsebrühe', 250, 'ml', T], ['Frischkäse', 150, 'g', K], ['Öl', 2, 'EL', T], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Zwiebel würfeln, Champignons und Möhren in dünne Scheiben schneiden. Danach das Fleisch auf einem eigenen Brett in Streifen schneiden.', 'Nudeln nach Packungsangabe kochen.', 'Fleisch in 1 EL Öl 5 bis 7 Minuten braten, bis es innen ganz weiß ist. Herausnehmen.', 'Gemüse im restlichen Öl 5 Minuten braten. Brühe zugeben und zugedeckt 6 Minuten garen.', 'Frischkäse einrühren, Fleisch zugeben, heiß werden lassen und abschmecken.'],
    'Wer keine Pilze mag, bekommt Fleisch, Möhren und Soße ohne.'),
  'wraps-hackfleisch': r('Wraps mit Hackfleisch, Bohnen und Gemüse', ma, true, 25, 25, [
    ['Weizentortillas', 8, 'Stück', B], ['Rinderhackfleisch', 300, 'g', F], ['Kidneybohnen', 1, 'Dose', T], ['Mais', 1, 'Dose', T], ['Paprika', 1, 'Stück', O], ['Gurken', 0.5, 'Stück', O], ['Käse, gerieben', 100, 'g', K], ['Naturjoghurt', 150, 'g', K], ['Tomatenmark', 2, 'EL', T], ['Paprikapulver', 1, 'TL', T], ['Öl', 1, 'EL', T], ['Salz', null, '', T]],
    ['Paprika und Gurke in dünne Streifen schneiden. Bohnen und Mais abgießen und abspülen.', 'Hackfleisch im Öl 6 bis 8 Minuten krümelig braten, bis es nirgends mehr rosa ist. Tomatenmark, Paprikapulver, Bohnen und 100 ml Wasser zugeben, 5 Minuten köcheln lassen und salzen.', 'Tortillas kurz in einer Pfanne ohne Fett erwärmen.', 'Alles in Schälchen auf den Tisch stellen. Jeder belegt und rollt selbst.'],
    'Für das jüngere Kind den Wrap in kurze Stücke schneiden.'),
  'spinat-kartoffeln-ei': r('Spinat mit Kartoffeln und Ei', m, true, 15, 35, [
    ['Kartoffeln, festkochend', 1000, 'g', O], ['Spinat, tiefgekühlt', 750, 'g', E], ['Eier', 6, 'Stück', K], ['Zwiebeln', 1, 'Stück', O], ['Milch', 100, 'ml', K], ['Öl', 1, 'EL', T], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Kartoffeln schälen und in Salzwasser etwa 20 Minuten kochen.', 'Eier 9 bis 10 Minuten hart kochen, kalt abschrecken und schälen.', 'Zwiebel fein würfeln und im Öl anschwitzen. Spinat zugeben, zugedeckt auftauen und heiß werden lassen. Milch einrühren und abschmecken.']),
  'milchreis-aepfel': r('Milchreis mit warmen Äpfeln', m, true, 15, 45, [
    ['Milchreis', 250, 'g', T], ['Milch', 1000, 'ml', K], ['Äpfel', 4, 'Stück', O], ['Butter', 10, 'g', K], ['Zimt', null, '', T], ['Salz', null, '', T]],
    ['Milch mit einer Prise Salz aufkochen. Reis einrühren und bei kleinster Hitze zugedeckt 30 bis 35 Minuten quellen lassen. Dabei öfter umrühren.', 'Äpfel waschen und klein würfeln. Mit Butter und 3 EL Wasser zugedeckt 8 Minuten weich dünsten.', 'Milchreis mit Äpfeln und Zimt servieren.'],
    'Die Äpfel süßen mit. Vor dem Essen gut abkühlen lassen.'),

  'brotzeit-ei-radieschen': r('Brotzeit mit Ei und Radieschen', a, false, 10, 15, [
    ['Vollkornbrot', 400, 'g', B], ['Eier', 4, 'Stück', K], ['Radieschen', 1, 'Bund', O], ['Frischkäse', 150, 'g', K]],
    ['Eier 9 bis 10 Minuten hart kochen, kalt abschrecken und schälen.', 'Radieschen waschen und in dünne Scheiben schneiden.', 'Brot mit Frischkäse bestreichen und mit Ei und Radieschen belegen.'],
    'Radieschen für das jüngere Kind sehr dünn schneiden, ganze sind zum Verschlucken gefährlich.'),
  'brotzeit-kraeuterdip': r('Brotzeit mit Gemüse und Kräuterdip', a, false, 15, 15, [
    ['Vollkornbrot', 400, 'g', B], ['Magerquark', 250, 'g', K], ['Naturjoghurt', 100, 'g', K], ['Schnittlauch', 1, 'Bund', O], ['Möhren', 200, 'g', O], ['Paprika', 1, 'Stück', O], ['Gurken', 1, 'Stück', O], ['Salz', null, '', T]],
    ['Quark und Joghurt glatt rühren. Schnittlauch in Röllchen schneiden, unterheben und salzen.', 'Möhren schälen. Möhren, Paprika und Gurke in Stifte schneiden.', 'Mit Brot servieren.'],
    'Für das jüngere Kind die Möhren raspeln oder in sehr dünne Stifte schneiden, an harten Stücken können kleine Kinder sich verschlucken.'),
  'wraps-frischkaese': r('Kalte Wraps mit Frischkäse und Gemüse', a, false, 15, 15, [
    ['Weizentortillas', 6, 'Stück', B], ['Frischkäse', 200, 'g', K], ['Käse in Scheiben', 120, 'g', K], ['Möhren', 200, 'g', O], ['Gurken', 1, 'Stück', O]],
    ['Möhren schälen und raspeln, Gurke in dünne Streifen schneiden.', 'Tortillas mit Frischkäse bestreichen, mit Käse und Gemüse belegen und fest aufrollen.', 'In Stücke schneiden.'], 'Bestreichen und Rollen können beide selbst.'),
  'couscous-salat': r('Couscous-Salat mit Kichererbsen und Feta', a, false, 20, 20, [
    ['Couscous', 250, 'g', T], ['Kichererbsen', 1, 'Dose', T], ['Cocktailtomaten', 250, 'g', O], ['Gurken', 1, 'Stück', O], ['Paprika', 1, 'Stück', O], ['Feta', 200, 'g', K], ['Zitronensaft', 3, 'EL', T], ['Öl', 3, 'EL', T], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Couscous nach Packungsangabe mit kochendem Wasser übergießen, quellen lassen und auflockern.', 'Tomaten vierteln, Gurke, Paprika und Feta klein würfeln. Kichererbsen abgießen und abspülen.', 'Alles mit Zitronensaft und Öl mischen und abschmecken.'],
    'Tomaten für das jüngere Kind immer vierteln, ganze sind zum Verschlucken gefährlich.'),
  'ueberbackene-brote': r('Überbackene Brote mit Tomate und Käse', a, true, 10, 25, [
    ['Vollkornbrot', 400, 'g', B], ['Frischkäse', 100, 'g', K], ['Tomaten', 4, 'Stück', O], ['Käse, gerieben', 150, 'g', K], ['Oregano', 1, 'TL', T], ['Gurken', 1, 'Stück', O]],
    ['Backofen auf 200 °C Ober-/Unterhitze vorheizen.', 'Brote mit Frischkäse bestreichen, mit Tomatenscheiben belegen und mit Oregano und Käse bestreuen.', '10 bis 12 Minuten backen, bis der Käse geschmolzen ist. Gurke in Scheiben dazu reichen.'], 'Belegen können beide selbst.'),
  'nudelsuppe-gemuese': r('Nudelsuppe mit Gemüse', a, true, 15, 25, [
    ['Suppennudeln', 200, 'g', T], ['Möhren', 300, 'g', O], ['Lauch', 1, 'Stück', O], ['Erbsen, tiefgekühlt', 200, 'g', E], ['Gemüsebrühe', 1500, 'ml', T], ['Öl', 1, 'EL', T], ['Vollkornbrot', 200, 'g', B]],
    ['Möhren schälen und in dünne Scheiben schneiden. Lauch längs halbieren, gründlich waschen und in dünne Ringe schneiden.', 'Beides im Öl 3 Minuten anschwitzen. Brühe zugeben, aufkochen und 5 Minuten kochen.', 'Nudeln und Erbsen zugeben und so lange kochen, bis die Nudeln weich sind. Mit Brot servieren.'], 'Vor dem Essen gut abkühlen lassen.'),
  'kuerbissuppe': r('Kürbissuppe mit Brot', ma, true, 20, 40, [
    ['Hokkaidokürbis', 1000, 'g', O], ['Möhren', 200, 'g', O], ['Kartoffeln, mehligkochend', 200, 'g', O], ['Zwiebeln', 1, 'Stück', O], ['Gemüsebrühe', 900, 'ml', T], ['Milch', 150, 'ml', K], ['Öl', 1, 'EL', T], ['Vollkornbrot', 300, 'g', B], ['Salz', null, '', T], ['Pfeffer', null, '', T]],
    ['Kürbis waschen, halbieren und die Kerne entfernen. Mit Schale würfeln. Möhren, Kartoffeln und Zwiebel schälen und würfeln.', 'Zwiebel im Öl anschwitzen. Restliches Gemüse und Brühe zugeben und zugedeckt 20 Minuten kochen, bis alles weich ist.', 'Pürieren, Milch einrühren und abschmecken. Mit Brot servieren.'],
    'Gut abkühlen lassen. Kürbis gibt es vor allem von Herbst bis Winter.'),
};

// Beispielwoche aus dem Plan, Montag bis Sonntag: Frühstück, Mittag, Abend
export const BEISPIELWOCHE = [
  ['haferbrei-apfel', 'linsen-bolognese', 'brotzeit-kaese-gurke'],
  ['brot-quark-marmelade', 'ofengemuese-kraeuterquark', 'tomatensuppe'],
  ['muesli-banane-walnuss', 'haehnchen-brokkoli-reis', 'brotzeit-hummus'],
  ['brot-kaese-paprika', 'kartoffelsuppe', 'nudelsalat'],
  ['haferbrei-banane', 'lachs-kartoffeln-spinat', 'gemuese-omelett'],
  ['broetchen-ei-kaese', 'pfannkuchen', 'gemuesepizza'],
  ['joghurt-apfel-hafer', 'rindergulasch', 'brotzeit-kaese-gurke'],
];
