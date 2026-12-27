import {SAFETY,BASICS} from './safety.mjs';
// The coaching script. Edit here, then run `node content/build-machines.mjs`.
// "part" links a setup step to the piece of the machine that moves in the film.
import fs from 'node:fs';
const M=(id,name,aka,zone,kind,p,s,x)=>({id,name,aka,zone,kind,primary:p,secondary:s,...x});
const step=(title,body,part)=>({title,body,...(part?{part}:{})});
const PIN=(w='a weight you could lift 15 times')=>step('Pick your weight',`Slide the yellow pin fully into the stack. Start with ${w}.`,'pin');
export const machines=[
M('leg-press','Leg press','45° leg press, sled press','Legs','Plate loaded',['quads','glutes'],['hamstrings','adductors'],{
 look:'A reclined seat facing a big angled foot plate on rails',
 setup:[step('Set the backrest','Pull the yellow pin and tilt the backrest so your hips stay down when your knees bend.','back'),step('Load both sides evenly','Slide equal plates on each side. The empty sled can already weigh 35 kg or more, so try it bare first.','plates'),step('Find the safety handle','Swing it in to lock the sled, out to release it. Know where it is before you push.','safety'),step('Get in','Hips and back flat on the pads, feet shoulder width in the middle of the plate.')],
 use:['Press the sled up and turn the safety handle out.','Lower until your knees reach about 90°, with your hips still on the pad.','Push through your whole foot, and stop just before your knees lock.'],
 mistakes:['Letting the lower back curl off the pad at the bottom','Snapping the knees straight at the top'],breath:'In as it lowers, out as you press.',sets:'3 × 10–12',level:1}),
M('leg-extension','Leg extension','quad extension, knee extension','Legs','Pin loaded',['quads'],['hipFlexors'],{
 look:'An upright seat with a padded roller that sits on your shins',
 setup:[step('Set the backrest','Move it until your knees line up with the round pivot at the side of the machine.','back'),step('Set the ankle roller','It should rest just above your shoes, not halfway up your shin.','ankle'),PIN('something light'),step('Get in','Back against the pad, knees at the seat edge, hands on the side grips.')],
 use:['Straighten your legs smoothly until they are almost level.','Hold for a moment and feel the front of your thighs.','Take two to three seconds to lower.'],
 mistakes:['Kicking the weight up with a swing','Lifting your hips off the seat'],breath:'Out as you lift, in as you lower.',sets:'3 × 12–15',level:1}),
M('leg-curl','Seated leg curl','hamstring curl','Legs','Pin loaded',['hamstrings'],['calves'],{
 look:'A seat with a pad over the thighs and a roller behind the ankles',
 setup:[step('Set the backrest','Line your knees up with the round pivot at the side.','back'),step('Set the ankle roller','It goes behind your lower calf, just above the shoe.','ankle'),step('Lock the thigh pad','Bring it down until it is snug, so your legs stay put.','thigh'),PIN(),step('Get in','Legs out in front, resting on the roller, hands on the thigh pad grips.')],
 use:['Pull your heels down and back under the seat.','Pause when your knees are fully bent.','Let the weight straighten your legs slowly.'],
 mistakes:['Letting the stack slam between reps','Leaving the thigh pad loose'],breath:'Out as you curl, in as you return.',sets:'3 × 10–12',level:1}),
M('hip-abduction','Hip abduction','outer thigh machine, abductor','Glutes','Pin loaded',['sideGlutes'],['glutes'],{
 look:'A seat with two pads against the outside of your knees',
 setup:[step('Set the start position','Use the yellow lever to bring the leg arms close together.','range'),step('Check the knee pads','They press on the outside of your knees.','knee'),PIN(),step('Get in','Sit tall, feet on the rests, hands on the side grips.')],
 use:['Push your knees apart as far as is comfortable.','Hold for one second at the widest point.','Resist the weight on the way back in.'],
 mistakes:['Bouncing at the widest point','Rocking your body to help'],breath:'Out as you open, in as you close.',sets:'3 × 15–20',level:1}),
M('hip-thrust','Barbell hip thrust','glute bridge, hip thrust bench','Glutes','Free weight',['glutes'],['hamstrings','sideGlutes','lowerBack'],{
 look:'A low bench with a barbell and a thick pad around the bar',
 setup:[step('Place the bench','Put it against something solid. The edge should sit just under your shoulder blades.','bench'),step('Pad the bar','Wrap the thick pad around the middle so it does not dig into your hips.','barpad'),step('Lock the plates','Push a collar on each end. Learn the movement with an empty bar first.','collar'),step('Get in','Roll the bar into your hip crease. Feet flat and shoulder width.')],
 use:['Tuck your chin and push through your heels.','Lift until your body is flat from shoulders to knees.','Squeeze your glutes for one second, then lower.'],
 mistakes:['Arching the lower back instead of squeezing the glutes','Feet so far away that the hamstrings take over'],breath:'In at the bottom, out as you drive up.',sets:'3 × 8–12',level:2}),
M('cable-kickback','Cable kickback','glute kickback, low pulley','Glutes','Cable',['glutes'],['hamstrings','sideGlutes'],{
 look:'A cable tower with the pulley set low and an ankle strap',
 setup:[step('Drop the pulley','Pull the yellow pin and slide the pulley to the lowest hole.','pulley'),step('Fasten the ankle strap','Snug around your ankle, with the clip facing the machine.','cuff'),PIN('two or three plates'),step('Get in','Face the tower, hold the bar, and lean forward a little with a soft standing knee.')],
 use:['Sweep your leg straight back and slightly up.','Stop when your hips want to tip, and squeeze.','Return slowly. Finish one side, then swap.'],
 mistakes:['Swinging the leg','Arching your back to get higher'],breath:'Out as you kick back, in as you return.',sets:'3 × 12–15 each side',level:1}),
M('barbell-squat','Barbell squat','squat rack, power rack, back squat','Legs','Free weight',['quads','glutes'],['hamstrings','adductors','lowerBack'],{
 look:'A tall steel cage with a barbell resting on hooks',
 setup:[step('Set the hooks','Put the bar at mid chest height, so you bend a little to get under it.','hooks'),step('Set the safety bars','Just below the lowest point of your squat. They catch the bar if you can’t stand up.','safety'),step('Lock the plates','A collar on each end, every time.','collar'),step('Get in','Bar on your upper back, not your neck. Step back, feet just wider than your hips.')],
 use:['Brace your middle, then sit down and slightly back.','Keep your heels down and knees in line with your toes.','Drive the floor away and stand tall.'],
 mistakes:['Knees falling inward','Heels lifting off the floor'],breath:'Big breath in before you lower, out near the top.',sets:'3 × 6–10',level:3}),
M('goblet-squat','Goblet squat','kettlebell squat','Glutes','Free weight',['glutes','quads'],['adductors','abs'],{
 look:'A single kettlebell or dumbbell held at the chest',
 setup:[step('Pick a kettlebell','8 to 12 kg suits most people starting out.','bell'),step('Grip the sides of the handle','Hold it close to your chest with elbows pointing down.','handle'),step('Take your stance','Feet a little wider than your hips, toes turned out slightly.')],
 use:['Sit straight down between your knees.','Keep your chest up and elbows inside your knees.','Push through your whole foot to stand, and squeeze your glutes.'],
 mistakes:['Letting the weight drift away from your chest','Rushing the way down'],breath:'In on the way down, out on the way up.',sets:'3 × 10–12',level:1}),
M('dumbbell-rdl','Dumbbell deadlift','Romanian deadlift, RDL','Glutes','Free weight',['hamstrings','glutes'],['lowerBack','sideGlutes'],{
 look:'Two dumbbells, used standing',
 setup:[step('Pick two dumbbells','Choose a pair you can hold for 12 reps without your grip slipping.','dumbbell'),step('Take your stance','Feet hip width, knees soft, weights against your thighs.')],
 use:['Push your hips back as if closing a door behind you.','Slide the weights down your legs with a flat back.','Stop when your hamstrings feel tight, then stand by driving your hips forward.'],
 mistakes:['Rounding the back','Turning it into a squat by bending the knees'],breath:'In as you hinge, out as you stand.',sets:'3 × 8–12',level:2}),
M('lat-pulldown','Lat pulldown','pulldown machine','Back','Cable',['lats'],['biceps','midBack','rearDelts'],{
 look:'A seat under a long bar hanging from a cable',
 setup:[step('Set the thigh pad','Lower it until it holds your legs down firmly.','thigh'),PIN(),step('Take a wide grip','Hold the bar just outside your shoulders, palms facing away. Stand up to reach it.','bar'),step('Get in','Sit down with the bar and tuck your thighs under the pad.')],
 use:['Pull your shoulders down first, then your elbows.','Bring the bar to the top of your chest.','Let it rise slowly until your arms are long.'],
 mistakes:['Pulling the bar behind your neck','Leaning far back and swinging'],breath:'Out as you pull, in as it rises.',sets:'3 × 8–12',level:1}),
M('seated-row','Seated cable row','low row','Back','Cable',['midBack','lats'],['biceps','rearDelts'],{
 look:'A long low bench with foot plates and a V-shaped handle',
 setup:[step('Find the foot plates','Both feet flat, knees slightly bent.','feet'),PIN(),step('Take the handle','Bend your knees to reach it, then slide back. Don’t lift it with a rounded back.','handle'),step('Get in','Sit tall with your arms long and chest up.')],
 use:['Pull the handle to your stomach.','Squeeze your shoulder blades together.','Reach forward again under control.'],
 mistakes:['Rocking back and forth','Shrugging your shoulders to your ears'],breath:'Out as you pull, in as you reach.',sets:'3 × 10–12',level:1}),
M('chest-press','Chest press machine','seated press','Chest','Pin loaded',['chest'],['frontDelts','triceps'],{
 look:'An upright seat with two handles at chest height',
 setup:[step('Set the seat height','The handles should line up with the middle of your chest.','seat'),PIN(),step('Check your grip','Wrists straight and stacked over your forearms.','handle'),step('Get in','Back flat on the pad and feet planted.')],
 use:['Press forward until your arms are nearly straight.','Pause without locking your elbows.','Come back until your hands are level with your chest.'],
 mistakes:['Shoulders rolling forward','Seat too low, so you press upward'],breath:'Out as you press, in as you return.',sets:'3 × 8–12',level:1}),
M('bench-press','Barbell bench press','flat bench','Chest','Free weight',['chest'],['frontDelts','triceps'],{
 look:'A flat bench with a barbell on two uprights',
 setup:[step('Set the hooks','You should reach the bar with slightly bent arms.','hooks'),step('Lock the plates','Use collars, and ask someone to spot you for anything heavy.','collar'),step('Check the bench','Your eyes should sit right under the bar when you lie down.','bench'),step('Get in','Feet flat, shoulder blades pulled together, hands just wider than your shoulders.')],
 use:['Unrack and hold the bar over your shoulders.','Lower it to mid chest with your elbows slightly tucked.','Press up and slightly back.'],
 mistakes:['Bouncing the bar off your chest','Lifting alone with no spotter or safeties'],breath:'In as it lowers, out as you press.',sets:'3 × 6–10',level:3}),
M('pec-deck','Pec deck','chest fly machine, butterfly','Chest','Pin loaded',['chest'],['frontDelts'],{
 look:'A seat between two tall arms that swing together',
 setup:[step('Set the seat height','Your hands should be level with your chest.','seat'),step('Set the start position','Use the yellow knobs so you feel a gentle stretch, never a strain.','range'),PIN(),step('Get in','Back on the pad and elbows slightly bent.')],
 use:['Hug the handles together in a wide arc.','Squeeze your chest when they meet.','Open slowly until your hands are level with your chest.'],
 mistakes:['Letting the arms fly back too far','Bending and pressing with the elbows'],breath:'Out as you close, in as you open.',sets:'3 × 12–15',level:1}),
M('shoulder-press','Shoulder press machine','overhead press','Shoulders','Pin loaded',['frontDelts','sideDelts'],['triceps','traps'],{
 look:'An upright seat with handles beside your shoulders',
 setup:[step('Set the seat height','Handles start level with your chin or just below.','seat'),PIN('less than you think'),step('Check your grip','Hands just wider than your shoulders, wrists straight.','handle'),step('Get in','Back flat on the pad, feet wide.')],
 use:['Press straight up without locking your elbows.','Pause at the top.','Lower until your hands are beside your chin.'],
 mistakes:['Arching your back off the pad','Shrugging as you press'],breath:'Out as you press, in as you lower.',sets:'3 × 8–12',level:1}),
M('dumbbell-curl','Dumbbell curl','biceps curl, dumbbell rack','Arms','Free weight',['biceps'],['forearms'],{
 look:'Two dumbbells from the rack',
 setup:[step('Pick two dumbbells','Choose a weight you can lift without swinging.','dumbbell'),step('Take your stance','Stand tall, palms forward, elbows by your ribs.')],
 use:['Curl the weights up and keep your elbows still.','Squeeze at the top.','Take three seconds to lower.'],
 mistakes:['Swinging your hips','Elbows drifting forward'],breath:'Out as you curl, in as you lower.',sets:'3 × 10–12',level:1}),
M('triceps-pushdown','Triceps pushdown','cable pushdown, high pulley','Arms','Cable',['triceps'],['forearms'],{
 look:'A cable tower with a short bar hanging from the top',
 setup:[step('Raise the pulley','Pull the yellow pin and slide it above head height.','pulley'),step('Clip on a short bar','Hold it with palms down, hands shoulder width.','bar'),PIN(),step('Take your stance','One small step back, elbows pinned to your sides.')],
 use:['Push the bar down until your arms are straight.','Hold for one second.','Let it rise only as far as your elbows stay still.'],
 mistakes:['Elbows flaring out','Leaning your bodyweight on the bar'],breath:'Out as you push, in as it rises.',sets:'3 × 10–15',level:1}),
M('ab-crunch','Ab crunch machine','seated crunch','Core','Pin loaded',['abs'],['obliques','hipFlexors'],{
 look:'A seat with handles near your head and a roller for your feet',
 setup:[step('Set the seat height','The back pad should sit behind your shoulder blades.','seat'),step('Hook your feet','Tuck them behind the roller.','feet'),PIN('a light weight'),step('Get in','Hold the handles lightly beside your collarbones.')],
 use:['Curl your ribs down toward your hips.','Hold and breathe out fully.','Come up slowly without letting go of the tension.'],
 mistakes:['Pulling with your arms','Bending at the hips instead of the stomach'],breath:'Out as you curl down, in as you rise.',sets:'3 × 12–15',level:1}),
M('back-extension','Back extension','hyperextension, 45° bench','Core','Bodyweight',['lowerBack','glutes'],['hamstrings'],{
 look:'An angled bench with hip pads and ankle rollers',
 setup:[step('Set the hip pads','The top edge sits just below your hip bones, so you can fold freely.','hip'),step('Hook your ankles','Heels under the rollers and feet flat on the plate.','ankle'),step('Get in','Cross your arms over your chest and make one straight line.')],
 use:['Fold forward from your hips.','Squeeze your glutes to come back up.','Stop when your body is straight.'],
 mistakes:['Arching past straight at the top','Dropping down fast'],breath:'In as you lower, out as you rise.',sets:'3 × 10–15',level:1}),
M('treadmill','Treadmill incline walk','running machine','Cardio','Cardio',['glutes','calves'],['hamstrings','quads'],{
 look:'A moving belt with a screen in front',
 setup:[step('Clip on the safety cord','It stops the belt if you slip.','safety'),step('Start slow on the screen','Stand on the side rails and begin at about 3 km/h.','console'),step('Raise the incline','5 to 8% makes your glutes work much harder.','incline'),step('Step on','Walk in the middle of the belt and look ahead.')],
 use:['Take long, relaxed steps and land on your heel.','Push the belt away behind you.','Swing your arms and let go of the rails.'],
 mistakes:['Hanging on to the handrails','Stepping off while the belt is moving'],breath:'You should be able to talk in short sentences.',sets:'15–25 minutes',level:1}),
M('bike','Exercise bike','upright bike, spin bike','Cardio','Cardio',['quads'],['glutes','hamstrings','calves'],{
 look:'A fixed bicycle with a heavy front wheel',
 setup:[step('Set the saddle height','Level with your hip bone when you stand next to it.','seat'),step('Set the handlebars','High enough that your back is comfortable.','bars'),step('Find the resistance knob','Turn right for harder. Many bikes also stop the wheel when you push it down.','resist'),step('Get on','Your knee should keep a slight bend at the bottom.')],
 use:['Pedal in smooth circles.','Keep your knees pointing forward.','Add resistance before you add speed.'],
 mistakes:['Saddle too low, which strains the knees','Bouncing because there is no resistance'],breath:'Steady and rhythmic.',sets:'15–25 minutes',level:1}),
M('rower','Rowing machine','rower, ergometer','Cardio','Cardio',['lats','midBack','quads'],['hamstrings','glutes','biceps'],{
 look:'A long rail with a sliding seat and a big fan or tank',
 setup:[step('Strap your feet','The strap crosses the widest part of your shoe.','feet'),step('Set the damper','3 to 5 is right for most people. Higher is not better.','damper'),step('Take the handle','Relaxed grip, wrists flat.','handle'),step('Get on','Shins upright, arms long, leaning slightly forward.')],
 use:['Push with your legs first.','Then lean back slightly, and pull to your ribs.','Return in reverse: arms, body, legs.'],
 mistakes:['Pulling with the arms before the legs push','Rushing forward on the slide'],breath:'Out on the drive, in on the return.',sets:'10–15 minutes',level:2}),
];
// How you hold yourself on it. Used to narrow the list when a photo can't be read automatically.
const POS={sit:['leg-extension','leg-curl','hip-abduction','lat-pulldown','seated-row','chest-press','pec-deck','shoulder-press','ab-crunch','bike','rower'],lie:['leg-press','hip-thrust','bench-press','back-extension'],stand:['cable-kickback','barbell-squat','goblet-squat','dumbbell-rdl','dumbbell-curl','triceps-pushdown','treadmill']};
for(const m of machines)m.position=Object.keys(POS).find(k=>POS[k].includes(m.id));
for(const m of machines){const x=SAFETY[m.id];if(!x)throw Error('no safety notes for '+m.id);m.highRisk=x.high??null;m.dangers=x.dangers}
const at=p=>new URL(p,import.meta.url);
fs.writeFileSync(at('machines.json'),JSON.stringify(machines,null,1));
fs.mkdirSync(at('../app/src/data/'),{recursive:true});fs.writeFileSync(at('../app/src/data/machines.json'),JSON.stringify(machines,null,1));
fs.writeFileSync(at('../app/src/data/basics.json'),JSON.stringify(BASICS,null,1));
const line=(id,s)=>`  '${id}-${s}': { use: require('../../assets/films/${id}-use-${s}.mp4'), setup: require('../../assets/films/${id}-setup-${s}.mp4'), poster: require('../../assets/films/${id}-${s}.jpg'), chart: require('../../assets/charts/${id}-${s}.jpg') },`;
fs.writeFileSync(at('../app/src/data/films.ts'),`// Generated by content/build-machines.mjs. Do not edit.\nexport const FILMS: Record<string, { use: number; setup: number; poster: number; chart: number }> = {\n${machines.flatMap(m=>['f','m'].map(s=>line(m.id,s))).join('\n')}\n};\n`);
// the recognition service only needs names and what each one looks like
fs.mkdirSync(at('../supabase/functions/identify-equipment/'),{recursive:true});
fs.writeFileSync(at('../supabase/functions/identify-equipment/catalog.ts'),`// Generated by content/build-machines.mjs. Do not edit.\nexport const CATALOG = ${JSON.stringify(machines.map(({id,name,aka,look})=>({id,name,aka,look})),null,2)} as const;\n`);
console.log(machines.length,'machines');
