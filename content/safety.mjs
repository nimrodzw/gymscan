// What can actually hurt someone on each machine. `high` marks equipment where one mistake can cause a serious injury.
const d=(title,body)=>({title,body});
const STACK=d('Keep fingers clear of the weights','Never touch the stack or move the pin while the weights are up or anyone is using it.');
export const SAFETY={
'bench-press':{high:'You can be trapped under the bar.',dangers:[
  d('Never bench heavy alone','Use a spotter, or safety arms set just below chest height. With neither, use the chest press machine instead.'),
  d('Wrap your thumbs around the bar','With thumbs on the same side as your fingers, the bar can roll out of your hands onto your chest or neck.'),
  d('Lower to your chest, not your neck','The bar should touch around the middle of your chest, with your wrists straight above your elbows.'),
  d('Take plates off evenly','Emptying one side first can flip the bar off the rack. Swap one plate at a time from each side.')]},
'barbell-squat':{high:'A failed rep puts the whole bar on you.',dangers:[
  d('Set the safety bars every time','Put them just below your lowest point. If you get stuck, sink down and let them take the weight.'),
  d('Walk out backwards, never forwards','Step back from the hooks to start. To finish, walk forward until the bar touches the uprights, then lower it.'),
  d('Rest the bar on muscle, not your neck','It belongs across your upper back. Pressure on the bones of your neck means it is too high.'),
  d('Stop if your back rounds','A rounded back under load is how people get hurt. Lower the weight or don’t go as deep.')]},
'leg-press':{high:'The sled is heavy and can fold you up if it drops.',dangers:[
  d('Never lock your knees','Keep a small bend at the top. Snapping them straight under a heavy load can badly injure the joint.'),
  d('Keep your hips on the pad','If they roll up at the bottom, your lower back is taking the load. Stop the sled sooner.'),
  d('Turn the safety handles back in first','Do it before you relax your legs or move your feet. Know where they are before the first rep.'),
  d('Keep your whole foot on the plate','Feet set too low or on tiptoe can slip off while the sled is moving.')]},
'hip-thrust':{high:'A loaded bar rolls over your body and the bench can slide.',dangers:[
  d('Stop the bench from moving','Push it against a wall or rack. If it slides mid rep, you fall with the bar on top of you.'),
  d('Hold the bar the whole time','Keep both hands on it so it can’t roll towards your stomach or down your thighs.'),
  d('Don’t bend your back at the top','Finish with ribs down and a flat body. Arching puts the weight into your lower back.')]},
'treadmill':{high:'Falls on a moving belt are quick and can be serious.',dangers:[
  d('Clip on the safety cord','It stops the belt if you slip. Most people skip it, and it takes two seconds.'),
  d('Start with your feet on the side rails','Never stand on the belt while it starts, and never step onto one already running.'),
  d('Stop the belt before you get off','Wait until it is fully still. Don’t turn round or look down at your phone while it moves.'),
  d('Leave space behind you','A wall or another machine right behind the belt can trap you if you fall. Keep children away.')]},
'dumbbell-rdl':{high:'Your lower back is easy to hurt if your form slips.',dangers:[
  d('Stop when your back starts to round','That is your lowest point, even if the weights are only at your knees.'),
  d('Lift from the rack with bent knees','Most people hurt their backs picking weights up or putting them down, not during the set.'),
  d('Keep the weights close to your legs','The further forward they drift, the harder they pull on your back.')]},
'goblet-squat':{dangers:[
  d('Hold it so it can’t slip','Dry your hands and grip both sides. Keep your toes out from under it when you pick it up.'),
  d('Put it down with a straight back','Squat down to lower it. Don’t bend over at the end when you are tired.')]},
'back-extension':{dangers:[
  d('Don’t bend backwards at the top','Stop when your body is straight. Going past that squeezes the joints in your lower back.'),
  d('Hook your feet before you lean','Check both ankles are locked under the pads, or you can tip forward onto your head.'),
  d('Come up slowly at the end','Hanging head down can make you dizzy. Hold the handles for a moment before you step off.')]},
'dumbbell-curl':{dangers:[
  d('Don’t swing the weight up','Throwing your hips forward strains your lower back. If you need to swing, go lighter.'),
  d('Mind your feet and your neighbours','Leave an arm’s length around you, and put weights back on the rack so nobody trips.')]},
'lat-pulldown':{dangers:[
  d('Never pull behind your neck','It forces your shoulders into a weak position and the bar can hit your spine. Pull to your upper chest.'),
  d('Don’t let go of the bar','It flies up and the stack crashes down. Stand up with it, then guide it back.'),STACK]},
'seated-row':{dangers:[
  d('Don’t round forward to reach','Keep your back tall as the handle goes away from you, and bend your knees to pick it up.'),
  d('Check the clip is closed','Give the handle a gentle tug first. A loose clip can snap back at your face.'),STACK]},
'cable-kickback':{dangers:[
  d('Check the strap and clip','Tug both before you kick. If one gives way you can fall.'),
  d('Hold the frame','You are balancing on one leg. Move slowly and keep your lower back still.'),STACK]},
'triceps-pushdown':{dangers:[
  d('Keep your face back from the bar','If your grip slips the bar shoots up. Stand a small step back and bring it up slowly.'),
  d('Check the clip is closed','Pull gently on the bar before you add weight.'),STACK]},
'leg-extension':{dangers:[
  d('Don’t kick or snap your knees','This machine puts a lot of force through the knee. Move slowly and keep it light.'),
  d('Line your knee up with the pivot','If it sits too far forward or back, the pad drags your joint sideways.'),STACK]},
'leg-curl':{dangers:[
  d('Don’t jerk to start','A sudden pull is how hamstrings tear. Build up over the first second.'),
  d('Keep hands off the moving arm','Hold the handles, and keep fingers away from the hinge.'),STACK]},
'hip-abduction':{dangers:[
  d('Close the pads before you get out','Bring your knees together slowly and let the stack rest before you move.'),
  d('Don’t force the stretch','Start from a width that feels easy. Sharp pain in the groin or hip means stop.'),STACK]},
'chest-press':{dangers:[
  d('Don’t start with elbows far behind you','That deep stretch strains the front of your shoulders. Move the start position forward.'),
  d('Bring the handles back under control','Letting them fly back can wrench your shoulders.'),STACK]},
'pec-deck':{dangers:[
  d('Don’t let your arms go past your body','The weight can pull your shoulders too far open. Set the start position so your hands stay in view.'),
  d('Go lighter than you think','Your arms are long levers here, so a small stack feels heavy on the shoulder.'),STACK]},
'shoulder-press':{dangers:[
  d('Stop if your shoulder pinches','Try a narrower or palms-in grip. Pushing through a pinch makes it worse.'),
  d('Keep your back on the pad','Arching to push more weight loads your lower back. Go lighter instead.'),STACK]},
'ab-crunch':{dangers:[
  d('Don’t pull on your neck or arms','Curl from your stomach. Yanking the handles strains the neck.'),
  d('Skip it with a bad back or bone thinning','Bending your spine under load can make both worse. Ask your doctor or physio first.'),STACK]},
'bike':{dangers:[
  d('Know how to stop it','On a spin bike the pedals keep turning. Press the resistance knob down to brake, and don’t pull your feet out while they move.'),
  d('Tuck in laces and loose clothing','They can wrap round the pedal. Check that the seat post is locked too.')]},
'rower':{dangers:[
  d('Don’t round your lower back','Sit tall and push with your legs first. Most rowing injuries are to the back.'),
  d('Guide the handle home','Letting go sends it flying into the machine. Keep long hair and loose tops away from the slide.')]},
};
export const BASICS=[
  {title:'Stop straight away if you feel',tone:'stop',items:['Chest pain, pressure or tightness','Dizzy, faint or suddenly very short of breath','Sharp pain, a pop, or numbness in an arm or leg'],foot:'Chest pain, collapse or trouble breathing that doesn’t ease quickly is an emergency. Call your local emergency number and tell gym staff.'},
  {title:'The mistakes that hurt people most',items:['Adding weight faster than their form can keep up','Lifting a barbell alone with no safety bars or spotter','Holding their breath through a hard rep. Breathe out as you push','Rounding their back to pick weights up off the floor','Skipping the collars, so plates slide off one side','Letting go of a handle while the weight is up']},
  {title:'Check before every set',items:['The pin is pushed all the way in','Seats and pads are locked. Give them a push','Cables, clips and straps are not frayed or loose','Nobody is standing close, children included'],foot:'If something looks broken, don’t use it. Tell the staff.'},
  {title:'Your first few weeks',items:['Warm up for five minutes, then do one very light set','Stop each set while you could still do two or three more','Rest a muscle for a day or two before training it again','Drink water, and ask staff to show you anything you’re unsure of'],foot:'Feeling sore for a few days is normal. Severe pain or swelling, weakness, or dark, cola-coloured urine is not. Get medical help the same day.'},
  {title:'Talk to a doctor first if you',items:['Have a heart condition, high blood pressure or diabetes','Are pregnant or gave birth recently','Have an injury, had surgery lately, or have been told you have weak bones']},
];
