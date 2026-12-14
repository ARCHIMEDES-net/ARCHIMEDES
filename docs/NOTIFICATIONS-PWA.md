# PWA a notifikace ARCHIMEDES Live

## Mobilní pilot od 14. 12. 2026

Následující původní plán popisuje stav před pilotem. Osobní push funguje samostatně od hromadné fronty. Pouze aktivní správci platformy mohou v profilu registrovat vlastní zařízení a požádat o test. Endpoint POST /api/mobile-push kontroluje účet, aktivní roli, souhlas a vlastnictví zařízení. Test je omezen na jeden pokus za minutu a zařízení. Přijetí poskytovatelem nedokládá zobrazení na telefonu.

GET /api/mobile-push s CRON_SECRET kontroluje každé dvě minuty publikované pořady v následujících deseti minutách. Posílá jen osobní připomínky podle event_reminder_subscriptions a zapnutého push_enabled na zařízeních správců. Neodesílá e-mail ani zprávy cílovým skupinám. Záznam v notification_deliveries vzniká před odesláním. Při chybě není automatický opakovaný pokus. Neplatné registrace (404/410) se odstraňují. Zrušení odběru v profilu se vztahuje pouze na aktuální zařízení. Při odhlášení z menu se aplikace pokusí odběr odstranit.

Pro vypnutí pilotu odstraňte ARCHIMEDES_PUSH_PRIVATE a NEXT_PUBLIC_VAPID_PUBLIC_KEY z produkčního prostředí a nasaďte novou verzi. Před rozšířením ověřte přijetí na uzamčeném iPhonu a Androidu, otevření správného detailu, zrušení připomínky i odhlášení. Soukromý klíč patří pouze na server.

## Cíl

Uživatel má na jednom místě vidět, co je nového, a může si zapnout připomenutí konkrétního vysílání. PWA umožňuje instalaci webu na plochu telefonu a zobrazení počtu nepřečtených novinek na ikoně; externí push zprávy zůstávají vypnuté. Přístupové e-maily k vysílání nadále zajišťuje WebMeeting.

## Bezpečné pořadí zavádění

1. **Datový základ (tato změna):** preference kanálů, odběr připomenutí události, push subscription, interní schránka, fronta doručení a trvalý výběr cílových skupin.
2. **Uživatelské rozhraní (součást návrhu):** tlačítko „Připomenout“, centrum novinek a nastavení typů e-mailových upozornění. Push je viditelně označen jako dosud neaktivní.
3. **Instalovatelná PWA (součást návrhu):** manifest, značkové ikony, service worker bez cache uživatelských dat a registrace zařízení pouze po kliknutí uživatele. Push zůstává vypnutý bez VAPID konfigurace.
4. **Generování oznámení:** idempotentní plánovač připraví novinky a připomínky; stále bez aktivního externího odesílání.
5. **Kontrolovaný pilot:** testovací adresy a zařízení, metriky doručení, odhlášení a zpracování chyb.
6. **Postupná aktivace:** nejprve interní schránka, poté e-mail a nakonec push. Každý kanál má samostatný vypínač.

## Pravidla této etapy

- Automatické notifikace jsou ve výchozím stavu vypnuté (`notifications_enabled = false`).
- Výchozí politika doručení je pouze interní schránka (`in_app_only`). WebMeeting
  může rozesílat vlastní pozvánky a připomenutí, proto ARCHIMEDES nesmí vytvářet
  e-mailové ani push doručení, dokud správce výslovně nepotvrdí vlastnictví kanálu.
- Produkční účet WebMeetingu byl 15. 8. 2026 ověřen přímo v administraci:
  systémový přístupový e-mail se automaticky rozesílá 30 minut před setkáním.
  Vlastní šablona není nutná; při její absenci se použije systémová šablona.
  ARCHIMEDES proto drží 30minutové upozornění pouze v interním centru a nikdy
  pro něj nevytvoří e-mail ani push, a to ani při politice `archimedes_all`.
- WebMeeting rovněž používá systémovou šablonu pro potvrzení návštěvníkovi,
  který se sám zapíše k on-line setkání nebo k záznamu. ARCHIMEDES tento
  potvrzovací e-mail neduplikuje.
- Pro účet nejsou nastavené vlastní šablony pozvánek před setkáním, follow-upů
  ani automatické zprávy po zpracování záznamu. Případné budoucí změny těchto
  šablon vyžadují novou kontrolu vlastnictví kanálů.
- Jednotlivé nově publikované pořady se zobrazují pouze v centru novinek.
  Externí kanály se pro ně nepoužijí, dokud nevznikne souhrnný digest. Pokud
  současně připadne připomínka stejného pořadu, má přednost jediná připomínka.
