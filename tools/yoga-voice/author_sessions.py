#!/usr/bin/env python3
"""Authoring source for the voice-guided yoga sessions and the Breathe phase cues.
Run:  python3 tools/yoga-voice/author_sessions.py   -> data/yoga/voice/yoga-voice-source.json
That JSON is the single source for the app (session data) and for scripts/build_yoga_voice.py (TTS clips)."""
import json, os

# ---- movements: key -> (display name, art slug or None for the typographic card, side, enter cue, hold cue or None)
M = {}
def mv(key, name, art, side, enter, hold=None):
    M[key] = dict(name=name, art=art, side=side, enter=enter, hold=hold)

# chair
mv('settle','Settle',None,'none','Sit tall. Shoulders down. Three slow breaths.')
mv('settle-long','Settle and lengthen',None,'none','Sit tall, and lengthen your spine. Breathe in, and out.')
mv('chin-tuck','Chin tuck',None,'none','Draw your chin straight back, like a small nod. Breathe in, and release. Repeat slowly.')
mv('neck-ear-r','Ear to right shoulder',None,'right','Ear toward your right shoulder. Keep the left shoulder heavy. Breathe out slowly.')
mv('neck-ear-l','Ear to left shoulder',None,'left','Now the left side. Ear toward your left shoulder. Right shoulder heavy.')
mv('neck-turn-r','Look over right shoulder',None,'right','Back to centre. Turn slowly, and look over your right shoulder.')
mv('neck-turn-l','Look over left shoulder',None,'left','Back to centre. Now look over your left shoulder.')
mv('neck-soften','Soften',None,'none','Face the screen. Let your jaw loosen and your shoulders drop. Easy breathing.')
mv('shrug','Shoulder lift and drop',None,'none','Breathe in, and lift your shoulders to your ears. Breathe out, and drop them. Repeat.')
mv('shoulder-roll','Shoulder rolls',None,'none','Roll your shoulders back, in slow, big circles. Keep your breath easy.')
mv('cactus','Open the chest',None,'none','Bend your elbows, arms out like a cactus. Squeeze your shoulder blades gently. Breathe in as you open.')
mv('eagle-r','Eagle arms, right',None,'right','Wrap your right arm under your left. Hug yourself, and lift the elbows a little. Breathe into your upper back.')
mv('eagle-l','Eagle arms, left',None,'left','Switch. Left arm under your right. Lift the elbows, and breathe into your upper back.')
mv('clasp-behind','Hands behind',None,'none','Clasp your hands behind your back, or hold the chair. Lift your chest, and breathe in.')
mv('release','Release',None,'none','Release. Shake your arms out, and breathe.')
mv('fist-open','Fists and fingers',None,'none','Make fists, then spread your fingers wide. Close, and open. Keep going.')
mv('wrist-circle','Wrist circles',None,'none','Circle your wrists slowly, one way, then the other.')
mv('forearm-down-r','Right forearm, palm down',None,'right','Right arm forward, palm down, fingers pointing to the floor. Gently draw them toward you.')
mv('forearm-down-l','Left forearm, palm down',None,'left','Now the left arm. Palm down, fingers to the floor. Gently draw them toward you.')
mv('forearm-up-r','Right forearm, palm up',None,'right','Right arm forward, palm up. Gently draw the fingers back toward the floor.')
mv('forearm-up-l','Left forearm, palm up',None,'left','Now the left arm. Palm up, and gently draw the fingers back.')
mv('prayer-press','Palms together',None,'none','Press your palms together at your chest. Breathe in, and press gently. Breathe out, and soften.')
mv('hand-shake','Shake out',None,'none','Shake your hands out gently. Easy breath.')
mv('cat-cow','Seated cat and cow',None,'none','Hands on your knees. Breathe in, and lift your chest. Breathe out, and round your back. Move with your breath.','Keep it slow. Let your breath lead the movement.')
mv('side-bend-r','Side bend, right',None,'right','Reach your left arm up and over to the right. Keep both hips on the seat. Breathe.')
mv('side-bend-l','Side bend, left',None,'left','Now the other way. Right arm up and over to the left.')
mv('twist-r','Twist, right',None,'right','Turn to your right. Left hand on your right knee, right hand on the chair back. Lengthen, then twist as you breathe out.')
mv('twist-l','Twist, left',None,'left','Now to the left. Right hand on your left knee. Lengthen, then twist as you breathe out.')
mv('twist-both','Seated twist, each side',None,'both','Gently twist to the right, then to the left. Breathe out as you turn.')
mv('fold','Fold forward',None,'none','Fold forward over your thighs, hands on your legs or the floor. Let your head hang heavy. Breathe.')
mv('roll-up','Roll up',None,'none','Roll up slowly, one bone at a time. Breathe.')
mv('figure4-r','Figure four, right',None,'right','Cross your right ankle over your left knee. Keep the foot flexed. Sit tall, and hinge forward if you want more.','Stay here. Breathe into your right hip.')
mv('figure4-l','Figure four, left',None,'left','Switch sides. Left ankle over your right knee. Sit tall.','Stay here. Breathe into your left hip.')
mv('march','Seated march',None,'none','Lift your knees one at a time, like a slow march. Keep your back tall.')
mv('sit-tall','Sit tall',None,'none','Sit tall. Hands on your thighs. Slow breath in, and out.')
mv('ankle-circle','Ankle circles',None,'none','Lift your feet, and circle your ankles. One way, then the other.')
mv('eye-soft','Look far',None,'none','Look away from the screen. Find something far away, and blink softly.')
mv('eye-palm','Palming',None,'none','Rub your palms together until warm. Cup them gently over your closed eyes. No pressure. Rest.')
mv('eye-focus','Near and far',None,'none',"Hold a finger at arm's length. Focus on it, then look far away. Near, then far. Slowly.")
mv('eye-circle','Eye circles',None,'none','Eyes open. Draw a slow circle with your eyes, then the other way. Keep your head still.')
mv('eye-open','Open and blink',None,'none','Open, and blink.')
# standing at the desk
mv('stand-tall','Stand tall','mountain','none','Stand tall, feet hip-width apart. Let your arms hang. Breathe.')
mv('stand-settle','Stand and drop','mountain','none','Stand tall. Let your shoulders drop.')
mv('reach-lean-r','Reach and lean right','mountain-arms-up','right','Reach both arms up. Breathe in, and lean to the right. Hips stay steady.')
mv('reach-lean-l','Reach and lean left','mountain-arms-up','left','Back to centre, and lean to the left.')
mv('reach-up','Reach up','mountain-arms-up','none','Reach both arms overhead. One long breath in.')
mv('stand-clasp','Open the chest',None,'none','Clasp your hands behind you. Lift your chest, and soften your shoulders. Breathe in.')
mv('desk-fold','Hands on the desk',None,'none','Hands on the desk. Step back, and send your hips back. Flat back, head between your arms. Breathe.','Keep your knees soft. Breathe into your back.')
mv('stand-twist-r','Standing twist, right','mountain-side-twist','right','Feet planted. Turn to the right, hands on your hips. Breathe out as you turn.')
mv('stand-twist-l','Standing twist, left','mountain-side-twist','left','Now to the left. Breathe out as you turn.')
mv('shake','Shake it out','mountain','none','Shake your arms and legs out. One breath in, one long breath out.')
mv('fold-soft','Soft-knee fold','forward-bend','none','Bend your knees, and fold forward. Let your head hang. Breathe out.')
mv('stand-roll','Roll up','mountain','none','Roll up slowly.')
mv('three-breaths','Three breaths','mountain','none','Stand tall. Three slow breaths.')
mv('calf-raise','Calf raises',None,'none','Rise onto your toes, and lower slowly. Hold the desk if you like.')
mv('stand-march','March on the spot',None,'none','March on the spot. Swing your arms gently.')
mv('chair-sit','Sit back to the chair',None,'none','Feet hip-width. Sit your hips back toward the chair, touch lightly, and stand. Breathe in as you rise.')
mv('exhale-day','Sit back and sigh',None,'none','Sit back. Breathe in slowly, and sigh it out.')
mv('close-laptop','Close the laptop',None,'none',"Last breath. Close the laptop when you're ready.")
# mat
mv('stand-three','Stand and breathe','mountain','none','Stand tall with your feet hip-width apart. Close your eyes if you like. Three slow breaths.')
mv('reach-in','Reach','mountain-arms-up','none','Breathe in, and sweep your arms overhead.')
mv('fold-out','Forward fold','forward-bend','none','Breathe out, and fold forward. Bend your knees as much as you like.')
mv('half-lift','Halfway lift','forward-bend-half-way','none','Breathe in, and lift halfway, with a long, flat back.')
mv('cat','Cat','cat','none','Hands and knees. Breathe out, and round your back like a cat.')
mv('cow','Cow','dog','none','Breathe in, and lift your chest and tailbone.')
mv('lunge-r','Low lunge, right','lunge-kneeling-arm-up','right','Step your right foot forward, back knee down on the mat. Lift your arms, and breathe.','Stay here. Hips low, chest tall.')
mv('lunge-l','Low lunge, left','lunge-kneeling-arm-up','left','Switch. Left foot forward, right knee down.','Stay here. Hips low, chest tall.')
mv('dog','Downward dog','downward-dog','none','Tuck your toes, and lift your hips. Press the floor away. Bend your knees if you need to.','Pedal your feet if you like. Breathe.')
mv('mountain-close','Mountain','mountain','none','Walk your hands back, and roll up slowly. Stand tall. One breath for the day ahead.')
mv('warrior2-r','Warrior two, right','warrior-ii','right','Step your feet wide. Right foot out, front knee bent, arms long. Gaze over your right hand.','Strong legs. Soft shoulders.')
mv('warrior2-l','Warrior two, left','warrior-ii','left','Turn to the left. Left knee bent, arms long.','Strong legs. Soft shoulders.')
mv('triangle-r','Triangle, right','triangle','right','Straighten the front leg. Reach forward, then bring your right hand to your shin, and left arm up.')
mv('triangle-l','Triangle, left','triangle','left','Turn to the left. Left hand to your shin, right arm up.')
mv('child','Resting pose','child','none','Knees wide, hips back, forehead down. Breathe.','Let your back widen with each breath.')
mv('mountain-intent','Mountain','mountain','none','Come to standing. Take a breath, and choose how you want to move through the day.','Nothing more to do. Just breathe.')
mv('rest-short','Rest','corpse','none','Lie down on your back. Rest.')
mv('sit-settle','Sit and settle','easy','none','Sit comfortably. Hands on your knees. Breathe out slowly.','Let your shoulders drop.')
mv('seat-twist-r','Seated twist, right','easy-twist','right','Right hand behind you, left hand to your right knee. Breathe out, and turn.')
mv('seat-twist-l','Seated twist, left','easy-twist','left','Switch. Left hand behind you, right hand to your left knee. Breathe out, and turn.')
mv('seated-fold','Seated forward fold','seated-forward-bend','none','Stretch your legs out. Breathe in, lengthen, and fold forward from the hips.','Soft knees are fine.')
mv('bound-angle','Bound angle','bound-angle','none','Bring the soles of your feet together. Let your knees fall open. Sit tall.','Let gravity do the work.')
mv('child-wide','Wide-knee rest','child-wide','none','Knees wide, big toes touching, hips back. Rest your forehead down.','Breathe into your back.')
mv('cat-flow','Cat and cow','cat','none','Hands and knees. Breathe in, and lift. Breathe out, and round. Slowly.','Follow your breath.')
mv('sup-twist-r','Lying twist, right','supine-spinal-twist','right','Lie on your back, arms wide. Draw your knees in, and let them fall to the right.','Breathe into the side of your ribs.')
mv('sup-twist-l','Lying twist, left','supine-spinal-twist','left','Switch. Draw your knees in, and let them fall to the left.','Breathe into the side of your ribs.')
mv('reclining-bound','Reclining bound angle','supine-bound-angle','none','Soles of the feet together, knees open. Hands on your belly, or by your sides.','Breathe slowly. Nothing to do.')
mv('final-rest','Final rest','corpse','none','Stretch your legs out. Close your eyes. Rest here.','Breathe naturally. Stay as long as you like.')
mv('lie-settle','Lie down and settle','corpse','none','Lie on your back. Let your body get heavy. Breathe out slowly.','Let the floor take your weight.')
mv('knee-hug-r','Right knee hug','wind-removing-half','right','Hug your right knee in toward your chest. Left leg long.','Breathe slowly.')
mv('knee-hug-l','Left knee hug','wind-removing-half','left','Switch. Hug your left knee in. Right leg long.','Breathe slowly.')
mv('bridge','Gentle bridge','bridge-preparation','none','Feet flat, knees bent. Press into your feet, and lift your hips a little. Then lower slowly.','Keep it gentle. Neck relaxed.')
mv('night-rest','Final rest','corpse','none','Stretch out. Let the floor hold you. Rest here, as long as you like.','Nothing to do. Just breathe.')

