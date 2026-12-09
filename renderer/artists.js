// Banco de bandas/artistas -> tema.
// Os nomes podem ser escritos de qualquer jeito: a busca ignora acentos, maiúsculas, pontuação,
// "The", "&" x "e" e sufixos de YouTube como "- Topic" e "VEVO".
// Para adicionar a sua banda, escreva o nome na lista do tema que você quiser (separe por |).

const bandNames = (s) => s.split('|').map((x) => x.trim()).filter(Boolean);

const BAND_DB = {
  // ───────────── NU METAL (e rap metal / alt metal da mesma cena) ─────────────
  numetal: bandNames(`Linkin Park|Korn|KoЯn|Slipknot|System of a Down|Deftones|Limp Bizkit|Disturbed|Papa Roach|Staind|Godsmack|
    Mudvayne|Coal Chamber|Drowning Pool|Sevendust|P.O.D.|(hed) p.e.|Hed PE|Powerman 5000|Orgy|Crazy Town|Adema|
    Taproot|Trapt|Chevelle|Puddle of Mudd|Rage Against the Machine|Prophets of Rage|Mushroomhead|Otep|Kittie|
    Spineshank|Dope|Snot|Ill Niño|Soulfly|Machine Head|Amen|Alien Ant Farm|Incubus|Hoobastank|Three Days Grace|
    Breaking Benjamin|Seether|Saliva|Nonpoint|Flaw|Stone Sour|12 Stones|Lostprophets|Skindred|Hollywood Undead|
    Biohazard|Body Count|Clawfinger|Dog Eat Dog|Guano Apes|Mindless Self Indulgence|Pitchshifter|Static-X|
    Evanescence|Bloodywood|Spiritbox|Bad Omens|Fever 333|Code Orange|Ghostemane|Loathe|Vended|
    Motionless in White|Poppy|Wargasm|Nova Twins|Dropout Kings|Falling in Reverse|Cane Hill|Vein.fm|
    Sleep Token|Bring Me the Horizon|Fire From the Gods|Dry Kill Logic|Chimaira|Kid Rock|
    Godhead|Primer 55|American Head Charge|Dead by Wednesday|Dir en grey|Maximum the Hormone|
    Man with a Mission|Crossfaith|Ankor|Tallah|Kublai Khan|Sylar|Jinjer|Wage War|Beartooth|Bad Wolves|
    Ice Nine Kills|Hollow Front|Raging Speedhorn|Mnemic|Deadsy|Dredg|Jonathan Davis|Mike Shinoda|Fort Minor|
    Chester Bennington|Grey Daze|Dead by Sunrise|Cavalera Conspiracy|Max Cavalera|Planet Hemp|Project46|Hateen|
    Rodox|Raimundos|Matanza|Rancore|Ego Kill Talent|Nação Zumbi`),

  // ───────────── METAL ─────────────
  metal: bandNames(`Metallica|Iron Maiden|Black Sabbath|Judas Priest|Pantera|Dio|Ozzy Osbourne|Motörhead|Dream Theater|
    Helloween|Blind Guardian|Sabaton|Avenged Sevenfold|Five Finger Death Punch|Volbeat|Ghost|Gojira|Mastodon|
    Trivium|Angra|Shaman|Almah|Epica|Nightwish|Within Temptation|Manowar|Accept|Scorpions|Saxon|Rainbow|
    Deep Purple|Stratovarius|Gamma Ray|Edguy|Rhapsody of Fire|Powerwolf|Dragonforce|Hammerfall|Primal Fear|
    Symphony X|Queensrÿche|Fates Warning|Savatage|Trans-Siberian Orchestra|Halestorm|Alter Bridge|Shinedown|
    Bullet for My Valentine|Hellyeah|Black Label Society|Zakk Wylde|Down|Corrosion of Conformity|Clutch|
    Baroness|Kvelertak|Ghost BC|Dr. Sin|Viper|Hangar|Tarja|Delain|Kamelot|Sonata Arctica|Amaranthe|
    Beast in Black|Battle Beast|Lordi|Twisted Sister|WASP|W.A.S.P.|Dokken|Whitesnake|Skid Row|Mötley Crüe|
    Poison|Ratt|Quiet Riot|Warrant|Cinderella|Winger|Europe|Yngwie Malmsteen|Joe Satriani|Steve Vai`),

  extreme: bandNames(`Lamb of God|Slayer|Megadeth|Anthrax|Testament|Exodus|Kreator|Sodom|Destruction|Overkill|Death Angel|Death|
    Cannibal Corpse|Morbid Angel|Obituary|Carcass|Napalm Death|Opeth|Dimmu Borgir|Mayhem|Emperor|Gorgoroth|
    Darkthrone|Behemoth|Cradle of Filth|Immortal|Bathory|Venom|Arch Enemy|At the Gates|In Flames|
    Dark Tranquillity|Children of Bodom|Amon Amarth|Slaughter to Prevail|Krisiun|Sarcófago|Korzus|
    Torture Squad|Sepultura|Ratos de Porão|Claustrofobia|Vulcano|Dorsal Atlântica|Violator|Nervosa|Lorna Shore|
    Fit for an Autopsy|Whitechapel|Suicide Silence|Thy Art Is Murder|Cattle Decapitation|Decapitated|Vader|
    Nile|Deicide|Entombed|Bolt Thrower|Hypocrisy|Meshuggah|Between the Buried and Me|Gorguts|Dying Fetus|
    Unleash the Archers|Eluveitie|Insomnium|Katatonia|Paradise Lost|Anathema|My Dying Bride|Electric Wizard|
    Sleep|Bongripper|Mgła|Batushka|Power Trip|Municipal Waste|Havok|Vektor|Gatecreeper|Spirit Adrift`),

  metalcore: bandNames(`Hatebreed|Killswitch Engage|As I Lay Dying|Parkway Drive|Architects|Asking Alexandria|Of Mice & Men|Memphis May Fire|
    August Burns Red|Underoath|Atreyu|Converge|Every Time I Die|I Prevail|Knocked Loose|Pierce the Veil|
    Sleeping with Sirens|Silverstein|A Day to Remember|Black Veil Brides|Escape the Fate|Bury Your Dead|
    Shadows Fall|Unearth|Darkest Hour|Caliban|Heaven Shall Burn|Callejon|Northlane|Polaris|Ocean Grove|
    Currents|Erra|Invent Animate|Periphery|Tesseract|Animals as Leaders|Counterparts|Stick to Your Guns|Terror|
    Madball|Agnostic Front|Sick of it All|Comeback Kid|Gallows|Thursday|Saosin|Alexisonfire|La Dispute|
    Touché Amoré|Title Fight|Glassjaw|Dance Gavin Dance|Hundredth|Emmure|Attila|Carnifex|Chelsea Grin|
    Born of Osiris|After the Burial|Veil of Maya|Bleeding Through|Haste the Day|The Devil Wears Prada|
    Miss May I|Fit for a King|Dead Fish|Facada|Cro-Mags|Bad Brains|Minor Threat`),

  // ───────────── PUNK / POP PUNK / GRUNGE / ROCK ─────────────
  punk: bandNames(`Ramones|Sex Pistols|The Clash|Dead Kennedys|Misfits|Bad Religion|Black Flag|Social Distortion|Rancid|
    The Exploited|Discharge|Cólera|Inocentes|Garotos Podres|Restos de Nada|NOFX|Pennywise|Rise Against|
    Anti-Flag|Dropkick Murphys|Flogging Molly|Descendents|The Stooges|New York Dolls|Buzzcocks|Fugazi|Refused|
    The Offspring|Lagwagon|Strung Out|Face to Face|The Damned|Stiff Little Fingers|The Undertones|X-Ray Spex|
    The Adicts|Subhumans|GBH|Anti Nowhere League|Millencolin|Propagandhi|Bouncing Souls|Alkaline Trio|
    The Distillers|Against Me!|Frank Turner|Idles|Fontaines D.C.|Sleaford Mods|Turnstile|Gel|
    Amyl and the Sniffers|Viagra Boys|Pussy Riot|Armagedom|Ação Direta|Mukeka di Rato|Os Replicantes|
    Plebe Rude|Camisa de Vênus`),

  poppunk: bandNames(`blink-182|Green Day|Sum 41|Good Charlotte|Simple Plan|Paramore|Fall Out Boy|My Chemical Romance|
    Panic! at the Disco|Taking Back Sunday|The Used|Yellowcard|All Time Low|Avril Lavigne|New Found Glory|
    Jimmy Eat World|Dashboard Confessional|Boys Like Girls|Mayday Parade|State Champs|Neck Deep|
    Machine Gun Kelly|Willow|The All-American Rejects|Anberlin|Hawthorne Heights|Senses Fail|Story of the Year|
    Motion City Soundtrack|Say Anything|Saves the Day|Bayside|The Wonder Years|Knuckle Puck|Real Friends|
    Movements|Waterparks|Pvris|Charlie Brown Jr.|CPM 22|Fresno|NX Zero|Pavilhão 9|Strike|Hori|Tihuana|Restart|
    Cine|Dibob|Zebrahead|Bowling for Soup|Relient K|Hellogoodbye|Mest|Allister|Midtown|Weezer|Rivers Cuomo|mgk`),

  grunge: bandNames(`Nirvana|Pearl Jam|Soundgarden|Alice in Chains|Stone Temple Pilots|Mudhoney|Screaming Trees|
    Temple of the Dog|Mad Season|Melvins|Hole|L7|Bush|Silverchair|Candlebox|Audioslave|Tad|Green River|
    Chris Cornell|Eddie Vedder|Layne Staley|Mother Love Bone|The Smashing Pumpkins|Live|Collective Soul|
    Blind Melon|Local H|Veruca Salt|Sleater-Kinney|Babes in Toyland|7 Year Bitch|Seven Mary Three|Toadies|
    Everclear|Gin Blossoms|Sponge`),

  rock: bandNames(`Led Zeppelin|The Rolling Stones|The Beatles|The Who|Queen|AC/DC|Aerosmith|Kiss|Guns N' Roses|Bon Jovi|
    Van Halen|Def Leppard|Eagles|Fleetwood Mac|Creedence Clearwater Revival|The Doors|Jimi Hendrix|Cream|
    Lynyrd Skynyrd|ZZ Top|Journey|Foreigner|Boston|Heart|U2|Foo Fighters|Red Hot Chili Peppers|Muse|Oasis|
    The Killers|Kings of Leon|Imagine Dragons|Greta Van Fleet|Måneskin|Royal Blood|Queens of the Stone Age|
    The Black Keys|Nickelback|Creed|Black Stone Cherry|Bryan Adams|Dire Straits|Tom Petty|Bruce Springsteen|
    Bob Seger|Meat Loaf|Billy Idol|Joan Jett|Alice Cooper|David Bowie|T. Rex|Elton John|Lenny Kravitz|
    Chuck Berry|Elvis Presley|Little Richard|Jerry Lee Lewis|Buddy Holly|Roy Orbison|The Kinks|The Animals|
    The Beach Boys|Santana|Steppenwolf|Black Crowes|Rival Sons|Airbourne|Thin Lizzy|Status Quo|Slade|Sweet|
    Free|Bad Company|Legião Urbana|Barão Vermelho|Titãs|Os Paralamas do Sucesso|Capital Inicial|Ira!|
    Engenheiros do Hawaii|Skank|Jota Quest|Los Hermanos|Raul Seixas|Rita Lee|Os Mutantes|RPM|Kid Abelha|
    Lulu Santos|Cazuza|Biquini Cavadão|Nando Reis|O Rappa|Detonautas|Pitty|Chico Science & Nação Zumbi|Lobão|
    Ultraje a Rigor|Mamonas Assassinas|Blitz|Magazine|Rádio Táxi|Roupa Nova|Fábio Jr.|Marcelo Nova|
    Humberto Gessinger|Frejat|Supercombo|Scalene|Boogarins|Vespas Mandarinas|Maglore|Nenhum de Nós|Placebo|
    Gotthard`),

  indie: bandNames(`Arctic Monkeys|The Strokes|Radiohead|Tame Impala|Vampire Weekend|The 1975|Foster the People|MGMT|
    Twenty One Pilots|Cage the Elephant|Phoenix|alt-J|The National|Bon Iver|Fleet Foxes|The Smiths|Morrissey|
    Pixies|Sonic Youth|Neutral Milk Hotel|Mac DeMarco|Beach House|Cigarettes After Sex|Wallows|Glass Animals|
    Florence + the Machine|Hozier|Gorillaz|Kasabian|Blur|Suede|Pulp|The Verve|Stone Roses|The Libertines|
    Franz Ferdinand|Bloc Party|Interpol|Yeah Yeah Yeahs|The Wombats|Two Door Cinema Club|Death Cab for Cutie|
    Modest Mouse|Built to Spill|Pavement|The Shins|Belle and Sebastian|Arcade Fire|Spoon|Car Seat Headrest|
    Big Thief|Phoebe Bridgers|boygenius|Japanese Breakfast|Clairo|Beabadoobee|Girl in Red|Men I Trust|
    Tom Odell|James Bay|George Ezra|Lewis Capaldi|Passenger|Bastille|Coldplay|Keane|Snow Patrol|Travis|Elbow|
    Editors|White Lies|Catfish and the Bottlemen|Sam Fender|Wet Leg|Dry Cleaning|Black Midi|Terno Rei|
    Francisco el Hombre|Cícero|Vanguart|Apanhador Só|Medulla|Selvagem|Lana Del Rey|Lorde|Mitski|Radical Face|
    Rex Orange County|Steve Lacy|Hippo Campus|Peach Pit`),

  prog: bandNames(`Pink Floyd|Rush|Yes|Genesis|King Crimson|Emerson, Lake & Palmer|Jethro Tull|Tool|Porcupine Tree|
    Steven Wilson|Gentle Giant|Camel|Kansas|Supertramp|Pain of Salvation|Riverside|Haken|Caravan|Hawkwind|
    Jefferson Airplane|Grateful Dead|Marillion|A Perfect Circle|Puscifer|Karnivool|Leprous|Ihsahn|Mars Volta|
    The Mars Volta|At the Drive-In|King Gizzard & the Lizard Wizard|Pond|Ozric Tentacles|Can|Neu!|Faust|
    Tangerine Dream|Vangelis|Alan Parsons Project|Electric Light Orchestra|Procol Harum|Moody Blues|
    Barclay James Harvest|Renaissance|Premiata Forneria Marconi|Banco del Mutuo Soccorso|Terreno Baldio|
    Violeta de Outono|Sá, Rodrix & Guarabyra|O Terço|Casa das Máquinas`),

  gothic: bandNames(`The Cure|Siouxsie and the Banshees|Bauhaus|The Sisters of Mercy|Fields of the Nephilim|Joy Division|
    Dead Can Dance|Cocteau Twins|Lacuna Coil|Type O Negative|HIM|The 69 Eyes|Lord of the Lost|Chelsea Wolfe|
    Zola Jesus|Mortiis|Theatres des Vampires|Xandria|Sirenia|Tristania|The Gathering|Leaves' Eyes|Moonspell|
    Rotting Christ|Emilie Autumn|Nick Cave and the Bad Seeds|Nick Cave|She Wants Revenge|The Birthday Massacre|
    Kerli|Poe|VNV Nation|London After Midnight|Sopor Aeternus|Death in June|Diary of Dreams|Blutengel|
    Mono Inc.|Unheilig|Oomph!|Eisbrecher|Das Ich|Qntal|Faun|Heilung|Wardruna|Myrkur|Lingua Ignota`),

  industrial: bandNames(`Nine Inch Nails|Rammstein|Marilyn Manson|Ministry|Fear Factory|KMFDM|Skinny Puppy|Front 242|Godflesh|
    Rob Zombie|White Zombie|Gravity Kills|Combichrist|Nitzer Ebb|Celldweller|Health|Author & Punisher|
    Youth Code|Black Light Burns|Lords of Acid|Download|Front Line Assembly|Pig|Revolting Cocks|
    My Life with the Thrill Kill Kult|Psyclon Nine|Hanzel und Gretyl|Nachtmahr|Rotersand|Genitorturers|Filter|
    Stabbing Westward|Gary Numan|Throbbing Gristle|Einstürzende Neubauten|Laibach|The Kovenant|Samael|Sybreed`),

  // ───────────── POP & ASIA ─────────────
  pop: bandNames(`Taylor Swift|Ariana Grande|Dua Lipa|Billie Eilish|Ed Sheeran|Justin Bieber|Selena Gomez|Katy Perry|
    Lady Gaga|Rihanna|Beyoncé|Britney Spears|Madonna|Michael Jackson|Bruno Mars|The Weeknd|Harry Styles|
    Olivia Rodrigo|Sabrina Carpenter|Chappell Roan|Miley Cyrus|Shawn Mendes|Charlie Puth|Adele|Sia|Lizzo|
    Doja Cat|Camila Cabello|Demi Lovato|Jonas Brothers|One Direction|Backstreet Boys|*NSYNC|NSYNC|Spice Girls|
    ABBA|Maroon 5|OneRepublic|Halsey|Tate McRae|Gracie Abrams|Troye Sivan|Kylie Minogue|Cyndi Lauper|
    Whitney Houston|Mariah Carey|Celine Dion|Christina Aguilera|Pink|P!nk|Kelly Clarkson|Jessie J|
    Ellie Goulding|Rita Ora|Zara Larsson|Charli XCX|Carly Rae Jepsen|Meghan Trainor|Lauv|Dean Lewis|Sam Smith|
    Calum Scott|Rag'n'Bone Man|Ava Max|Bebe Rexha|Dove Cameron|Conan Gray|Role Model|Benson Boone|Teddy Swims|
    Anitta|Pabllo Vittar|Luísa Sonza|Gloria Groove|Manu Gavassi|Vitor Kley|Melim|Tiago Iorc|Lagum|Sandy|
    Sandy & Junior|Wanessa Camargo|Kelly Key|Rouge|Lia Clark|Duda Beat|Marina Sena|Jão|Clarice Falcão|
    Kell Smith|Giulia Be|Sophie Ellis-Bextor|Robyn|Lykke Li|Tove Lo|Mø|Aurora|Birdy|Dido|Natalie Imbruglia|
    Alanis Morissette|Sheryl Crow|Gwen Stefani|Hilary Duff|Lindsay Lohan|Ashlee Simpson|Vanessa Carlton|
    Michelle Branch|Kesha|Ke$ha|Pitbull|Flo Rida|LMFAO|Black Eyed Peas|will.i.am|Jason Derulo|
    Justin Timberlake|Robbie Williams|Take That|Westlife|Boyzone|Five|Hanson|Aqua|Vengaboys|Ace of Base|
    Roxette|Savage Garden|Rick Astley|Bananarama|Wham!|George Michael`),

  kpop: bandNames(`BTS|BLACKPINK|Stray Kids|TWICE|NewJeans|aespa|SEVENTEEN|EXO|Red Velvet|ITZY|(G)I-DLE|LE SSERAFIM|IVE|
    ENHYPEN|TXT|Tomorrow X Together|ATEEZ|Girls' Generation|BIGBANG|2NE1|PSY|MONSTA X|NCT|NCT 127|NCT Dream|
    Super Junior|SHINee|GOT7|MAMAMOO|ZEROBASEONE|ILLIT|BABYMONSTER|Jungkook|Jimin|V|Jin|SUGA|Agust D|RM|j-hope|
    Jennie|Lisa|Rosé|Jisoo|IU|Taeyeon|Sunmi|HyunA|CL|Chungha|Dreamcatcher|fromis_9|STAYC|KISS OF LIFE|NMIXX|
    Kep1er|WJSN|Apink|AOA|f(x)|miss A|Wonder Girls|Kara|T-ara|Epik High|Dean|Crush|Zico|Jay Park|DPR Live|
    Eric Nam|Wonho|Taemin|Key|Kai|BOA|Rain|G-Dragon|Taeyang|Daesung|Seungri|Paul Kim|AKMU|Akdong Musician|10cm|
    Younha|BOL4|Bolbbalgan4|Day6|The Rose|N.Flying|CNBLUE|FTISLAND|Winner|iKON|Treasure|P1Harmony|Cravity|
    The Boyz|Victon|Oneus|VERIVERY|SF9|XG|Hearts2Hearts|Billlie|tripleS|Xdinary Heroes`),

  jpop: bandNames(`YOASOBI|Ado|Kenshi Yonezu|Official HIGE DANdism|King Gnu|LiSA|Aimer|Utada Hikaru|Perfume|Babymetal|X Japan|
    ONE OK ROCK|RADWIMPS|Mrs. GREEN APPLE|Fujii Kaze|Eve|Yorushika|ZUTOMAYO|Hatsune Miku|Reol|Vaundy|
    back number|Spitz|L'Arc~en~Ciel|UVERworld|ASIAN KUNG-FU GENERATION|Linked Horizon|Mariya Takeuchi|
    Tatsuro Yamashita|Anri|Miki Matsubara|Hikaru Utada|Ayumi Hamasaki|Namie Amuro|Kyary Pamyu Pamyu|Arashi|
    SMAP|AKB48|Nogizaka46|Sakurazaka46|Hinatazaka46|Morning Musume|Momoiro Clover Z|Yui|Kana-Boon|
    Sekai no Owari|Bump of Chicken|Flow|Hello Sleepwalkers|Natori|Gen Hoshino|Hoshino Gen|Tani Yuuki|
    Creepy Nuts|Yuuri|Yama|Kanaria|Wanuka|Chinozo|Ayase|Lilas Ikuta|ikura|Nulut|Sou|Yojohan|Camellia|Yunomi|
    Kikuo|DECO*27|Mafumafu|Soraru|After the Rain|Hachi|Okamoto's|Sheena Ringo|Tokyo Jihen|Number Girl|
    ZAZEN BOYS|Ling Tosite Sigure|Polkadot Stingray|Cö shu Nie|Scandal|Silent Siren|Band-Maid|The Pillows|
    Ellegarden|Hysteric Blue|Orange Range|Kobukuro|Mr.Children|Southern All Stars|Yumi Matsutoya|Anzen Chitai|
    Chage and Aska|B'z|Glay|Luna Sea|The GazettE|Malice Mizer|Mucc|Alice Nine|Yuki Kajiura|Hiroyuki Sawano|
    Yoko Kanno`),

  rnb: bandNames(`Usher|Alicia Keys|SZA|Frank Ocean|Brent Faiyaz|Daniel Caesar|H.E.R.|Summer Walker|Jhené Aiko|Miguel|Giveon|
    Khalid|Brandy|Aaliyah|Destiny's Child|TLC|Mary J. Blige|Erykah Badu|D'Angelo|Lauryn Hill|Marvin Gaye|
    Stevie Wonder|Al Green|Aretha Franklin|Otis Redding|Sam Cooke|Amy Winehouse|Leon Bridges|Anderson .Paak|
    Jorja Smith|Raye|Tim Maia|Ne-Yo|Chris Brown|Trey Songz|Bryson Tiller|Partynextdoor|Kehlani|Ella Mai|
    Normani|Chloe x Halle|Victoria Monét|Muni Long|Coco Jones|Tinashe|Ciara|Monica|Toni Braxton|Janet Jackson|
    Boyz II Men|Jodeci|Dru Hill|112|Blackstreet|Next|Xscape|En Vogue|SWV|Ginuwine|Maxwell|Musiq Soulchild|
    Jill Scott|India.Arie|Anita Baker|Luther Vandross|Teddy Pendergrass|Barry White|Smokey Robinson|
    The Temptations|Four Tops|The Supremes|Diana Ross|Gladys Knight|Etta James|Ray Charles|Bill Withers|
    Curtis Mayfield|Isaac Hayes|Lionel Richie|Commodores|Sade|Lalah Hathaway|Snoh Aalegra|Mahalia|Joy Crookes|
    Celeste|Michael Kiwanuka|Black Pumas|Durand Jones|Charles Bradley|Sharon Jones & The Dap-Kings|Seu Jorge|
    Liniker|Iza|Ellen Oléria|Tássia Reis|Luedji Luna|Xênia França|Margareth Menezes`),

  disco: bandNames(`Bee Gees|Donna Summer|Chic|Earth, Wind & Fire|Kool & the Gang|Sister Sledge|Gloria Gaynor|Village People|
    Boney M.|Parliament|Funkadelic|James Brown|Prince|Sly & the Family Stone|Jamiroquai|Chaka Khan|
    The Jacksons|Silk Sonic|Nile Rodgers|KC and the Sunshine Band|Rose Royce|The Trammps|Anita Ward|
    Candi Staton|Thelma Houston|Evelyn "Champagne" King|Cheryl Lynn|Lipps Inc.|Heatwave|Ohio Players|
    The Gap Band|Cameo|Zapp|Roger Troutman|Rick James|Tower of Power|The Meters|Lakeside|Shalamar|Odyssey|
    Peaches & Herb|Hall & Oates|Captain & Tennille|Sylvester|Patrick Hernandez|Cerrone|Giorgio Moroder|
    Alicia Bridges|Vicki Sue Robinson|Mark Ronson|Breakbot|Todd Terje|Purple Disco Machine|Roosevelt|Cassius|
    Dimitri from Paris|Jessie Ware|Banda Black Rio|Azymuth|Cassiano|Hyldon|Sandra de Sá|As Frenéticas`),

  // ───────────── RAP / TRAP / FUNK BR ─────────────
  hiphop: bandNames(`Eminem|Jay-Z|Kanye West|Ye|Kendrick Lamar|Drake|J. Cole|Nas|2Pac|Tupac|The Notorious B.I.G.|Biggie|
    Snoop Dogg|Dr. Dre|50 Cent|Wu-Tang Clan|Run-DMC|Public Enemy|A Tribe Called Quest|OutKast|Ice Cube|N.W.A|
    Lil Wayne|Nicki Minaj|Cardi B|Tyler, the Creator|Childish Gambino|Mac Miller|Logic|Macklemore|LL Cool J|
    Beastie Boys|Busta Rhymes|Missy Elliott|Fugees|Cypress Hill|Mobb Deep|DMX|Ludacris|Nelly|T.I.|2 Chainz|
    Big Sean|Chance the Rapper|Joey Bada$$|Denzel Curry|Pusha T|Rick Ross|Meek Mill|Wale|Kid Cudi|Lupe Fiasco|
    Common|Talib Kweli|Mos Def|Yasiin Bey|Black Thought|The Roots|De La Soul|Gang Starr|Eric B. & Rakim|
    KRS-One|Big Daddy Kane|Slick Rick|MF DOOM|Madvillain|Danny Brown|JPEGMAFIA|Earl Sweatshirt|Vince Staples|
    ScHoolboy Q|Jay Rock|Ab-Soul|Isaiah Rashad|Brockhampton|Doechii|Megan Thee Stallion|Latto|GloRilla|
    Saweetie|City Girls|Ice Spice|Flo Milli|Rapsody|Little Simz|Stormzy|Skepta|Dave|Giggs|Wiley|Dizzee Rascal|
    Kano|Tinie Tempah|Aitch|Central Cee|Headie One|Slowthai|NF|Hopsin|Tech N9ne|Twista|Bone Thugs-N-Harmony|
    Three 6 Mafia|UGK|Geto Boys|Scarface|8Ball & MJG|Master P|Cam'ron|Dipset|Ja Rule|Fat Joe|Big Pun|Lil' Kim|
    Foxy Brown|Eve|Queen Latifah|Salt-N-Pepa|MC Lyte|Racionais MC's|Emicida|Criolo|Djonga|BK'|
    Baco Exu do Blues|Rashid|Projota|Marcelo D2|Gabriel o Pensador|Facção Central|MV Bill|Rappin Hood|Thaíde|
    Sabotage|RZO|Xis|Flora Matos|Rincon Sapiência|Black Alien|Haikaiss|Costa Gold|Karol Conká|Rael|Hungria|
    Hungria Hip Hop|Tribo da Periferia|Dexter|Mano Brown|Febem|Ndee Naldinho|Max B.O.|Ret|Filipe Ret|Don L|
    Drik Barbosa|Tasha & Tracie|Bivolt|Clara Lima|Mc Tha|Cynthia Luz|Papatinho|Brô MC's|Oriente|Bia Ferreira|
    Dory de Oliveira|Kamau|Ryu, the Runner`),

  trap: bandNames(`Travis Scott|Future|Migos|Offset|Quavo|Takeoff|Lil Baby|Gunna|Young Thug|21 Savage|Metro Boomin|
    Playboi Carti|Lil Uzi Vert|Lil Yachty|Roddy Ricch|Pop Smoke|Juice WRLD|XXXTENTACION|Lil Peep|Post Malone|
    Polo G|Lil Durk|Chief Keef|Fetty Wap|Kodak Black|DaBaby|Don Toliver|Gucci Mane|Waka Flocka Flame|
    Ski Mask the Slump God|Trippie Redd|$uicideboy$|City Morgue|Fivio Foreign|Sheff G|Digga D|Kordhell|DVRST|
    Hensonn|Ghostface Playa|Lil Tecca|Lil Mosey|Iann Dior|NLE Choppa|Rod Wave|NBA YoungBoy|
    YoungBoy Never Broke Again|Moneybagg Yo|Key Glock|Young Dolph|Yeat|Destroy Lonely|Ken Carson|Homixide Gang|
    Rich the Kid|A Boogie wit da Hoodie|Lil Skies|Smokepurpp|Lil Pump|6ix9ine|Tekashi 69|Famous Dex|Gunplay|
    Matuê|Veigh|Orochi|L7NNON|Xamã|Kyan|Chefin|Teto|WIU|Sant|Recayd Mob|Luccas Carlos|Cabelinho|Mc Cabelinho|
    Borges|Duzz|Derek|Oruam|Mc Oruam|Tz da Coronel|Bielzin|Cesar MC|Fleezus|Ajuliacosta|Yunk Vino|Nagalli|
    Kamaitachi|Brandão|Pelé MilFlows|DK 47|Cacife Clandestino|Chris MC|Neguim|Azzy|Dfideliz|BRKLYN|Lil Nas X|
    Saint Jhn|Tyga|Jackboys|Sauce Walka|Slim Jxmmi|Swae Lee|Rae Sremmurd|Young M.A|Pooh Shiesty|Big30`),

  funkbr: bandNames(`MC Kevinho|MC Livinho|MC Cabelinho|MC Don Juan|MC Hariel|MC Ryan SP|MC PH|MC Poze do Rodo|MC Daleste|
    MC Guimê|MC Lan|MC Fioti|MC Kekel|MC Marcinho|MC Marcelly|Pocah|Tati Quebra Barraco|Valesca Popozuda|
    Dennis DJ|DJ Rennan da Penha|MC Bin Laden|MC Pedrinho|MC Dricka|MC Carol|MC Tuto|MC Menor da VG|MC Davi|
    MC IG|MC Joãozinho VT|MC Teteu|Os Hawaianos|Bonde do Tigrão|Claudinho & Buchecha|Furacão 2000|DJ GBR|
    MC Kapela|MC Cidinho & Doca|MC Smith|MC Gustta|MC Paiva|MC Neguinho do Kaxeta|MC Marcio G|Mr. Catra|
    MC Catra|Cidinho & Doca|Deize Tigrona|Gaiola das Popozudas|MC Sapão|MC Duduzinho|MC Maneirinho|MC Maylon|
    MC Rodolfinho|MC Rita|MC Mirella|MC Jottapê|MC Pikachu|MC GP|MC Danny|MC Gury|Kevin o Chris|Kevinho|
    Jerry Smith|Delano|Lexa|Lexa Mc|Brisa Star|Pepê & Neném|Leozinho ZS|DJ Yuri Martins|DJ Arana|
    DJ WS da Igrejinha|DJ Gabriel do Borel|DJ 900|DJ Lukinha|DJ Glenner|DJ Boy|DJ Pedrinho|Lucas e Orelha|
    Mc Magrinho|Mc Cassiano|Mc Zaac|Zaac|Kondzilla|Mc Hollywood|Mc Ingryd|Mc Pozinho|Mc Pipokinha|Mc Tikão|
    Mc Vitin LC|Mc Vitin da Igrejinha|Mc Lele JP|Mc Leozinho|Mc Rennan|Mc Soffia|Rennan da Penha|Dj Marlboro|
    Marlboro|Fernanda Abreu`),

  // ───────────── BRASIL (música popular) ─────────────
  pagode: bandNames(`Grupo Revelação|Exaltasamba|Raça Negra|Thiaguinho|Péricles|Sorriso Maroto|Turma do Pagode|Menos é Mais|
    Jeito Moleque|Belo|Alexandre Pires|Art Popular|Pixote|Dilsinho|Os Travessos|Molejo|Só Pra Contrariar|
    Katinguelê|Negritude Junior|Fundo de Quintal|Zeca Pagodinho|Arlindo Cruz|Beth Carvalho|Martinho da Vila|
    Bezerra da Silva|Mumuzinho|Ferrugem|Vitor Fernandes|Dudu Nobre|Sambô|Xande de Pilares|Cartola|
    Paulinho da Viola|Clara Nunes|Jorge Aragão|Almir Guineto|Alcione|Elza Soares|Adoniran Barbosa|Noel Rosa|
    Clementina de Jesus|Originais do Samba|Nelson Cavaquinho|Vou pro Sereno|Samba de Raiz|Imaginasamba|Soweto|
    Harmonia do Samba|Terra Samba|Tiee|Tá Na Mente|Ludmilla|Thiaguinho & Tardezinha|Tardezinha|Mart'nália|
    Teresa Cristina|Diogo Nogueira|Marcelinho Freitas|Leci Brandão|Dona Ivone Lara|Monarco|Zé Keti|Candeia|
    Wilson Batista|Ary Barroso|Revelação|Grupo Clareou|Grupo Raça|Pique Novo|Grupo Bom Gosto|Grupo Sapucahy|
    Sensação|Rodriguinho|Duas Medidas|Tomate|Grupo Tradição|Raça Pura|Os Morenos|Samprazer|Pagode do Neguinho`),

  sertanejo: bandNames(`Jorge & Mateus|Henrique & Juliano|Zé Neto & Cristiano|Marília Mendonça|Maiara & Maraisa|Gusttavo Lima|
    Luan Santana|Michel Teló|Bruno & Marrone|Chitãozinho & Xororó|Zezé Di Camargo & Luciano|Leandro & Leonardo|
    Milionário & José Rico|Tião Carreiro e Pardinho|Chico Rey & Paraná|João Paulo & Daniel|Victor & Leo|
    César Menotti & Fabiano|Fernando & Sorocaba|Israel & Rodolffo|Matheus & Kauan|Lauana Prado|Ana Castela|
    Luísa & Maurílio|Simone Mendes|Simaria|Naiara Azevedo|Bruno & Barretto|Hugo & Guilherme|
    Hugo Pena & Gabriel|Fernando Zor|Guilherme & Benuto|Léo Foguete|Murilo Huff|Eduardo Costa|Felipe Araújo|
    Gustavo Mioto|Diego & Victor Hugo|Jads & Jadson|Cleber & Cauan|Pedro Paulo & Alex|Edson & Hudson|
    Rio Negro & Solimões|Trio Parada Dura|Daniel|Sérgio Reis|Almir Sater|Renato Teixeira|
    Pena Branca & Xavantinho|Zilo & Zalo|Zé Felipe|Lucas Lucco|Day & Lara|Mari Fernandez|Marcos & Belutti|
    Thaeme & Thiago|Paula Fernandes|Rick & Renner|Humberto & Ronaldo|Munhoz & Mariano|João Neto & Frederico|
    Gino & Geno|Rionegro & Solimões|Cristiano Araújo|Gabriel Diniz|Joao Bosco & Vinicius|João Bosco & Vinícius|
    Diego & Arnaldo|Trio da Huanna|Zé Henrique & Gabriel|Hugo & Tiago|Thiago & Graciano|
    Luiz Henrique & Leonardo|Fred & Gustavo|Guilherme & Santiago|Léo & Raphael|Bruno Rosa|Carlos & Jader|
    Dino Franco & Moraes|Cezar & Paulinho|Carreirinho|Gian & Giovani|Guilherme Dantas|Lucas Reis & Thácio|
    Pablo|Matogrosso & Mathias|Tonico & Tinoco|Liu & Léo|Cesar & Paulinho|Chrystian & Ralf|Rick Sollo|
    Jhonny & Rafael|Matheus Fernandes|Henrique & Diego|Alan & Alex|Bruninho & Davi|Gabriel Gava|Léo Magalhães|
    Tayrone|Raphaela Santos|Rafa & Pipe|Dom Vittor & Gabriel|Zé Ricardo & Thiago|Os Bertusso|Ícaro & Gilmar|
    Rayane & Rafaela`),

  forro: bandNames(`Luiz Gonzaga|Dominguinhos|Jackson do Pandeiro|Falamansa|Mastruz com Leite|Calcinha Preta|Aviões do Forró|
    Wesley Safadão|Garota Safada|Xand Avião|Solteirões do Forró|Magníficos|Limão com Mel|Cavaleiros do Forró|
    Mano Walter|Frank Aguiar|Zé Vaqueiro|João Gomes|Natanzinho Lima|Nattan|Tarcísio do Acordeon|
    Os Barões da Pisadinha|Barões da Pisadinha|Eric Land|Ávine Vinny|Pedro Sampaio|Taty Girl|Manu Batidão|
    Elba Ramalho|Alceu Valença|Bell Marques|Ivete Sangalo|Claudia Leitte|Daniela Mercury|Chiclete com Banana|
    Asa de Águia|Banda Eva|Olodum|Timbalada|Netinho|É o Tchan|Parangolé|Léo Santana|Psirico|Tuca Fernandes|
    Banda Calypso|Joelma|Companhia do Calypso|Gaby Amarantos|Dorgival Dantas|Santanna o Cantador|Flávio José|
    Flavio Jose|Geraldo Azevedo|Marinês|Trio Nordestino|Trio Virgulino|Trio Juazeiro|Sivuca|Quinteto Violado|
    Zé Ramalho|Cascavelles|Rastapé|Cavalo de Pau|Dorgival|Bruno Rocha|Pablo|Pablo do Arrocha|Nadson o Ferinha|
    Thiago Aquino|Kelly Pink|Márcia Fellipe|Danieze Santiago|Lucy Alves|Mestrinho|Targino Gondim|
    Petrúcio Amorim|Flávio Leandro|Cheiro de Amor|Carlinhos Brown|Saia Rodada|Babado Novo|Xodó|Gatinha Manhosa|
    Banda Magníficos|Forró Real|Henry Freitas|Nego do Borel|Dj Ivis|Nattanzinho|Aldair Playboy|Jonas Esticado|
    Felipe Amorim|Thullio Milionário|Vitinho Imperador|Allan Natal|Marcynho Sensação|Silvanno Salles|
    Fernando Mendes|Adelmario Coelho|Raí Saia Rodada|Edy Lemond|Zé Cantor|Oh Polêmico|Nonato Neto|Mc Mari|
    Mc Danny`),

  mpb: bandNames(`Caetano Veloso|Gilberto Gil|Chico Buarque|Milton Nascimento|Djavan|Gal Costa|Maria Bethânia|Elis Regina|
    Tom Jobim|Antônio Carlos Jobim|Vinicius de Moraes|João Gilberto|Toquinho|Marisa Monte|Adriana Calcanhotto|
    Ney Matogrosso|Jorge Ben Jor|Jorge Ben|Zeca Baleiro|Lenine|Ivan Lins|Beto Guedes|Lô Borges|
    Clube da Esquina|Novos Baianos|Baden Powell|Carlos Lyra|Roberto Menescal|Nara Leão|Zélia Duncan|Maria Rita|
    Mônica Salmaso|Tulipa Ruiz|Rubel|Marina Lima|Fagner|Belchior|Ednardo|Ana Carolina|Vanessa da Mata|
    Maria Gadú|Silva|AnaVitória|Jorge Vercillo|Roberta Sá|Luiz Melodia|Chico César|Joyce Moreno|Bebel Gilberto|
    Astrud Gilberto|Sérgio Mendes|Tom Zé|Arnaldo Antunes|Cássia Eller|Angela Ro Ro|Simone|Fafá de Belém|
    Gonzaguinha|Moraes Moreira|Raimundo Sodré|Ed Motta|Seu Jorge|Mallu Magalhães|Céu|Paulinho Moska|Zé Renato|
    Cátia de França|Maria Creuza|Leila Pinheiro|Fátima Guedes|Rosa Passos|Joyce|Wilson Simonal|
    Os Tropicalistas|Tropicália|Hermeto Pascoal|Egberto Gismonti|Sá & Guarabyra|Dori Caymmi|Danilo Caymmi|
    Edu Lobo|Francis Hime|Paulinho Nogueira|Johnny Alf|Dolores Duran|Maysa|Silvio Caldas|Orlando Silva|
    Carmen Miranda|Dalva de Oliveira|Ângela Maria|Cauby Peixoto|Nelson Gonçalves|Altemar Dutra|Roberto Carlos|
    Erasmo Carlos|Wanderléa|Jovem Guarda|Os Incríveis|Renato e Seus Blue Caps|Eduardo Araújo|Martinha|
    Odair José|Reginaldo Rossi|Waldick Soriano|Amado Batista|Fábio Jr.|Sidney Magal|Wando|Benito di Paula|
    Agepê|Evaldo Braga|Rodrigo Amarante|Little Joy|Orquestra Imperial|Bossacucanova|Trio Mocotó|Jair Rodrigues|
    Wilson das Neves|Gilsons|Marcos Valle|Eumir Deodato|João Donato|Quarteto em Cy|MPB4|Boca Livre|
    Quinteto Armorial|Paulo Moura`),

  // ───────────── LATINO / REGGAE / COUNTRY / JAZZ ─────────────
  latin: bandNames(`Bad Bunny|Daddy Yankee|J Balvin|Karol G|Ozuna|Maluma|Shakira|Enrique Iglesias|Ricky Martin|Marc Anthony|
    Romeo Santos|Aventura|Prince Royce|Luis Fonsi|Rosalía|Anuel AA|Myke Towers|Rauw Alejandro|Feid|Peso Pluma|
    Natanael Cano|Grupo Frontera|Eslabon Armado|Junior H|Fuerza Regida|Los Ángeles Azules|Carlos Vives|Juanes|
    Gloria Estefan|Celia Cruz|Buena Vista Social Club|Selena|Thalía|Paulina Rubio|Soda Stereo|Maná|Café Tacvba|
    Los Fabulosos Cadillacs|Molotov|Calle 13|Residente|Duki|Bizarrap|Nicki Nicole|Tini|Lali|Wisin & Yandel|
    Don Omar|Nicky Jam|Becky G|Camilo|Sebastián Yatra|Manuel Turizo|Tito El Bambino|Los Tigres del Norte|
    Vicente Fernández|Luis Miguel|Julio Iglesias|Camila|C. Tangana|Quevedo|Mora|Eladio Carrión|Young Miko|
    Tainy|Ñengo Flow|Arcángel|De La Ghetto|Zion & Lennox|Plan B|Chino & Nacho|Gente de Zona|Bad Gyal|
    Natti Natasha|Sech|Justin Quiles|Lunay|Jhay Cortez|Farruko|Ankhal|Cazzu|Paulo Londra|Trueno|Emilia|
    María Becerra|Wos|Nathy Peluso|Rels B|Morad|Beret|Aitana|Pablo Alborán|Alejandro Sanz|Miguel Bosé|
    Julieta Venegas|Natalia Lafourcade|Mon Laferte|Gustavo Cerati|Charly García|Fito Páez|Andrés Calamaro|
    Los Prisioneros|Los Jaivas|Violeta Parra|Mercedes Sosa|Victor Jara|Atahualpa Yupanqui|Rubén Blades|
    Héctor Lavoe|Willie Colón|Tito Puente|Eddie Palmieri|Oscar D'León|Juan Luis Guerra|Fonseca|Chayanne|
    Ricardo Arjona|Franco De Vita|Marco Antonio Solís|Pedro Infante|Jorge Negrete|Javier Solís|Pepe Aguilar|
    Alejandro Fernández|Christian Nodal|Ángela Aguilar|Carín León|Gabito Ballesteros|Xavi|Ivan Cornejo|
    Yahritza y Su Esencia|Los Dos Carnales|Banda MS|La Adictiva|Calibre 50|Intocable|Los Bukis|Los Temerarios|
    Grupo Firme|T3R Elemento|Chino Pacas|Tito Double P|Kali Uchis|Tokischa|Sofía Reyes|Greeicy|Danna Paola|
    Belinda|RBD|Anahí|Dulce María|Christopher von Uckermann|Reik|CNCO|Piso 21|Morat|Sin Bandera|
    La Oreja de Van Gogh|El Canto del Loco|Estopa|Los Chunguitos|Gipsy Kings|Manu Chao|Ska-P|Los Lobos|
    Ritchie Valens|Los Lonely Boys|Bomba Estéreo|Systema Solar|ChocQuibTown|Monsieur Periné|Aterciopelados|
    La Santa Cecilia|Los Rakas|La Ley|Illapu|Inti-Illimani|Quilapayún|Los Bunkers|Gepe|Cami|Alvaro Soler|
    Los del Río|Wisin|Yandel|Tego Calderón|Ivy Queen|Baby Rasta & Gringo|Héctor el Father|Alexis & Fido|
    Jowell & Randy|Randy|Divino|Voltio|Jowell|Alejo|Dímelo Flow|Ele A El Dominio|Yailin la Más Viral|El Alfa|
    Rochy RD|Lápiz Conciente|Bulova|Shelow Shaq|Secreto el Famoso Biberón`),

  reggae: bandNames(`Bob Marley|Bob Marley & The Wailers|Peter Tosh|Jimmy Cliff|Toots and the Maytals|Burning Spear|Steel Pulse|
    UB40|Damian Marley|Ziggy Marley|Sean Paul|Shaggy|Shabba Ranks|Buju Banton|Beenie Man|Vybz Kartel|Popcaan|
    Chronixx|Protoje|Koffee|Skip Marley|Gentleman|Alborosie|Sublime|Rebelution|Slightly Stoopid|SOJA|
    Stick Figure|Tribal Seeds|Common Kings|Skatalites|The Specials|Madness|Bad Manners|The Selecter|No Doubt|
    Reel Big Fish|Less Than Jake|Streetlight Manifesto|The Mighty Mighty Bosstones|Cidade Negra|Natiruts|
    Armandinho|Ponto de Equilíbrio|Tribo de Jah|Planta e Raiz|Sine Calmon|Maneva|Nação Rastafari|Adão Negro|
    Edson Gomes|Burna Boy|Wizkid|Davido|Rema|Tems|Asake|Ayra Starr|Tiwa Savage|Fela Kuti|CKay|Fireboy DML|
    Omah Lay|Joeboy|Kizz Daniel|Oxlade|Black Sherif|Stonebwoy|Shatta Wale|Sarkodie|Diamond Platnumz|Rayvanny|
    Patoranking|Mr Eazi|Yemi Alade|Flavour|Olamide|Phyno|Zlatan|Naira Marley|Wande Coal|Banky W|2Baba|P-Square|
    D'banj|Don Carlos|Dennis Brown|Gregory Isaacs|Sizzla|Capleton|Luciano|Morgan Heritage|Third World|
    Inner Circle|Black Uhuru|Culture|Israel Vibration|Mutabaruka|Barrington Levy|Eek-A-Mouse|Yellowman|
    Lady Saw|Spice|Tanya Stephens|Queen Ifrica|Jah Cure|Romain Virgo|Busy Signal|Mavado|Elephant Man|
    Bounty Killer|Ninjaman|Super Cat|Chaka Demus & Pliers|Maxi Priest|Aswad|Musical Youth|Dawn Penn|
    Lee Scratch Perry|King Tubby|Augustus Pablo|The Upsetters|Prince Buster|Desmond Dekker|Derrick Morgan|
    Alton Ellis|The Heptones|The Mighty Diamonds|Wailing Souls|Pato Banton|Eddy Grant|Ras Bernardo|Ras Geral|
    Dubmatix|Easy Star All-Stars|Hempress Sativa|Jesse Royal|Kabaka Pyramid|Jah9|Lila Iké|Sevana|Naomi Cowan|
    Samory I|Tarrus Riley|Gyptian|Etana|Alaine|Tessanne Chin|Cecile|Marcia Griffiths|Judy Mowatt|Rita Marley|
    The I-Threes|Stephen Marley`),

  country: bandNames(`Johnny Cash|Willie Nelson|Dolly Parton|Kenny Rogers|Garth Brooks|Shania Twain|Luke Combs|Morgan Wallen|
    Chris Stapleton|Zach Bryan|Luke Bryan|Blake Shelton|Carrie Underwood|Miranda Lambert|Kacey Musgraves|
    Tim McGraw|Faith Hill|Alan Jackson|George Strait|Hank Williams|Merle Haggard|Waylon Jennings|
    Kris Kristofferson|Jason Aldean|Florida Georgia Line|Dierks Bentley|Keith Urban|Brad Paisley|Lainey Wilson|
    Kane Brown|Thomas Rhett|Jelly Roll|Tyler Childers|Sturgill Simpson|Jason Isbell|Brooks & Dunn|
    Rascal Flatts|Lady A|Lady Antebellum|Zac Brown Band|Eric Church|Cody Johnson|Bailey Zimmerman|
    Parker McCollum|Old Dominion|Alison Krauss|Mumford & Sons|The Lumineers|Bob Dylan|Neil Young|John Denver|
    Simon & Garfunkel|Joni Mitchell|Noah Kahan|Jack Johnson|Tracy Chapman|The Avett Brothers|Avett Brothers|
    Dixie Chicks|The Chicks|Reba McEntire|Loretta Lynn|Patsy Cline|Tammy Wynette|Conway Twitty|George Jones|
    Randy Travis|Vince Gill|Trisha Yearwood|Martina McBride|LeAnn Rimes|Toby Keith|Kenny Chesney|Sam Hunt|
    Maren Morris|Kelsea Ballerini|Gabby Barrett|Carly Pearce|Ashley McBryde|Brandi Carlile|Margo Price|
    Orville Peck|Charley Crockett|Colter Wall|Tyler Hubbard|Riley Green|Jordan Davis|Chase Rice|Dustin Lynch|
    Chris Young|Easton Corbin|Granger Smith|Cole Swindell|Russell Dickerson|Walker Hayes|Koe Wetzel|
    Whiskey Myers|Turnpike Troubadours|Cross Canadian Ragweed|Randy Rogers Band|Pat Green|Robert Earl Keen|
    Lyle Lovett|Steve Earle|Townes Van Zandt|Guy Clark|John Prine|Emmylou Harris|Gram Parsons|
    The Flying Burrito Brothers|The Byrds|Little Big Town|Sugarland|Rodney Atkins|Josh Turner|
    Montgomery Gentry|Eli Young Band|Gary Allan|Clint Black|Travis Tritt|Hank Williams Jr.|Hank Williams III|
    Charlie Daniels Band|Alabama|The Oak Ridge Boys|The Statler Brothers|Glen Campbell|Charley Pride|Ray Price|
    Buck Owens|Roger Miller|Don Williams|Crystal Gayle|Barbara Mandrell|Tanya Tucker|Lee Ann Womack|Pam Tillis|
    Wynonna|The Judds|Naomi Judd|Brothers Osborne|Midland|Flatland Cavalry|Treaty Oak Revival|Zach Top|
    Shaboozey|Sam Outlaw|Cody Jinks|Ian Munsick|Matanza|Matanza Ritual`),

  jazz: bandNames(`Miles Davis|John Coltrane|Louis Armstrong|Duke Ellington|Ella Fitzgerald|Billie Holiday|Frank Sinatra|
    Nina Simone|Dave Brubeck|Thelonious Monk|Charlie Parker|Herbie Hancock|Chet Baker|Bill Evans|Stan Getz|
    Norah Jones|Diana Krall|Michael Bublé|Tony Bennett|Nat King Cole|Sarah Vaughan|Chick Corea|Pat Metheny|
    Weather Report|Esperanza Spalding|Kamasi Washington|Robert Glasper|Snarky Puppy|GoGo Penguin|Jacob Collier|
    Gregory Porter|Cassandra Wilson|Wynton Marsalis|Dexter Gordon|Art Blakey|Oscar Peterson|B.B. King|
    Muddy Waters|Howlin' Wolf|Robert Johnson|John Lee Hooker|Stevie Ray Vaughan|Eric Clapton|Buddy Guy|
    Albert King|Bessie Smith|Gary Clark Jr.|Joe Bonamassa|Janis Joplin|Joss Stone|Mose Allison|Charles Mingus|
    Sonny Rollins|Wayne Shorter|Lee Morgan|Horace Silver|Cannonball Adderley|Ornette Coleman|Eric Dolphy|
    Ahmad Jamal|McCoy Tyner|Keith Jarrett|Brad Mehldau|Christian McBride|Joshua Redman|Branford Marsalis|
    Kenny G|Spyro Gyra|Fourplay|Dave Koz|Boney James|Chris Botti|Grover Washington Jr.|George Benson|
    Wes Montgomery|Joe Pass|Django Reinhardt|Stéphane Grappelli|Tal Farlow|Jim Hall|Kenny Burrell|Grant Green|
    Lady Day|Peggy Lee|Julie London|Dinah Washington|Carmen McRae|Anita O'Day|June Christy|Blossom Dearie|
    Madeleine Peyroux|Melody Gardot|Stacey Kent|Diana Panton|Jamie Cullum|Harry Connick Jr.|Michael Franks|
    Al Jarreau|Bobby McFerrin|Cécile McLorin Salvant|Samara Joy|Laufey|Lizz Wright|Gretchen Parlato|
    Becca Stevens|Cleo Sol|Sault|Little Dragon|Hiatus Kaiyote|BADBADNOTGOOD|Thundercat|Flying Lotus|Alfa Mist|
    Yussef Dayes|Nubya Garcia|Shabaka|The Comet Is Coming|Sons of Kemet|Ezra Collective|Mulatu Astatke|
    Pharoah Sanders|Alice Coltrane|Sun Ra|Count Basie|Benny Goodman|Glenn Miller|Tommy Dorsey|Artie Shaw|
    Cab Calloway|Fats Waller|Jelly Roll Morton|Sidney Bechet|Dizzy Gillespie|Clifford Brown|Lester Young|
    Coleman Hawkins|Ben Webster|Illinois Jacquet|Bud Powell|Moacir Santos|Leny Andrade|Eliane Elias|
    Tânia Maria|Flora Purim|Airto Moreira|Hamilton de Holanda|Yamandu Costa|Heraldo do Monte|Zimbo Trio|
    Tamba Trio|Sambalanço Trio|Meirelles e os Copa 5`),

  // ───────────── ELETRÔNICA / LO-FI / CLÁSSICA / GOSPEL ─────────────
  electro: bandNames(`Daft Punk|Calvin Harris|David Guetta|Avicii|Martin Garrix|Swedish House Mafia|Tiësto|Skrillex|Marshmello|
    Zedd|Kygo|The Chainsmokers|deadmau5|Eric Prydz|Armin van Buuren|Above & Beyond|Paul van Dyk|Alok|
    Vintage Culture|KVSH|Cat Dealers|Dubdogz|Bhaskar|Liu|Alesso|Diplo|Major Lazer|Disclosure|Fred again..|
    The Chemical Brothers|The Prodigy|Underworld|Orbital|Aphex Twin|Kraftwerk|Jean-Michel Jarre|Moby|
    Fatboy Slim|Basement Jaxx|Justice|Rüfüs Du Sol|ODESZA|Flume|Porter Robinson|Madeon|Illenium|Seven Lions|
    Excision|Zeds Dead|Rezz|Subtronics|Knife Party|Pendulum|Chase & Status|Sub Focus|Netsky|Noisia|
    Gesaffelstein|Charlotte de Witte|Amelie Lens|Carl Cox|Adam Beyer|Boris Brejcha|Solomun|Tale of Us|Fisher|
    Chris Lake|Meduza|Gryffin|Alan Walker|DJ Snake|Steve Aoki|Afrojack|Hardwell|W&W|Dimitri Vegas & Like Mike|
    Timmy Trumpet|Kungs|Lost Frequencies|Robin Schulz|Felix Jaehn|Cascada|Scooter|Eiffel 65|Axwell|
    Sebastian Ingrosso|Steve Angello|Nicky Romero|Oliver Heldens|Don Diablo|Tchami|Malaa|Jauz|Marauda|
    Dillon Francis|Mau P|Vini Vici|Infected Mushroom|Astrix|Juno Reactor|Goldie|Andy C|Camo & Krooked|
    Wilkinson|High Contrast|LTJ Bukem|Roni Size|Fabio & Grooverider|Caribou|Jamie xx|Hot Chip|LCD Soundsystem|
    Röyksopp|Booka Shade|Gui Boratto|Pete Tong|Armand Van Helden|Joris Voorn|Nina Kraviz|Richie Hawtin|
    Jeff Mills|Derrick May|Kevin Saunderson|Juan Atkins|Frankie Knuckles|Larry Heard|Mr. Fingers|
    Masters at Work|Louie Vega|Todd Terry|Roger Sanchez|Erick Morillo|Sasha|John Digweed|Paul Oakenfold|
    Ferry Corsten|Gareth Emery|Markus Schulz|Cosmic Gate|Dash Berlin|Aly & Fila|Andrew Rayel|Bryan Kearney|
    Ruben de Ronde|Mari Ferrari|Gabe|Ilan Bluestone|Maor Levi|Hugel|Jonas Blue|Joel Corry|Becky Hill|Sigala|
    Clean Bandit|Rudimental|Duke Dumont|Route 94|MK|Gorgon City|Sonny Fodera|Mathame|Mochakk|Anyma|Afterlife|
    ARTBAT|Argy|Massano|Mathew Jonson|Tiga|Boys Noize|SebastiAn|Mr. Oizo|Brodinski|The Blaze|Bob Sinclar|
    Martin Solveig|Modjo|Stardust|Laurent Wolf|David Vendetta|Mylo|Pnau|Empire of the Sun|Crystal Castles|
    Digitalism|Simian Mobile Disco|Soulwax|2manydjs|Klaxons|Does It Offend You, Yeah?|The Presets|Cut Copy`),

  synthwave: bandNames(`The Midnight|Kavinsky|Carpenter Brut|Perturbator|Gunship|FM-84|Timecop1983|Com Truise|Mitch Murder|
    Lazerhawk|Power Glove|Dance with the Dead|Waveshaper|College|Electric Youth|Miami Nights 1984|
    Robert Parker|Futurecop!|Scandroid|HOME|Macross 82-99|Macintosh Plus|Saint Pepsi|Depeche Mode|New Order|
    Pet Shop Boys|Erasure|Eurythmics|a-ha|Duran Duran|The Human League|Soft Cell|
    Orchestral Manoeuvres in the Dark|OMD|Tears for Fears|Yazoo|Ultravox|Thompson Twins|Visage|Talking Heads|
    Blondie|The Cars|Devo|Roxy Music|CHVRCHES|M83|Purity Ring|Grimes|Washed Out|Toro y Moi|Neon Indian|
    Chromatics|Desire|Glass Candy|Italians Do It Better|Jan Hammer|Harold Faltermeyer|Klaus Schulze|Survive|
    Lorn|Dynatron|Sunglasses Kid|Night Tempo|Tokyo Rose|Michael Oakley|The Toxic Avenger|Anoraak|Betamaxx|
    Droid Bishop|Nightstop|Rogue|Sellorekt|Gost|Fixions|Blood Orange|Future Islands|The Naked and Famous|
    Metric|Passion Pit|Johnny Jewel|Maethelvin|Frankie Goes to Hollywood|Spandau Ballet|Kajagoogoo|
    Culture Club|ABC|Heaven 17|Japan|Berlin|Information Society|Yello|Alphaville|Modern Talking|Camouflage|
    Bronski Beat|The Communards|Hurts|Years & Years|Sylvan Esso|Yeasayer|Chairlift`),

  lofi: bandNames(`Nujabes|Jinsang|Idealism|Tomppabeats|Joji|Kupla|Bonobo|Tycho|Boards of Canada|Brian Eno|Sigur Rós|
    Explosions in the Sky|Max Richter|Ólafur Arnalds|Nils Frahm|Hania Rani|Lofi Girl|ChilledCow|Chillhop Music|
    Birocratic|Sleepy Fish|Potsu|Mondo Loops|j'san|Wun Two|Purrple Cat|Late Night Radio|Zero 7|
    Thievery Corporation|Air|Massive Attack|Portishead|Morcheeba|Kruder & Dorfmeister|Four Tet|Khruangbin|
    Mild High Club|Chillhop|Lo-Fi Beats|Lofi Fruits Music|Aso|Mommy|Philanthrope|Hazy|Kudasaï|Mujo|
    Sebastian Kamae|Elijah Who|Flamingosis|Knxwledge|Monster Rally|J Dilla|Madlib|Mndsgn|Jordan Rakei|
    Tom Misch|Yung Bae|Hiroshi Yoshimura|Haruomi Hosono|Ryuichi Sakamoto|Susumu Yokota|Gas|Stars of the Lid|
    Tim Hecker|Grouper|Huerco S.|Loscil|William Basinski|Harold Budd|Eluvium|Hammock|Helios|Goldmund|
    A Winged Victory for the Sullen|Jon Hopkins|Kiasmos|Emancipator|Pretty Lights|Shigeto|Ford.|Trentemøller|
    Parov Stelar|Caro Emerald|Lindstrøm|Ratatat|Memoryhouse|Slowdive|My Bloody Valentine|Ride|Mazzy Star|
    Hope Sandoval|Lush|Chapterhouse|Swervedriver|Alcest|Deafheaven|Mogwai|Godspeed You! Black Emperor|
    This Will Destroy You|Caspian|Mono|Envy|Toe|Maybeshewill|God Is an Astronaut|65daysofstatic|
    Sleepmakeswaves|Tortoise|Slint|Low|Red House Painters|Sparklehorse|Elliott Smith|Nick Drake|Iron & Wine|
    Sufjan Stevens|Damien Rice|José González|Ben Howard`),

  classic: bandNames(`Ludwig van Beethoven|Beethoven|Wolfgang Amadeus Mozart|Mozart|Johann Sebastian Bach|Bach|Frédéric Chopin|
    Chopin|Pyotr Ilyich Tchaikovsky|Tchaikovsky|Antonio Vivaldi|Vivaldi|Claude Debussy|Debussy|Franz Schubert|
    Schubert|Franz Liszt|Liszt|Johannes Brahms|Brahms|George Frideric Handel|Handel|Joseph Haydn|Haydn|
    Gustav Mahler|Mahler|Sergei Rachmaninoff|Rachmaninoff|Erik Satie|Satie|Maurice Ravel|Ravel|Igor Stravinsky|
    Stravinsky|Giuseppe Verdi|Verdi|Giacomo Puccini|Puccini|Richard Wagner|Wagner|Niccolò Paganini|Paganini|
    Heitor Villa-Lobos|Villa-Lobos|Hans Zimmer|John Williams|Ennio Morricone|Howard Shore|Ludwig Göransson|
    Ramin Djawadi|Joe Hisaishi|Ludovico Einaudi|Yiruma|2CELLOS|The Piano Guys|Andrea Bocelli|Luciano Pavarotti|
    Lindsey Stirling|Carlos Gomes|Chiquinha Gonzaga|Camargo Guarnieri|Cláudio Santoro|Edvard Grieg|
    Antonín Dvořák|Jean Sibelius|Bedřich Smetana|Modest Mussorgsky|Nikolai Rimsky-Korsakov|Sergei Prokofiev|
    Dmitri Shostakovich|Aaron Copland|George Gershwin|Leonard Bernstein|Samuel Barber|Philip Glass|Steve Reich|
    John Adams|Arvo Pärt|Henryk Górecki|Ola Gjeilo|Eric Whitacre|Karl Jenkins|Camille Saint-Saëns|
    Gabriel Fauré|Georges Bizet|Jacques Offenbach|Hector Berlioz|César Franck|Edward Elgar|Gustav Holst|
    Ralph Vaughan Williams|Benjamin Britten|Henry Purcell|Claudio Monteverdi|Domenico Scarlatti|
    Arcangelo Corelli|Carl Orff|Richard Strauss|Johann Strauss|Anton Bruckner|Felix Mendelssohn|
    Robert Schumann|Clara Schumann|London Symphony Orchestra|Berlin Philharmonic|Vienna Philharmonic|
    Royal Philharmonic Orchestra|Yo-Yo Ma|Lang Lang|Yuja Wang|Martha Argerich|Vladimir Horowitz|Glenn Gould|
    Daniel Barenboim|Hilary Hahn|Joshua Bell|Anne-Sophie Mutter|Itzhak Perlman|Nigel Kennedy|Jacqueline du Pré|
    Mstislav Rostropovich|Maria Callas|Renée Fleming|Cecilia Bartoli|Plácido Domingo|José Carreras|
    Sarah Brightman|Josh Groban|Il Divo|Secret Garden|Enya|Clannad|Loreena McKennitt|Alexandre Desplat|
    Danny Elfman|Michael Giacchino|James Horner|Thomas Newman|Alan Silvestri|Jerry Goldsmith|Bernard Herrmann|
    Nino Rota|Vangelis|Alan Menken|Randy Newman|Trent Reznor & Atticus Ross|Hildur Guðnadóttir|
    Jóhann Jóhannsson|Nobuo Uematsu|Koji Kondo|Yoko Shimomura|Austin Wintory|Jeremy Soule|Lorne Balfe|
    Harry Gregson-Williams|Brian Tyler|Bear McCreary|Michael Kamen|Basil Poledouris|Elmer Bernstein|
    Maurice Jarre|Gustavo Santaolalla|Mychael Danna|Abel Korzeniowski|Clint Mansell|Jonny Greenwood|
    Dario Marianelli|Patrick Doyle|Rachel Portman`),

  gospel: bandNames(`Hillsong|Hillsong United|Hillsong Worship|Elevation Worship|Bethel Music|Chris Tomlin|Casting Crowns|
    MercyMe|Tauren Wells|Maverick City Music|CeCe Winans|Israel & New Breed|Israel Houghton|Kirk Franklin|
    Gabriela Rocha|Aline Barros|Fernandinho|Anderson Freire|Thalles Roberto|Ana Paula Valadão|Diante do Trono|
    Morada|Davi Sacer|Bruna Karla|Eli Soares|Preto no Branco|Gabriel Guedes|Isaías Saad|Ministério Zoe|
    Leonardo Gonçalves|Cassiane|Damares|Jotta A|Nívea Soares|Soraya Moraes|Toque no Altar|Trazendo a Arca|
    Valesca Mayssa|Eyshila|Shirley Carvalhaes|Jamily|Mattos Nascimento|Kleber Lucas|Lecrae|
    Hillsong Young & Free|Planetshakers|Jesus Culture|Kari Jobe|Cory Asbury|Brandon Lake|Phil Wickham|
    Matt Redman|Matt Maher|Lauren Daigle|For King & Country|Newsboys|Third Day|Skillet|Switchfoot|
    Needtobreathe|Tenth Avenue North|Francesca Battistelli|Michael W. Smith|Amy Grant|Steven Curtis Chapman|
    Natalie Grant|Jeremy Camp|Toby Mac|TobyMac|Building 429|Hawk Nelson|Lacey Sturm|Demon Hunter|Mandisa|
    Tasha Cobbs Leonard|Tasha Cobbs|Travis Greene|Jonathan McReynolds|Koryn Hawthorne|Yolanda Adams|
    Marvin Sapp|Fred Hammond|Smokie Norful|Donnie McClurkin|Hezekiah Walker|Mary Mary|The Clark Sisters|
    Shirley Caesar|Andraé Crouch|Mahalia Jackson|Sister Rosetta Tharpe|Take 6|BeBe & CeCe Winans|
    Anthony Brown & group therAPy|Jekalyn Carr|Todd Dulaney|Brian Courtney Wilson|Harpa Cristã|Coral Kemuel|
    Kemuel|Pedro Valença|Marcos Witt|Jésed|Miel San Marcos|Christine D'Clario|Marcela Gándara|Barak|Evan Craft|
    Danilo Montero|Alex Campos|Redimi2|Funky|Alabanza|Jesús Adrián Romero|Marco Barrientos|Kike Pavón|
    Sixto Porras|Julissa|André Valadão|Lagoinha Worship|Casa Worship|Gerações|Marcus Salles|Mariana Valadão|
    Gabi Sampaio|Ludmila Ferber|Ton Carfi|Cristina Mel|Rosa de Saron|Oficina G3|Resgate|Rebanhão|Katsbarnea|
    Palavrantiga|Stryper|Petra|Sanctus Real|Rend Collective|All Sons & Daughters|Sidewalk Prophets|Lifehouse|
    Kutless|Passion|Sovereign Grace|Keith & Kristyn Getty|Shane & Shane|Housefires|Pat Barrett|
    Kristene DiMarco`),
};

