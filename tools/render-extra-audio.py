"""Original offline Indie Heat instrumentals and Foley. No sampled material.
Usage: python tools/render-extra-audio.py [output asset directory]
Requires NumPy and ffmpeg/libvorbis. All tonal/rhythm data is authored here.
"""
from pathlib import Path
import math
import subprocess
import sys
import numpy as np

SR = 24000
RNG = np.random.default_rng(6807)
DEST = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parent.parent / "assets/audio"
DEST.mkdir(parents=True, exist_ok=True)

def at(seconds):
    return np.arange(round(SR * seconds)) / SR

def noise(t, width):
    raw = RNG.uniform(-1, 1, len(t)+width-1)
    return np.convolve(raw, np.ones(width)/width, mode="valid")

def notes(midi):
    return 440 * 2 ** ((midi-69)/12)

def env(t, attack, decay):
    return np.minimum(1, t/attack) * np.exp(-t/decay)

def shift(mix, signal, position, volume, pan=0):
    ids = (round(SR*position)+np.arange(len(signal))) % len(mix)
    mix[ids,0] += signal * volume * math.sqrt((1-pan)/2)
    mix[ids,1] += signal * volume * math.sqrt((1+pan)/2)

def write(name, mix, peak, quality):
    mix = mix * (peak/max(abs(mix).max(), .001))
    path = DEST / (name+".ogg")
    subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-f","f32le",
                    "-ar",str(SR),"-ac",str(mix.shape[1]),"-i","pipe:0",
                    "-c:a","libvorbis","-q:a",str(quality),str(path)],
                   input=mix.astype("<f4").tobytes(),check=True)

def kick():
    t = at(.22)
    return np.sin(2*np.pi*(44*t + 49*.031*(1-np.exp(-t/.031)))) * env(t,.002,.052)

def snare():
    t = at(.15)
    return (.64*noise(t,2)+.20*np.sin(2*np.pi*178*t)) * env(t,.0015,.032)

def hat():
    t = at(.08)
    return (noise(t,1)-noise(t,8)) * env(t,.001,.019)

def note(midi, seconds, color):
    t = at(seconds)
    phase = 2*np.pi*notes(midi)*t
    if color == "bass":
        wave = np.sin(phase)+.22*np.sin(2*phase)+.12*np.sin(3*phase)
        return wave * env(t,.008,.13)
    if color == "road":
        wave = np.sin(phase)+.35*np.sin(2*phase)+.11*np.sin(4*phase)
        return np.tanh(1.3*wave) * env(t,.008,.16)
    wave = np.sin(phase)+.20*np.sin(2.01*phase)+.10*np.sin(3*phase)
    return wave * env(t,.024,.23)

def track(name, bpm, chords, motifs, color):
    beat = 60/bpm
    mix = np.zeros((round(len(chords)*4*beat*SR),2))
    for bar, (root, third, fifth) in enumerate(chords):
        t = bar*4*beat
        for when in ([0,1.5,2.5,3.5] if color=="tv" else [0,2,2.75]):
            shift(mix,kick(),t+when*beat,.46)
        for when in [1,3]:
            shift(mix,snare(),t+when*beat,.38)
        for half in range(8):
            shift(mix,hat(),t+half*.5*beat,.095 if half%2 else .055,(-1)**half*.36)
        for j,midi in enumerate((root,root,fifth,root+12,root,root,third,fifth)):
            shift(mix,note(midi,.36,"bass"),t+j*.5*beat,.34 if j%2==0 else .25)
        for when,midi in motifs[bar%len(motifs)]:
            amp = .15 if color=="road" else .14
            signal = note(midi,.42,color)
            shift(mix,signal,t+when*beat,amp,-.23)
            shift(mix,signal,t+when*beat+.089,amp*.3,.44)
            if when in [0,2]:
                shift(mix,note(midi-12,.34,color),t+when*beat,amp*.52,.29)
    write(name,mix,.70,4)

track("road-night-run",112,[(40,43,47),(40,43,47),(48,52,55),(45,48,52)]*2,
      [[(0,64),(1.5,67),(2.5,69),(3.5,67)],[(0,64),(1,62),(2,59),(3,62)],
       [(0,67),(1.5,64),(2.5,62)],[(0,64),(1.5,60),(2.5,59),(3.5,62)]],"road")
track("showdown-broadcast",128,[(41,44,48),(41,44,48),(44,48,51),(43,46,50)]*2,
      [[(0,65),(.5,68),(1.5,72),(2,75),(3.25,72)],[(0,65),(.75,68),(2.5,70),(3,68)],
       [(0,63),(1,65),(1.75,68),(3,72)],[(0,70),(.75,67),(2,65),(3.5,60)]],"tv")

t = at(.38)
low = np.sin(2*np.pi*(46*t+50*.055*(1-np.exp(-t/.055))))
write("signature-canvas",((low*.80+noise(t,12)*.32)*env(t,.003,.087)+noise(t,2)*env(t,.001,.019)*.23)[:,None],.76,5)
t = at(.30)
write("rope-snap",((.47*np.sin(2*np.pi*(116*t+130*.048*(1-np.exp(-t/.048))))+.67*noise(t,5))*env(t,.002,.048))[:,None],.66,5)
t = at(.23)
write("shoulder-escape",((.46*np.sin(2*np.pi*75*t)+.5*noise(t,5))*env(t,.004,.045)+.13*noise(t,1)*env(t,.001,.015))[:,None],.67,5)
t = at(.15)
write("comic-chop",((noise(t,1)-noise(t,7))*.70*env(t,.001,.020)+.40*np.sin(2*np.pi*135*t)*env(t,.002,.033))[:,None],.62,5)