SAFE_LINE = "Move gently. Skip anything that doesn't feel right today."
# ---- sessions
S = []
def ses(id, name, family, place, summary, free, music, when, intro, outro, steps, mins=None):
    S.append(dict(id=id, name=name, family=family, place=place, summary=summary, free=free,
                  musicDefault=music, when=when, intro=intro, outro=outro, steps=steps))

ses('desk-neck','Neck Release','desk','At your chair','Neck and shoulders, nothing else.',True,False,['any'],
 f"Two minutes for your neck. {SAFE_LINE} Sit tall, feet flat on the floor.","That's it. Take that softness back to your work.",
 [('settle',10),('chin-tuck',20),('neck-ear-r',20),('neck-ear-l',20),('neck-turn-r',15),('neck-turn-l',15),('neck-soften',20)])
ses('desk-shoulders','Shoulders and Upper Back','desk','At your chair','Open the chest and release the shoulders.',False,False,['any'],
 f"Two and a half minutes for your shoulders. {SAFE_LINE} Sit tall, feet flat.","Good. Shoulders down, and back to it.",
 [('settle',10),('shrug',20),('shoulder-roll',25),('cactus',25),('eagle-r',20),('eagle-l',20),('clasp-behind',20),('release',10)])
ses('desk-wrists','Wrists and Typing Hands','desk','At your chair','Hands, wrists and forearms.',False,False,['any'],
 f"Two minutes for your hands. {SAFE_LINE} Sit comfortably.","Done. Your hands can get back to work.",
 [('fist-open',15),('wrist-circle',20),('forearm-down-r',15),('forearm-down-l',15),('forearm-up-r',15),('forearm-up-l',15),('prayer-press',15),('hand-shake',10)])
