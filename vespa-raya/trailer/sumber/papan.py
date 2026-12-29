from PIL import Image,ImageDraw,ImageFont
import json,subprocess,glob,io
T=json.load(open('masa.json'))['T'];R='/home/user/Ecommerce-Project/vespa-raya/'
# (bab, kedudukan, tajuk, nota)
P=[(0,.9,'Opah dah call 3 kali','Telefon berdering, gambus gentar'),(1,.45,'30 balang belum sampai','Lagu joget masuk'),(2,.93,'Tekan. Lompat. Hantar!','Cara main dalam 2 saat'),(3,.95,'Semua tunggu kuih','Mak Cik Kiah dan geng'),(4,.4,'Simpang 3','Kampung mana? Rahsia'),(5,.95,'3 jalan, 3 kejutan','Ketupat, Lemang, Bendang'),(6,.93,'Balang pecah!','Lagu tergelincir'),(7,.52,'Motor padu!','Kemuncak lagu'),(8,.97,'Makin huru-hara','Nada minor, gendang rapat'),(9,.7,'Alahai! Opps!','Lagu berhenti, rider meratap'),(10,.62,'Kirim kuih','Gambus lembut'),(11,.6,'Berjaya!','Korus penuh'),(12,.7,'Menang voucher','Sampai Rumah Opah'),(13,.85,'Nantikan!','15 Jan - 15 Feb, gong penutup')]
f=lambda n:ImageFont.truetype(F,n)
F=['/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'] or [x for x in glob.glob(R+'assets/**/*',recursive=True)+glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if x.endswith('.ttf') and 'Bold' in x and 'Italic' not in x]
F=(F or glob.glob('/usr/share/fonts/**/*.ttf',recursive=True))[0]
W,H,G=300,533,24;cw=W+G;ch=H+92;o=Image.new('RGB',(7*cw+G+20,2*ch+150),'#fff8ea');d=ImageDraw.Draw(o)
lg=Image.open(R+'assets/thebaker-logo.png').convert('RGBA');lg.thumbnail((260,90));o.paste(lg,(34,30),lg)
d.text((330,28),'Vespa Raya: storyboard trailer',font=f(40),fill='#1c1420');d.text((330,80),f'{T[-1]:.0f} saat, 1080 x 1920, 14 babak, lagu asal 132 BPM',font=f(22),fill='#6b5a50')
for n,(i,k,a,b) in enumerate(P):
    im=Image.open(f'f/{round((T[i]+(T[i+1]-T[i])*k)*60):05d}.jpg').resize((W,H),Image.LANCZOS);x=G+10+(n%7)*cw;y=135+(n//7)*ch;o.paste(im,(x,y))
    d.rectangle((x,y,x+44,y+40),fill='#e2151b');d.text((x+22,y+20),str(n+1),font=f(24),fill='white',anchor='mm')
    d.text((x+W,y+H+42),f'{T[i]:.1f}s',font=f(16),fill='#c4161c',anchor='ra')
    d.text((x,y+H+10),a,font=f(22),fill='#1c1420');d.text((x,y+H+40),b,font=f(16),fill='#6b5a50')
o.save('papan.png');print(o.size,F)
