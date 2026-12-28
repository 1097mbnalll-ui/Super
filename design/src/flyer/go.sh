python3 mk.py && NODE_PATH=$(npm root -g) timeout 60 node r.cjs; for k in a b; do pdfinfo $k.pdf | grep -E "Pages|size"; pdftoppm -r 110 -png $k.pdf $k & done; wait
python3 -c "
import zxingcpp
from PIL import Image
S=[Image.open(k+'-1.png').convert('RGB') for k in 'ab']
for s in S:print([r.text for r in zxingcpp.read_barcodes(s)])
O=Image.new('RGB',(S[0].width,S[0].height*2+20),'#888');O.paste(S[0],(0,0));O.paste(S[1],(0,S[0].height+20));O.save('ab.png')"
