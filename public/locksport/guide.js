// Each entry owns its identification clues, bench instructions, reading and video references.
const CI='https://covertinstruments.com/products/';
const pages={1:'Inside a lock',37:'Picking basics',85:'Beginner practice',119:'Advanced practice',139:'Other ways in',175:'Other lock designs',207:'Tools and kits',227:'Index'};
const bookURL='https://books.google.com/books/about/Practical_Lock_Picking.html?id=GSIuYfN9C-gC';
const videos={
 inside:['smIdInCQ-kU','Inside a pin tumbler','Jared Owen','Animated cutaway'],
 setup:['UNvrluWTsXU','Set up the CI Practice Lock','Covert Instruments','Official walkthrough'],
 pin:['qCe_PAEB8rQ','Choose a key pin','Picking Principals','CI setup · 4:18',258],
 stack:['qCe_PAEB8rQ','Assemble a pin stack','Picking Principals','CI setup · 6:46',406],
 rake:['YCSGMukrUjg','Raking explained','Covert Instruments','Technique'],
 genesis:['ewejlTEuZLM','Meet the Genesis set','Covert Instruments','Kit overview'],
 single:['N5aUcTn0wLU','Single-pin picking','SparrowsLockPicks','Technique'],
 hooks:['BxKff-QNixk','Compare pick shapes','LockpickingEngineer','Profiles · 0:43',43],
 apex:['GKrfcUpSaVg','See the EVO 3 tips','LockpickingDev','Full kit review · 12:00',720],
 compare:['GKrfcUpSaVg','Compare EVO 3 with Genesis','LockpickingDev','Full kit review · 14:54',894],
 both:['J0WaOjX3XJw','Top or bottom tension?','PickPals','Technique'],
 choose:['-Tj0Uzpa2wE','Choosing a turning tool','LockpickingEngineer','Technique'],
 bottom:['BxKff-QNixk','Bottom tension with a hook','LockpickingEngineer','Technique · 9:55',595],
 top:['BxKff-QNixk','Set up top tension','LockpickingEngineer','Technique · 11:46',706],
 together:['BxKff-QNixk','Using a hook with top tension','LockpickingEngineer','Technique · 13:27',807],
 reaper:['x_mcVGlAQNo','Spot the Reaper turners','Dmac','Review of the larger kit'],
 case:['u2AF01PNprA','See the magnetic case','Covert Instruments','Case demo'],
 vise:['4-n6qULs7So','Meet the PanaVise Jr. 201','HMC Electronics','Vise demo'],
 spools:['5rKFMEORh3k','How spool pins feel','Lock Noob','Technique'],
 serrated:['lsN7U8iRO24','Recognize serrated pins','HelpfulLockPicker','Technique'],
 master:['F8TthGozW2I','Master Lock 140 for beginners','drZongo','Model walkthrough'],
 abus:['AuP6LHJG0f4','ABUS 55/40 in action','PickBender','Model demo'],
 red:['AIUOIF0D3mk','American 1100 practice tips','drZongo','Series demo · 3:40',220],
 redmodel:['UiiAlxOj4gA','A closer look at the A1106','The Lock People','Model overview'],
 comb:['7x20SNjp5kA','How the Ergo Combs work','Covert Instruments','Tool demo'],
 latch:['1V1vRa5xe8Y','Inside a spring latch','How Things Work Illustrated','Animation'],
 shim:['Xg6tYer_lx4','Plastic shims and deadlatches','The Humble Firefighter','Mechanism demo'],
 tray:['Ymon1Zyda_A','Organize pins on a mat','ITS Tactical','Similar mat · repinning demo'],
 box:['NptzMsF3xtI','The green mini toolbox','Gloucester County NJ Fire','Quick tour'],
 author:['IQ6QzsRKpQU','Hear it from Deviant Ollam','DEFCONConference','Introductory talk · DEF CON 13']
};
const kit=[];
function add(id,name,group,line,slug,aliases,summary,identify,steps,tip,clips,page,related){
 kit.push({id,name,group,line,source:slug.startsWith('https:')?slug:CI+slug,aliases,summary,identify,steps,tip,clips:clips.split(' ').filter(Boolean),page,related:related.split(' ').filter(Boolean)});
}
const learn='Learn Lockpicking Bundle · Genesis';
const turn='Complete Turning Tool Bundle';
const apex='Apex Lite · EVO 3';
const pinning='Learn Lockpicking Bundle · CI Practice Lock';
add('short','Short hook','Picks','Genesis · .025″','genesis-lock-pick',learn+' small j curved low black single pin picking beginner spp',
'Lift one pin at a time. Start here.',
'The lower of the two smooth hooks in the black case. It gives you room to feel where one pin ends and the next begins.',
['With the pins up, slip the hook under the first pin in your one-pin trainer. Feel the spring before you add any turning pressure.','Rest a finger on the turner and lift the same pin slowly. Watch for a tiny movement in the turner as the pin sets.','Turn the plug a little, return it to center and repeat. Try for three opens with the same light touch.'],
'Everything feels like a brick wall? Ease up on the turner. If the hook still hits solid metal, check where its tip is resting.','single bottom genesis',37,'trainer double medium');
add('double','2-in-1 turners','Turners','Precision · .032 / .040 / .050″','precision-2-in-1-turning-tools',learn+' '+turn+' little wrench l z bent bar tension bottom bok tok top duplicate tensioner won’t turn',
'Keep a little twist on the plug while you lift pins.',
'Double-ended tools with a thickness stamped on the steel. You got a trio in Genesis and another trio in the turning bundle. Yes, the duplicates are real.',
['Try the longer end low in the key opening of your practice cylinder. Pick the size that sits snugly without wedging.','Rest one fingertip on the arm. Turn gently in the opening direction as you lift a pin with your other hand.','If the hook runs out of space, try the other end at the top of the key opening. Keep it clear of the first pin.'],
'If the whole tool scrapes the stationary outer shell, back it out a hair. The inner plug needs to turn on its own.','both choose bottom',37,'short flat ergo');
add('trainer','CI Practice Lock','Locks','Covert Instruments','ci-practice-lock',pinning+' brass lock cylinder gold round screw trainer first repin repinnable learner set up start won’t turn',
'Build a puzzle with just one moving pin.',
'The brass cylinder with a row of little screws on top. You can change one chamber at a time without taking the plug out.',
['Lay out the pinning patch and put on eye protection. Hold the plug centered with the top screws facing up. Use the little hex key and cover the screw as it comes out. A spring may be underneath.','Start with only the front chamber loaded. If others are populated, empty them one at a time into labeled rows. Fit a short key pin, rounded end toward the key, then a plain driver, spring and cap.','Hold the shell in the vise, pins up. Try the short hook with a 2-in-1 turner. Reset after each open. Once you can feel the set reliably, add one more standard stack.'],
'Spins without a pick? The longest key pin can sit at the split already. Try a shorter one. Keep the plug in the shell while you work.','setup pin stack inside',85,'stack vise short');
add('vise','PanaVise Jr. 201','Bench','PanaVise · Model 201','https://xonstorage.z8.web.core.windows.net/pdf/panavise_305_apr22_xonlink.pdf#page=1','amazon pv vise vice small clamp stand jaws holder base panavise mini bench',
'Hold the lock steady and free up both hands.',
'The small vise with two black jaws on rails and a silver base. The jaw screw changes the gap. The knob on the base sets the angle.',
['Secure the three mounting points to a stable bench or a board clamped to it. Open the jaws with the end knob.','Support the head, loosen the base knob and tilt the jaws so you can see straight into the keyway. Tighten the base knob again.','Grip only the stationary lock body. Snug the jaws just enough to stop wobble. Confirm the plug and shackle are free before you start.'],
'If a lock feels different in the vise, loosen the jaws and try again. A little pressure goes a long way.','vise',85,'trainer master box');
add('medium','Medium hook','Picks','Genesis · .025″','genesis-lock-pick',learn+' black tall j deeper high reach single spp',
'Reach a high pin behind a lower one.',
'Next to the short hook, this one has a taller bend at the very end. It gives you extra lift without raising the whole shaft as far.',
['On a two-pin practice setup, slide the hook in low until its tip is under the rear pin.','Lift just enough to feel the rear spring. Check that the shaft stays clear of the front pin.','Compare the same move with your short hook. Use the shallowest one that gives you enough reach.'],
'If a set pin drops each time you reach past it, lower the handle slightly or change the path of the shaft.','hooks single',37,'short scoop reach');
function rake(id,name,n,clue,tryIt,other){
 add(id,name,'Picks','Genesis · .025″','genesis-lock-pick',learn+' wavy waves snake zigzag squiggly bumpy peaks black rake '+n,
 n+' peaks brush several pins in one pass.',clue,
 ['Use the practice cylinder with several plain stacks. Put the waves toward the pins and start with light tension.',tryIt,'Pause after a couple of passes. If the plug has moved, feel for any remaining springy pins with the short hook. Release, reset and compare.'],
 'A light brush is plenty. If the tool drags, ease off the turner and lower the rake.','rake genesis',37,other+' short double');
}
rake('quad','Quad wave rake','Four','Four little hills in a row. This is the shorter wavy profile in the Genesis pair.','Slide it gently across the pins and back over a short distance. Keep the handle nearly level.','quint');
rake('quint','Quint wave rake','Five','The longer wavy profile. Count the five crests from the tip back toward the handle.','Sweep the waves along the row, then rock the handle slightly to change which peaks make contact.','quad');
add('flat','Flat bars','Turners','Top of keyway · 4 sizes','top-of-the-key-way-turning-tools',turn+' turner tok pry bar straight little wrench tension .025 .032 .040 .050 top of the key way teeth',
'Leave the bottom of the keyway clear.',
'Flat steel bars with short stepped ends. The four thicknesses are .025″, .032″, .040″ and .050″. The short end suits many padlocks.',
['Face the pin row up. Fit the short end into the top lip of the practice keyway, just in front of the first pin.','Choose the snug size that lets you feel the plug move without scraping the shell.','Keep one finger on the long flat edge and lift the first pin with a hook. Make sure it can still spring back.'],
'A first pin that feels stuck even with no pressure may be touching the bar. Pull the tip out slightly.','top together both',37,'ergo double short');
add('ergo','Ergo turners','Turners','Bent top bars · 4 sizes','ergo-turner-set',turn+' bent angled little wrench tok tension right handed .025 .032 .040 .050 curved',
'Give your index finger a place to rest.',
'The flat top bars with an extra bend for your finger. The set runs .025″, .032″, .040″ and .050″. The bend suits a right-handed picker.',
['With your practice lock pins up, seat the short tip at the top of the opening. Leave the first pin free.','Rest your left index finger on the bent shelf while your right hand holds the pick. Keep your wrist relaxed.','Try the same pin with a straight flat bar. Keep the one that makes tiny changes in pressure easier to feel.'],
'Picking left-handed? Start with a straight bar if the bend points away from your hand.','top together',37,'flat reaper double');
add('reaper','Reaper turners','Turners','Adaptive · 6 pieces','reaper-turner-set','little wrench bent curved offset black silver tension tok bok top bottom mcnally .032 .040 .050',
'Change where your hand sits without changing locks.',
'Six offset tools in two families. Three for the top of the keyway, three for the bottom. Each family has .032″, .040″ and .050″ sizes.',
['Sort by end shape first, then by thickness. Test the shorter top contact with the first pin clear.','If a bend puts your finger in the path of the hook, change to the bottom group and try the same thickness.','Compare the two positions on the same trainer. Keep the one with less wobble and room for the pick to move.'],
'The video shows a bigger Reaper kit. Your set is the six turning tools. The review also shows picks sold separately.','both choose reaper',207,'double flat ergo');
function evo(id,name,slug,alias,summary,clue,move,tip,rel){
 add(id,name,'Picks',apex+' · .020″','apex-'+slug+'-0-020','covert instruments apex lock picks lite evo3 olive green tube skinny thin single spp '+alias,summary,clue+' Look in the tube of five olive-handled picks.',
 ['Find the pin with the .025″ Genesis short hook first. Switch to this .020″ profile so you can feel what changed.',move,'Relax the turner, reset and try again. Compare how clearly you can feel the spring on either side of the set.'],tip+' The review shows the full EVO 3 kit. Your Lite set comes in a tube.','apex single compare',207,rel);
}
evo('gem','Gem hook','gem-hook','small j short point','Put a small tip on one pin.','A compact hook with a small, defined contact point.','Center the tiny tip under the pin. Nudge it up with your fingertips, keeping the shaft off its neighbors.','The tip can slip off-center. Lower it and find the middle again before lifting.','short diamond reach');
evo('reach','Gentle Reach','gentle-reach','low shallow long','Slide under a low pin with a shallow rise.','Find the long, low slope. It has less of a sudden bend than the Gem.','Travel low under the first pin, then lift the next one with the end of the slope. Check that the front pin stays still.','If you run out of lift, move up to a taller profile.','gem crescent medium');
evo('scoop','Scooped medium hook','scooped-medium-hook','deep cut out tall scoop j','Get extra lift with less drag underneath.','A medium-height hook with a hollow curve cut into its underside.','Keep the hollow side facing the floor of the keyway. Reach a higher pin and check whether the scooped section clears the ridge below it.','If the shaft bows sideways, reset. Thin picks like a straight lift.','medium reach diamond');
evo('diamond','Deforest Diamond','deforest-diamond','triangle angular point peak offset','Find the pin with a raised, angular tip.','A little diamond-shaped peak sits up on a bent neck.','Glide the angled face under a pin until the peak rests beneath its center. Lift with the peak and feel for the plug to move.','Slipping forward? Move back just a fraction and try a vertical lift.','gem scoop crescent');
evo('crescent','Crescent hook','crescent-hook','banana moon curved round','Roll smoothly into a lift.','Look for one long, rounded arc at the end.','Let the arc ride under a pin, then roll the handle a little to move the contact point up the curve.','If the next pin moves too, try a smaller roll or switch to the Gem.','gem reach diamond');
add('master','Master Lock 140D','Locks','Master Lock · 140D','https://www.masterlock.com/products/product/140D','amazon 140 gold brass padlock yellow four pin first masterlock won’t turn',
'Take your first four-pin puzzle out of the trainer.',
'The brass padlock marked Master. The 140D has a four-pin cylinder. Keep its keys on their own labeled ring.',
['Try the key once to learn which way the plug turns, then remove it. Clamp just the brass body.','Seat a small turner and trace the four positions with the short hook, from front to back. Feel how each spring pushes back.','Add light turning pressure. Lift the pin that resists a little more than the others. After each small movement of the plug, check all four again.'],
'If every pin feels equally stiff, ease up. If every pin feels loose, check that the turner is moving the plug.','master single',85,'trainer short double');
add('abus','ABUS 55/40','Locks','ABUS · 40 mm','https://www.abus.com/usa/abusproductsheet.pdf/5147/eng-US#page=1','amazon abus 5540 55 40 brass padlock gold yellow spool pins counter rotation false set won’t turn',
'Feel the difference between a click and an open.',
'The second brass padlock has ABUS on the front. The 40 refers to body width in millimeters. Use this one to explore how security pins feel.',
['Check the opening direction with its key. Try a top bar to leave room for a hook underneath.','If the plug moves a little and stalls, test each pin gently. One may push the turner back as you lift. That backward movement is called counter-rotation.','Let your fingertip follow the movement while keeping contact. When the pin settles, check the others again.'],
'Your lock may feel different from the video. To isolate that pushback, put one spool and one plain driver in the practice cylinder.','abus spools',119,'spool flat medium');
add('red','American Lock A1106RED','Locks','American Lock · 1100 series','https://www.masterlock.com/products/product/A1106RED','master lock red padlock amazon aluminum 1100 american lock 1106 red lock serrated green five security pins won’t turn',
'Feel the difference between a groove and a set pin.',
'The red aluminum padlock. It has a five-pin cylinder. Keep this one strictly for practice. Never handle a lock in active safety or equipment service.',
['Check the key action first so you know how much spring resistance the plug has. Remove the key and use a snug turner with very light pressure.','Find a resisting pin. Lift by one tiny increment, then test it again. A groove can make a convincing click before a pin is set.','If every pin feels set, try a little more turning pressure to check the spring. If the plug stays put, back off and reassess rather than forcing it.'],
'Compare with a single serrated driver in the trainer. Learn what several small clicks from one pin feel like.','red serrated redmodel',119,'serrated gem flat');
add('stack','Pins, springs & hex key','Pinning','CI Practice Lock · Hardware','ci-practice-lock',pinning+' grub allen key hex wrench set screw keypin key pins repin driver cap tiny parts plain standard',
'Build the little stack that makes a lock a lock.',
'The rounded key pin touches the key. The plain driver is a short cylinder with flat ends. A spring pushes both down. The screw holds it all together.',
['Set the pinning mat on a level table and wear eye protection. Center the plug and keep it still. While covering the top, loosen one cap with the hex key.','With the chamber upright, insert the key pin rounded end down, then the plain driver and spring. Lay the spare parts in a matching row on the mat.','Use the hex key to start the cap straight. Fit it flush without crushing the spring. Feel for springy movement with a hook before adding another stack.'],
'The dividing line between the plug and its housing is the shear line. When the split between pins meets that line, the plug can turn.','inside stack setup',1,'trainer tweezers mat');
add('spool','Spool pins','Pinning','CI Practice Lock · Security drivers','ci-practice-lock',pinning+' narrow waist mushroom bobbin false set counter rotation pin spool security stuck',
'Feel a false set push back on the turner.',
'Look for a driver shaped like a tiny thread spool. Its narrow waist can catch at the shear line and let the plug turn partway.',
['Start with two ordinary working stacks in the trainer. Wearing eye protection, change just one flat-ended driver to a spool. Keep the key pins and springs where they were.','When the plug turns partway, probe the spool stack. Feel for the turner to move backward under your finger.','Let it move back just enough for the wide lip to pass. Check whether the other pin dropped, then repeat the comparison with a plain driver.'],
'If you never feel a false set, the waist may not be near the shear line. Try a shorter key pin in that stack.','spools setup',119,'stack abus trainer');
add('serrated','Serrated pins','Pinning','CI Practice Lock · Security drivers','ci-practice-lock',pinning+' grooves driver pins ridges clicks serration security crunchy',
'Practice telling a groove from a set pin.',
'These drivers have several fine rings around the body. Each ring can catch briefly as it passes the shear line.',
['Using eye protection, swap the plain driver in your one-pin trainer for a grooved driver. Keep the same key pin and spring.','Lift in very small steps. Pause at each click and test for a little more movement. Pay attention to the turner, too.','The plug turning on this one-pin setup tells you when you really reached the split. Reset and repeat with the plain driver.'],
'The number of clicks changes with the pin and starting height. Use the feel of the stack instead of counting.','serrated tray',119,'red stack tweezers');
add('tweezers','Reverse-grip tweezers','Pinning','Covert Instruments','pinning-tweezers','pinning tweezers reverse grip squeeze pliers tongs tiny skinny metal pinch',
'Squeeze to let go. Yes, backwards.',
'These tweezers stay closed when you relax your fingers. Their shaped tips help keep a little round pin from shooting across the room.',
['Squeeze the sides to open the tips. Set the jaws around the middle of a loose pin on the patch.','Relax your grip so the tips hold the pin. Move it above an empty compartment or trainer chamber.','Lower the pin into place before squeezing again. Practice moving five pins from one row to the next.'],
'Grip a pin across its sides. Grabbing the end makes it much easier to launch. The video shows the assembly task. Your tweezers open when squeezed.','stack',207,'mat stack organizer');
add('mat','PVC pinning patch','Pinning','Covert Instruments','pvc-pinning-patch','black velcro tray mat glow pinning patch grooves tiny parts rubber',
'Give each loose pin a parking spot.',
'The rectangular patch with grooves and glow-in-the-dark lettering. It doubles as a miniature pinning tray.',
['Press the backing onto the loop panel on the case, or lay the patch flat. Pick one edge to stand for the front of the lock.','Give each chamber its own lane. Line up the screw, spring, driver and key pin in the order you take them out.','When everything is back together, check the empty lanes. Put leftovers in a lidded organizer before moving the case.'],
'The demo uses a larger mat. The useful part is the way each row keeps one chamber together.','tray',207,'tweezers stack case');
add('comb','Ergo Combs','Extras','Covert Instruments · Set of 3','ergo-combs','comb teeth toothed fork rake silver bypass four five six pins compact combs',
'See what happens when a whole row lifts together.',
'Three little tools with four, five or six teeth. A comb can move both pins in each stack above the shear line on certain designs with extra room.',
['Count the teeth. Covert lists the four-tooth comb for the Master 140 family. Matching pin counts alone do not guarantee a fit.','On the loose practice padlock only, line up the teeth with the pin row. Let the guide seat naturally. Lift evenly and try a gentle turn.','Stop at resistance. Compare with the hook, which finds the split between two pins instead of lifting both clear.'],
'The five-tooth listing includes the ABUS 55/50 and 55/60. Your 55/40 is a different model.','comb inside',139,'master short stack');
add('shim','Door shims','Extras','Covert Instruments · 6 sheets','door-shims','flexible thin sheets cards strips plastic white clear rectangle latch door shim',
'Explore how a spring latch slides.',
'Six flexible 2 × 5 inch sheets. The three .0145″ sheets bend more easily. The three .0195″ sheets feel stiffer. They act on a latch, not on pins.',
['Use a loose spring latch in a tabletop mock-up. If you do not have one, use the animation below and leave the sheets in the case.','Press the sheet against the exposed sloping face of the latch. Watch the bolt retreat and spring back as you remove the sheet.','Compare how the two thicknesses flex. A deadbolt works differently. Leave installed doors and anything securing property alone.'],
'These are for a separate latch experiment. None of the three padlocks needs a door shim.','latch shim',139,'comb case');
add('case','Tradecraft case','Bench','Learn Lockpicking Bundle','tradecraft-case',learn+' black magnet magnetic pouch wallet foldable velcro storage',
'Keep the daily picks and turners together.',
'The folding black magnetic case that came with Genesis. It has separate pockets and can stick to a steel surface.',
['Put the Genesis hooks in one pocket and the waves in another. Tuck the three double-ended turners together.','Try the open case against the steel toolbox. Check that it holds before letting go. Add one of the patches to the loop panel if fitted.','Check that every tip sits inside the case and all loose pins are put away before closing the flap.'],
'Keep the EVO 3 picks in their tube for now. That makes the thinner set easy to tell apart.','case genesis',207,'badge mat box');
add('badge','CI PVC patch','Extras','Covert Instruments','ci-pvc-patch','logo patch square black velcro decorative rubber badge',
'Mark the case as yours.',
'The small PVC logo with the door symbol. This one is pure decoration. You have officially mastered it.',
['Find the fuzzy loop panel on the case or another piece of gear.','Line up the logo and press the corners down.','Peel it back from one corner when you want the pinning tray in that spot.'],
'The bigger grooved patch has the actual job of stopping the springs from escaping.','',207,'mat case');
add('box','Husky mini toolbox','Bench','Husky · 10″ · 2 drawers','https://www.homedepot.com/p/339556529','home depot army green metal chest toolbox tool box drawers storage handle',
'Give every piece a home between sessions.',
'The army green steel box with the black handle. Here’s a layout to try the first time you unpack it.',
['Keep the Genesis case and Apex tube up top so your first tools are easy to grab.','Use the upper drawer for extra turners, tweezers and shims. Store small hardware in the clear boxes nearby.','Keep the heavier locks low and label each key ring. Close the drawers and secure the lid before carrying it.'],
'Put the lock you’re practicing with in front. Tomorrow you can pick up where you left off.','box',207,'case organizer red');
add('organizer','HDX organizers','Bench','HDX · Two 6″ boxes','https://www.homedepot.com/p/337838877','home depot plastic clear small six compartment bins storage box trays organization',
'Two clear boxes. Twelve chances to stay organized.',
'Each clear box has six compartments and a latch. A simple layout makes the nearly identical pieces much easier to spot.',
['Use box one for key pins. Sort them from short to long and keep any original size labels.','Label the six spaces in box two for plain drivers, spools, serrated drivers, springs, screws and spares.','Test the lid with the boxes flat. If pins can slip over dividers, keep each group in its own little bag inside the bin.'],
'Place a loose pin on the tray before opening another compartment. Future you will appreciate the lack of mystery parts.','',207,'mat box tweezers');
add('book','Practical Lock Picking','Bench','Deviant Ollam · 2010',bookURL,'amazon book practical lock picking ollam first edition paperback training guide physical penetration tester ISBN 9781597496117 reading manual',
'Find the right page for the puzzle in front of you.',
'A Physical Penetration Tester’s Training Guide, by Deviant Ollam. The black paperback with orange lettering is the original edition, ISBN 978-1-59749-611-7.',
['Start on page 1 with the trainer nearby. Find the plug, key pin and driver as you read.','Flip to page 37 for basic technique, then page 85 for practice ideas. Try one change at a time on the trainer.','Bookmark page 119 for more advanced practice. Page 207 is the tool reference and page 227 starts the index.'],
'The page numbers here are for the printed first edition. The video is a talk by the author, separate from the book.','author inside',1,'stack trainer short');
