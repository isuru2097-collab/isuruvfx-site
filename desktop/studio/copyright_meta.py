#!/usr/bin/env python3
"""Isuru VFX - add hidden copyright info (EXIF Artist/Copyright + XMP rights) to images, losslessly.
Supports WebP, JPEG, PNG. Pixels are NOT re-encoded. Safe to run again (already-marked files are skipped).
Usage: python3 copyright_meta.py <folder or files...>"""
import os, struct, sys, zlib
YEAR = "2026"
OWNER = "Isuru Sampath"
RIGHTS = "© %s Isuru Sampath / Isuru VFX. All rights reserved. Do not copy or reuse without permission." % YEAR
URL = "https://isuru2097-collab.github.io/isuruvfx-site/"
MARK = OWNER.encode()

def xmp():
    return ('<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>'
     '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'
     '<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/" '
     'xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/" xmpRights:Marked="True" xmpRights:WebStatement="%s" photoshop:Credit="Isuru VFX">'
     '<dc:creator><rdf:Seq><rdf:li>%s</rdf:li></rdf:Seq></dc:creator>'
     '<dc:rights><rdf:Alt><rdf:li xml:lang="x-default">%s</rdf:li></rdf:Alt></dc:rights>'
     '<xmpRights:UsageTerms><rdf:Alt><rdf:li xml:lang="x-default">%s</rdf:li></rdf:Alt></xmpRights:UsageTerms>'
     '</rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>' % (URL, OWNER, RIGHTS, RIGHTS)).encode("utf-8")

def exif_tiff():
    # little-endian TIFF with IFD0: Artist (0x013B), Copyright (0x8298) - ASCII
    vals = [(0x013B, OWNER.encode() + b"\0"), (0x8298, RIGHTS.replace("©", "(c)").encode("ascii", "replace") + b"\0")]
    n = len(vals); data_off = 8 + 2 + n * 12 + 4; ents = b""; blob = b""
    for tag, v in vals:
        if len(v) <= 4:
            ents += struct.pack("<HHI", tag, 2, len(v)) + v.ljust(4, b"\0")
        else:
            ents += struct.pack("<HHII", tag, 2, len(v), data_off + len(blob)); blob += v
            if len(blob) % 2: blob += b"\0"
    return b"II*\0" + struct.pack("<I", 8) + struct.pack("<H", n) + ents + struct.pack("<I", 0) + blob

def webp(b):
    if b[:4] != b"RIFF" or b[8:12] != b"WEBP": return None
    chunks = []; i = 12
    while i + 8 <= len(b):
        cid = b[i:i+4]; sz = struct.unpack("<I", b[i+4:i+8])[0]; chunks.append([cid, b[i+8:i+8+sz]]); i += 8 + sz + (sz & 1)
    ids = [c[0] for c in chunks]
    if b"ANIM" in ids: return None  # leave animated webp alone
    chunks = [c for c in chunks if c[0] not in (b"EXIF", b"XMP ")]
    if chunks[0][0] != b"VP8X":
        img = chunks[0]; d = img[1]; alpha = b"ALPH" in ids
        if img[0] == b"VP8 ":
            w = struct.unpack("<H", d[6:8])[0] & 0x3FFF; h = struct.unpack("<H", d[8:10])[0] & 0x3FFF
        elif img[0] == b"VP8L":
            bits = struct.unpack("<I", d[1:5])[0]; w = (bits & 0x3FFF) + 1; h = ((bits >> 14) & 0x3FFF) + 1; alpha = alpha or bool((bits >> 28) & 1)
        else: return None
        vp8x = bytearray(10); vp8x[0] = 0x10 if alpha else 0
        vp8x[4:7] = (w - 1).to_bytes(3, "little"); vp8x[7:10] = (h - 1).to_bytes(3, "little")
        chunks.insert(0, [b"VP8X", bytes(vp8x)])
    v = bytearray(chunks[0][1]); v[0] |= 0x08 | 0x04; chunks[0][1] = bytes(v)
    chunks += [[b"EXIF", exif_tiff()], [b"XMP ", xmp()]]
    body = b"".join(c[0] + struct.pack("<I", len(c[1])) + c[1] + (b"\0" if len(c[1]) & 1 else b"") for c in chunks)
    return b"RIFF" + struct.pack("<I", 4 + len(body)) + b"WEBP" + body

def jpeg(b):
    if b[:2] != b"\xff\xd8": return None
    i = 2
    while i + 4 <= len(b) and b[i] == 0xFF and b[i+1] in (0xE0,):  # keep JFIF APP0 first
        i += 2 + struct.unpack(">H", b[i+2:i+4])[0]
    ex = b"Exif\0\0" + exif_tiff(); xm = b"http://ns.adobe.com/xap/1.0/\0" + xmp()
    seg = lambda p: b"\xff\xe1" + struct.pack(">H", len(p) + 2) + p
    return b[:i] + seg(ex) + seg(xm) + b[i:]

def png(b):
    if b[:8] != b"\x89PNG\r\n\x1a\n": return None
    k = b.rfind(b"IEND") - 4
    def ch(t, d): return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    add = ch(b"iTXt", b"XML:com.adobe.xmp\0\0\0\0\0" + xmp()) + ch(b"tEXt", b"Author\0" + OWNER.encode()) + ch(b"tEXt", b"Copyright\0" + RIGHTS.replace("©", "(c)").encode("latin-1", "replace"))
    return b[:k] + add + b[k:]

def mark(path):
    ext = path.lower().rsplit(".", 1)[-1]
    f = {"webp": webp, "jpg": jpeg, "jpeg": jpeg, "png": png}.get(ext)
    if not f: return "skip"
    b = open(path, "rb").read()
    if MARK in b: return "already"
    out = f(b)
    if not out: return "skip"
    tmp = path + ".tmp"; open(tmp, "wb").write(out); os.replace(tmp, path); return "ok"

if __name__ == "__main__":
    files = []
    for a in sys.argv[1:]:
        if os.path.isdir(a): files += [os.path.join(a, n) for n in sorted(os.listdir(a))]
        else: files.append(a)
    c = {}
    for p in files:
        try: r = mark(p)
        except Exception as e: r = "error"; print("ERR", p, e)
        c[r] = c.get(r, 0) + 1
    print(c)
