// Startbestand: 25 einfache Rezepte für vier Portionen (zwei Erwachsene, zwei Kinder).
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
