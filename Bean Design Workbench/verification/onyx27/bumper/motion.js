    // Twelve positive dogs share eight slide links. Pins on each rail move in pairs.
    for(const [key,link] of Object.entries(t.links)){
      if(!key.startsWith('Hold'))continue
      const i=key.startsWith('HoldFrame')?0:key.startsWith('HoldMast1')?1:2
      E[key]=(e['dogs'+i]||0)*link.stroke
    }
