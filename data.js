// Spieldaten: Fähigkeiten, Fahrzeuge, Gebäude, Einsätze, Lageereignisse, Ziele
const CAPS={
  loesch:['Löschen','flame','f'],technik:['Technische Hilfe','wrench','f'],leiter:['Höhenrettung','ladder','f'],gefahr:['Gefahrgut','hazard','f'],
  medic:['Versorgung','cross','m'],arzt:['Notarzt','pulse','m'],
  polizei:['Absichern','shield','p'],kripo:['Ermitteln','search','p'],sek:['Zugriff','target','p']};

// len/w in Weltmetern, spd = Tempo-Faktor, crew = benötigte Personalplätze
const VEH={
  hlf:{n:'HLF 20',d:'Löschfahrzeug, der Allrounder der Feuerwehr',org:'f',cost:78000,lvl:1,crew:6,cap:{loesch:2,technik:1},spd:1,call:'Florian 44'},
  rtw:{n:'RTW',d:'Rettungswagen mit Transport',org:'m',cost:52000,lvl:1,crew:2,cap:{medic:2},trans:'pat',spd:1.08,call:'Rettung 83'},
  str:{n:'Streifenwagen',d:'Schnell da, nimmt Verdächtige mit',org:'p',cost:32000,lvl:1,crew:2,cap:{polizei:2},trans:'haft',spd:1.25,call:'Streife 11'},
  nef:{n:'NEF',d:'Bringt den Notarzt',org:'m',cost:46000,lvl:2,crew:2,cap:{arzt:2,medic:1},spd:1.25,call:'Rettung 82'},
  ktw:{n:'KTW',d:'Krankentransport für leichte Fälle',org:'m',cost:34000,lvl:2,crew:2,cap:{medic:1},trans:'pat',spd:1.02,call:'Rettung 85'},
  dlk:{n:'Drehleiter',d:'DLK 23 für Rettung aus der Höhe',org:'f',cost:118000,lvl:2,crew:3,cap:{leiter:2,loesch:1},spd:.96,call:'Florian 33'},
  zivil:{n:'Kripo-Wagen',d:'Zeugen befragen, Spuren sichern',org:'p',cost:41000,lvl:3,crew:2,cap:{kripo:2,polizei:1},spd:1.25,call:'Kripo 21'},
  tlf:{n:'TLF 4000',d:'Tanklöschfahrzeug für Großbrände',org:'f',cost:132000,lvl:3,crew:3,cap:{loesch:4},spd:.92,call:'Florian 24'},
  rw:{n:'Rüstwagen',d:'Schweres Gerät und Seilwinde',org:'f',cost:140000,lvl:4,crew:3,cap:{technik:4},spd:.92,call:'Florian 52'},
  elw:{n:'Einsatzleitwagen',d:'Alle Kräfte vor Ort arbeiten 30 % schneller',org:'f',cost:66000,lvl:4,crew:3,cap:{},lead:1,spd:1.15,call:'Florian 11'},
  gru:{n:'Gruppenwagen',d:'Acht Einsatzkräfte, vier Haftplätze',org:'p',cost:72000,lvl:5,crew:8,cap:{polizei:5},trans:'haft',seats:4,spd:1.05,call:'Gruppe 31'},
  gwg:{n:'GW-Gefahrgut',d:'Schutzanzüge, Messgeräte, Dekon',org:'f',cost:155000,lvl:6,crew:4,cap:{gefahr:3,technik:1},spd:.92,call:'Florian 54'},
  sek:{n:'SEK-Fahrzeug',d:'Spezialeinsatzkommando für Zugriffe',org:'p',cost:178000,lvl:7,crew:8,cap:{sek:3,polizei:1},spd:1.1,call:'SEK 41'},
  rth:{n:'Rettungshubschrauber',d:'Fliegt direkt, braucht einen Landeplatz',org:'m',cost:360000,lvl:8,crew:4,cap:{arzt:3,medic:2},trans:'pat',fly:1,spd:2.3,call:'Christoph 8'}};
const ORG={f:'Feuerwehr',m:'Rettungsdienst',p:'Polizei'};
const AID={loesch:'hlf',technik:'rw',leiter:'dlk',gefahr:'gwg',medic:'rtw',arzt:'nef',polizei:'gru',kripo:'zivil',sek:'sek',pat:'rtw',haft:'str'};