- Vercel spouští idempotentní plánovač každých 10 minut. Zápis proběhne jen při
  `NOTIFICATION_GENERATION_ENABLED=true`; trasa je chráněná `CRON_SECRET`.
- iOS zobrazí počet nepřečtených novinek na ikoně PWA až po jednorázovém
  systémovém povolení oznámení. Centrum „Co je nového“ proto nabízí samostatné
  tlačítko pro toto povolení. Samotné povolení nevytvoří push subscription,
  nezapne e-mail ani nezačne odesílat push zprávy.
- Správce navíc musí u konkrétního připraveného vysílání výslovně zapnout
  „Aktivovat oznámení v aplikaci“. Aktuální politika se při uložení vždy nastaví
  na `in_app_only`, takže tato volba neodešle e-mail ani push.
- Každé budoucí doručení má jedinečný `dedupe_key`, aby se stejná zpráva neposlala dvakrát.
- Fronta a audit doručení jsou dostupné pouze serverové roli.
- Uživatel vidí a upravuje pouze vlastní preference, odběry a push zařízení.
- Administrátorem vybrané cílové skupiny se uloží k vysílání; po opětovném otevření se svévolně nepřepočítají.

## Co zatím záměrně chybí

- produkční VAPID klíč a serverové podepisování push zpráv,
- poskytovatel push zpráv a e-mailové šablony,
- zapnutí externího e-mailového nebo push odesílání v produkci,
- automatické odeslání příjemců do WebMeetingu.

Tyto části patří do samostatných, snadno vratných kroků po kontrole datového základu.

## Konfigurace připravená pro další etapu

- `NEXT_PUBLIC_VAPID_PUBLIC_KEY` – veřejná část VAPID klíče, kterou může obdržet prohlížeč. Bez ní zůstává tlačítko push vypnuté.
- Soukromý VAPID klíč se do klientského kódu ani repozitáře nesmí vložit. Bude uložen pouze jako serverové tajemství při zavedení odesílací služby.

Samotné doplnění veřejného klíče ještě nesmí zapnout plánovač ani hromadné odesílání. To patří až do kontrolovaného pilotu.

## Instalace pro běžného uživatele

- Veřejná adresa `/instalace` funguje bez přihlášení a nepoužívá technický pojem PWA.
- Průvodce rozpozná Android, Safari na iPhonu/iPadu, jiný prohlížeč na iOS a počítač.
- Android dostane vlastní instalační tlačítko, pokud prohlížeč nabídne nativní
  `beforeinstallprompt`; jinak uvidí krátký ruční postup.
- Safari na iOS ukáže tři kroky: Sdílet, Přidat na plochu, Přidat. Uživatel v
  Chrome či jiném iOS prohlížeči nejprve zkopíruje adresu a otevře ji v Safari.
- Nainstalovaná aplikace zobrazí potvrzení a přímý vstup do „Co je nového“.
- Odkaz na průvodce je trvale dostupný v mobilním menu portálu a v „Můj profil“.
- Instalační stránka je bez marketingového menu, plovoucí nabídky a žádosti o
  analytické cookies, aby uživatele nerušila od jediného úkolu.
- Instalace sama nezapíná e-mail ani push. O povolení čísla na ikoně rozhoduje
  uživatel samostatně v centru „Co je nového“.

## Značka a ikony PWA

- Od 16. 8. 2026 používá PWA dodaný znak ARCHIMEDES Live: černé malé „a“ s
  červeným štítkem „live“ na bílém podkladu. Původní červená ikona „A LIVE“ se
  už nemá používat.
- Zdroj značky je uložen jako `public/pwa-icon-source.jpg`. Skript
  `scripts/generate-pwa-icons.mjs` z něj opakovatelně vytváří běžné ikony 180,
  192 a 512 px, Apple Touch ikonu, favicon a samostatnou bezpečnou `maskable`
  variantu pro Android.
- Značka zabírá u běžných ikon nejvýše 82 % šířky a u `maskable` varianty 68 %,
  aby systémový kruhový nebo zaoblený ořez neodřízl znak ani štítek „live“.
- Manifest musí obsahovat běžné ikony 192 a 512 px s `purpose: "any"` a
  `pwa-icon-maskable-512.png` s `purpose: "maskable"`.
- Změna ikony nemění úvodní stránku PWA (`/portal/novinky`), přihlášení,
  oznámení, číselný odznak ani integraci s WebMeetingem.
- iOS může držet starou ikonu v systémové paměti. Pro jistou změnu musí uživatel
  odstranit existující A Live z plochy a znovu ji přidat přes Safari. Číselný
  odznak nepřečtených novinek bude fungovat i na nové ikoně.
- Produkční změna byla provedena v PR #189, sloučena do `main` jako commit
  `1d0a3f812d666c4799f44f8674a24518360d1cf4` a ověřena úspěšným CI i
  produkčním nasazením Vercelu.
