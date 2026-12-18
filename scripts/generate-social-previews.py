"""Generate and link the 14 page-specific PNG cards with Pillow (WOFF2-capable FreeType).
Run from any directory: python scripts/generate-social-previews.py.
The approved homepage corporate image is intentionally unchanged.
"""
from pathlib import Path
import html
import re
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'assets'
OUT = ASSETS / 'social'
OUT.mkdir(exist_ok=True)
NAVY, IVORY, GOLD, MUTED = '#0a1628', '#faf7f0', '#d4b100', '#c2c9d3'
# Label, headline lines and supporting lines reflect the existing page content.
PAGES = {
    'about': ('ABOUT', ['About BazUp', 'Media'], ['Our mission, vision and values.', 'Business education in development.']),
    'services': ('SERVICES', ['Digital marketing', 'services & pricing'], ['Compare social media plans, branding,', 'video editing and websites.']),
    'portfolio': ('PORTFOLIO', ['Creative campaign', 'concepts'], ['Illustrative samples and case studies.', 'Not commissioned client work.']),
    'contact': ('CONTACT', ['Let’s talk about', 'your business.'], ['Discuss your business growth goals.', 'Contact us or request a consultation.']),
    'privacy': ('PRIVACY', ['Privacy policy'], ['How this website handles inquiry details', 'and third-party services.']),
    'service-account-management': ('SOCIAL MEDIA', ['Social media', 'management'], ['Approved content scheduling, publishing', 'and community management.']),
    'service-audience-strategy': ('SOCIAL MEDIA', ['Audience growth', 'strategy'], ['Plan around your customers, goals', 'and available audience insights.']),
    'service-branding': ('BRANDING', ['Logo design', '& branding'], ['Logo concepts, colour palettes', 'and design templates.']),
    'service-content-creation': ('CONTENT', ['Social media', 'content creation'], ['Branded graphics, posts, reels', 'and captions.']),
    'service-digital-setup': ('DIGITAL SETUP', ['Google & social', 'account setup'], ['Business profiles and digital accounts.', 'Platform eligibility applies.']),
    'service-lead-generation': ('ADVERTISING', ['Lead generation', '& Meta ads'], ['Campaign planning, targeting and creative.', 'Advertising spend is separate.']),
    'service-social-media-growth': ('SOCIAL MEDIA', ['Organic & paid', 'social media growth'], ['Organic content, Meta campaigns', 'and monthly social media packages.']),
    'service-video-editing': ('VIDEO', ['Reels & video', 'editing'], ['Editing supplied footage for reels', 'and long-form video.']),
    'service-website-development': ('WEBSITES', ['Business website', 'development'], ['Mobile-friendly websites and', 'WhatsApp product catalogues.']),
}

def font(family, size, weight):
    f = ImageFont.truetype(str(ASSETS / 'fonts' / (family + '-latin.woff2')), size)
    f.set_variation_by_axes([weight])
    return f

headline_font = font('plus-jakarta-sans', 62, 800)
label_font = font('inter', 22, 700)
body_font = font('inter', 26, 400)
brand_font = font('plus-jakarta-sans', 34, 800)
logo = Image.open(ASSETS / 'brand-mark.png').convert('RGB').resize((186, 186), Image.Resampling.LANCZOS)
mask = Image.new('L', (214, 214), 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, 213, 213), radius=24, fill=255)
tile = Image.new('RGB', (214, 214), 'white')
tile.paste(logo, (14, 14))

for slug, (label, lines, detail) in PAGES.items():
    im = Image.new('RGB', (1200, 630), NAVY)
    draw = ImageDraw.Draw(im)
    draw.rounded_rectangle((64, 58, 1136, 572), radius=28, outline='#344155', width=2)
    draw.rectangle((64, 118, 71, 512), fill=GOLD)
    draw.text((108, 94), 'BazUp Media', font=brand_font, fill=IVORY)
    draw.text((109, 184), label, font=label_font, fill=GOLD)
    # Validate every line fits the reserved text area; asset is not cropped to fit.
    for i, line in enumerate(lines):
        assert draw.textlength(line, font=headline_font) <= 716, (slug, line)
        draw.text((104, 226 + 77 * i), line, font=headline_font, fill=IVORY)
    for i, line in enumerate(detail):
        assert draw.textlength(line, font=body_font) <= 716, (slug, line)
        draw.text((108, 435 + 35 * i), line, font=body_font, fill=MUTED)
    im.paste(tile, (860, 207), mask)
    path = OUT / (slug + '.png')
    im.save(path, optimize=True)

    page = ROOT / (slug + '.html')
    source = page.read_text(encoding='utf-8')
    image_url = 'https://www.bazupmedia.online/assets/social/' + slug + '.png'
    alt = html.escape('BazUp Media — ' + ' '.join(lines) + '. ' + ' '.join(detail), quote=True)
    for field, value in [('og:image', image_url), ('twitter:image', image_url), ('og:image:alt', alt), ('twitter:image:alt', alt)]:
        source, count = re.subn(r'(<meta (?:property|name)="' + field + r'"\s+content=")[^"]+(")', lambda m: m[1] + value + m[2], source)
        assert count == 1, (slug, field)
    page.write_text(source, encoding='utf-8')
