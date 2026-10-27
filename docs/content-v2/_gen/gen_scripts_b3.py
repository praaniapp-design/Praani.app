"""Batch 3 (2026-10-15): workday-moment resets from docs/NICHE-POSITIONING-2026-10-15.md §4A.3.
Writes ../scripts/batch3/NN-<id>.md in the batch-2 layout. Run: python3 gen_scripts_b3.py"""
import re, os
OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'scripts', 'batch3'))
os.makedirs(OUT, exist_ok=True)
P = {'short': 0.25, 'medium': 0.5, 'long': 1.0}; WPM = 120; CAL = 0.91
def words(t): return len(re.findall(r"[A-Za-z0-9'’-]+", re.sub(r"\[[^\]]*\]", "", t)))
def pauses(t): return sum(P[m] for m in re.findall(r"\[(short|medium|long) pause\]", t))
def est(t): return words(t) / WPM * 60 + pauses(t)
TAG = {'Recognise': '[gently]', 'Normalise': '[warmly]', 'Shift': '[a little firmer]', 'Practical': '[steady]', 'Forward': '[brighter]'}
BASE = "Say this like a calm, warm, capable colleague speaking to someone at their desk. Unhurried, grounded and kind, not sleepy, not a meditation teacher, neutral Indian English. Pause briefly at the end of each line."
S = [
 dict(n=19, id="joining-in-a-minute", title="Joining in a Minute", kind="RESET (workday moment: before an ordinary meeting; not the founder 'Before an Important Meeting')",
  window="Any time in working hours. Not time-locked.",
  user="Meeting starts in a minute. Still finishing something, or already dreading the first question.",
  context="Teams/Zoom/Meet call about to start, at the desk or WFH; extra tabs and chat open.",
  mechanism="Reduce task-switching load and set one intention: closing what is not needed and naming a single desired outcome lowers cognitive load at the start and makes it easier to speak early.",
  before="Half-ready, split across what they just left and what is coming.",
  after="Unneeded windows closed, one outcome named, ready to speak early.",
  avoid="deep breath, close your eyes, feet on the floor, shoulders, 'be present', mindful, nervous",
  action="Close what you don't need, name the one thing you want from the meeting, say it early.",
  grounding="Turn your phone face down",
  tags="time_blocks=morning|midday|afternoon; intents=big_meeting; moods=scattered|overwhelmed; situations=conversation_ahead; needs=clear|get_going; explore_group=work",
  sections=[
   ("Recognise", "Soft, quick, matches a minute on the clock.",
    "The meeting starts in a minute. [short pause] You're finishing one last thing, or you're already waiting for the first question."),
   ("Normalise", "Warm, plain.",
    "That's a normal place to be. [short pause] Most of us walk in half ready, with a bit of the last task still in our heads."),
   ("Shift", "Slightly firmer; lands 'two things'.",
    "You only need two things before you join. [short pause] First, close what you don't need. The extra tabs, the chat window. [long pause] Second, one question. What is the one thing I want from this meeting? [medium pause] Just one."),
   ("Practical", "Steady, unhurried, real gap.",
    "Turn your phone face down. [long pause] Say your one thing to yourself, in plain words. [long pause]"),
   ("Forward", "Brighter, forward; settled end.",
    "When it's your turn, say it early. [short pause] You're ready enough."),
  ]),
 dict(n=20, id="after-the-meeting-ends", title="After the Meeting Ends", kind="RESET (workday moment: after an ordinary meeting; not 'After a Difficult Interaction')",
  window="Any time in working hours. Not time-locked.",
  user="Call just ended. Head still in the room, replaying what was said; next task waiting.",
  context="Right after a Teams/Zoom/Meet call or a conference-room meeting, before the next thing starts.",
  mechanism="Attention residue (Leroy, 2009): unfinished thoughts from the last task degrade the next. Writing decisions, commitments and waiting-ons closes the loop; looking at a distant object gives the eyes a short rest from the screen.",
  before="Carrying the leftover of the meeting into the next hour.",
  after="Decided / owed / waiting-on written in three lines; leftover released.",
  avoid="deep breath, close your eyes, feet on the floor, shoulders, 'let it go' repeated, trauma, process your feelings",
  action="Write what was decided, what you agreed to do, and what you're waiting on.",
  grounding="Look away from the screen at something far from you",
  tags="time_blocks=midday|afternoon; intents=big_meeting; moods=scattered|drained; situations=conversation_ahead|too_much; needs=clear|let_go; explore_group=work",
  sections=[
   ("Recognise", "Soft, quick-understanding.",
    "The call just ended. [short pause] The screen is still there, but your head is still in the room, going over what was said."),
   ("Normalise", "Warm.",
    "That's the leftover. Every meeting leaves some. [short pause] Let's sort it before it follows you into the next hour."),
   ("Shift", "Slightly firmer; three clear questions.",
    "Three quick questions. [short pause] What was decided? [medium pause] What did I agree to do? [medium pause] What am I waiting on from someone else? [long pause] [long pause]"),
   ("Practical", "Steady; real gaps for writing and looking.",
    "Write each one in a line. If you can't answer one, that's your follow-up message. [long pause] Now look away from the screen, at something far from you, for a few seconds. [long pause]"),
   ("Forward", "Brighter; settled end.",
    "Whatever isn't on your list can stay in that room. [short pause] The meeting is closed."),
  ]),
 dict(n=21, id="close-the-laptop", title="Close the Laptop", kind="RESET (workday moment: shutdown ritual at the end of the workday, mainly WFH / hybrid)",
  window="Evening 17–21 and night. Not time-locked.",
  user="End of the workday. Tabs closed on the screen, still open in the head.",
  context="WFH or hybrid desk at day's end, laptop still open; work leaks into the evening.",
  mechanism="Planned shutdown ritual: writing down the first task for tomorrow and a deliberate end cue reduces unfinished-goal intrusions in the evening (Masicampo and Baumeister, 2011: making a concrete plan for an unfinished goal frees attention from it).",
  before="Open loops running in the background, laptop still within reach.",
  after="Tomorrow's first task written, laptop closed, day ended on purpose.",
  avoid="deep breath, close your eyes, feet on the floor, shoulders, peaceful, 'leave your worries behind'",
  action="Write tomorrow's first task, close the extra tabs, close the laptop, say that's it for today.",
  grounding="Close the laptop lid (or put it out of reach)",
  tags="time_blocks=evening|night; intents=cant_switch_off; moods=drained|worried; situations=switch_off; needs=let_go|calm; explore_group=life",
  sections=[
   ("Recognise", "Soft, quiet, end of day.",
    "It's the end of your workday. [short pause] The tabs on your screen can close. The one in your head says, not finished."),
   ("Normalise", "Warm.",
    "There's always something left. A workday doesn't end when the work is done. It ends when you decide it does."),
   ("Shift", "Slightly firmer; lands 'one thing'.",
    "So let's decide. [short pause] Look at what's unfinished, and pick the first thing you'll do tomorrow. Write it down. Just that one. [long pause] [long pause] Now the rest can wait there, written down, not carried."),
   ("Practical", "Steady; leave a real gap for the physical action.",
    "Close the extra tabs. [short pause] Then close the laptop, or put it away from where you sit. [long pause]"),
   ("Forward", "Brighter and warm; settled end.",
    "Say it quietly to yourself. That's it for today. [short pause] The rest of the evening is yours."),
  ]),
]
for s in S:
    full = " ".join(x[2] for x in s['sections']); w = words(full); p = pauses(full); e = est(full); c = e * CAL + 2.1
    assert 100 <= w <= 140, (s['id'], w); assert c <= 80, (s['id'], c)
    assert not re.search(r"close your eyes|deep breath|journey|manifest|reimburs|bank", full, re.I), s['id']
    md = [f"# {s['n']:02d} · {s['title']}", "", "```spec", f"id:              {s['id']}", f"type:            {s['kind']}",
          f"time window:     {s['window']}", f"user state:      {s['user']}", f"workplace:       {s['context']}",
          f"mechanism:       {s['mechanism']}", f"before-state:    {s['before']}", f"after-state:     {s['after']}",
          f"grounding cue:   {s['grounding']}",
          "target:          45–75 s spoken; hard max 80 s mastered file (incl. 0.6 s pre + 1.5 s post); 100–140 words",
          f"actual words:    {w}", f"marked pauses:   {p:.2f} s",
          f"est. duration:   script estimate {e:.0f} s at 120 wpm → calibrated {c:.0f} s mastered file",
          f"words to avoid:  {s['avoid']}", f"final action:    {s['action']}", f"tags:            {s['tags']}",
          "voice:           Callirrhoe · gemini-2.5-flash-preview-tts (see ../../VOICE-SPEC.md)", "```", "",
          "## Script by section (with direction)", ""]
    for name, d, t in s['sections']:
        md += [f"### {name} — *{d}*  ({words(t)} words, ~{est(t):.0f} s)", "", t, ""]
    paste = " ".join(f"{TAG[n]} {t}" for n, _, t in s['sections'])
    md += ["## Paste-ready TTS text", "", "Render prompt (as used by `_gen/tts_render_batch.py`):", "", f"> {BASE}", "",
           "```tts", paste, "```", "", "## QA notes",
           f"- Grounding cue: **{s['grounding']}**.",
           "- Banned list checked: no 'close your eyes', 'deep breath', breath-count, imagery, mystical words, therapy claims, 'journey', 'reimbursement', 'bank'.",
           "- Soft style tags are stripped by the render script; only [short/medium/long pause] reach the voice."]
    open(f"{OUT}/{s['n']:02d}-{s['id']}.md", "w").write("\n".join(md) + "\n")
    print(s['id'], w, 'words', f"{p:.2f}s pauses", f"~{c:.0f}s file")