ses('desk-spine','Seated Spine','desk','At your chair','Cat-cow, side bends and twists in your chair.',False,False,['any'],
 f"Three minutes for your spine. {SAFE_LINE} Lock the chair wheels, and sit tall.","Nicely done. Sit tall, and carry on.",
 [('settle-long',15),('cat-cow',40),('side-bend-r',20),('side-bend-l',20),('twist-r',25),('twist-l',25),('fold',25),('roll-up',10)])
ses('desk-hips','Seated Hips','desk','At your chair','Counter a long stretch of sitting.',False,False,['any'],
 f"Three minutes for your hips. {SAFE_LINE} Sit near the front of the chair.","Good. Your hips will thank you.",
 [('settle',10),('figure4-r',40),('figure4-l',40),('march',20),('fold',30),('sit-tall',20),('ankle-circle',20)])
ses('desk-eyes','Eye Reset','desk','At your chair','A short rest for tired eyes.',False,False,['any'],
 f"Under two minutes for your eyes. {SAFE_LINE} Sit comfortably.","Done. Blink easily, and carry on.",
 [('eye-soft',20),('eye-palm',30),('eye-focus',25),('eye-circle',20),('eye-open',5)])
ses('desk-stand','Stand and Open','desk','Standing at your desk','Reach, open and twist, on your feet.',False,False,['any'],
 f"Three minutes standing at your desk. {SAFE_LINE} Make sure the desk is steady.","Good. Stay tall, and back to it.",
 [('stand-tall',15),('reach-lean-r',25),('reach-lean-l',25),('stand-clasp',25),('desk-fold',35),('stand-twist-r',20),('stand-twist-l',20),('shake',15)])