const FAC={
  leit:{n:'Leitstelle',d:'Jede Stufe nimmt einen Notruf mehr gleichzeitig an.',w:2,h:2,cost:0,max:1,lvl:1,up:[0,60000,140000,260000],crew:6},
  park:{n:'Stellplatz',d:'Ein Fahrzeug im Freien. Verschmutzt schneller.',w:1,h:1,cost:5000,max:30,per:1,lvl:1,slots:1},
  garage:{n:'Fahrzeughalle',d:'Zwei Fahrzeuge, geschützt vor Wetter.',w:2,h:1,cost:24000,max:12,per:1,lvl:1,slots:2},
  wohn:{n:'Unterkunft',d:'Zehn weitere Personalplätze.',w:2,h:1,cost:22000,max:14,lvl:1,crew:10},
  tank:{n:'Tankstelle',d:'Tankt in Sekunden statt teuer auswärts.',w:1,h:1,cost:18000,max:3,per:1,lvl:1},
  wasch:{n:'Waschhalle',d:'Saubere Fahrzeuge bringen mehr Ansehen.',w:2,h:1,cost:26000,max:3,per:1,lvl:2},
  werk:{n:'Werkstatt',d:'Repariert schnell und ohne Fremdkosten.',w:2,h:1,cost:42000,max:3,per:1,lvl:3},
  zelle:{n:'Gewahrsam',d:'Festgenommene kommen hierher statt ins Präsidium.',w:1,h:1,cost:30000,max:1,lvl:3},
  schul:{n:'Schulungszentrum',d:'Alle arbeiten 15 % schneller. Lehrgänge kosten die Hälfte.',w:2,h:1,cost:64000,max:3,lvl:4},
  heli:{n:'Landeplatz',d:'Platz für einen Rettungshubschrauber.',w:2,h:2,cost:120000,max:1,lvl:8,slots:1}};

