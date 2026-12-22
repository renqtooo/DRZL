# Come mi vesto oggi?

Piano di prodotto e sviluppo per un’app personale in Expo e React Native. La prima versione è pensata per una persona, un telefono e una zona per uscita. L’obiettivo è usarla ogni giorno a costo zero, senza pubblicarla sugli store.

**La domanda che deve risolvere** è «Come esco adesso e cosa mi servirà prima di tornare?». La prova che l’app funziona sarà ricevere consigli diversi, a parità di meteo, dopo averle raccontato esperienze diverse.

## 1. Un’uscita, dall’inizio alla fine

Esempio illustrativo con orari, previsioni e storico inventati.

> **Oggi · dalle 17 alle 22 · a piedi**
>
> **Esci con** maglietta, jeans e scarpe chiuse.  
> **Porta** la felpa grigia.  
> **Verso le 20** i gradi percepiti scendono da 21 a 15 e si alza il vento. Se ti fermi, metti la felpa.
>
> In 3 passeggiate simili a fine giornata, 2 volte hai sentito fresco con la sola maglietta. La terza, con la felpa, stavi bene.
>
> **[Esco così]**　[Cambio qualcosa]　[Perché?]

Premi **Esco così**. Alle 20 indossi la felpa. Puoi registrarlo subito dalla scheda dell’uscita oppure aspettare il rientro. Alle 22 tocchi **Bene**. Se manca l’informazione sulla felpa, compare una sola domanda facoltativa, «Hai usato la felpa?» con **No / Sì, più tardi / Da subito**.

È qui che si costruisce lo storico. Se rispondi «No», l’app ha un esempio in cui la maglietta è bastata. Se rispondi «Sì, più tardi», ha un esempio in cui ha funzionato vestirsi a strati. Se salti la domanda, sa che il piano complessivo ha funzionato e lascia incerto l’uso della felpa.

## 2. Il flusso quotidiano

### Primo avvio

1. Scegli la città oppure consenti la posizione durante l’uso. Ricorda l’ultima zona scelta e mostrala sempre in alto.
2. Rispondi, se vuoi, a «Di solito soffri di più il caldo o il freddo?». Opzioni **Caldo / Nessuno dei due / Freddo / Salta**. È una preferenza iniziale debole che perderà peso con lo storico.
3. Vedi già un consiglio per le prossime due ore. Puoi cambiare subito durata e attività. Rimanda registrazione, notifiche e personalizzazione dei capi al momento in cui servono.

### Prima di uscire

La schermata **Oggi** ha tre controlli grandi, già compilati. Ogni modifica ricalcola il consiglio senza passare a un’altra schermata.

| Controllo | Scorciatoie | Dettaglio facoltativo |
|---|---|---|
| Partenza | Adesso, più tardi | Giorno e ora |
| Rientro | Tra 30 min, 1 h, 2 h, stasera | Ora esatta, anche dopo mezzanotte |
| Cosa farai | A piedi, quasi fermo, attività intensa, soprattutto al chiuso | Al ritorno sarò fermo, tragitti di andata e ritorno |

Con **soprattutto al chiuso**, considera i due tragitti. Proponi, ad esempio, 15 minuti per tratta e rendili modificabili. Se vai al cinema alle 19 e rientri alle 23, la pioggia delle 21 può essere irrilevante. Con **a piedi** considera tutto l’intervallo, salvo modifiche.

Sotto i controlli mostra il consiglio, la variazione più importante e la ragione personale. Nel dettaglio meteo lascia la sequenza oraria con temperatura, percepita, precipitazioni e vento. Nascondi la sezione «Porta» quando non serve nulla.

- **Esco così** conferma quello che indossi e quello che porti. Con partenza futura diventa **Salva piano**. Solo una conferma alla partenza crea un’uscita effettiva, dopo aver ricontrollato il meteo.
- **Cambio qualcosa** apre un pannello con la combinazione già selezionata. Tocca un capo per sostituirlo, spostarlo tra **Indosso** e **Porto** o rimuoverlo. Mostra subito **Come ieri** e le combinazioni frequenti. Conferma con **Esco**.
- **Registra senza consiglio** permette di partire dai capi recenti. Dallo storico puoi anche inserire un’uscita dimenticata con orari approssimativi.

### Durante

L’app non richiede interazioni. Se la riapri, mostra l’uscita attiva con **Ho freddo / Sto bene / Ho caldo**, **Metto o tolgo un capo**, **Resto fuori di più** e **Sono rientrato**. Ogni azione ha un orario modificabile e si può annullare.

