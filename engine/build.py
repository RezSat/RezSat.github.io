"""Regenerate the static portfolio from the repository root with python engine/build.py."""
from pathlib import Path
from html import escape
projects=[
('ceylonicus','Ceylonicus','Compiler','A compiler for programs written in Sinhala and English.','C / LLVM','ff7842',
 'CeylonicusC reads .cyl files and produces native executables. The original interpreter was written in Python. This version uses C for both the compiler and the runtime.',
 'The lexer recognises Sinhala and English keywords. The parser builds a syntax tree, then the compiler emits LLVM IR. The build command links the program with the runtime. The run command executes it directly.',
 [('Source code','https://github.com/RezSat/CeylonicusC'),('Releases','https://github.com/RezSat/CeylonicusC/releases')],
 'hello.cyl','විචල්ය අංකයක් = 10\nලියන්න(අංකයක්)\n\n$ ceylonicus run hello.cyl\n10'),
('executable-animator','Executable Animator','Sonification','A desktop app that turns binary files into audio and visualisations.','Python / WAV / PNG','89aaff',
 'Executable Animator reads a binary file in small windows. It generates a WAV track and a PNG dashboard from the bytes, without running the file.',
 'A Python worker measures byte frequency, entropy and bit patterns. The desktop interface plays the track alongside an oscilloscope, spectrum bars or a radial visualiser. The browser demo below uses a simpler mapping, one note for each of 32 bytes.',
 [('Source code','https://github.com/RezSat/executable-animator'),('Byte lab','/lab/')],
 'Byte player',''),
('mathematishia','Mathematishia','Computer algebra','A symbolic algebra system that keeps track of domain restrictions.','Rust / Python','c3ff55',
 'Mathematishia handles exact arithmetic, polynomial operations and equation solving. The command-line program and Python bindings use the same Rust kernel.',
 'Simplifying a rational expression can hide an excluded value. The kernel stores restrictions alongside the result so later operations can still check them. In the example below, the original denominator is zero at x = 1.',
 [('Source code','https://github.com/RezSat/mathematishia')],'Cancellation','(x² − 1) / (x − 1)\n= (x + 1)(x − 1) / (x − 1)\n= x + 1      x ≠ 1'),
('inman','InMan','Desktop software','A Windows inventory manager for office equipment and employee assignments.','Rust / SQLite','ff8dc4',
 'I built InMan for the Employees’ Trust Fund Board to track office equipment, employee assignments and transfers between divisions.',
 'Version 2 replaces the Python interface with a native Rust application. It reads the existing SQLite inventory format, so offices can keep their records. The inventory view lists search results and the division view shows assigned equipment.',
 [('Source code','https://github.com/RezSat/InMan'),('Windows release','https://github.com/RezSat/InMan/releases/tag/v2.0.0')],'Example transfer','Asset       Monitor 042\nFrom        Finance\nTo          Operations\nStatus      Assigned'),
('tools','RezSat Tools','Web applications','Browser tools for creating documents and handling common development tasks.','Web','51e7d6',
 'RezSat Tools brings document generators and developer utilities together on one website. The résumé builder is one of the tools.',
 'The résumé builder takes structured information about education, work and projects and formats it into a document. Each utility has its own workflow, so visitors can open the tool they need directly from the collection.',
 [('Launch tools','https://tools.rezsat.me')],'Résumé builder','01   Contact details\n02   Work experience\n03   Projects\n04   Education'),
('saturday','Saturday','Client work','Inventory, payments and internal software for retail businesses.','Engineering lead','ffad3e',
 'I co-founded Saturday and lead engineering. My work includes stock management and loyalty features for Flower Park, inventory and checkout for Trinity Sports, and a private decision-support system for Pablos.',
 'For Trinity Sports I worked on the connection between product availability, the checkout flow and payment processing. For Flower Park the work covers both the shop’s inventory and the customer’s loyalty history.',
 [('Flower Park','https://flowerprk.com'),('Trinity Sports','https://trinitysports.lk'),('Pablos','https://lovepablos.com')],'Delivered systems','Flower Park      Stock & loyalty\nTrinity Sports   Checkout & payments\nPablos           Decision support')]
