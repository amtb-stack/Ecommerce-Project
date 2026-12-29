set -e
cd /tmp/claude-0/s/672618397401/scratchpad/trl
node film.js 60 | cut -c1-120
node bunyi.js; python3 lagu.py; python3 campur.py
ffmpeg -v error -y -framerate 60 -i f/%05d.jpg -i mix.wav -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -vf "scale=out_color_matrix=bt709:in_range=pc:out_range=tv" -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 192k -shortest -movflags +faststart trailer.mp4
ls f | wc -l; ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt,duration -of csv=p=0 trailer.mp4; ls -la trailer.mp4