// Estilos exclusivos por banda: partem do tema-base (base) e sobrescrevem o que quiser
// (bg, fg, dim, accent, font, weight, transform, effect).
const BAND_STYLES = {
  // ── Nu Metal (cada banda com a sua identidade) ──
  'linkin park':   { base: 'numetal', bg: 'linear-gradient(165deg,#15171c 0%,#08090b 55%,#2c1604 100%)', accent: '#ff7a1a', font: 'allerta-stencil', effect: 'grain' },
  'korn':          { base: 'numetal', bg: 'linear-gradient(160deg,#12150a,#050603 65%,#1b2406)', fg: '#f0f4e0', dim: 'rgba(240,244,224,.26)', accent: '#a6e22e', font: 'permanent-marker', transform: 'none', effect: 'grain' },
  'slipknot':      { base: 'numetal', bg: 'radial-gradient(circle at 50% 0%,#3a0000,#060606 70%)', accent: '#ff2a1a', font: 'anton', effect: 'shake' },
  'system of a down': { base: 'numetal', bg: 'linear-gradient(160deg,#2a0505,#080202 60%,#2a1a00)', fg: '#fff0e0', dim: 'rgba(255,240,224,.26)', accent: '#ff3b1f', font: 'oswald', weight: 700 },
  'deftones':      { base: 'numetal', bg: 'linear-gradient(160deg,#1a1630,#0a0814 60%,#2a1222)', fg: '#ece8ff', dim: 'rgba(236,232,255,.26)', accent: '#b9a7ff', font: 'space-grotesk', weight: 700, transform: 'none', effect: 'glow' },
  'limp bizkit':   { base: 'numetal', bg: 'linear-gradient(160deg,#2a0000,#0a0000 60%,#2a2400)', fg: '#ffffff', accent: '#ffd400', font: 'archivo-black', weight: 400 },
  'disturbed':     { base: 'numetal', bg: 'linear-gradient(160deg,#16181c,#060708)', fg: '#e9edf2', accent: '#d4141c', font: 'oswald', weight: 700, effect: 'glow' },
  'papa roach':    { base: 'numetal', bg: 'linear-gradient(160deg,#1d1a0f,#080703)', fg: '#f5efd9', accent: '#e0a31a', font: 'barlow-condensed', weight: 700 },
  'staind':        { base: 'numetal', bg: 'linear-gradient(160deg,#10161f,#05080c)', fg: '#e6eef7', dim: 'rgba(230,238,247,.26)', accent: '#6fa8dc', font: 'space-grotesk', weight: 700, transform: 'none', effect: 'none' },
  'godsmack':      { base: 'numetal', bg: 'linear-gradient(160deg,#241005,#080402)', accent: '#ff8a00', font: 'teko', weight: 700 },
  'mudvayne':      { base: 'numetal', bg: 'linear-gradient(160deg,#0f1a14,#030705)', accent: '#35d6a0', font: 'russo-one', weight: 400 },
  'static-x':      { base: 'numetal', bg: 'linear-gradient(160deg,#04140a,#010403)', fg: '#d9ffe6', dim: 'rgba(217,255,230,.24)', accent: '#39ff14', font: 'orbitron', weight: 700, effect: 'glow' },
  'rage against the machine': { base: 'numetal', bg: 'linear-gradient(160deg,#1a0000,#000)', fg: '#f4f4f4', accent: '#e11d1d', font: 'anton', weight: 400, effect: 'grain' },
  'prophets of rage': { base: 'numetal', bg: 'linear-gradient(160deg,#1a0000,#000)', fg: '#f4f4f4', accent: '#e11d1d', font: 'anton', weight: 400 },
  'p.o.d.':        { base: 'numetal', bg: 'linear-gradient(160deg,#0a1a2a,#03070c)', accent: '#4db8ff', font: 'rubik', weight: 700 },
  'coal chamber':  { base: 'numetal', bg: 'linear-gradient(160deg,#1c0a0a,#060202)', accent: '#c0392b', font: 'special-elite', weight: 400, effect: 'grain' },
  'orgy':          { base: 'numetal', bg: 'linear-gradient(160deg,#1a0020,#05000a)', accent: '#e040fb', font: 'orbitron', weight: 700, effect: 'glow' },
  'evanescence':   { base: 'gothic',  bg: 'linear-gradient(160deg,#0a1626,#03060c 60%,#1a0a24)', accent: '#8fd3ff', font: 'cinzel', weight: 700, effect: 'glow' },
  'bring me the horizon': { base: 'metalcore', bg: 'linear-gradient(160deg,#0d0d0d,#000)', accent: '#ff3d6b', font: 'montserrat', weight: 800 },
  'sleep token':   { base: 'gothic', bg: 'linear-gradient(160deg,#0a0a12,#000)', fg: '#e8e3d6', dim: 'rgba(232,227,214,.26)', accent: '#c9b37e', font: 'cinzel', weight: 700, effect: 'glow' },
  'spiritbox':     { base: 'numetal', bg: 'linear-gradient(160deg,#0a1418,#020507)', accent: '#7be0ff', font: 'teko', weight: 700, effect: 'glow' },
  'ghost':         { base: 'gothic', bg: 'linear-gradient(160deg,#16120a,#050403)', fg: '#f3ead0', accent: '#e6c35c', font: 'cinzel', weight: 700 },
  'marilyn manson': { base: 'industrial', bg: 'linear-gradient(160deg,#120012,#050005)', accent: '#d50032', font: 'special-elite', weight: 400 },
  'fear factory':  { base: 'industrial' },
  // ── Outros clássicos ──
  'metallica':     { base: 'metal', accent: '#e11b22' },
  'queen':         { base: 'rock', accent: '#ffd400', fg: '#fff6d6' },
  'pink floyd':    { base: 'prog', bg: 'linear-gradient(160deg,#000,#1a0a2e 60%,#001a2e)', accent: '#ff5fa2' },
  'daft punk':     { base: 'electro', bg: 'linear-gradient(160deg,#050505,#1a1a1a)', fg: '#ffffff', accent: '#ffd700' },
  "racionais mc's": { base: 'hiphop', bg: 'linear-gradient(160deg,#1a1a1a,#000)', fg: '#ffffff', accent: '#ffd400' },
  'charlie brown jr.': { base: 'poppunk', bg: 'linear-gradient(160deg,#10243a,#05090f)', accent: '#ffcc00', font: 'rubik', weight: 700 },
  'raimundos':     { base: 'punk', accent: '#ffd400' },
  'sepultura':     { base: 'extreme', bg: 'radial-gradient(circle at 50% 0%,#2a1a00,#050505 70%)', accent: '#e0a000', font: 'anton', weight: 400, effect: 'grain' },
};

if (typeof module !== 'undefined' && module.exports) module.exports = { BAND_DB, BAND_STYLES };
