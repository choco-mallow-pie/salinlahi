export const pieces=[
{id:'h1',scene:'hk',stanza:1,line:3,es:'más fresca, más florida,',en:'fresher, more full of life',anchor:'vida',end:'florida',sound:'IDA',context:'Rizal had a medical practice and a life he could have continued in Hong Kong.'},
{id:'h2',scene:'hk',stanza:1,line:4,es:'la diera por tu bien.',en:'I would give it for your good.',anchor:'Edén',end:'bien',sound:'EN',context:'He returned to face the charges rather than leave others suffering in his place.'},
{id:'b1',scene:'berlin',stanza:4,line:3,es:'alta la tersa frente,',en:'with head held high',anchor:'oriente',end:'frente',sound:'ENTE',context:'His book was meant to tell readers what was happening in his country.'},
{id:'b2',scene:'berlin',stanza:4,line:4,es:'sin manchas de rubor.',en:'without a mark of shame.',anchor:'vigor',end:'rubor',sound:'OR',context:'Viola helped his writing reach others. The verse expresses a dream of a country free of humiliation, not a claim about Rizal’s personal embarrassment.'}
];
export const stanzas=[
{n:1,lines:['Adiós, Patria adorada, región del sol querida,','¡Perla del Mar de Oriente, nuestro perdido Edén!','A darte voy alegre la triste mustia vida,','Y fuera más brillante,','También por ti la diera,'],gloss:'Farewell to the country he loved. Even a brighter, fuller life would not change his care for it.'},
{n:4,lines:['Mis sueños cuando apenas muchacho adolescente,','Mis sueños cuando joven ya lleno de vigor,','Fueron el verte un día, joya del mar de Oriente,','Secos los negros ojos,','Sin ceño, sin arrugas,'],gloss:'Since youth, he dreamed of seeing his country stand with dignity, free of suffering and shame.'}
];
export const memories={
berlin:{place:'Berlin',date:'March 1887 • Germany',image:'berlin.png',opening:'I wrote this book so people would know what’s happening back home.',phases:[
['Lift the manuscript','Reveal the printer’s estimate underneath.'],
['Examine the estimate','Discover the offer of a loan.'],
],facts:[
['Printer’s estimate','2,000 copies. Rizal cannot afford the printing. This paper is reconstructed for the game.'],
['Máximo Viola’s offer','His friend offers to lend the money. Rizal’s book can reach readers because someone helps him.']
],dilemma:'I could give up now. But who will hear the stories of my people?',alternative:['Put the manuscript in the drawer','Imagine leaving the work unpublished.'],consequence:'The manuscript stays hidden. Nobody can read these pages. This is an imagined outcome, not what happened.',undo:['Pull the manuscript out','Return to his documented choice.'],commit:['Place the manuscript in the printer’s tray','Accept Viola’s help and publish the book.'],committed:'I can’t give up on this book now. Thank you, Máximo. I’ll see this through.',reflection:'I almost gave up on that book. Tomorrow I’ll be gone, but my words can still reach people. They don’t have to remember my name.',voice:'R01'},
hk:{place:'Hong Kong',date:'June 1892 • Hong Kong',image:'hong-kong.png',opening:'People back home are being punished because of me. I’ve written to the Governor. I’m going back to face the charges.',phases:[
['Inspect the clinic ledger','Look at the life he could have kept.'],
['Lift the ledger and examine the letters','Two sealed envelopes lie underneath.'],
],facts:[
['Clinic ledger','Rizal practiced medicine in Hong Kong. This reconstructed ledger represents his patients and the life he could have continued.'],
['Two sealed letters','One for his family, one for the Filipino people. He entrusted them to Dr. Marques to be opened after his death. The letters remain sealed.']
],dilemma:'My family is safe here. I have patients who need me. I could stay. But how can I let innocent people suffer in my place?',alternative:['Ring the clinic bell','Imagine staying in Hong Kong.'],consequence:'The boat leaves. Rizal stays, and the suffering at home remains unresolved. This is an imagined outcome, not what happened.',undo:['Lift the ledger again','Return to his documented choice.'],commit:['Entrust the letters to the doctor','Leave the letters with Dr. Marques and return to Manila.'],committed:'Please keep these for me, Doctor. Open them only after my death.',reflection:'I wasn’t the only one who suffered. I hope that when people remember me, they remember those who suffered, too.',voice:'R02'}
};
export const sources=[
['Berlin — printing and friendship','Máximo Viola helped finance the printing of Noli Me Tángere in 1887. The estimate and inner voice are dramatized.','https://rizal.nationalmuseum.gov.ph/scholar/maximo-viola/'],
['Hong Kong — responsibility','The letters of 20 June 1892 were addressed to family and Filipinos. His letter of 21 June to the Governor-General addressed his return. The clinic ledger is a reconstructed symbol.','https://ambethocampo.com/21-june-1892/'],
['Fort Santiago — preserving the poem','The poem was hidden in an alcohol stove and carried out by a family member. Accounts differ on exactly who received it, so the relative remains unnamed.','https://intramuros.gov.ph/mnr/'],
['Original text and interpretation','The actual poem was not missing these lines. The fragments represent remembered thoughts, not proof that the scenes caused the verses. Spanish spelling and punctuation are provisional pending a canonical edition check; glosses and dialogue are interpretive.','https://www.gutenberg.org/ebooks/18600']
];