ses('desk-between','Between Meetings','desk','Standing at your desk','Ninety seconds to reset between calls.',True,False,['between-meetings'],
 f"Ninety seconds between calls. {SAFE_LINE} Stand up.","Done. Walk in fresh.",
 [('stand-settle',15),('reach-up',20),('fold-soft',25),('stand-roll',10),('three-breaths',20)])
ses('desk-afterlunch','After-Lunch Wake-Up','desk','Standing at your desk','Wake the legs and the back after lunch.',False,False,['after-lunch'],
 f"Three minutes to wake up after lunch. {SAFE_LINE} Stand near your chair.","Good. That should help the afternoon along.",
 [('calf-raise',25),('stand-march',25),('chair-sit',30),('stand-twist-r',20),('stand-twist-l',20),('reach-lean-r',20),('reach-lean-l',20),('fold-soft',20)])
ses('desk-endofday','End-of-Day Release','desk','At your chair, then standing','Let the shoulders and neck down before you finish.',False,False,['end-of-day'],
 f"Three minutes to close the day. {SAFE_LINE} Sit back in your chair.","That's the day done. Log off when you're ready.",
 [('exhale-day',15),('neck-ear-r',20),('neck-ear-l',20),('shoulder-roll',20),('cactus',25),('desk-fold',35),('twist-both',30),('close-laptop',15)])