Se prolunghi l’uscita, aggiorna le ore rimanenti e consiglia solo ciò che hai con te. In caso di peggioramento segnala la variazione anche se non hai un capo adatto. Nella prima versione il meteo si aggiorna quando riapri l’app o modifichi il piano. I promemoria programmati non garantiscono avvisi in tempo reale a schermo chiuso.

### Al rientro

Una sola notifica locale facoltativa all’ora prevista. «Com’è andata con questi vestiti?» Con app aperta o dalla notifica, dove supportato, **Freddo / Bene / Caldo** salva subito. Dentro l’app ci sono anche **È cambiato**, **Sono ancora fuori** e **Non sono uscito**. Se le notifiche sono disattivate, la domanda resta in Home.

| Risposta | Un solo approfondimento facoltativo | Cosa impara |
|---|---|---|
| Bene, nessun cambio possibile | Nessuno | Valida la combinazione per quell’uscita |
| Bene, capo di riserva non confermato | Hai usato la felpa? | Distingue il valore di portarla da quello di indossarla |
| Freddo o caldo | Quando? Inizio, metà, ritorno, sempre | Localizza il disagio senza estenderlo a tutte le ore |
| È cambiato | Due scelte rapide, ad esempio «Prima caldo → poi freddo» | Registra due valutazioni con tempi approssimativi |

Un collegamento **Aggiungi dettaglio** consente di specificare busto, gambe, piedi, mani, vento, pioggia, sudore o cambi di capo. Se avevi freddo solo ai piedi, evita di aumentare automaticamente il peso della giacca. Se rispondi il giorno dopo, proponi l’orario di rientro previsto e lascia che tu lo corregga. Non usare l’ora della risposta come fine dell’uscita.

Un’uscita ignorata resta senza voto. Si può completare, correggere o eliminare dallo storico. Dopo un promemoria niente solleciti ripetuti.

## 3. Un guardaroba che si forma da solo

Partire con categorie illustrate e comuni. Nessuna foto, inventario o digitazione obbligatoria.

| Gruppo | Esempi |
|---|---|
| A contatto con la pelle | Canotta, maglietta, manica lunga, termica |
| Strato intermedio | Camicia, felpa leggera, felpa pesante, maglione |
| Strato esterno | Antivento, impermeabile, giacca leggera, piumino |
| Gambe | Shorts, pantaloni leggeri, jeans, pantaloni pesanti |
| Piedi | Sandali, scarpe leggere, chiuse, impermeabili |
| Accessori | Ombrello, sciarpa, guanti, cappello |

Per ogni capo conservare categoria, calore relativo, protezione da vento e acqua e facilità di rimozione. Sono proprietà distinte. Un guscio sottile può riparare dalla pioggia senza essere molto caldo. Un maglione può essere caldo e lasciar passare il vento.

Quando due felpe si comportano diversamente puoi duplicare la categoria, chiamarle «grigia leggera» e «nera pesante» e ritrovarle fra i recenti. Puoi nascondere capi che non possiedi. Le modifiche successive non riscrivono le caratteristiche registrate nelle vecchie uscite.

## 4. Come trasformare il meteo in un consiglio

### 4.1 Costruire la sequenza dell’uscita

Recuperare in una richiesta le ore che coprono partenza e rientro, inclusi i margini necessari per interpretare gli intervalli. Usare temperatura, temperatura percepita, probabilità e quantità di precipitazioni, vento, raffiche e codice meteo. Conservare fuso locale e istanti in UTC.

