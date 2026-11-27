#!/bin/bash
# voice (lead) + ducked music + SFX -> two-pass loudnorm to -14 LUFS / -2 dBTP
set -e
ffmpeg -v error -y -i voice.mp3 -i music.wav -i sfx.wav -filter_complex "[0:a]aresample=48000,aformat=channel_layouts=mono,asplit=2[v][vsc];[1:a]volume=0.55[m];[m][vsc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[md];[2:a]volume=0.5[s];[v][md][s]amix=inputs=3:normalize=0:duration=longest" -ar 48000 -ac 2 premix.wav
J=$(ffmpeg -hide_banner -i premix.wav -af loudnorm=I=-14:TP=-2:LRA=7:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
mi=$(echo "$J" | python3 -c "import json,sys;d=json.load(sys.stdin);print(d['input_i'],d['input_tp'],d['input_lra'],d['input_thresh'],d['target_offset'])")
read I TP LRA TH OFF <<< "$mi"
ffmpeg -v error -y -i premix.wav -af "loudnorm=I=-14:TP=-2:LRA=7:measured_I=$I:measured_TP=$TP:measured_LRA=$LRA:measured_thresh=$TH:offset=$OFF:linear=true" -ar 48000 -ac 2 mix.wav
ffmpeg -nostats -i mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary | grep -E " I:|Peak:"
