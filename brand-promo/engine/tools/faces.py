# Measure the position and size of the largest face in each photo -> faces.json (for the founder age flash, technique 2 in methods/03). Needs opencv: python -m pip install --user opencv-python
# usage: python tools/faces.py <folder of photos>
# detect largest face per image: prints file, WxH, face centre x%,y%, face height %
import cv2, glob, os, sys, json
casc = cv2.CascadeClassifier(os.path.join(cv2.data.haarcascades, 'haarcascade_frontalface_default.xml'))
res = {}
for f in sorted(glob.glob(os.path.expanduser(sys.argv[1]) + '/*.jpg')):
    im = cv2.imread(f); h, w = im.shape[:2]; s = 900 / max(w, h); sm = cv2.resize(im, (int(w * s), int(h * s)))
    g = cv2.cvtColor(sm, cv2.COLOR_BGR2GRAY)
    fs = casc.detectMultiScale(g, 1.08, 6, minSize=(24, 24))
    if len(fs) == 0: print(os.path.basename(f), w, h, 'no face'); continue
    x, y, fw, fh = max(fs, key=lambda r: r[2] * r[3])
    cx, cy, hp = (x + fw / 2) / sm.shape[1] * 100, (y + fh / 2) / sm.shape[0] * 100, fh / sm.shape[0] * 100
    res[os.path.basename(f)] = dict(cx=round(cx, 1), cy=round(cy, 1), fh=round(hp, 1))
    print(f'{os.path.basename(f):16s} {w}x{h}  face centre {cx:5.1f}% {cy:5.1f}%  face height {hp:4.1f}%  (n={len(fs)})')
json.dump(res, open(os.path.expanduser(sys.argv[1]) + '/faces.json', 'w'), indent=1)
