from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import random

OUT = Path(__file__).parent
SANS = '/usr/share/fonts/TTF/PlusJakartaSans-Medium.ttf'
BOLD = '/usr/share/fonts/TTF/PlusJakartaSans-Bold.ttf'
MONO = '/usr/share/fonts/TTF/JetBrainsMono-Regular.ttf'

def text(d, xy, value, size, fill, font=SANS):
    d.text(xy, value, font=ImageFont.truetype(font, size), fill=fill)

GLYPHS = {
    'W': ['10001','10001','10001','10101','10101','11011','10001'],
    'I': ['111','010','010','010','010','010','111'],
    'P': ['11110','10001','10001','11110','10000','10000','10000'],
}

def pixel_title(d, x, y, color, cell=25):
    for char in 'WIP':
        grid = GLYPHS[char]
        for r, row in enumerate(grid):
            for c, bit in enumerate(row):
                if bit == '1':
                    d.rectangle((x+c*cell,y+r*cell,x+(c+1)*cell-1,y+(r+1)*cell-1), fill=color)
        x += (len(grid[0])+1)*cell

def character(im, ink, face, shirt, style):
    # Original, deliberately generic anime-inspired stand-in; not a selected character.
    a = Image.new('RGBA', (100, 132))
    d = ImageDraw.Draw(a)
    d.polygon([(14,130),(17,94),(29,84),(38,82),(39,73),(28,66),(23,47),(25,29),(35,16),(53,11),(73,15),(85,30),(84,52),(77,68),(69,77),(68,85),(85,94),(98,132)], fill=ink)
    d.polygon([(34,41),(37,29),(67,27),(78,39),(75,59),(64,73),(52,78),(40,69),(34,55)], fill=face)
    d.polygon([(27,43),(29,29),(40,19),(63,18),(79,28),(82,45),(71,38),(72,50),(61,35),(58,47),(50,31),(42,47),(39,36)],fill=ink)
    d.polygon([(49,76),(62,75),(64,88),(55,98),(43,86)],fill=face)
    d.polygon([(18,132),(20,99),(38,87),(53,100),(66,86),(85,98),(98,132)],fill=shirt)
    d.line([(38,88),(42,106),(53,100),(64,107),(69,88)],fill=ink,width=2)
    d.line([(24,104),(29,127)],fill=ink,width=2)
    d.line([(80,105),(78,131)],fill=ink,width=2)
    d.polygon([(40,51),(49,49),(48,53),(42,54)],fill=ink)
    d.polygon([(60,49),(70,48),(68,52),(62,53)],fill=ink)
    d.rectangle((44,51,46,56),fill=ink)
    d.rectangle((63,50,65,55),fill=ink)
    d.line([(55,55),(53,61),(56,62)],fill=ink)
    d.line([(51,67),(60,66)],fill=ink)
    d.polygon([(30,48),(24,61),(29,80),(36,85),(32,66),(36,58)],fill=ink)
    if style == 'dark':
        # Dissolving pixels at the edge echo an in-progress render.
        rng = random.Random(7)
        for y in range(20,132):
            for x in range(0,32):
                if rng.random() < (32-x)/65:
                    a.putpixel((x,y),(0,0,0,0))
    a = a.resize((700,924),Image.Resampling.NEAREST)
    im.alpha_composite(a,(762,135))

themes = [
    ('pop-pixel','Pop pixel','#EF2845','#FFF7EF','#FFBAC5','#A21431','#FFFFFF'),
    ('dark-retro','Dark retro','#151923','#EBE8DE','#29343F','#344C55','#E7B976'),
    ('soft-playful','Soft playful','#F2EDDE','#354D45','#E8C5A8','#A4B3A2','#DAA35B'),
]

for slug, label, bg, fg, skin, shirt, accent in themes:
    im=Image.new('RGBA',(1440,900),bg)
    d=ImageDraw.Draw(im)
    text(d,(70,48),'yourname.',25,fg,BOLD)
    d.ellipse((1234,59,1242,67),fill=accent)
    text(d,(1253,48),'building',16,fg,MONO)
    if slug=='soft-playful':
        d.ellipse((825,169,1450,794),fill='#E1E5D4')
        text(d,(88,229),'Lagi',117,fg,BOLD)
        text(d,(83,363),'diracik.',117,fg,BOLD)
        text(d,(91,538),'Portofolio ini masih dalam pengembangan.',22,fg)
        text(d,(91,577),'Pelan-pelan, yang penting jadi.',22,fg)
        d.rounded_rectangle((90,652,261,708),radius=28,outline=fg,width=2)
        text(d,(114,665),'Sapa dulu',20,fg,BOLD)
        ink='#354D45'
    elif slug=='dark-retro':
        pixel_title(d,91,263,fg,26)
        d.rectangle((542,393,563,444),fill=accent)
        text(d,(92,494),'Sedang membangun sesuatu.',25,fg)
        text(d,(92,540),'Portofolio menyusul. Stay tuned.',21,'#A7AFBB')
        text(d,(92,648),'[ sapa dulu ]',19,accent,MONO)
        ink='#9BBAB6'
    else:
        pixel_title(d,91,263,fg,28)
        text(d,(92,510),'Belum jadi, tapi sudah mulai.',27,fg,BOLD)
        text(d,(92,559),'Portofolio lagi dibangun. Balik lagi nanti, ya.',20,fg)
        text(d,(92,662),'Sapa dulu',20,fg,BOLD)
        d.line((92,696,197,696),fill=fg,width=2)
        ink='#FFF7EF'
    character(im,ink,skin,shirt,'dark' if slug=='dark-retro' else slug)
    d=ImageDraw.Draw(im)
    text(d,(72,839),'A little work in progress.',15,fg,MONO if slug=='dark-retro' else SANS)
    im.convert('RGB').save(OUT/f'{slug}.png')

# Readable overview with all three concepts, each retaining a full desktop ratio.
board=Image.new('RGB',(1440,2940),'#E6E7EA')
bd=ImageDraw.Draw(board)
for i,(slug,label,*_) in enumerate(themes):
    y=i*980
    text(bd,(28,y+23),f'{i+1:02} / {label}',25,'#20242C',BOLD)
    captions=['Berani / pixel / ekspresif','Tenang / digital / retro','Hangat / santai / ramah']
    text(bd,(905,y+28),captions[i],20,'#646973')
    board.paste(Image.open(OUT/f'{slug}.png'),(0,y+80))
board.save(OUT/'comparison.png')
