from pathlib import Path
from zipfile import ZipFile

from lxml import etree


TCVN3 = 'µ¸¶·¹¨»¾¼½Æ©ÇÊÈÉË®ÌÐÎÏÑªÒÕÓÔÖ×ÝØÜÞßãáâä«åèæçé¬êíëìîïóñòô\u00adõøö÷ùúýûüþ'
UNICODE = 'àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ'
TO_UNICODE = str.maketrans(TCVN3, UNICODE)
DRAWING = {'a': 'http://schemas.openxmlformats.org/drawingml/2006/main'}


def convert_deck(original, target):
    with ZipFile(original) as input_zip, ZipFile(target, 'w') as output_zip:
        for item in input_zip.infolist():
            payload = input_zip.read(item.filename)
            if item.filename.startswith('ppt/slides/slide') and item.filename.endswith('.xml'):
                root = etree.fromstring(payload)
                changed = False
                for run in root.findall('.//a:r', DRAWING):
                    font = run.find('a:rPr/a:latin', DRAWING)
                    text = run.find('a:t', DRAWING)
                    if font is None or text is None or not text.text:
                        continue
                    face = font.get('typeface', '')
                    if face not in ('.VnTime', '.VnTimeH'):
                        continue
                    parsed = text.text.translate(TO_UNICODE)
                    text.text = parsed.upper() if face == '.VnTimeH' else parsed
                    font.set('typeface', 'Times New Roman')
                    changed = True
                if changed:
                    payload = etree.tostring(root, encoding='UTF-8', xml_declaration=True, standalone=True)
            output_zip.writestr(item, payload)


if __name__ == '__main__':
    work = Path(__file__).resolve().parent / 'offline'
    original = Path.home() / 'Downloads' / '1792375737104_Chuong_7_PTDTCK_f_student (1).pptx'
    convert_deck(original, work / 'chuong-7-unicode.pptx')