ses('morning-wakeup','Morning Wake-Up','morning','On a mat','Stand, stretch and breathe before the day starts.',True,False,['morning'],
 f"Five minutes to wake up. {SAFE_LINE} You'll need a mat or a non-slip floor.","Good morning, properly. Have a steady day.",
 [('stand-three',30),('reach-in',25),('fold-out',30),('half-lift',20),('cat',30),('cow',30),('lunge-r',35),('lunge-l',35),('dog',35),('fold-out',30),('mountain-close',30)])
ses('morning-flow','Morning Flow','morning','On a mat','A fuller morning flow with standing poses.',False,False,['morning','weekend'],
 f"Nine minutes to start the day. {SAFE_LINE} You'll need a mat.","Well done. Carry that into your day.",
 [('stand-three',30),('reach-in',25),('fold-out',30),('cat',30),('cow',30),('dog',40),('lunge-r',40),('lunge-l',40),('warrior2-r',40),('warrior2-l',40),('triangle-r',30),('triangle-l',30),('fold-out',30),('child',40),('mountain-intent',45),('rest-short',30)])
ses('evening-winddown','Evening Wind-Down','evening','On a mat','Slow stretches to finish the working day.',False,True,['evening'],
 f"Nine minutes to wind down. {SAFE_LINE} You'll need a mat, and a quiet corner.","Well done. The day is finished. Rest well.",
 [('sit-settle',45),('seat-twist-r',30),('seat-twist-l',30),('seated-fold',50),('bound-angle',55),('child-wide',50),('cat-flow',50),('sup-twist-r',45),('sup-twist-l',45),('reclining-bound',60),('final-rest',95)])
ses('night-restorative','Night Restorative','night','On a mat or on your bed','Slow, floor-based stretches before sleep.',False,True,['night'],
 f"Nine minutes to wind down for the night. {SAFE_LINE} You can do this in bed.","That's all. Stay here as long as you like. Goodnight.",
 [('lie-settle',45),('knee-hug-r',40),('knee-hug-l',40),('sup-twist-r',50),('sup-twist-l',50),('reclining-bound',90),('child',50),('bridge',40),('night-rest',135)])