// tasks: [Fähigkeit, Arbeit, Aufgabe]; h: verdeckte Lage [Chance, Fähigkeit, Arbeit, Aufgabe, Funkspruch]
const MIS=[
 {id:'muell',c:'f',t:'Brennender Müllcontainer',lvl:1,loc:'wohn',fx:'fire',s:.5,k:150,pay:7000,call:'Vor unserem Haus brennt der Müllcontainer, das wird immer größer!',tasks:[['loesch',26,'Container ablöschen']],h:[[.35,'polizei',14,'Zeugen anhören','Hier hat jemand gezündelt, Zeugen vor Ort.']]},
 {id:'pkw',c:'f',t:'Pkw in Flammen',lvl:1,loc:'road',fx:'fire',s:.7,k:130,pay:9000,call:'Mein Auto qualmt, jetzt schlagen Flammen aus der Motorhaube!',tasks:[['loesch',36,'Fahrzeugbrand löschen'],['polizei',18,'Fahrbahn sperren']],pat:[0,1],ev:['verkehr']},
 {id:'oel',c:'f',t:'Ölspur',lvl:1,loc:'road',fx:'oil',k:210,pay:6500,call:'Hier ist alles voller Öl, eben ist ein Motorrad weggerutscht.',tasks:[['technik',20,'Öl abstreuen'],['polizei',16,'Verkehr regeln']],pat:[0,1],rain:2},
 {id:'katze',c:'f',t:'Katze auf dem Dach',lvl:1,loc:'haus',fx:'person',k:260,pay:5000,call:'Unsere Minka sitzt auf dem First und traut sich nicht mehr runter.',tasks:[['technik',18,'Katze herunterholen']]},
 {id:'baum',c:'f',t:'Baum auf Fahrbahn',lvl:1,loc:'road',fx:'tree',k:200,pay:7500,call:'Ein Baum liegt quer über der Straße, da kommt keiner mehr durch.',tasks:[['technik',26,'Baum zersägen'],['polizei',14,'Straße absperren']],rain:3},
 {id:'kreis',c:'m',t:'Kreislaufkollaps',lvl:1,loc:'laden',fx:'person',k:130,pay:7000,call:'Hier ist eine Frau zusammengebrochen, sie ist ganz blass.',tasks:[],pat:[1,1]},
 {id:'sturz',c:'m',t:'Sturz von der Treppe',lvl:1,loc:'haus',fx:'person',k:150,pay:7000,call:'Mein Vater ist die Kellertreppe runtergefallen, das Bein steht komisch.',tasks:[],pat:[1,1],h:[[.3,'technik',12,'Tragehilfe leisten','Treppe zu eng, wir brauchen Tragehilfe.']]},
 {id:'radl',c:'m',t:'Radunfall',lvl:1,loc:'road',fx:'bike',k:140,pay:8000,call:'Ein Radfahrer wurde von einer Autotür erwischt!',tasks:[['polizei',16,'Unfall aufnehmen']],pat:[1,1]},
 {id:'dieb',c:'p',t:'Ladendiebstahl',lvl:1,loc:'laden',fx:'crime',k:170,pay:6000,call:'Ich halte hier einen Dieb im Lager fest, kommen Sie schnell.',tasks:[['polizei',22,'Personalien feststellen']],sus:[1,1]},
 {id:'laerm',c:'p',t:'Ruhestörung',lvl:1,loc:'wohn',fx:'crime',k:240,pay:5000,call:'Die über mir feiern seit Stunden, ich muss um fünf raus!',tasks:[['polizei',18,'Gespräch führen']],h:[[.25,'polizei',18,'Schlägerei trennen','Stimmung kippt, zwei prügeln sich.']],night:3},
 {id:'auff',c:'p',t:'Auffahrunfall',lvl:1,loc:'road',fx:'crash',k:150,pay:9000,call:'Drei Autos ineinander, einer hält sich den Nacken.',tasks:[['polizei',24,'Unfallstelle sichern']],pat:[1,2],h:[[.35,'technik',14,'Betriebsstoffe binden','Kühlwasser und Öl laufen aus.']],ev:['gaffer'],rain:2},
 {id:'kueche',c:'f',t:'Küchenbrand',lvl:2,loc:'wohn',fx:'fire',k:120,pay:13000,call:'Das Fett in der Pfanne hat Feuer gefangen, die ganze Küche brennt!',tasks:[['loesch',52,'Küche löschen'],['polizei',12,'Bewohner fernhalten']],pat:[0,2],h:[[.4,'leiter',20,'Nachbarn über Leiter retten','Treppenhaus verraucht, Menschen am Fenster!']],ev:['treppe','kater']},
 {id:'herz',c:'m',t:'Verdacht auf Herzinfarkt',lvl:2,loc:'buero',fx:'person',k:105,pay:14000,call:'Mein Kollege hat starke Schmerzen in der Brust und schwitzt.',tasks:[],pat:[1,1],crit:1,ev:['aufzug']},
 {id:'fenster',c:'f',t:'Person im Aufzug',lvl:2,loc:'buero',fx:'person',k:230,pay:9000,call:'Wir stecken zu viert zwischen zwei Etagen fest.',tasks:[['technik',28,'Aufzug öffnen']],pat:[0,1]},
 {id:'dach',c:'f',t:'Handwerker auf dem Dach verletzt',lvl:2,loc:'wohn',fx:'person',k:130,pay:15000,call:'Unser Dachdecker ist oben gestürzt, der kommt nicht allein runter.',tasks:[['leiter',30,'Verletzten herablassen']],pat:[1,1],crit:.4},
 {id:'schlaeg',c:'p',t:'Schlägerei vor der Bar',lvl:2,loc:'laden',fx:'crime',k:120,pay:11000,call:'Hier gehen sechs Leute aufeinander los!',tasks:[['polizei',44,'Gruppen trennen']],pat:[0,2],sus:[1,2],ev:['flucht'],night:3},
 {id:'geburt',c:'m',t:'Geburt im Taxi',lvl:2,loc:'road',fx:'person',k:120,pay:15000,call:'Das Baby kommt jetzt! Wir schaffen es nicht mehr in die Klinik!',tasks:[['polizei',10,'Taxi abschirmen']],pat:[1,1],crit:1},
 {id:'einbruch',c:'p',t:'Einbruch in Geschäft',lvl:3,loc:'laden',fx:'crime',k:150,pay:15000,call:'Die Scheibe ist eingeschlagen und drinnen leuchtet jemand herum.',tasks:[['polizei',30,'Gebäude umstellen'],['kripo',28,'Spuren sichern']],sus:[0,2],ev:['flucht'],night:3},
 {id:'dachst',c:'f',t:'Dachstuhlbrand',lvl:3,loc:'haus',fx:'fire',s:1.4,k:125,pay:24000,call:'Aus dem Dach schlagen Flammen, meterhoch!',tasks:[['loesch',110,'Dachstuhl löschen'],['leiter',34,'Riegelstellung über Leiter'],['polizei',16,'Umfeld räumen']],pat:[0,2],ev:['kater','gasfl']},
 {id:'uberfall',c:'p',t:'Raubüberfall',lvl:3,loc:'laden',fx:'crime',k:120,pay:19000,call:'Zwei Maskierte haben die Kasse geleert, einer hat ein Messer!',tasks:[['polizei',38,'Umkreis absuchen'],['kripo',34,'Zeugen befragen']],pat:[0,1],sus:[1,2],ev:['flucht','kamera']},
 {id:'vu',c:'f',t:'Unfall mit Eingeklemmten',lvl:3,loc:'road',fx:'crash',k:110,pay:25000,call:'Frontal zusammengestoßen, einer kommt nicht aus dem Wagen!',tasks:[['technik',62,'Eingeklemmte befreien'],['polizei',26,'Unfallstelle sichern'],['loesch',14,'Brandschutz stellen']],pat:[2,3],crit:.6,ev:['gaffer','verkehr'],rain:3},
 {id:'park',c:'f',t:'Flächenbrand im Park',lvl:3,loc:'park',fx:'fire',s:1.2,k:130,pay:20000,call:'Die trockene Wiese brennt, der Wind treibt es auf die Bäume zu.',tasks:[['loesch',120,'Feuerfront stoppen'],['polizei',20,'Park räumen']],ev:['wind'],norain:1},
 {id:'vergift',c:'m',t:'Übelkeit in der Schule',lvl:3,loc:'schule',fx:'person',k:130,pay:22000,call:'Nach dem Mittagessen ist mehreren Kindern schlecht geworden.',tasks:[['polizei',18,'Eltern informieren']],pat:[3,4],h:[[.4,'kripo',22,'Lebensmittel prüfen','Das könnte vom Essen kommen, Proben nötig.']]},
 {id:'wasser',c:'f',t:'Überfluteter Keller',lvl:3,loc:'wohn',fx:'water',k:230,pay:14000,call:'Das Wasser steht schon bis zur dritten Stufe!',tasks:[['technik',66,'Keller auspumpen']],h:[[.35,'technik',18,'Strom abschalten','Achtung, Verteilerkasten unter Wasser.']],rain:5},
 {id:'fluss',c:'f',t:'Person im Fluss',lvl:4,loc:'river',fx:'water',k:90,pay:26000,call:'Da treibt jemand im Wasser, er ruft um Hilfe!',tasks:[['technik',48,'Person aus dem Wasser holen'],['polizei',16,'Ufer absichern']],pat:[1,1],crit:1},
 {id:'gas',c:'f',t:'Gasgeruch im Wohnhaus',lvl:4,loc:'wohn',fx:'gas',k:130,pay:22000,call:'Im ganzen Treppenhaus riecht es nach Gas.',tasks:[['technik',44,'Gasleitung abschiebern'],['polizei',34,'Gebäude räumen'],['loesch',14,'Brandschutz stellen']],pat:[0,2],h:[[.35,'gefahr',26,'Gaskonzentration messen','Werte steigen, wir brauchen Messgerät.']]},
 {id:'kran',c:'f',t:'Unfall auf der Baustelle',lvl:4,loc:'buero',fx:'dust',k:120,pay:29000,call:'Ein Gerüst ist eingestürzt, darunter liegen Leute!',tasks:[['technik',80,'Trümmer heben'],['leiter',26,'Arbeiter vom Gerüst holen'],['polizei',20,'Baustelle sperren']],pat:[2,3],crit:.5,ev:['nachrutsch']},
 {id:'vermisst',c:'p',t:'Kind vermisst',lvl:4,loc:'park',fx:'crime',k:200,pay:23000,call:'Mein Sohn war eben noch auf dem Spielplatz, er ist sechs!',tasks:[['polizei',70,'Gelände absuchen'],['kripo',34,'Umfeld befragen']],pat:[0,1],ev:['hinweis']},
 {id:'halle',c:'f',t:'Großbrand Lagerhalle',lvl:5,loc:'industrie',fx:'fire',s:2.2,k:125,pay:44000,call:'Die Halle brennt komplett, es knallt ständig!',tasks:[['loesch',250,'Hallenbrand bekämpfen'],['leiter',50,'Wasserwerfer von oben'],['polizei',30,'Anwohner warnen'],['technik',30,'Tore aufbrechen']],pat:[1,3],h:[[.5,'gefahr',40,'Chemikalien bergen','Fässer mit Gefahrgutzeichen in der Halle!']],ev:['wind','gasfl']},
 {id:'demo',c:'p',t:'Demonstration eskaliert',lvl:5,loc:'laden',fx:'crime',k:130,pay:31000,call:'Hier fliegen Flaschen, die Lage gerät außer Kontrolle!',tasks:[['polizei',150,'Lage beruhigen']],pat:[1,3],sus:[2,4],ev:['megafon']},
 {id:'bus',c:'m',t:'Linienbus verunglückt',lvl:5,loc:'road',fx:'crash',k:115,pay:42000,call:'Ein Bus ist gegen die Mauer gefahren, viele Verletzte!',tasks:[['technik',64,'Zugang schaffen'],['polizei',40,'Kreuzung sperren']],pat:[4,6],crit:.35,ev:['gaffer','sichtung'],rain:2},
 {id:'betrug',c:'p',t:'Razzia im Hinterzimmer',lvl:5,loc:'buero',fx:'crime',k:200,pay:27000,call:'Hier ist die Kripo, wir brauchen Kräfte für eine Durchsuchung.',tasks:[['polizei',60,'Zugänge sichern'],['kripo',70,'Beweise sichern']],sus:[1,3],ev:['kamera']},
 {id:'chemie',c:'f',t:'Chemieunfall im Werk',lvl:6,loc:'industrie',fx:'gas',k:115,pay:52000,call:'Ein Tank ist leck, hier zieht eine gelbe Wolke übers Gelände!',tasks:[['gefahr',110,'Leck abdichten'],['polizei',48,'Sperrzone einrichten'],['loesch',60,'Wolke niederschlagen']],pat:[2,4],crit:.5,ev:['wind','sirene']},
 {id:'tank',c:'f',t:'Tanklaster umgestürzt',lvl:6,loc:'road',fx:'gas',k:110,pay:49000,call:'Der Laster liegt auf der Seite und es läuft etwas aus!',tasks:[['gefahr',70,'Ladung umpumpen'],['technik',80,'Laster aufrichten'],['loesch',40,'Schaumteppich legen'],['polizei',30,'Umleitung einrichten']],pat:[1,2],crit:.7,ev:['verkehr','sirene']},
 {id:'geisel',c:'p',t:'Geiselnahme in der Bank',lvl:7,loc:'buero',fx:'crime',k:130,pay:62000,call:'Ein Bewaffneter lässt niemanden mehr aus der Bank!',tasks:[['polizei',60,'Bank abriegeln'],['kripo',40,'Verhandeln'],['sek',70,'Zugriff durchführen']],pat:[1,2],sus:[1,2],ev:['verhandel']},
 {id:'bewaff',c:'p',t:'Bewaffneter verschanzt sich',lvl:7,loc:'wohn',fx:'crime',k:120,pay:54000,call:'Mein Nachbar hat eine Waffe und hat aus dem Fenster geschossen!',tasks:[['polizei',50,'Haus evakuieren'],['sek',60,'Zugriff durchführen']],pat:[0,2],crit:.6,sus:[1,1],ev:['verhandel']},
 {id:'hoch',c:'f',t:'Hochhausbrand',lvl:8,loc:'turm',fx:'fire',s:2,k:115,pay:78000,call:'Es brennt im zwölften Stock, wir kommen nicht mehr runter!',tasks:[['loesch',280,'Brandetage löschen'],['leiter',90,'Menschen über Leiter retten'],['polizei',50,'Hochhaus räumen'],['technik',40,'Aufzugschacht belüften']],pat:[3,6],crit:.5,ev:['treppe','wind','sichtung']},
 {id:'stadion',c:'m',t:'Massenpanik im Stadion',lvl:8,loc:'stadion',fx:'crime',k:115,pay:74000,call:'Im Block C werden Leute eingequetscht, wir brauchen alles, was fährt!',tasks:[['polizei',140,'Ausgänge öffnen'],['technik',50,'Zäune entfernen']],pat:[5,8],crit:.4,ev:['sichtung','megafon']},
 // nur bei Großlagen
 {id:'ast',gl:1,near:0,c:'f',t:'Baum auf Haus gestürzt',lvl:1,loc:'haus',fx:'dust',k:150,pay:9000,call:'Ein Baum hat unser Dach durchschlagen, meine Frau ist noch oben!',tasks:[['technik',36,'Baum abtragen']],pat:[0,1]},
 {id:'ziegel',gl:1,c:'f',t:'Lose Dachziegel',lvl:2,loc:'wohn',fx:'dust',k:240,pay:7000,call:'Bei jeder Böe fliegen Ziegel auf den Gehweg.',tasks:[['leiter',22,'Dach sichern'],['polizei',12,'Gehweg sperren']]},
 {id:'leitung',gl:1,c:'f',t:'Stromleitung am Boden',lvl:1,loc:'road',fx:'crash',k:140,pay:9000,call:'Hier liegt ein Kabel auf der Straße und es funkt!',tasks:[['technik',26,'Leitung sichern'],['polizei',20,'Straße absperren']]},
 {id:'evak',gl:1,near:1,c:'f',t:'Vom Wasser eingeschlossen',lvl:1,loc:'wohn',fx:'water',k:130,pay:12000,call:'Das Erdgeschoss ist vollgelaufen, wir sitzen oben fest!',tasks:[['technik',34,'Bewohner herausholen'],['polizei',12,'Sammelstelle einrichten']],pat:[0,2]},
 {id:'deich',gl:1,c:'f',t:'Ufermauer bricht',lvl:1,loc:'river',fx:'water',k:160,pay:13000,call:'Das Wasser drückt durch die Mauer, das hält nicht mehr lange!',tasks:[['technik',58,'Sandsäcke verbauen']]},
 {id:'autow',gl:1,c:'f',t:'Auto im Wasser',lvl:1,loc:'river',fx:'water',k:110,pay:12000,call:'Da ist einer mit dem Auto in die Flut gefahren, er sitzt auf dem Dach!',tasks:[['technik',30,'Person vom Dach holen']],pat:[1,1],crit:.2},
 {id:'oelt',gl:1,near:1,c:'f',t:'Öltank aufgeschwommen',lvl:3,loc:'haus',fx:'oil',k:220,pay:8000,call:'Im Keller schwimmt der Heizöltank, es stinkt überall.',tasks:[['technik',30,'Tank sichern']]},
 {id:'beatm',gl:1,c:'m',t:'Beatmungsgerät ohne Strom',lvl:1,loc:'wohn',fx:'person',k:95,pay:11000,call:'Der Akku vom Beatmungsgerät meines Mannes ist gleich leer!',tasks:[['technik',12,'Notstrom anschließen']],pat:[1,1]},
 {id:'ampel',gl:1,c:'p',t:'Unfall an dunkler Kreuzung',lvl:1,loc:'road',fx:'crash',k:130,pay:10000,call:'Die Ampeln sind aus, es hat gerade gekracht!',tasks:[['polizei',24,'Kreuzung regeln']],pat:[1,2]},
 {id:'pluend',gl:1,c:'p',t:'Plünderung im Geschäft',lvl:1,loc:'laden',fx:'crime',k:150,pay:10000,call:'Im Dunkeln räumen Leute den Laden gegenüber aus!',tasks:[['polizei',34,'Laden sichern']],sus:[1,2]},
 {id:'notstr',gl:1,c:'f',t:'Klinik braucht Notstrom',lvl:1,loc:'klinik',fx:'person',k:120,pay:16000,call:'Unser Notstromaggregat springt nicht an, wir haben Leute im OP!',tasks:[['technik',50,'Aggregat anschließen']]},
 {id:'kerze',gl:1,c:'f',t:'Zimmerbrand durch Kerze',lvl:1,loc:'wohn',fx:'fire',s:.8,k:120,pay:12000,call:'Eine Kerze ist umgefallen, der Vorhang brennt!',tasks:[['loesch',44,'Zimmer löschen']],pat:[0,1]},
 {id:'dunkel',gl:1,c:'m',t:'Hilflose Person im Dunkeln',lvl:1,loc:'haus',fx:'person',k:180,pay:7000,call:'Meine Nachbarin ruft um Hilfe, sie ist wohl gestürzt.',tasks:[],pat:[1,1]}
];