articles=[('Turning an EXE into music','i-turned-an-exe-into-music-and-it-actually-tells-you-something-27e3d1e86fe5'),('CPython’s object model and reference counting','cpython-object-model-and-reference-counting-trying-to-make-sense-of-pyobject-and-pytypeobject-a595a979587b'),('How Python swaps variables','swapping-variables-in-python-behind-the-scenes-of-a-b-b-c-cd6245198df7')]
def links(items):
 return '<div class="links">'+''.join(f'<a href="{url}">{name} ↗</a>' for name,url in items)+'</div>'
def write(path,title,desc,body,scene=None):
 file=Path(path.lstrip('/'))/'index.html'
 file.parent.mkdir(exist_ok=True,parents=True)
 active='work' if path.startswith('/work') else path.strip('/')
 nav=''.join(f'<a href="/{name}/" '+('aria-current="page"' if name==active else '')+'>'+name.capitalize()+'</a>' for name in ['work','about','writing'])
 scripts=''.join(f'<script defer src="/{s}.js"></script>' for s in ['v/gsap.min','v/anime.min','engine/site']+(['engine/field','v/p5.min'] if scene!=None else []))
 file.write_text(f'''<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} — Yehan Wasura</title><meta name="description" content="{escape(desc)}">
<meta name="theme-color" content="#080809"><link rel="canonical" href="https://rezsat.me{path}">
<link rel="icon" href="/engine/yw.svg"><link rel="preload" href="/v/type.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/engine/site.css">{scripts}</head>
<body id="entry" data-scene="{scene if scene!=None else ''}" class="{'home' if path=='/' else 'inside'}">
<a class="skip" href="#main">Skip navigation</a>
<header><a class="logo" href="/" aria-label="Yehan Wasura home"><img alt="" src="/engine/yw.svg">RezSat</a>
<nav>{nav}</nav><a class="contact" href="#connect">Contact ↗</a></header>
<main id="main">{body}</main>
<footer id="connect"><small>Get in touch</small><a class="mail" href="mailto:wasurayehan@gmail.com">wasurayehan@gmail.com ↗</a>
{links([('GitHub','https://github.com/RezSat'),('LinkedIn','https://www.linkedin.com/in/yehanwasura'),('Résumé','/resume/'),('OpenProcessing','https://openprocessing.org/@rezsat'),('Archive','/archive/')])}</footer></body></html>''')
def field():
 return '''<div class="space" aria-hidden="true"></div>
 <div class="model"><canvas aria-hidden="true"></canvas></div>
 <div class="tools" hidden><button id="explode" aria-label="Split geometry" aria-pressed="false" title="Split geometry"><svg viewBox="0 0 24 24"><path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/></svg></button>
 <button id="motion" aria-label="Pause motion" title="Pause motion">Ⅱ</button></div>'''