La percepita di Open-Meteo incorpora già vento, umidità e radiazione solare. Usarla come riferimento termico, riservando vento e pioggia alle decisioni specifiche sulla protezione. Le precipitazioni di un’ora si riferiscono all’ora precedente. Un dato delle 19 va quindi confrontato con il tratto 18–19. [Documentazione delle variabili orarie](https://open-meteo.com/en/docs)

Dividere l’uscita nei tratti all’aperto e nelle ore che li intersecano. Pesare solo i minuti rilevanti e accorpare ore contigue che richiedono la stessa scelta. Conservare i momenti critici anche se brevi, per esempio un rovescio al rientro. Evitare di promettere l’inizio della pioggia al minuto o di sommare le probabilità orarie.

### 4.2 Dare un consiglio utile dal primo giorno

Iniziare con regole trasparenti, modificabili e dichiaratamente provvisorie. Esempio di partenza per una passeggiata asciutta, da verificare con l’uso personale.

| Gradi percepiti | Combinazione di partenza da valutare |
|---|---|
| 24 o più | Maglietta e pantaloni leggeri o corti |
| 19–23 | Maglietta e pantaloni leggeri |
| 14–18 | Maglietta, felpa leggera e pantaloni lunghi |
| 8–13 | Strato base, felpa, giacca e pantaloni lunghi |
| Sotto 8 | Strati più caldi, giacca imbottita e accessori secondo le condizioni |

Sono ipotesi per generare alternative, senza valore di soglie fisiologiche. Vicino ai confini provare entrambi i livelli. Considerare una variante più calda se starai fermo a lungo, una più leggera per movimento intenso. Valutare a parte scarpe, vento e pioggia. Segnalare le condizioni fuori dall’esperienza abituale. L’ambito iniziale è la vita quotidiana in città.

### 4.3 Imparare per somiglianza

Usare un confronto locale fra casi simili, realizzabile in TypeScript. Funziona anche con poche registrazioni, permette di spiegare le scelte e non richiede servizi di intelligenza artificiale a pagamento.

1. **Preparare gli esempi.** Per ogni valutazione collegare contesto, tratto temporale, capi effettivamente indossati e sensazione. Un giudizio generico su un’uscita molto variabile vale soprattutto per il piano completo. Un voto puntuale con capi confermati vale di più per quella fase.
2. **Cercare analogie.** Per ogni fase futura privilegiare temperatura percepita vicina e stessa attività. A seguire considerare durata all’aperto, vento, bagnato e qualità dell’informazione. Una corsa a 12 °C non deve guidare il consiglio per una cena all’aperto a 12 °C. Allargare gradualmente la ricerca se mancano esempi, segnalando la minore affidabilità.
3. **Valutare le combinazioni.** Partire dalle regole e dai completi usati in casi simili. Provare varianti con uno strato in più o in meno. «Bene» favorisce la combinazione provata. «Freddo» penalizza quella e le varianti meno calde, «Caldo» fa il contrario. Un voto negativo suggerisce la direzione del cambio, senza dimostrare quale alternativa funzionerà.
4. **Pesare le prove.** Dare più peso a capi identici, poi a categorie con caratteristiche simili. Limitare il contributo di ogni singola uscita, anche se include molte ore o molti voti. Privilegiare leggermente i casi recenti a parità di somiglianza. Escludere voti mancanti, uscite annullate e fasi al chiuso dai confronti termici esterni.
5. **Combinare storico e regole.** Come prima ipotesi dare alle regole il peso di tre uscite comparabili. Con un solo esempio affidabile lo storico pesa circa un quarto, con tre circa metà. Esempi deboli pesano meno. I valori sono parametri da testare. Se i casi sono discordanti, proporre uno strato facile da togliere e spiegare l’incertezza.
6. **Mostrare le prove.** Usare «Consiglio iniziale», «Pochi casi simili» oppure «In 4 uscite simili…». Nel dettaglio mostrare le uscite effettive e cosa avevi indossato. Evitare percentuali di sicurezza prive di riscontro.

**Esempio di correzione.** Due sere a 16 °C sei stato bene camminando in maglietta, ma hai sentito freddo appena ti sei seduto. Per la prossima passeggiata l’app può lasciarti in maglietta. Se aggiungi una sosta all’aperto, propone di portare la felpa. Cambia il consiglio per la sosta, senza modificare indiscriminatamente tutte le uscite a 16 °C.

### 4.4 Scegliere un solo piano per tutta l’uscita

Confrontare poche opzioni realistiche. Per ciascuna, simulare cosa puoi indossare in ogni fase usando solo i capi iniziali e quelli portati. Tenere fissi pantaloni e scarpe, consentire cambi di strati e accessori.

Scegliere il piano che riduce i minuti di disagio previsti, dando peso aggiuntivo al tratto peggiore e alla mancanza di protezione da pioggia o vento. A parità di comfort preferire meno ingombro e meno cambi. Se la giornata si scalda, indicare cosa togliere. Se si raffredda, indicare cosa portare. Se cambia poco, evitare accessori superflui.

### 4.5 Separare un errore meteo da un errore di abbigliamento

Salvare la previsione disponibile quando è stato generato il consiglio. Al rientro, o alla successiva apertura con rete, recuperare la stima aggiornata delle ore trascorse tramite i dati recenti di [Open-Meteo](https://open-meteo.com/en/docs). Conservarla separatamente. Anche questa è una stima del modello, non una misurazione personale.

Per imparare usare la migliore ricostruzione disponibile, dando priorità alle correzioni esplicite come «Non ha piovuto» o «Ero al chiuso». Se manca il dato aggiornato, conservare il voto e ridurre il peso dell’esempio. Per valutare la bontà del consiglio iniziale usare soltanto le informazioni disponibili alla partenza.

## 5. Struttura dell’app e dei dati

Tre sezioni principali. **Oggi** cambia in base allo stato dell’uscita. **Storico** raccoglie esperienze, correzioni e casi simili. **Guardaroba** mostra capi ricorrenti, combinazioni e preferenze. Impostazioni e sincronizzazione restano secondarie.

| Componente | Responsabilità |
|---|---|
| Expo, React Native, TypeScript | Interfaccia, gestione degli orari e calcolo locale dei consigli |
| [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/) | Salvataggio immediato, storico, previsioni recenti, modifiche da sincronizzare |
| [Expo Notifications](https://docs.expo.dev/versions/latest/sdk/notifications/) | Promemoria locale al rientro, riprogrammato se cambia l’ora e annullato alla chiusura |
| Open-Meteo | Previsioni e stime recenti tramite un modulo sostituibile |
| Supabase Free | Account facoltativo, sincronizzazione privata su PostgreSQL e ripristino su un altro telefono |

### Dati minimi da conservare

| Entità | Dati principali |
|---|---|
| Profilo e capi | Preferenze, capi disponibili, caratteristiche e nomi personali |
| Uscita | Zona approssimata, fuso, attività, orari previsti ed effettivi, stato |
| Tratti | Intervallo, esposizione all’aperto, attività, precisione degli orari |
| Meteo | Ora di validità, ora di acquisizione, fonte, valori previsti e stime successive |
| Consiglio | Capi suggeriti, riserve, fasi, motivazione, versione delle regole |
| Abbigliamento | Capi confermati alla partenza, riserve, aggiunte e rimozioni con orario anche approssimativo |
| Feedback | Sensazione, fase o uscita intera, zona del corpo, eventuali correzioni |

**Affidabilità e privacy**

- Scrivere prima sul telefono. Alla prima sincronizzazione collegare lo storico locale all’account scelto. Usare identificativi univoci e una coda persistente per ritentare senza duplicare. Gestire anche modifiche ed eliminazioni. Prevedere esportazione e ripristino locale in JSON.
- Attivare [Row Level Security di Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security) su ogni tabella personale. Verificare che un secondo account non possa leggere o modificare dati altrui. Nessuna chiave amministrativa nell’app.
- Usare la zona selezionata o coordinate arrotondate per il meteo. Nessuna registrazione continua dei percorsi. Inviare al servizio meteo solo i dati della richiesta, senza guardaroba, voti o identità Supabase.
- Riutilizzare previsioni recenti per la stessa zona, ad esempio per 30 minuti. Senza rete indicare l’ultimo aggiornamento. Se le ore richieste non sono coperte, dichiararlo e consentire comunque di registrare l’uscita.

## 6. Budget e limiti reali

**Scelta consigliata per uso personale** — Open-Meteo, Supabase Free ed Expo con installazione diretta su Android. La gratuità dipende dai limiti e dalle condizioni dei fornitori.

| Servizio | Cosa comporta |
|---|---|
| Open-Meteo | Previsioni orarie senza chiave sul servizio gratuito per uso non commerciale. Limiti indicati di 600 chiamate/minuto, 5.000/ora, 10.000/giorno e 300.000/mese. Mostrare l’attribuzione e indicare le elaborazioni. Rivalutare prima di introdurre pubblicità o abbonamenti. [Piani](https://open-meteo.com/en/pricing) · [Condizioni](https://open-meteo.com/en/terms) |
| OpenWeather | Il piano gratuito standard offre previsioni ogni 3 ore per 5 giorni. One Call offre dati orari con 1.000 chiamate gratuite al giorno e tariffazione oltre quota. Per questo progetto sceglierei Open-Meteo per granularità e semplicità di gestione dei costi. [Piani](https://openweathermap.org/price) · [FAQ](https://openweathermap.org/faq) |
| Supabase Free | 500 MB di database, 1 GB di file e 5 GB di traffico in uscita. I progetti gratuiti possono andare in pausa dopo una settimana di inattività. Lo storico locale continua a funzionare. [Piani Supabase](https://supabase.com/pricing) |
| Expo e Android | Usare il piano gratuito entro le quote oppure compilare localmente. Installare direttamente un APK personale. Pubblicare su Google Play richiede normalmente 25 USD una tantum. [Expo](https://expo.dev/pricing) · [APK](https://docs.expo.dev/build-reference/apk/) · [Google Play](https://support.google.com/googleplay/android-developer/answer/6112435?hl=it) |
| iPhone | Expo Go per il prototipo. Con account Apple gratuito e Xcode su Mac la firma personale scade dopo 7 giorni e va rinnovata ricompilando e reinstallando. Per la normale distribuzione su App Store il programma Apple costa 99 USD/anno o equivalente locale. [Account Apple](https://developer.apple.com/help/account/basics/about-your-developer-account) · [Programma Apple](https://developer.apple.com/programs/enroll/) |

## 7. Ordine di sviluppo e criteri di verifica

| Fase | Cosa costruire | Quando passare oltre |
|---|---|---|
| 1 · Diario rapido | Prototipo con capi comuni, combinazioni recenti, uscita attiva e voto | Con i valori già corretti basta un tocco per uscire e uno per votare. Cambiare un capo frequente richiede pochi secondi |
| 2 · Meteo per l’intera uscita | Previsioni orarie, tratti all’aperto, regole iniziali, strati e riserve | Il consiglio cambia correttamente anticipando il rientro prima di un calo termico o di un rovescio |
| 3 · Uso quotidiano | Persistenza locale, promemoria, correzioni, recupero meteo recente e sincronizzazione Supabase | Chiudere e riaprire l’app offline conserva l’uscita. Riconnettersi non duplica i dati. Un ripristino recupera lo storico |
| 4 · Consigli personali | Confronto fra casi, motivazioni e gestione dell’incertezza | Stesso meteo con due storici opposti produce consigli coerentemente diversi. I voti mancanti non modificano il risultato |
| 5 · Prova sul campo | Confronto progressivo con le regole iniziali e revisione dei punti lenti | L’uso rimane rapido e le previsioni di comfort migliorano nei contesti ricorrenti |

### Come misurare se sta davvero imparando

- **Facilità d’uso.** Misurare il tempo mediano per registrare i vestiti e per votare. Obiettivi iniziali di 5 e 3 secondi nel percorso abituale. Contare le uscite rimaste senza voto.
- **Utilità.** Fra i consigli seguiti e valutati, contare quante volte sei stato bene e quante hai avuto caldo o freddo. Separare i casi in cui hai cambiato il completo o il meteo è stato molto diverso dal previsto.
- **Confronto corretto.** Per ogni nuova uscita stimare il comfort dei capi effettivamente scelti con le sole regole e con lo storico precedente. Salvare entrambe le stime prima del voto. Confrontarle poi con la risposta reale. Non assegnare un successo o un errore a vestiti mai provati.
- **Prima revisione.** Dopo circa 20 uscite valutate, esaminare gli errori ricorrenti e i tempi di inserimento. È un momento per correggere il prodotto, senza presumere che 20 uscite estive insegnino come vestirsi in inverno.

### Casi da provare prima dell’uso continuativo

1. Esci al caldo e torni al freddo. La felpa va nello zaino e il consiglio indica quando usarla.
2. Esci al freddo e rientri al caldo. Puoi togliere lo strato esterno senza cambiare tutto il completo.
3. Piove soltanto mentre sei al chiuso. L’ombrello non diventa indispensabile per quel motivo.
4. Porti una giacca, non la indossi e stai bene. Il sistema non premia la giacca come capo indossato.
5. Hai freddo solo al ritorno. Il voto non penalizza la combinazione della partenza.
6. Rientri dopo mezzanotte, cambi l’ora o dimentichi di rispondere. Il diario mantiene orari e voti coerenti.
7. Elimini un voto sbagliato. La raccomandazione successiva e il conteggio dei casi simili si aggiornano.

**Da rimandare** — riconoscimento fotografico dei capi, tracciamento GPS continuo, percorsi fra più città, avvisi meteo remoti e modelli statistici complessi. La prima versione è completa quando il ciclo consiglio, conferma, feedback e consiglio successivo funziona bene nella vita quotidiana.

- **Sostituisci per oggi.** Dal consiglio, scegliere un’alternativa dal guardaroba per un capo non disponibile e aggiornare l’outfit e i capi da portare per quella sola uscita.
