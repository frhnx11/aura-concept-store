"""Builds clean, upscaled black/white masks from the low-res brand PDF logo rasters.
Output masks are traced to SVG by scripts/trace-logo.mjs."""
import cv2, numpy as np, os, sys
SRC = os.path.join(os.path.dirname(__file__), '..', 'brand-source')
OUT = os.path.join(SRC, 'masks'); os.makedirs(OUT, exist_ok=True)
UP = 6

def bbox(m):
    ys, xs = np.where(m > 0); return xs.min(), ys.min(), xs.max()+1, ys.max()+1

def smooth(mask, up=UP, blur=None):
    big = cv2.resize(mask.astype(np.float32), None, fx=up, fy=up, interpolation=cv2.INTER_CUBIC)
    k = blur or (up*2+1)
    big = cv2.GaussianBlur(big, (k, k), 0)
    return (big > 127).astype(np.uint8) * 255

def with_thin(ink, mask_big, up=UP, width=None):
    """Re-add hairline details (the climbing rope) that thresholding/blur removes."""
    low = (ink > 22).astype(np.uint8)
    solid = cv2.dilate((ink > 110).astype(np.uint8), np.ones((3, 3), np.uint8))
    thin = (low & (1 - solid)).astype(np.uint8)
    thin = cv2.morphologyEx(thin, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))) & (1 - solid)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(thin, 8)
    keep = np.zeros_like(thin)
    for i in range(1, n):
        if stats[i, cv2.CC_STAT_AREA] >= 12: keep[lab == i] = 1   # drop specks, keep line runs
    big = cv2.resize(keep * 255, (mask_big.shape[1], mask_big.shape[0]), interpolation=cv2.INTER_LINEAR)
    big = cv2.GaussianBlur(big, (up+1 | 1, up+1 | 1), 0)
    big = cv2.dilate((big > 60).astype(np.uint8) * 255, np.ones((width or max(3, up // 2),) * 2, np.uint8))
    return cv2.bitwise_or(mask_big, big)

def save(name, m):  # potrace traces dark pixels -> invert
    cv2.imwrite(os.path.join(OUT, name), 255 - m)

# --- wordmark silhouette from p1 (higher res) ---
p1 = cv2.imread(os.path.join(SRC, 'p1_0.png'))
g1 = cv2.cvtColor(p1, cv2.COLOR_BGR2GRAY)
sil = (255 - g1).astype(np.float32)          # ink amount 0..255 (keeps anti-aliasing)
x0, y0, x1, y1 = bbox(sil > 60); pad = 4
sil = sil[y0-pad:y1+pad, x0-pad:x1+pad]
H, W = sil.shape
silB = with_thin(sil, smooth(sil, blur=UP*4+1))

# --- green layer from p8 two-tone, aligned onto p1 bbox ---
p8 = cv2.imread(os.path.join(SRC, 'p8_0.png')).astype(np.int16)
b, g, r = p8[..., 0], p8[..., 1], p8[..., 2]
ink8 = (255 - cv2.cvtColor(p8.astype(np.uint8), cv2.COLOR_BGR2GRAY)) > 60
green = ((g - r) > 40) & ((g - b) > 15)
ax0, ay0, ax1, ay1 = bbox(ink8)
grn = green[ay0:ay1, ax0:ax1].astype(np.float32) * 255
grn = cv2.resize(grn, (W - 2*pad, H - 2*pad), interpolation=cv2.INTER_LINEAR)
grn = cv2.copyMakeBorder(grn, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=0)
grnB = smooth(grn, blur=UP*4+1)
grnB = cv2.dilate(grnB, np.ones((5, 5), np.uint8))   # slight bleed, then clip to silhouette
grnB = cv2.bitwise_and(grnB, silB)
save('wordmark.png', silB); save('wordmark-green.png', grnB)
print('wordmark', silB.shape)

# --- A monogram (p6) ---
p6 = cv2.imread(os.path.join(SRC, 'p6_0.png'))
ink = 255 - cv2.cvtColor(p6, cv2.COLOR_BGR2GRAY)
x0, y0, x1, y1 = bbox(ink > 60)
# monogram only (exclude tagline text under it): find large vertical gap
rows = (ink[y0:y1, x0:x1] > 60).sum(1); cut = y1
for yy in range(int((y1-y0)*0.5), y1-y0):
    if rows[yy] == 0: cut = y0 + yy; break
m = ink[y0-pad:cut+pad, x0-pad:x1+pad].astype(np.float32)
save('monogram-a.png', with_thin(m, smooth(m, up=4, blur=17), up=4)); print('monogram', m.shape, 'cut', cut, 'of', y1)

# --- "4" climber mark (p7, alpha) ---
p7 = cv2.imread(os.path.join(SRC, 'p7_0.png'), cv2.IMREAD_UNCHANGED)
print('p7 shape', p7.shape)