// Großlagen: Warnung, Welle von Notrufen, Auswertung
const GLT={
 sturm:{n:'Sturm',w:'Der Wetterdienst warnt vor schwerem Sturm.',d:'Bäume blockieren Straßen, bis sie weggeräumt sind. Hubschrauber bleiben am Boden.',m:{baum:4,ast:3,ziegel:2,leitung:2,auff:1,sturz:1,kran:1}},
 flut:{n:'Hochwasser',w:'Der Fluss steigt schnell über die Ufer.',d:'Von drei Brücken bleibt nur eine offen. Wer auf der falschen Seite steht, fährt Umwege.',m:{wasser:3,evak:4,deich:3,autow:2,oelt:1,fluss:1,kreis:1}},
 strom:{n:'Stromausfall',w:'Das Stromnetz bricht zusammen.',d:'In der Stadt gehen die Lichter aus. Aufzüge, Ampeln und Geräte fallen aus.',m:{fenster:3,beatm:3,ampel:3,pluend:2,notstr:1,kerze:2,dunkel:2}}};
const STRAT={
 voll:['Vollalarm auslösen','Auch die Freischicht rückt an, alle arbeiten 20 % schneller. Dafür werden sie doppelt so schnell müde.'],
 hilfe:['Überörtliche Hilfe holen','Die ersten sechs Anforderungen von Nachbarhilfe sind kostenlos.'],
 warn:['Bevölkerung warnen','Viele bleiben zu Hause: rund ein Drittel weniger Notrufe.']};

