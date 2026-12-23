import sys
from PIL import Image, ImageDraw
# sheet.py out cols scale label? files...
out, cols, scale = sys.argv[1], int(sys.argv[2]), float(sys.argv[3])
files = sys.argv[4:]
ims = [Image.open(f).convert("RGB") for f in files]
w = int(max(i.size[0] for i in ims) * scale); h = int(max(i.size[1] for i in ims) * scale)
rows = (len(ims) + cols - 1) // cols
pad = 6
S = Image.new("RGB", (cols * (w + pad) + pad, rows * (h + pad) + pad), (128, 128, 128))
for k, im in enumerate(ims):
    im = im.resize((int(im.size[0] * scale), int(im.size[1] * scale)), Image.LANCZOS)
    S.paste(im, (pad + (k % cols) * (w + pad), pad + (k // cols) * (h + pad)))
S.save(out, quality=88)
