// Original 24 px sprites. Each row runs from the left edge to the centre seam.
// o outline, h highlight, m main, s shade, a accent, b dark accent, w cream.
const wildArt = (() => {
  const designs = [
    // Hoppet
    ['ffefd0 ffbb56 e87846 ff7683 b93d5b', `
   ooo
  ohhho
  owhmmo
  owaaho
  owaamo
  ohabms ooo
   oabmsohho
   ohmmhhhhm
    omhhwwwm
   ohhhhwwww
  ohhmmmmmmw
  ohmmmoommm
  ohmmmwommm
  ommmmoowww
  osmaamwwwo
   osmwwwwww
    oobaaaab
     obaabbo
    ohmobowa
    ommowwww
     oswwwww
    ohhmosss
    oooooooo`],
    // Chirrup
    ['ff9981 f64d56 a82554 ffc744 e0812d', `
          oo
        oohm
       ohhmm
     ooohmms
    ohhhhmmm
   ohhmmmmmm
   ohmmwwwwm
  ommmwwwwww
  ommwwowwww
  ommwwowwaa
  ommwwwwwbb
 oohmmwwwwww
ohhmmswwwwww
ommmsoswwwww
osssossswwww
 ooo osmmsss
       ooboo
       oaaao
       oooo `],
    // Bramble
    ['a7ef73 5aba59 297161 ffc542 dd6944', `
          oo
    ooo  ohh
   ohhmoohhm
   omhhmohms
    osmmsmso
 ooo oossooh
 oahoohhhhhm
 omammmmmmmm
 osmhmmsmmms
  ommmhwwwww
   oshhwwwww
    omwwooww
   ommwwowww
  ohmmaaowww
   osmmwwwoo
    ooswwwww
    ommoosaa
    oosoawww
     omwwwww
     osbooss
     obbo
      oo`],
    // Dewdrop
    ['a1ffec 2cd6c9 29819b ffee63 f08d42', `
     oooo
    ohhhmo
   ohhwwhm
   ohwowwmoo
   omwoowmhh
   osmwwmhhh
  oohhmmmmmw
 ohhmmmaammw
 ommmmmabmmm
 osmmwwwwwoo
  oswwwwwwww
   oosmmmmms
    ohmswwww
   ohhmswwww
   omosmwwww
 ooos osssss
ohhhhoohhooo
 oooooooo`],
    // Prism
    ['e5c5ff 9a72f2 6142a9 62f8ff 269dd5', `
           o
      o   ow
     oao owa
     owboowa
     oabohba
  oo  obmhob
  oaoohhhmmo
  owaohhhmmm
  oabmhmmaam
   obmmmawwa
   ommmsmaam
  ohmmmoommm
  ohmmmwommm
  ommbboowww
   osmmbwwwo
 oooossmwwww
oaaommoobaaa
obbommswwbba
 ooossswwwww
   ommswwwww
    ooooosss
     oaaaooo
     ooooo`],
    // Echolet
    ['afb4ff 6479ec 423888 fb8fb2 c74f94', `
    oo
    oho
    oamo
    oaamo
    obamoooo
 o  osmmhhhh
omo omhhhhmm
ohmommmmmmmm
ohhmmsmwwwwm
omaommmwooww
oaaamoswwoow
obaamoowooow
 obbaooswwwa
 oboaoosmwww
 oo oo ommss
       osmmm
        osms
         oao
         ooo`],
    // Inky
    ['83c4ff 485fc6 333476 ffa07a dc4a57', `
        oooo
      oohhhh
     ohhhmmm
    ohhmmmmm
   ohhmhmmsm
   ohmmmmmms
  ohmmwwwwmm
  ohmwwwwwww
  ommwwowwww
  ommwwowwww
  osmwaawwoo
   osmmwwwom
   ooosmmmmm
 ooahmosssmm
ohhmmsommmmm
omssoosmmosm
 oo  ommsosm
     ossooss
      oo  oo`],
    // Wisp
    ['ebfffa 93f6eb 5295d0 ff8bc4 db458d', `
          oo
         oho
         ohh
      oooohh
    oohwwohm
   owwhhhmmm
   owhmmmmmm
  owhmhhhhhh
  ohmhwwwwww
  omhwwwwwww
  omhwwwooww
  omhwwwowww
  osmmaaooww
   ommaawwwo
    ommmwwww
   ohhoommmm
  ohhmosssss
  osso ohhmm
   oo   ommh
         osm
          oo`],
    // Crumb
    ['ffe29f ce7a43 89402e ff6266 af3453', `
   oooo
  ohhhmo
  ohmmmooooo
  ohssohhhhh
  omsohhhhmh
   oohmhmmmh
   ohhmmmmmm
   ohmmssmmm
  ohmmmwommm
  ommmmoowww
  ommaamwwoo
  osmmmwwwww
   oossmwwww
    ohmaaaaa
   ohhmoobbb
   ommmowwww
   osssohwww
    ooosmmss
     ohmmooo
     ossso
      ooo`],
    // Zest
    ['ffef78 ffb82c e06e32 a5fd95 399a76', `
      oo
      oao
       obo
 ooo    oo
ohhho   oooo
owhhho owhhh
ohmaamoohhmm
omaaabohmmhm
omaaabomwoow
 osaaboowwow
  osssomwoow
   oooommaaw
  ohhmosmmmm
 owhhmosoooo
 ohmaaoommmm
 omabooossss
  oso   ommm
   o     oso
          oo`],
    // Dusk
    ['b49be9 7454bc 433077 ffba57 df6649', `
   oo
   oho
   oamo
  ohaamo ooo
  ohabmoohhm
  ombmmhhhhm
  ommmmmsmmh
   ohmmmsmmm
  ohmmassamm
  ohmmaoommm
  ommmaowmmm
  osmmmoomww
 ooosmmwwwwo
  osmmwwwwww
   oosmmwwww
 oo  oosmmss
ohmo ommaaaa
ohmsoommsbbb
 osmmommswww
  ossoomwwww
   oo ommsss
      ooooos
       ossoo
       oooo`],
    // Glimmer
    ['ffb6e2 ee66ac 982e75 ffe763 ed8a33', `
           o
      o   oa
     oao  ow
     owooowh
     oaawaaa
  oo  obbbbb
  ohoohhhhhm
  owhhhmmmmm
   ommmmaamm
    ohmmmmaa
   ohmmwwwww
  ohmmwwooow
  ommmwwowow
  osmmwwooow
   osmmaawww
 oo oosmmwww
oahoohmooooo
ohmaommoawww
 ommoosobwww
  oo  osmmmm
      oaooss
      ooo oo`],
  ];
  // Each creature has its own right profile, mirrored for left turns.
  // Rear views keep the crest and ears above the replacement rows.
  const turns = [
    // Hoppet
    [`
   ooo    oo
  ohhho  ohmo
  owamo ohmmo
  owaamoohsmo
  ohabmoohsmo
   omabmomsoooo
   osmmohhhhwwho
    osmhhhhhmwwho
     ohhmmmmmwhmo
    ohhmmmmmoommo
    ohmmmmmmwowwwo
    ommmmmaaoowwoo
    osmmmmaawwwwo
     osmmmwwwwwo
      oobaaaaao
    oooobaabboo
   owwommmhmmowo
   owhomhhmmsowo
    ooommmssowwo
      ommmwwsso
      ohhmmoohho
      oooooooooo`, `
    omhhhhhh
   ohhhhhhhm
  ohhmmmhhmm
  ohmmmmmmmm
  ommmmsmmms
  osmmmmmsmm
  ossmmmmmmm
   ossssssss
    oobaaaab
    oabbbbba
    ommsoohw
    ommohwww
     osomhww
    ohhmossm
    oooooooo`],
    // Chirrup
    [`
        oo
       ohmo
      ohhmmooo
     ohhmmhhmmo
    ohhhmmmmmwwo
    ohmmmmmmwwwo
   ohmmmmmmwoowo
   ommmmmmmwwowoao
   ommhmmmmwoowaaao
   omhhmmmmmwwwbbo
  ohhmmmsmmwwwwwo
 oohmmmsomwwwwwo
ohhosssoomwwwwwo
osmmooomsmwwwwo
 oossssssmmmso
   oooooooooo
       oboobo
       oaaoaao
       ooooooo`, `
   ohhhhhmmm
   ohmmmmmmh
  ommmmhmmhm
  ommmmmmmmm
  ommmmsmmmm
  ommmmmmsmm
 oohhmmsmmmm
ohhmmmsossss
ommsssohmhmm
osssosommsmm
 ooo oomssss
       ooboo
       oaaao
       oooo`],
    // Bramble
    [`
          ooo
      oooohho
      ohhmhmo
       omhmsooo
   oo  osmsohmo
   ohooooshmsoo
   ohmhhhhhmhmo
    ommhmmmmmmo
    osmmmhmwwwwo
    ohhmhhwwwowo
    omhmwwwwoowo
   ohmmmwwwwowwwo
   osmmmaawwoowwo
    ommaawwwwwwo
  oo ossmmwwwoo
 ohmo ommsoao
  omoomhmoawwo
   osommmowwwo
    oommsowwo
      ososso
      oboobo
      oooooo`, `
   ommmhhmmm
   osmhmmmhm
  ohmmmmmsmm
   ommmsmmmh
    osmmmhhm
    osmmmmsm
   ohmsmmsmm
   osmsmmmsm
    oossssss
    ommohhhm
    oosommsm
     ommosos
     osbooss
     obbo
      oo`],
    // Dewdrop
    [`
           oooo
          ohhhmo
        oohhwwwo
       ohmmwwoowo
     oohhmmwowowo
    ohhhmmmmwoowmo
   ohhmmhmmmmwwmmo
  ohmmmmmmmaammmmo
  ommmmmmmmabmmwwo
  osmmsmmmmwwwwoo
   osmmwwwwwwwwo
    ossmmmwwwoo
  oohmmsoomwwo
 ohhmmssoomwwo
 ommmsoohmswo
 oosssoomsso
ohhhhhhohhhoo
 oooooooooooo`, `
    omhmmmmm
   ohhhmmmmm
   ommmmmmmm
  ommmsmmmmh
  ommmmmsmmm
  osmmmmmmmm
  osssmmmmsm
   oosssssss
    ohmsmmmm
   ohhmsmaam
   omosmmbbm
 ooos osssss
ohhhhoohhooo
 oooooooo`],
    // Prism
    [`
          o
      o  oao
     oao owo
     owaoowao
  o  obaohaaoo
 oaaooobmhmmhao
 owaohhhhhhmmmo
  oaohhhmmmammmo
  obohmmmmaaawmmo
   ommmmmmmaammo
   ommmmmmmoommo
   ommmmmmwowwwo
  ohmmmmbaoowwwoo
  ossmmmmbwwwwo
   oossmmwwwwo
 oo  ommoabbbo
oaaoommmoaawwo
obboommsowwwwo
 oo ossmswwwwo
     ommmwsso
     oosssooo
      oaaobbao
      oooooooo`, `
  owaohhhhmm
  oabmhmmahh
   obmmmmaam
   ommmmmbba
  ohmmmsmmmm
  ommmmmmsmm
  osmmmmmmmm
   osmmssmmm
 oooossssooa
oaaommssoawa
obbommsoowaa
 ooosssoobaa
   ommsmobba
    oooossoo
     oaaaooo
     ooooo`],
    // Echolet
    [`
         oo
        ohmo
        ohmo
      oohamo
      ohaamoo
      obbamhoo
 oo  osmmhhhmmmo
 ohmoommhhhhmwwmo
 ohhmommmmmwwwwwo
 ohmmoommmwwoowwo
 omaaaomoowwwowwo
 omaabomsmwwoowao
  obabommswwwwao
  obooosmmmwwwo
   oo  ossmmmo
        ommso
        osso
        oao
        ooo`, `
ohmommmmmmmm
ohhmmsmhhmmm
omaommmmhhmm
oaaamosmmmmm
obaamoommmmm
 obbaoommssm
 oboaoosmmms
 oo oo ommss
       osmmm
        osms
         oao
         ooo`],
    // Inky
    [`
        ooooo
      oohhhhho
     ohhhmmmhmmo
    ohhhmhmmmmmo
   ohhhmmmmmmmmo
   ohmmmmmmwwwwwo
   ommmmmwwwwwwwo
   ommmmwwwwoowwo
   ommmmwwwwowwwo
   osmmmmwaaoowwo
   osmmsmwwwwowo
    ossmmmmmmoo
  ooosmmsommsmo
 ohhommmsommmooo
 ommosssooommmhho
  oooohmhmosmmmoo
    oommsoooosso
    ossso    oo
     ooo`, `
   ohmmmmmmm
  ohmmmmmhhm
  ohmmmhmmmh
  ommmhmmmmm
  ommmmmmmsm
  osmmmmsmmm
   osmmmmmmm
   ooosssmms
 ooahmommmmm
ohhmmsommsmm
omssoosmmosm
 oo  ommsosm
     ossooss
      oo  oo`],
    // Wisp
    [`
           oo
          oho
         ohho
       oohhhho
      ohhhhhmmo
     ohhhhhmmmmo
    ohhmmhhhhmmo
    ohmmhwwwwwwmo
   ohmmhwwwwwwwwo
   ommmhwwwwoowwo
   ommmhwwwwowwwo
   osmmmhwaaoowwo
    ossmmwaawwwo
     ossmmwwwwo
       oommmmo
       ohmsso
   oo  ommoo
  ohhoohmmo
   ohhmmmo
    oosso
      oo`, `
  ohmmhhhhhh
  ohhmmhhmmm
  omhmmmmmmm
  ommmmmmmhh
  ommmmmmhww
  osmmmhmhhw
   ommmmmsmm
    omsmmmsm
   ohhoossss
  ohhmosssss
  osso ohhmm
   oo   ommh
         osm
          oo`],
    // Crumb
    [`
       oooo
      ohhhmmooo
      ohmmommhmo
      ohsoohhsmo
     oohhhhmmmoo
    ohhhmhmhhhhmo
    ohhmmmhmmmmmo
   ohhmmmmmmssmmo
   ommmmmmmmwowwo
   ommmmmmaaoowwwo
   osmmmmaawwwwowo
   osmmmmwwwwwwwo
    oosmmwwwwwoo
      oaaaaaaao
  oo ohmmbbbbo
 ohhoohmmowhwmo
 ommsommmsowwmo
  oooosssoowwo
      ommmsso
      ommsohho
      ooooooooo`, `
  omsohhhhmm
   oohmhmmmh
   ohhmmmmmm
   ohmmmsmmm
  ohmmmmsmms
  ommmmmmmms
  ommmmsmmmm
  osmmmsmmsm
   oossmmsss
    ohmaaaaa
   ohhmobbbb
   ommmoohhh
   osssommmm
    ooososss
     ohmmooo
     ossso
      ooo`],
    // Zest
    [`
             oo
            oao
           obo
  oooo     oo
 ohhhhoo  ooooo
 ohwhhmmoohhhmmo
 ohmmaaaohmhmmmo
  omaaaabomwoowo
  omhaabbomwwowo
   osmabaomwoowo
    osbbommmaamo
    ooooosmmmmo
  oohhmmooobbo
 ohhmmmaoommmo
 ommaaboosssso
  oabboo ommo
   ooo    oso
           o`, `
ohmaamoohhhm
omaaabohhhhh
omaaabommmmh
 osaaboommms
  osssoommmm
   oooommmss
  ohhmosmmmm
 owhhmosoooo
 ohmaaoommmm
 omabooossss
  oso   ommm
   o     oso
          oo`],
    // Dusk
    [`
      oo
      oho    oo
      oamo  omo
     ohaamoommo
     ohabmohmmo
     ombmmhhhhmo
     ommmmmsmmmmo
     ohmmmsmmammo
    ohmmmsmmaammo
    ohmmmmmmaoowo
   ommmmmmmmawowo
    osmmmmmmoowwo
     osmmsmmwwwoo
    ossmmwwwwwo
  oo  ossmmwwo
 ohmo oosmmso
 ohmsoomaaaao
  osmmommmbbmo
  ossmommmowmo
   oooossmowo
      ommmso
      ossooo
      osooso
      oooooo`, `
  ohmmmsmmms
  ohmmmmmsmm
  ommmhmmmsm
  osmmmhmmms
 ooosmmmmmms
  osmmmsmmms
   oosmmmmms
 oo  oossmms
ohmo ommaaaa
ohmsoommsbbb
 osmmommsmhh
  ossoommsmm
   oo ommsss
      ooooos
       ossoo
       oooo`],
    // Glimmer
    [`
           o
      o   oao
     oao  owo
     owaoowhao
     ohaawaaao
     oobbbbboo
   oohhhhhhhmmo
   ohhhmmmmmamo
    ommmmmaawmo
    ohmmmmmammmmo
   ohmmmwwwwwwwwo
   ohmmwwwwooowwo
   ommmwwwwowowwo
   osmmwwwwooowwo
    osmmmaawwwwo
 oo  osmmmwwwwwo
oahoohhmooooooo
ohmaoohmoawwwmo
 ommoommsowwwo
  oo ossmmwwo
      ommsso
      oaooao
      oooooo`, `
  owhhhmmmmm
   ommmhhmmm
    ohmmmmah
   ohmmmmaaa
  ohmmmmmmba
  ommmmmhmmm
  osmmmhmmms
   osmmmmmms
 oo oosmmsss
oahoohmooooo
ohmaommohmmh
 ommoosomsmh
  oo  osmmmm
      oaooss
      ooo oo`],
  ];

  // The hatched and evolved pets already have side views in the town sprite sheet.
  const pets = [
    ['baf6ff 56baff 3171cd ffffff 83ddff', `
   oo
   oho
   ohmo   oo
   ohamo ohm
   ohaamohhm
   omabmhhmm
   osmhmhhah
    ommmmaaa
   ohmmmaaha
   ohhmoomah
   oahmwomha
  owaamoowww
   ohawwwwoo
    oohwwwww
    ohmohhah
    osmmowaw
    ommmohwh
    omhmmowo
     ohwoooh
     ohoo oh
     oooo oo`, `
   oo
   oho
   ohmo   oo
   ohhmo ohm
   omhhmohhm
   ommhmhhmm
   osmhmhhah
    ommmmaaa
   ohmmmhaaa
   ohhmmmhah
   ohhmmhmha
  ohmmhmmsmh
   osmmssmmm
    ooshhhss
    ohmoowwa
    osmoawww
    ommohhww
    omhsomhh
     ohwosmm
     ohoo os
     oooo oo`],
    ['ffd261 ff7424 b52d21 fff488 ed4634', `
    oo    oo
    oho  obm
    oahoobmm
    omhmmhhh
    osbmmmbm
     ommmohm
     ommmwoh
     osmmomh
    oohmmhha
   obbohhhhh
  obmboosmmh
 obmbbomomoa
 obbboommmoa
 obbo ommmoa
 obo  osmmoa
 oo   ommhha
      ohmsss
      oooo o`, `
    oo    oo
    oho  obm
    oahoobmm
    omhmmhhh
    osbmmmbm
     ommmmmh
     ommmbmm
     osmmmmh
    oohmmmmm
   obbosmmms
  obmboosshm
 obmmbbomboh
 obbbboomboh
 obbboommmoh
 obbo osmmom
 obo  ommoms
      ohmsoo
      oooo o`],
    ['eab5ff b557eb 6f37ac ffb344 813aba', `
        oo
    oo ohmo
    ohhomhmo
    ohhmhmhh
    ommhhhmm
    omhwwwhm
   ohmwwwwwm
   omoowowww
   omoowowwa
   ommwoowwb
   osmwwwwwh
   ommshhhwh
   ohmsohhmm
   ommsomhmh
   osssosmhm
     oohhsss
      oao oo
      ooo`, `
        oo
    oo ohmo
    ohhomhmo
    ohhmhmhh
    ommhhhmm
    ommhhmmm
   ohmmmhmmm
   ommmhmhmm
   ommmmhmhm
   ommsmmmhm
   osmsmmmmh
   ommsmhhmh
   ohmsommmm
   ommsomhmm
   osssossmm
     oohhsss
      oao oo
      ooo`],
  ];

  const lines = (rows) => rows.trimEnd().slice(1).split('\n');
  function paint(palette, rows, symmetric) {
    const [h, m, s, a, b] = palette.split(' ');
    const ink = { h, m, s, a, b, w: 'fffbed', o: '261e42' };
    const c = townArt.canvas(24, 24), g = c.getContext('2d');
    rows.forEach((row, j) => {
      const y = 24 - rows.length + j;
      [...row].forEach((colour, x) => {
        if (colour === ' ') return;
        g.fillStyle = '#' + ink[colour];
        g.fillRect(x, y, 1, 1);
        if (symmetric) g.fillRect(23 - x, y, 1, 1);
      });
    });
    return c;
  }
  const views = designs.map(([palette, rows], i) => {
    const front = lines(rows), [side, back] = turns[i].map(lines);
    const rear = front.slice(0, front.length - back.length).concat(back);
    return [paint(palette, front, true), paint(palette, rear, true), paint(palette, side, false)];
  });
  const petViews = pets.map(([palette, ...rows]) => rows.map((r) => paint(palette, lines(r), true)));
  const urls = views.map((poses) => poses.map((c) => c.toDataURL()));
  const image = (i, dir = 0) => `<img class="wildPixel" draggable="false" alt="" src="${urls[i][dir]}">`;
  return { views, petViews, image };
})();