// Personal
const RANK=[[0,'Neu dabei'],[60,'Eingearbeitet'],[180,'Erfahren'],[420,'Routiniert'],[900,'Spitzenkraft']];
const KURS={f:['leiter','gefahr','technik','loesch'],m:['arzt','medic'],p:['kripo','polizei','sek']};
const KNAME={leiter:'Höhenrettung',gefahr:'Gefahrgut',technik:'Technische Hilfe',loesch:'Brandbekämpfung',arzt:'Notfallmedizin',medic:'Patientenversorgung',kripo:'Ermittlung',polizei:'Einsatztaktik',sek:'Zugriff'};
const VORN='Anna,Mehmet,Lena,Jonas,Fatma,Paul,Sofia,Emre,Clara,Lukas,Aylin,Felix,Marta,Tobias,Nadia,Simon,Ewa,Jakob,Leyla,Moritz,Ines,David,Katja,Omar,Greta,Milan,Theresa,Ben,Dilara,Henrik,Miriam,Pavel,Johanna,Samuel,Yasemin,Oskar,Hanna,Viktor,Selma,Robin'.split(',');
const NACHN='Berger,Yilmaz,Hoffmann,Kowalski,Brandt,Schuster,Demir,Lorenz,Vogt,Petrov,Seidel,Arslan,Krüger,Novak,Winter,Lindner,Haas,Kaya,Friedrich,Engel,Sommer,Jansen,Roth,Popescu,Keller,Wolff,Aydin,Beck,Neumann,Graf,Horvat,Schreiber,Thiel,Marini,Busch,Peters'.split(',');

