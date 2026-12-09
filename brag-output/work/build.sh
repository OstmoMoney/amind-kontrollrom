#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
FRAMES="$1"; OUT="$2"; POSTER="${3:-0450}"

# --- music bed (generate once): warm minor pad + soft pulse on a ~84bpm grid ---
if [ ! -f music.wav ]; then
  ffmpeg -y \
    -f lavfi -i "sine=frequency=110:duration=20" \
    -f lavfi -i "sine=frequency=220:duration=20" \
    -f lavfi -i "sine=frequency=277.18:duration=20" \
    -f lavfi -i "sine=frequency=329.63:duration=20" \
    -f lavfi -i "sine=frequency=55:duration=20" \
    -filter_complex "[0:a]volume=0.13[a0];[1:a]volume=0.09[a1];[2:a]volume=0.07[a2];[3:a]volume=0.06[a3];[a0][a1][a2][a3]amix=inputs=4:normalize=0,lowpass=f=1500,chorus=0.5:0.9:55:0.4:0.25:2,tremolo=f=0.18:d=0.5,aecho=0.8:0.9:70|130:0.3|0.2[pad];[4:a]tremolo=f=1.4:d=0.9,lowpass=f=120,volume=0.07[puls];[pad][puls]amix=inputs=2:normalize=0,aformat=channel_layouts=stereo,afade=t=in:st=0:d=2.2,afade=t=out:st=17.6:d=2.4,volume=1.15[mus]" \
    -map "[mus]" -ac 2 -ar 44100 -t 20 music.wav
fi

# --- frames -> silent h264 ---
ffmpeg -y -framerate 30 -i "$FRAMES/f%04d.png" -c:v libx264 -pix_fmt yuv420p -crf 18 -preset medium -movflags +faststart "${OUT}-silent.mp4"
# --- mux music ---
ffmpeg -y -i "${OUT}-silent.mp4" -i music.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "../${OUT}.mp4"
# --- poster (settled frame) ---
ffmpeg -y -i "$FRAMES/f${POSTER}.png" -q:v 2 "../${OUT}.jpg"
# --- verify ---
echo "FRAMES: $(ls "$FRAMES"/*.png | wc -l)"
ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames,duration -of default=nw=1 "../${OUT}.mp4"
echo "DONE ${OUT}"
