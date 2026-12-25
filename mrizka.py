import sys
from PIL import Image
o,out,h=sys.argv[1],sys.argv[2],int(sys.argv[3]); im=[Image.open(f'{o}/{n}.png').convert('RGB') for n in sys.argv[4:]]; im=[x.resize((round(x.width*h/x.height),h)) for x in im]; s=Image.new('RGB',(sum(x.width+10 for x in im),h),'white'); x0=0
for x in im: s.paste(x,(x0,0)); x0+=x.width+10
s.save(f'{o}/{out}.png')