// Lageentscheidungen: need = Fähigkeit muss vor Ort sein. e/f = Wirkung bei Erfolg/Fehlschlag, p = Chance
const EVT={
 verkehr:{q:'Der Rückstau reicht bis zur nächsten Kreuzung.',o:[{t:'Umleitung ausschildern',need:'polizei',e:{st:15,rep:1},r:'Die Umleitung läuft, Rettungsgasse ist frei.'},{t:'Eine Spur öffnen',p:.6,e:{st:8},f:{st:-14},r:'Verkehr fließt langsam vorbei.',x:'Beinahe-Unfall an der Einsatzstelle.'}]},
 gaffer:{q:'Schaulustige filmen die Verletzten.',o:[{t:'Platzverweise erteilen',need:'polizei',e:{rep:2,st:6},r:'Gaffer entfernt, Sichtschutz steht.'},{t:'Ignorieren und weiterarbeiten',e:{rep:-1},r:'Videos vom Unfall kursieren im Netz.'}]},
 treppe:{q:'Das Treppenhaus ist verraucht. Im zweiten Stock wird jemand vermisst.',o:[{t:'Innenangriff mit Atemschutz',need:'loesch',p:.7,e:{rep:3,pat:1},f:{st:-18,pat:1},r:'Person gefunden und ins Freie gebracht.',x:'Trupp musste zurück, Person erst spät gerettet.'},{t:'Über die Drehleiter anleitern',need:'leiter',e:{rep:3,pat:1,st:8},r:'Rettung über den Balkon geglückt.'},{t:'Erst das Feuer löschen',e:{st:-10,rep:-2,pat:1},r:'Die Person wurde spät gefunden.'}]},
 kater:{q:'Ein Kind weint: Der Kater ist noch im Haus.',o:[{t:'Trupp hineinschicken',need:'loesch',p:.75,e:{rep:4},f:{st:-10},r:'Kater gerettet, das Bild geht durch die Zeitung.',x:'Decke kam runter, der Kater kam selbst heraus.'},{t:'Zu gefährlich',e:{},r:'Der Kater sitzt später unversehrt im Garten.'}]},
 aufzug:{q:'Der Patient liegt im achten Stock, der Aufzug ist belegt.',o:[{t:'Aufzug per Schlüssel anfordern',need:'technik',e:{st:16},r:'Aufzug steht bereit, Zeit gewonnen.'},{t:'Zu Fuß hinauf',e:{st:-8},r:'Team ist oben, etwas außer Atem.'}]},
 flucht:{q:'Ein Verdächtiger rennt durch den Hinterhof davon.',o:[{t:'Verfolgung aufnehmen',need:'polizei',p:.65,e:{sus:1,rep:2},f:{rep:-1},r:'Verdächtiger gestellt.',x:'Er ist über die Mauer entkommen.'},{t:'Beschreibung durchgeben',p:.4,e:{sus:1,rep:1},f:{},r:'Eine Passantin hat ihn erkannt.',x:'Fahndung läuft ohne Ergebnis.'}]},
 kamera:{q:'Gegenüber hängt eine Überwachungskamera.',o:[{t:'Aufnahmen sichern',need:'kripo',e:{cut:['kripo',.5],rep:1},r:'Gesicht klar zu erkennen, das spart Arbeit.'},{t:'Später anfordern',e:{},r:'Das Band wird nachgereicht.'}]},
 gasfl:{q:'Neben dem Feuer stehen Gasflaschen.',o:[{t:'Flaschen kühlen und bergen',need:'loesch',p:.8,e:{st:12,rep:2},f:{st:-22,pat:1},r:'Flaschen sind in Sicherheit.',x:'Eine Flasche ist zerknallt, ein Verletzter.'},{t:'Abstand vergrößern',e:{st:-10},r:'Alle in Deckung, das Feuer gewinnt Zeit.'}]},
 wind:{q:'Der Wind dreht und drückt alles Richtung Nachbargebäude.',o:[{t:'Riegelstellung aufbauen',need:'loesch',e:{st:10,add:['loesch',30,'Riegelstellung halten']},r:'Riegel steht, Nachbarn sind geschützt.'},{t:'Nachbargebäude räumen',need:'polizei',e:{rep:1,st:-6},r:'Alle sind draußen.'},{t:'Abwarten',p:.4,e:{},f:{st:-25},r:'Der Wind hat sich gelegt.',x:'Das Feuer greift über!'}]},
 nachrutsch:{q:'Die Trümmer geben nach.',o:[{t:'Abstützen, dann weiter',need:'technik',e:{add:['technik',22,'Trümmer abstützen'],st:8},r:'Stützen stehen, das Team arbeitet sicher.'},{t:'Schnell weitermachen',p:.5,e:{cut:['technik',.6]},f:{pat:1,st:-15},r:'Es hat gehalten.',x:'Nachrutsch, ein Helfer ist verletzt.'}]},
 hinweis:{q:'Eine Spaziergängerin will das Kind am Fluss gesehen haben.',o:[{t:'Sofort hinschicken',need:'polizei',p:.6,e:{cut:['polizei',.3],rep:3},f:{st:-8},r:'Gefunden! Das Kind hat Enten gefüttert.',x:'Es war ein anderes Kind.'},{t:'Aussage erst prüfen',need:'kripo',e:{cut:['polizei',.55],rep:1},r:'Die Beschreibung passt, das Suchgebiet wird kleiner.'},{t:'Beim Suchplan bleiben',e:{},r:'Die Suche geht wie geplant weiter.'}]},
 megafon:{q:'Die Menge ist aufgeheizt, einige suchen das Gespräch.',o:[{t:'Ruhige Durchsagen',p:.7,e:{cut:['polizei',.6],rep:2},f:{st:-8},r:'Die Lage entspannt sich.',x:'Die Durchsage geht im Lärm unter.'},{t:'Räumung ankündigen',need:'polizei',p:.5,e:{cut:['polizei',.4]},f:{pat:1,sus:1,rep:-2},r:'Der Platz leert sich.',x:'Es kommt zu Rangeleien.'}]},
 sichtung:{q:'Viele Verletzte auf einmal. Wie wird vorgegangen?',o:[{t:'Sichtung durch den Notarzt',need:'arzt',e:{cut:['medic',.65],st:12,rep:2},r:'Alle Verletzten sind eingeteilt.'},{t:'Der Reihe nach behandeln',e:{st:-10},r:'Einige müssen lange warten.'}]},
 sirene:{q:'Soll die Bevölkerung gewarnt werden?',o:[{t:'Sirenen und Warn-App auslösen',e:{rep:2,cash:-3000},r:'Fenster zu, niemand unterwegs.'},{t:'Lautsprecherdurchsagen',need:'polizei',e:{rep:1,st:4},r:'Die Anwohner sind gewarnt.'},{t:'Keine Panik verbreiten',p:.5,e:{},f:{pat:2,rep:-3},r:'Die Wolke verzieht sich.',x:'Anwohner klagen über Atemnot.'}]},
 verhandel:{q:'Der Täter verlangt ein Fluchtauto.',o:[{t:'Auf Zeit spielen',need:'kripo',p:.75,e:{cut:['sek',.35],rep:3},f:{st:-15},r:'Er lässt eine Geisel gehen.',x:'Er wird nervös.'},{t:'Zum Schein eingehen',p:.6,e:{cut:['sek',.5]},f:{st:-20,pat:1},r:'Er tritt ans Fenster, freie Sicht für das SEK.',x:'Er durchschaut den Plan.'}]}
};