SKIP = {
 'desk-neck': "Skip the head turns if turning makes you dizzy or tingly. Never roll the head in full circles. Stop if anything feels sharp.",
 'desk-shoulders': "Skip eagle arms and the clasp with a recent shoulder injury; hold a towel or the chair instead. Keep your neck long.",
 'desk-wrists': "Keep every stretch gentle, never to pain. Skip a step that brings tingling or numbness. With ongoing hand or wrist symptoms, ask a doctor.",
 'desk-spine': "Twist from the middle of your back, not your neck. Skip the fold if you feel light-headed. Keep the chair still.",
 'desk-hips': "Skip figure four with a knee or hip concern. Never force the knee down.",
 'desk-eyes': "Not an eye test or a treatment. Palming is light contact only, never press on the eyes. Skip it if lenses feel dry.",
 'desk-stand': "Needs a steady desk. Keep your knees soft in folds. Skip the twist with a recent back injury.",
 'desk-between': "Keep your knees soft in the fold, and roll up slowly. Skip the fold if you feel dizzy.",
 'desk-afterlunch': "Calf raises and the sit-back are optional: skip them if your knees or ankles are sore. Keep the chair still.",
 'desk-endofday': "Skip the desk fold if you feel dizzy when you come up. Keep every movement gentle.",
 'morning-wakeup': "Needs a mat or a non-slip floor. Skip downward dog with wrist pain and stay in the fold. Keep the back knee down in the lunges.",
 'morning-flow': "Needs a mat. Stand near a wall or chair if balance feels unsteady. In triangle, rest a hand on your shin, not the floor.",
 'evening-winddown': "Sit on a folded blanket if your hips are tight. Skip the twists in pregnancy or after recent abdominal surgery, and ask a doctor if unsure.",
 'night-restorative': "Use a cushion under your head or knees if it helps. Skip the bridge with a neck injury. You can do this in bed.",
}

# ---- clips
clips = {}
def clip(id, text, kind, maxsec=None, prio=5, group='yoga'):
    if id in clips and clips[id]['text'] != text:
        raise SystemExit(f'clip text conflict {id}')
    c = clips.setdefault(id, dict(text=text, kind=kind, maxSec=maxsec, prio=prio, group=group, uses=[]))
    if maxsec is not None and (c['maxSec'] is None or maxsec < c['maxSec']): c['maxSec'] = maxsec
    c['prio'] = min(c['prio'], prio)
    return c

SLICE = {'desk-neck','desk-shoulders','desk-wrists','desk-spine','desk-between','desk-endofday','morning-wakeup','evening-winddown','night-restorative'}
out_sessions = []
for s in S:
    prio = 1 if s['id'] in SLICE else 3
    steps = []
    for key, sec in s['steps']:
        m = M[key]
        # a clip must finish with margin: <= 65% of the step and at least 3 s before the end
        maxEnter = min(0.65*sec, sec-3)
        ce = clip('m-'+key, m['enter'], 'enter', maxEnter, prio)
        ce['uses'].append(s['id'])
        st = dict(key=key, name=m['name'], sec=sec, art=m['art'], side=m['side'], enter='m-'+key)
        if m['hold'] and sec >= 35:
            ch = clip('h-'+key, m['hold'], 'hold', min(0.4*sec, sec-3), prio); ch['uses'].append(s['id'])
            st['hold'] = 'h-'+key
        steps.append(st)
    clip('i-'+s['id'], s['intro'], 'intro', 16, prio).get('uses').append(s['id'])
    clip('o-'+s['id'], s['outro'], 'outro', 10, prio).get('uses').append(s['id'])
    total = sum(x['sec'] for x in steps)
    out_sessions.append(dict(id=s['id'], name=s['name'], family=s['family'], place=s['place'], summary=s['summary'],
        skip=SKIP[s['id']], free=s['free'], musicDefault=s['musicDefault'], when=s['when'], totalSec=total,
        intro='i-'+s['id'], outro='o-'+s['id'], steps=steps))

# ---- Breathe (generic phase clips; maxSec checked against the shortest phase each is used in)
def bclip(id, text, kind, maxsec, prio=2):
    return clip(id, text, kind, maxsec, prio, 'breathe')
