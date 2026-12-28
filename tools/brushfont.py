# 產生 src/brush.woff2：從 Reggae One（SIL OFL 1.1）挑出標題會用到的字，缺的字用它自己的筆畫拼出來。
# 用法：pip install fonttools brotli skia-pathops；python3 tools/brushfont.py ReggaeOne_400Regular.ttf
import re, sys, os
import pathops
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools import subset
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
f = TTFont(sys.argv[1]); cmap = f.getBestCmap(); gs = f.getGlyphSet(); order = f.getGlyphOrder()
def path(ch, keep=None):                       # 取一個字的輪廓，keep＝只留第幾個輪廓
    rec = RecordingPen(); gs[cmap[ord(ch)]].draw(rec); P = pathops.Path(); pen = P.getPen(); k = -1
    for op, a in rec.value:
        if op == 'moveTo': k += 1
        if keep is None or k in keep: getattr(pen, op)(*a)
    return P
def fit(P, x0, x1, y0=None, y1=None):          # 縮放到指定的範圍
    a, b, c, d = P.bounds; y0 = b if y0 is None else y0; y1 = d if y1 is None else y1; sx = (x1 - x0) / (c - a); sy = (y1 - y0) / (d - b); Q = pathops.Path(); P.draw(TransformPen(Q.getPen(), (sx, 0, 0, sy, x0 - a * sx, y0 - b * sy))); return Q
def clip(P, y):                                # 只留 y 以上
    B = pathops.Path(); p = B.getPen(); p.moveTo((-100, y)); p.lineTo((1100, y)); p.lineTo((1100, 1100)); p.lineTo((-100, 1100)); p.closePath(); return pathops.op(P, B, pathops.PathOp.INTERSECTION)
def add(ch, *parts):
    U = parts[0]
    for q in parts[1:]: U = pathops.op(U, q, pathops.PathOp.UNION)
    U.convertConicsToQuads(); pen = TTGlyphPen(None); U.draw(pen); n = 'ami%04X' % ord(ch); f['glyf'][n] = pen.glyph(); f['hmtx'][n] = (1000, int(U.bounds[0]))
    if 'vmtx' in f: f['vmtx'][n] = (1000, 60)
    for t in f['cmap'].tables:
        if t.isUnicode(): t.cmap[ord(ch)] = n
man = path('仕', {0})
add('桌', fit(clip(path('卓'), 236), 150, 880, 318, 826), fit(path('木'), 66, 950, -74, 372))
add('碰', path('砲', {1, 2}), fit(path('並'), 424, 962))
add('貓', path('豹', {0, 2, 3}), fit(path('苗'), 476, 962))
add('烤', path('炒', {1, 4}), fit(path('考'), 420, 966))
K = pathops.op(fit(path('口'), 44, 300, 206, 628), fit(path('口'), 70, 326, 224, 646), pathops.PathOp.UNION)   # 疊兩次，讓偏旁跟右半邊一樣粗
for a, b in zip('咻咚噠唰啊', '休冬達刷阿'): add(a, K, fit(path(b), 336, 966))
add('砰', path('砲', {1, 2}), fit(path('平'), 430, 966))
add('擋', path('担', {0}), fit(path('當'), 392, 966))
add('俥', man, fit(path('車'), 320, 966)); add('傌', man, fit(path('馬'), 330, 966)); add('份', man, fit(path('分'), 340, 966)); add('佬', man, fit(path('老'), 330, 966)); add('你', man, fit(path('称', {1, 2, 3}), 360, 960))
for t in f['cmap'].tables:                     # 寫法幾乎一樣的異體字，直接借用
    if t.isUnicode():
        for a, b in zip('內產戶晚絕擊數慘', '内産戸晩絶撃数惨'):
            if ord(b) in t.cmap: t.cmap[ord(a)] = t.cmap[ord(b)]
text = ''
for n in ['engine', 'mahjong', 'xiangqi', 'banqi', 'gomoku', 'drama', 'aidrama']:
    s = open(f'{ROOT}/src/{n}.js', encoding='utf8').read(); text += ''.join(re.findall(r"(?:title|t|text|real|name): ?[`']([^`']*)[`']", s)) + ''.join(re.findall(r"text: ?[^}]*", s))
text += '五子棋活三衝四雙四三連線擋住投降認輸黑棋白棋一二五'
text += '半盤全盤暗棋慘了賺到全滅困斃點數獲勝二三四五六七八九連殺逆襲以小吃大我是紅方黑方叭喝翻現'
text += '象棋帥仕相俥傌炮兵將士象車馬包卒楚河漢界將軍將死困斃絕殺和棋認輸咻砰轟咚唰斬噠踏衝啊擊過河駕到放肆扁飛躍時光倒流爆破殺納命來踏扁你閃開飛踏轟爆踹走好險和平一二三四五六七八九進退平紅黑方吃我來閃開納命天降壓陣出擊前後中'
text += '霧島守燈人棋盒牌盒全家鬧'
text += '阿米桌遊社跳棋拉密大老二麻將狗血劇場AI短劇內鬼是我又輪到你了同花順葫蘆鐵支對子單張胡自摸碰槓吃聽破冰超級連跳八分音符爽文大結局意猶未盡的虐心等續集全家反擊成功反派得逞平手剪刀石頭布歡迎回來準備好開始時間到贏家冠軍王0123456789%，。！？…「」～・ABCDEFGHIJKLMNOPQRSTUVWXYZ'
text = ''.join(sorted(set(c for c in text if ord(c) > 32 and ord(c) in f.getBestCmap() and (ord(c) > 0x2000 or c.isalnum() or c in '%!?'))))
for n in f['name'].names:                      # 改過的字型不能沿用原名
    if n.nameID in (1, 3, 4, 6, 16): n.string = 'AmiBrush'
o = subset.Options(); o.flavor = 'woff2'; o.layout_features = []; o.hinting = False; o.name_IDs = [0, 1, 2, 13, 14]; o.drop_tables += ['vhea', 'vmtx', 'VORG', 'GSUB', 'GPOS', 'GDEF', 'DSIG']
s = subset.Subsetter(o); s.populate(text=text); s.subset(f); subset.save_font(f, f'{ROOT}/src/brush.woff2', o)
open(f'{ROOT}/src/brush.txt', 'w', encoding='utf8').write(text)
print(len(text), '字', os.path.getsize(f'{ROOT}/src/brush.woff2') // 1024, 'KB')