ids=[1,5,3,2,4,6]
rows=''.join(f'''<a id="project-{ids[i]}" class="row project" style="--c:#{p[5]}" href="/work/{p[0]}/"><small>0{i+1}</small><img loading="lazy" src="/engine/{p[0]}.webp" alt=""><strong>{p[1]}</strong><span>{p[2]}</span><b>↗</b></a>''' for i,p in enumerate(projects))
chapters=''.join(f'''<article data-color="{p[5]}" id="chapter-{i}"><small>0{i+1} / 06 &nbsp; — &nbsp; {p[2]}</small><h2>{p[1]}</h2><p>{p[3]}</p><a class="pill" href="/work/{p[0]}/">View project <span>↗</span></a></article>''' for i,p in enumerate(projects))
write('/','RezSat','Yehan Wasura, software engineer in Sri Lanka. Compilers, computer algebra, audio software and web applications.',f'''
<div id="journey"><section class="screen">{field()}
<div class="copy"><div class="name">
<div class="role"><i></i> Software engineer</div>
<h1><span>Yehan</span><span>Wasura<em>.</em></span></h1>
<div class="intro"><a class="pill" href="#work">Explore work <span>↓</span></a><a href="/about/">About me ↗</a></div></div>
{chapters}</div>
<div class="console"><a class="down" href="#work"><span>↓</span> Scroll to explore</a>
<div class="meter" aria-hidden="true">{'<i></i>'*43}</div>
<div class="steps"><output>00 / 06</output><button id="prev" aria-label="Previous scene">←</button><button id="next" aria-label="Next scene">→</button></div></div>
</section></div>
<section class="index" id="work"><small>Project index / 06</small>{rows}</section>
<div id="identity" class="index"><small>More</small>{links([('About','/about/'),('Writing','/writing/'),('Creative coding','/art/'),('Byte lab','/lab/')])}</div>''',0)
write('/work/','Work','Software by Yehan Wasura.',f'<section class="index"><h1>Work<em>.</em></h1>{rows}</section>')
for i,p in enumerate(projects):
 slug,name,cat,desc,tech,color,summary,method,urls,label,sample=p
 nxt=projects[(i+1)%len(projects)]
 demo=f'<pre>{sample}</pre>' if sample else '''<div class="player"><div id="bars"></div><select aria-label="File"><option value="rs.svg">Logo.svg</option><option value="world.css">World.css</option><option value="imago-720.webp">Imago.webp</option></select><button id="listen" disabled>▶ Play</button><p id="error"></p></div>'''
 if i==0:
  demo+='<button id="language" hidden>Show English syntax</button>'
 if i==2:
  demo+='<label hidden id="try">Test x = <output>1</output><input type="range" min="-5" max="5" value="1" aria-label="Value of x"><strong>Undefined at x = 1</strong></label>'
 write('/work/'+slug+'/',name,desc,f'''<section class="screen detail" style="--c:#{color}">{field()}
 <div class="copy"><small>0{i+1} / 06 &nbsp; — &nbsp; {cat}</small><h1>{name}</h1><p>{desc}</p>{links(urls)}</div>
 <a href="#details" class="down"><span>↓</span> Project details</a></section>
 <section class="story" id="details"><div><small>{tech}</small><h2>{name}</h2><p>{summary}</p><p>{method}</p></div><aside><small>{label}</small>{demo}</aside></section>
 <a class="row onward" href="/work/{nxt[0]}/"><small>Next project</small><strong>{nxt[1]}</strong><b>→</b></a>''',i)
write('/about/','About','Yehan Wasura, software engineer and co-founder of Saturday.',f'''<section class="index bio"><h1>About<em>.</em></h1><h2>Yehan Wasura</h2><p>I’m a software engineer based in Sri Lanka. I co-founded Saturday, where I lead engineering for retail websites and internal business software.</p><p>I study data science at Sabaragamuwa University of Sri Lanka. My independent projects include a compiler for Sinhala and English, a computer algebra system in Rust and a tool that converts binary files into audio.</p>{links([('Résumé','/resume/'),('Saturday','/work/saturday/'),('Creative coding','/art/'),('Data science','https://github.com/RezSat/Data_Science__Machine_Learning-Projects')])}</section>''')
write('/writing/','Writing','Articles about Python internals and binary analysis.', '<section class="index"><h1>Writing<em>.</em></h1>'+''.join(f'<a class="row article" href="https://medium.com/codetodeploy/{slug}"><small>0{i+1}</small><strong>{name}</strong><b>↗</b></a>' for i,(name,slug) in enumerate(articles))+'</section>')
Path('sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>https://rezsat.me/'+path+'</loc></url>' for path in ['', 'about/','writing/','work/','art/','archive/','engineering/','resume/','lab/']+['work/'+p[0]+'/' for p in projects])+'</urlset>')