// letzte Zahl = Platz in der ersten Fassung, für ältere Spielstände
const GOALS=[
 ['Schließe deinen ersten Einsatz ab',G=>G.stat.ok,1,5000,0],
 ['Baue eine Tankstelle auf der Wache',G=>cnt('tank'),1,8000,1],
 ['Besitze 4 Fahrzeuge',G=>G.veh.length,4,12000,2],
 ['Baue eine zweite Unterkunft',G=>cnt('wohn'),2,10000,3],
 ['Schließe 10 Einsätze ab',G=>G.stat.ok,10,20000,4],
 ['Stelle zwei Leute als Reserve ein',G=>G.ppl.filter(p=>!p.v).length,2,8000],
 ['Rüste die Leitstelle auf Stufe 2 auf',G=>G.fac.find(f=>f.k==='leit').up,2,20000,5],
 ['Baue eine Waschhalle',G=>cnt('wasch'),1,10000,6],
 ['Bringe 15 Patienten ins Krankenhaus',G=>G.stat.pat,15,25000,7],
 ['Schicke jemanden erfolgreich auf einen Lehrgang',G=>G.stat.kurs,1,15000],
 ['Baue eine Werkstatt',G=>cnt('werk'),1,15000,8],
 ['Überstehe eine Großlage',G=>G.stat.gl,1,30000],
 ['Besitze 8 Fahrzeuge',G=>G.veh.length,8,40000,9],
 ['Eröffne eine Außenwache',G=>G.bases.length,1,40000],
 ['Nimm 12 Verdächtige fest',G=>G.stat.sus,12,30000,10],
 ['Schließe 40 Einsätze ab',G=>G.stat.ok,40,60000,11],
 ['Erreiche 90 Ansehen',G=>Math.floor(G.rep),90,60000,12],
 ['Stelle einen Rettungshubschrauber in Dienst',G=>G.veh.filter(v=>v.k==='rth').length,1,100000,13],
 ['Schließe 100 Einsätze ab',G=>G.stat.ok,100,150000,14],
 ['Schließe 10 Lehrgänge ab',G=>G.stat.kurs,10,80000],
 ['Überstehe 5 Großlagen',G=>G.stat.gl,5,120000],
 ['Betreibe drei Außenwachen',G=>G.bases.length,3,200000]];

const STREETS='Lindenstraße,Bahnhofstraße,Gartenweg,Marktstraße,Schillerstraße,Goethestraße,Mühlenweg,Kirchstraße,Bergstraße,Hafenstraße,Rosenweg,Ringstraße,Ahornallee,Schulstraße,Birkenweg,Kastanienallee,Brückenstraße,Mozartstraße,Uferstraße,Industriestraße,Am Stadtpark,Feldstraße,Tulpenweg,Wilhelmstraße,Eichendorffweg,Parkallee'.split(',');