bclip('b-in','Breathe in.','phase',None); bclip('b-in-short','In.','phase',None)
bclip('b-in-more','A little more.','phase',None); bclip('b-out','Breathe out.','phase',None)
bclip('b-sigh','Sigh out.','phase',None); bclip('b-hold','Hold.','phase',None)
bclip('b-hum','Now hum, softly.','phase',None)
bclip('b-mid-hold','Stay easy.','mid',None); bclip('b-mid-out','Slow and even.','mid',None)
bclip('b-intro',"Settle in. We'll begin with an inhale.",'intro',6)
bclip('b-outro','Let your breathing return to normal.','outro',6)
bclip('bi-box',"Settle in. Four counts in, four hold, four out, four hold. We'll begin with an inhale.",'intro',14)
bclip('bi-478',"Settle in. Breathe in for four, hold for seven, out for eight. We'll begin with an inhale.",'intro',14)
bclip('bi-sigh',"Settle in. Two short breaths in, then one long sigh out. We'll begin with an inhale.",'intro',14)
bclip('bi-ujjayi',"Settle in. Breathe through your nose, with a soft sound at the back of your throat. We'll begin with an inhale.",'intro',16)
bclip('bi-bhramari',"Settle in. Breathe in, then hum softly as you breathe out. We'll begin with an inhale.",'intro',14)

# technique -> cues per slot [in, hold1, out, hold2] with seconds (ms) from data/breathingTechniques.ts
BREATHE = {
 'box':               dict(steps=[4000,4000,4000,4000], intro='bi-box',   cues=['b-in','b-hold','b-out','b-hold'], mids=[None,None,None,None]),
 'deep-calm':         dict(steps=[4000,7000,8000,0],    intro='bi-478',   cues=['b-in','b-hold','b-out',None],     mids=[None,'b-mid-hold','b-mid-out',None]),
 'coherent':          dict(steps=[5500,0,5500,0],       intro='b-intro',  cues=['b-in',None,'b-out',None],         mids=[None]*4),
 'physiological-sigh':dict(steps=[1200,1200,5500,0],    intro='bi-sigh',  cues=['b-in-short','b-in-more','b-sigh',None], mids=[None]*4),
 'ujjayi':            dict(steps=[4000,2000,6000,0],    intro='bi-ujjayi',cues=['b-in','b-hold','b-out',None],     mids=[None]*4),
 'diaphragmatic':     dict(steps=[4000,0,6000,0],       intro='b-intro',  cues=['b-in',None,'b-out',None],         mids=[None]*4),
 'bhramari':          dict(steps=[3000,0,8000,0],       intro='bi-bhramari',cues=['b-in',None,'b-hum',None],       mids=[None,None,'b-mid-out',None]),
 'long-exhale':       dict(steps=[3000,0,6000,0],       intro='b-intro',  cues=['b-in',None,'b-out',None],         mids=[None]*4),
}
for t, b in BREATHE.items():
    for i, ms in enumerate(b['steps']):
        if ms == 0: continue
        sec = ms/1000
        for cid in (b['cues'][i],):
            if cid: clips[cid]['maxSec'] = min(clips[cid]['maxSec'] or 99, sec - 0.15); clips[cid]['uses'].append('breathe:'+t)
        mid = b['mids'][i]
        if mid: clips[mid]['maxSec'] = min(clips[mid]['maxSec'] or 99, sec/2 - 0.2); clips[mid]['uses'].append('breathe:'+t)
    clips[b['intro']]['uses'].append('breathe:'+t); clips['b-outro']['uses'].append('breathe:'+t)

out = dict(version=1, voice='Callirrhoe', model='gemini-2.5-flash-preview-tts', safeLine=SAFE_LINE,
           sessions=out_sessions, clips=clips, breathe=BREATHE)
dst = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'yoga', 'voice', 'yoga-voice-source.json')
json.dump(out, open(dst, 'w'), indent=1, ensure_ascii=False)
ny = sum(1 for c in clips.values() if c['group']=='yoga'); nb = len(clips)-ny
print('sessions', len(out_sessions), 'clips yoga', ny, 'breathe', nb)
for s in out_sessions: print(s['id'], s['totalSec'])
